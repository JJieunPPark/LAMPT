import * as T from 'three'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import {MeshSurfaceSampler} from 'three/addons/math/MeshSurfaceSampler.js'

// The installed Three.js runtime supports seeded sampling.
declare module 'three/addons/math/MeshSurfaceSampler.js' {
 interface MeshSurfaceSampler {
  setRandomGenerator(random:()=>number):this
 }
}

// Closed silhouettes keep the stems, heads and beam on a single surface.
const pair = 'M32 18 L100 2 V88 C100 105 65 114 62 99 C59 86 79 75 92 79 V24 L40 36 V104 C40 122 5 131 2 116 C-1 102 19 92 32 96 Z'
const single = 'M32 2 H40 C42 22 69 29 69 50 C69 62 64 72 57 78 L54 76 C65 54 55 43 40 36 V103 C40 122 5 130 2 115 C-1 101 19 91 32 95 Z'

function extrude(path:string,height:number,depth:number,rotation:T.Euler){
 const svg=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="'+path+'"/></svg>')
 const shape=svg.paths[0].toShapes()[0]
 const g=new T.ExtrudeGeometry(shape,{depth,curveSegments:22,bevelSegments:4,bevelSize:1.4,bevelThickness:1.4})
 g.center()
 const factor=height/g.boundingBox!.getSize(new T.Vector3()).y
 g.scale(factor,factor,factor).rotateX(Math.PI).applyMatrix4(new T.Matrix4().makeRotationFromEuler(rotation))
 const pos=g.getAttribute('position'),tri=new T.Triangle()
 let area=0
 for(let i=0;i<pos.count;i+=3){
  tri.a.fromBufferAttribute(pos,i)
  tri.b.fromBufferAttribute(pos,i+1)
  tri.c.fromBufferAttribute(pos,i+2)
  area+=tri.getArea()
 }
 return {g,area}
}

export function addNotes(geometry:T.BufferGeometry,count:number){
 const large=extrude(pair,1.24,14,new T.Euler(-.15,-.36,-.12))
 const small=extrude(single,.78,11,new T.Euler(.16,.43,.23))
 const split=Math.round(count*large.area/(large.area+small.area))
 const coords=new Float32Array(count*4),normals=new Float32Array(count*3)
 const p=new T.Vector3(),n=new T.Vector3()
 let seed=893
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 for(const [index,{g}] of [large,small].entries()){
  const sampler=new MeshSurfaceSampler(new T.Mesh(g)).setRandomGenerator(random).build()
  for(let i=index?split:0;i<(index?count:split);i++){
   sampler.sample(p,n)
   p.toArray(coords,i*4)
   coords[i*4+3]=index
   n.toArray(normals,i*3)
  }
  g.dispose()
 }
 geometry.setAttribute('note',new T.BufferAttribute(coords,4))
 geometry.setAttribute('noteN',new T.BufferAttribute(normals,3))
}

