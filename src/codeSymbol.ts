import * as T from 'three'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import {MeshSurfaceSampler} from 'three/addons/math/MeshSurfaceSampler.js'

const paths=[
 'M 56 18 L 70 37 L 26 70 L 70 103 L 56 122 L -9 74 L -9 66 Z',
 'M 133 0 H 159 L 115 140 H 89 Z',
 'M 192 18 L 257 66 L 257 74 L 192 122 L 178 103 L 222 70 L 178 37 Z'
]

export function addCodeSymbol(target:T.BufferGeometry,count:number){
 const svg=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg">'+
  paths.map(d=>'<path d="'+d+'"/>').join('')+'</svg>')
 const shapes=svg.paths.flatMap(path=>path.toShapes())
 const solid=new T.ExtrudeGeometry(shapes,{
  depth:30,bevelThickness:1.6,bevelSize:1.6,bevelSegments:3
 })
 solid.center().rotateX(Math.PI)
 const scale=1.71/solid.boundingBox!.getSize(new T.Vector3()).x
 solid.scale(scale,scale,scale)
 // One area-weighted distribution covers all caps, bevels and side walls.
 let seed=2069
 const sampler=new MeshSurfaceSampler(new T.Mesh(solid))
  .setRandomGenerator(()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)).build()
 const data=new Int16Array(count*6)
 const p=new T.Vector3(),n=new T.Vector3()
 for(let i=0;i<count;i++){
  sampler.sample(p,n)
  p.multiplyScalar(32767).toArray(data,i*6)
  n.normalize().multiplyScalar(32767).toArray(data,i*6+3)
 }
 const buffer=new T.InterleavedBuffer(data,6)
 target.setAttribute('symbolPos',new T.InterleavedBufferAttribute(buffer,3,0,true))
 target.setAttribute('symbolNormal',new T.InterleavedBufferAttribute(buffer,3,3,true))
 solid.dispose()
}

