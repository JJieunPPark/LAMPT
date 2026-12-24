import * as T from 'three'
import {MeshSurfaceSampler} from 'three/addons/math/MeshSurfaceSampler.js'

// The fourth component tags glass, metal, warm aura and filament.
export function addBulb(target:T.BufferGeometry,count:number){
 const positions=new Float32Array(count*3),parts=new Float32Array(count*4)
 let index=0,seed=251
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const p=new T.Vector3(),n=new T.Vector3()
 const surface=(g:T.BufferGeometry,amount:number,part:number)=>{
  const sampler=new MeshSurfaceSampler(new T.Mesh(g)).setRandomGenerator(random).build()
  for(let i=0;i<amount;i++,index++){
   sampler.sample(p,n)
   p.toArray(positions,index*3)
   n.toArray(parts,index*4)
   parts[index*4+3]=part
  }
  g.dispose()
 }
 const glass=new T.Path()
 glass.moveTo(.195,-.375)
 glass.bezierCurveTo(.235,-.34,.16,-.275,.338,-.087)
 glass.bezierCurveTo(.464,.055,.51,.153,.51,.32)
 glass.bezierCurveTo(.51,.61,.29,.825,0,.825)
 surface(new T.LatheGeometry(glass.getPoints(60),96),count-17500,0)
 // Two rounded metal bands share the glass axis.
 for(const [radius,y,amount] of [[.183,-.484,6100],[.148,-.621,5100]]){
  const band=new T.TorusGeometry(radius,.031,16,96)
  surface(band.rotateX(Math.PI/2).translate(0,y,0),amount,1)
 }

 // Map the SVG coordinates into the glass, centred at (70,54) with radius 42.
 const unit=.51/42
 const point=(x:number,y:number)=>new T.Vector3((x-70)*unit,.32+(54-y)*unit,0)
 const top=point(59,40),foot=point(84,82)
 const path=new T.CurvePath<T.Vector3>()
 path.add(new T.LineCurve3(top,point(59,77)))
 path.add(new T.QuadraticBezierCurve3(point(59,77),point(59,82),point(64,82)))
 path.add(new T.LineCurve3(point(64,82),foot))
 const wire=4*unit
 const filament=new T.TubeGeometry(path,96,wire,20)
 surface(filament.clone(),520,3)
 surface(filament,5160,4)
 // Round the two open ends like the stroke caps on the symbol.
 const cap=()=>new T.SphereGeometry(wire,24,12,0,Math.PI*2,0,Math.PI/2)
 surface(cap().translate(top.x,top.y,0),310,4)
 surface(cap().rotateZ(-Math.PI/2).translate(foot.x,foot.y,0),310,4)
 target.setAttribute('position',new T.BufferAttribute(positions,3))
 target.setAttribute('bulbPart',new T.BufferAttribute(parts,4))
}
