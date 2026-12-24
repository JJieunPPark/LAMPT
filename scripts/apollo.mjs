import {readFile,writeFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshSurfaceSampler} from 'three/addons/math/MeshSurfaceSampler.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Mesh,Vector3} from 'three'
const bytes=await readFile(new URL('../models/apollo_head.glb',import.meta.url))
const loader=new GLTFLoader()
// Skip texture decoding in Node. Only change the parser's in-memory JSON.
loader.register(parser=>({name:'GeometryOnly',beforeRoot:async()=>{
 for(const mesh of parser.json.meshes)for(const primitive of mesh.primitives)delete primitive.material
}}))
const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
scene.updateMatrixWorld(true)
const parts=[]
scene.traverse(node=>{
 if(!node.isMesh)return
 const g=node.geometry.clone().applyMatrix4(node.matrixWorld)
 if(!g.attributes.normal)g.computeVertexNormals()
 for(const key of Object.keys(g.attributes))if(!['position','normal'].includes(key))g.deleteAttribute(key)
 parts.push(g.index?g.toNonIndexed():g)
})
const geometry=mergeGeometries(parts)
geometry.center()
const size=geometry.boundingBox.getSize(new Vector3())
console.log(parts.length,size)
const scale=1.68/Math.max(...size)
let seed=729
const sampler=new MeshSurfaceSampler(new Mesh(geometry))
 .setRandomGenerator(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)).build()
const p=new Vector3(),n=new Vector3(),out=new Int16Array(32000*6)
for(let i=0;i<32000;i++){
 sampler.sample(p,n)
 out.set([...p.multiplyScalar(scale),...n.normalize()].map(v=>Math.round(v*32767)),6*i)
}
await writeFile(new URL('../public/bust.bin',import.meta.url),out)
