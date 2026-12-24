import {asset} from './asset'
import {addBulb} from './bulb'
import {addCodeSymbol} from './codeSymbol'
import {addNotes} from './notes'
import {memo,useEffect,useRef} from 'react'
import * as T from 'three'
import type {Division} from './themes'

const count=32000
const vertexShader=`
attribute vec3 symbolPos,bust,symbolNormal,bustN;
attribute vec4 bulbPart; attribute vec4 note; attribute vec3 noteN;
uniform vec4 weights;
uniform vec2 cursor;
uniform float clock,scale;
varying float opacity,heat,halo;
mat3 yaw(float a){
 float c=cos(a),s=sin(a);
 return mat3(c,0.,-s,0.,1.,0.,s,0.,c);
}
void main(){
 float tilt=-.105+.065*sin(.39*clock);
 mat3 bulbRot=mat3(cos(tilt),sin(tilt),0.,-sin(tilt),cos(tilt),0.,0.,0.,1.)*yaw(.78*sin(.29*clock));
 vec3 bulb=bulbRot*position+vec3(0.,.039*sin(clock*.78),0.);
 vec3 bn=bulbRot*bulbPart.xyz;
 mat3 symbolRot=yaw(.43*sin(clock*.55))*mat3(1.,0.,0.,0.,cos(.14),sin(.14),0.,-sin(.14),cos(.14));
 float a=cursor.y*.33;
 mat3 faceRot=yaw(cursor.x*.72)*mat3(1.,0.,0.,0.,cos(a),sin(a),0.,-sin(a),cos(a));
 float phase=clock*.73+note.w*2.45;
 mat3 drift=yaw(.13*sin(phase*.8));
 vec3 center=mix(vec3(-.245,-.065,.14),vec3(.55,.18,-.19),note.w);
 center.y+=.055*sin(phase);
 vec3 music=drift*note.xyz+center;
 float ink=.11+.72*clamp(.78-dot(drift*noteN,vec3(-.48,.62,.48)),.04,1.);
  vec3 p=weights.x*bulb+weights.y* symbolRot*symbolPos+weights.z*faceRot*bust+weights.w*music;
 vec3 n=weights.x*bn+weights.y*symbolRot*symbolNormal+weights.z*faceRot*bustN;
 float front=smoothstep(-.12,.14,n.z);
 float shade=clamp(.72-dot(n,vec3(-.38,.63,.31)),.12,1.);
 float mesh=front*(.17+.83*shade)+.018;
 float kind=bulbPart.w;
 float lamp=.19+.71*pow(1.-abs(bn.z),2.);
 if(kind==1.)lamp=.025+front*(.12+.8*shade);
 if(kind==2.)lamp=.43;
 float glow=smoothstep(.68,1.,weights.x);
 halo=smoothstep(.93,1.,weights.x)*float(kind==3.);
 heat=glow*float(kind>=3.)*(.967+.03*sin(clock*1.37));
 if(kind==3.)lamp=mix(.39,.008,smoothstep(.72,.93,weights.x));
 if(kind==4.)lamp=.78;
 opacity=dot(weights,vec4(lamp,mesh,mesh,ink));
 gl_Position=vec4(p.xy*(1.+.085*p.z),-.65*p.z,1.);
 gl_PointSize=max(1.,scale*(1.65+.58*p.z+weights.x*(kind==0. ? .32 : 0.)+halo*44.+.68*weights.z+.25*weights.y));
}`
const fragmentShader=`
varying float opacity,heat,halo;
void main(){
 float r=length(gl_PointCoord-.5);
 float alpha=mix(1.-smoothstep(.28,.5,r),exp(-16.*r*r),halo);
 vec3 gold=mix(vec3(1.,.76,.29),vec3(1.,.95,.77),1.-smoothstep(.04,.34,r));
 gl_FragColor=vec4(gold*heat,opacity*alpha);
}`
const targets={Technologies:1,Arts:2,Sounds:3}
export default memo(function Sculpture({paused,active}:{paused:boolean,active:Division|null}){
 const canvas=useRef<HTMLCanvasElement>(null)
 const state=useRef({paused,active})
 useEffect(()=>{state.current={paused,active}},[paused,active])
 useEffect(()=>{
  const el=canvas.current!
  const renderer=new T.WebGLRenderer({canvas:el,alpha:true,depth:false})
  const geometry=new T.BufferGeometry()
  addBulb(geometry,count)
  addNotes(geometry,count)
  const ready=[true,true,false,true]
  const abort=new AbortController()
  async function model(name:string,url:string,index:number){
   const buffer=new T.InterleavedBuffer(new Int16Array(count*6),6)
   geometry.setAttribute(name,new T.InterleavedBufferAttribute(buffer,3,0,true))
   geometry.setAttribute(name+'N',new T.InterleavedBufferAttribute(buffer,3,3,true))
   const res=await fetch(url,{signal:abort.signal})
   const data=new Int16Array(await res.arrayBuffer())
   if(!res.ok||data.length!==count*6)throw Error(url)
   buffer.array.set(data);buffer.needsUpdate=true;ready[index]=true
  }
  addCodeSymbol(geometry,count)
  model('bust',asset('bust.bin'),2).catch(e=>{if(!abort.signal.aborted)console.error(e)})
  const weights=new T.Vector4(1,0,0,0),start=weights.clone(),goal=weights.clone()
  const pointer=new T.Vector2(),cursor=new T.Vector2()
  const uniforms={weights:{value:weights},clock:{value:0},cursor:{value:cursor},scale:{value:1}}
  const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthTest:false,depthWrite:false})
  const points=new T.Points(geometry,material),camera=new T.Camera()
  points.frustumCulled=false
  const resize=new ResizeObserver(()=>{
   const size=Math.max(1,Math.min(1600,Math.round(el.clientWidth*devicePixelRatio)))
   renderer.setSize(size,size,false)
   uniforms.scale.value=size/600
   renderer.render(points,camera)
  })
  resize.observe(el)
  function move(e:PointerEvent){pointer.set(2*e.clientX/innerWidth-1,2*e.clientY/innerHeight-1)}
  window.addEventListener('pointermove',move,{passive:true})
  let id=0,last=0,target=0,progress=1
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  function frame(now:number){
   id=requestAnimationFrame(frame)
   const dt=last?Math.min(.1,(now-last)/1000):0
   last=now
   const {active,paused}=state.current
   const next=active&&ready[targets[active]]?targets[active]:0
   if(next!==target){
    start.copy(weights)
    target=next;progress=0
    goal.set(0,0,0,0).setComponent(target,1)
   }
   if(paused&&progress===1)return
   if(!paused){
    uniforms.clock.value+=dt
    cursor.lerp(pointer,1-Math.exp(-16*dt))
   }
   progress=paused||reduced?1:Math.min(1,progress+dt/1.55)
   weights.lerpVectors(start,goal,progress*progress*(3-2*progress))
   renderer.render(points,camera)
  }
  id=requestAnimationFrame(frame)
  return ()=>{
   cancelAnimationFrame(id);abort.abort();resize.disconnect()
   window.removeEventListener('pointermove',move)
   geometry.dispose();material.dispose();renderer.dispose()
  }
 },[])
 return <canvas className="art" aria-hidden="true" ref={canvas}/>
})




