import {asset} from '../asset'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {albums} from './albums'

export type Phase='Idle'|'Extracting'|'Transporting'|'Loading'|'Playing'
// Rec. 709 luminance in linear RGB, before output color conversion.
const luma='vec3(0.2126,0.7152,0.0722)'
const fragmentShader=`
 varying vec2 disc;
 uniform sampler2D labelMap;
 uniform float spin;
 void main(){
  float r=length(disc);
  if(r<.31){
   vec3 labelColor=texture2D(labelMap,disc/0.62+.5).rgb;
   gl_FragColor=vec4(vec3(dot(labelColor,${luma})),1.);
  }else{
   float a=atan(disc.y,disc.x)+spin;
   float bands=.5+.5*cos(2.*a-1.1);
   float grooves=sin(556.*r)*.5+.5;
   float shine=pow(bands,9.)*(.055+.044*grooves);
   float tone=.003+.005*grooves+shine+.008*step(.985,r);
   gl_FragColor=vec4(vec3(tone),1.);
  }
  #include <colorspace_fragment>
 }`
const ease=(v:number)=>v*v*(3-2*v)
const up=new T.Vector3(0,1,0)
function dispose(root:T.Object3D){
 const geometry=new Set<T.BufferGeometry>(),materials=new Set<T.Material>()
 root.traverse(o=>{if(o instanceof T.Mesh){geometry.add(o.geometry);[o.material].flat().forEach(m=>materials.add(m))}})
 geometry.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())
}

export async function prepareDeck(){
 const {scene:model}=await new GLTFLoader().loadAsync(asset('turntable.glb'))
 model.updateMatrixWorld(true)
 const mesh=(n:number)=>model.getObjectByName('Object_'+n) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
 const bounds=new T.Box3().setFromObject(mesh(24),true)
 const middle=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
 const platter=new T.Box3().setFromObject(mesh(15))
 const spindle=new T.Box3().setFromObject(mesh(9))
 const hub=spindle.getCenter(new T.Vector3())
 const radius=platter.getSize(new T.Vector3()).x*.49
 hub.y=platter.max.y+radius*.018
 const bore=spindle.getSize(new T.Vector3()).x*.53
 mesh(3).visible=mesh(7).visible=false
 // Material merger combined the record rim and a fixed plastic arm support.
 const plastic=mesh(23),g=plastic.geometry,keep:number[]=[]
 const pos=g.attributes.position,v=new T.Vector3()
 for(let i=0;i<(g.index?.count??pos.count);i+=3){
  const ids=[i,i+1,i+2].map(j=>g.index?g.index.getX(j):j)
  if(ids.some(j=>v.fromBufferAttribute(pos,j).applyMatrix4(plastic.matrixWorld).y>.058))keep.push(...ids)
 }
 g.setIndex(keep)
 const arm=new T.Group(),wheel=new T.Group()
 arm.position.copy(new T.Box3().setFromObject(mesh(25)).getCenter(new T.Vector3()))
 arm.position.y=.0715
 wheel.position.copy(hub)
 model.add(arm,wheel)
 for(const i of [14,26,35,36,42])arm.attach(mesh(i))
 for(const i of [9,15,38,40])wheel.attach(mesh(i))
 model.traverse(o=>{if(o instanceof T.Mesh){
  o.castShadow=o.receiveShadow=true
  const material:T.MeshStandardMaterial=o.material
  material.roughness=Math.max(.44,material.roughness)
  material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
     diffuseColor.rgb=vec3(dot(diffuseColor.rgb,${luma}));`)
    .replace('#include <opaque_fragment>',`outgoingLight=vec3(dot(outgoingLight,${luma}));
     #include <opaque_fragment>`)
  }
 }})
 const scene=new T.Scene(),rig=new T.Group()
 scene.add(rig)

 // Front elevation: +Z faces the viewer, with the chassis base at the canvas edge.
 for(const i of [21,22,27])mesh(i).visible=false
 rig.add(model);model.position.sub(middle)
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,6000)
 camera.position.z=3000
 const key=new T.DirectionalLight(0xffffff,2.2)
 key.position.set(-380,560,720);key.castShadow=true
 key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00025
 Object.assign(key.shadow.camera,{left:-520,right:520,top:520,bottom:-520,near:10,far:2100})
 key.shadow.camera.updateProjectionMatrix()
 scene.add(key,new T.HemisphereLight(0xffffff,0xcccccc,2.15))
 const textureLoader=new T.TextureLoader()
 let refresh=()=>{} 
 const labels=new Map<string,T.Texture>()
 function label(i:number){
  const url=albums[i].label||albums[i].cover
  if(!labels.has(url)){
   const texture=textureLoader.load(asset(url),()=>refresh());texture.colorSpace=T.SRGBColorSpace;labels.set(url,texture)
  }
  return labels.get(url)!
 }
 const uniform={labelMap:{value:label(0)},spin:{value:0}}
 const disc=new T.Group()
 const face=new T.Mesh(new T.RingGeometry(bore/radius,1,160),new T.ShaderMaterial({
  uniforms:uniform,side:T.DoubleSide,fragmentShader,
  vertexShader:'varying vec2 disc; void main(){disc=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
 }))
 disc.add(face)
 const rim=new T.Mesh(new T.CylinderGeometry(1,1,.018,160,1,true),new T.MeshStandardMaterial({color:0x111111}))
 rim.rotation.x=Math.PI/2;rim.position.z=-.009;disc.add(rim)
 scene.add(disc)
 const flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2)
 const upright=new T.Quaternion(),landed=rig.quaternion.clone().multiply(flat)
 return {dispose(){dispose(scene);labels.forEach(t=>t.dispose());key.shadow.dispose()},mount(canvas:HTMLCanvasElement,update:(s:Phase,i:number|null)=>void){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  const stage=canvas.parentElement!,rack=stage.querySelector<HTMLElement>('.rack')!,slot=stage.querySelector<HTMLElement>('.slot')!
  const start=new T.Vector3(),out=new T.Vector3(),above=new T.Vector3(),end=new T.Vector3()
  let coverRadius=0,lpRadius=0,scale=1
  function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   renderer.setSize(w,h,false)
   Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});camera.updateProjectionMatrix()
   scale=slot.clientWidth/size.x
   rig.scale.setScalar(scale)
   rig.position.y=-h/2+size.y*scale/2-.5
   rig.updateMatrixWorld(true)
   end.copy(hub).sub(middle).applyMatrix4(rig.matrixWorld)
   above.copy(end).addScaledVector(up,Math.max(18,.079*scale))
   above.z+=.062*scale
   lpRadius=radius*scale
   coverRadius=rack.clientHeight*.465
   start.set(0,h/2-rack.getBoundingClientRect().top+canvas.getBoundingClientRect().top-rack.clientHeight/2,420)
   out.copy(start);out.y-=Math.min(coverRadius*1.95,(start.y-above.y)*.56)
   render(0)
  }
  function sleeveOrigin(){
   const sleeve=rack.querySelector<HTMLElement>('[data-album="'+current+'"]')
   if(!sleeve)return
   const r=sleeve.getBoundingClientRect(),box=canvas.getBoundingClientRect()
   start.x=r.left+r.width/2-box.left-box.width/2
   start.y=box.height/2-(r.top+r.height/2-box.top)
   out.copy(start);out.y-=Math.min(coverRadius*1.95,(start.y-above.y)*.56)
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let phase:Phase='Idle',current:number|null=null
  let elapsed=0,angle=0,last=0,id=0
  function state(s:Phase){
   phase=s;elapsed=0;update(s,current)
  }
  const durations:Record<Phase,number>={Idle:0,Extracting:1.18,Transporting:.96,Loading:1.12,Playing:0}
  const radiansPerSecond=2*Math.PI*(100/3)/60
  // Integral of the one-time smoothstep speed ramp.
  function spinTime(seconds:number){
   const ramp=.55
   if(seconds>=ramp)return seconds-ramp/2
   const t=seconds/ramp
   return ramp*t*t*t*(1-.5*t)
  }
  function advance(){
   switch(phase){
    case 'Extracting':state('Transporting');break
    case 'Transporting':state('Loading');break
    case 'Loading':state('Playing');break
   }
  }
  function render(dt:number){
   elapsed+=dt
   const duration=reduced.matches ? .035 : durations[phase]
   const t=duration?Math.min(1,elapsed/duration):0
   let extraction=0,travel=0,load=0,armIn=0
   if(phase==='Extracting')extraction=ease(Math.max(0,(t-.32)/.68))
   if(phase==='Transporting'){extraction=1;travel=ease(t)}
   if(phase==='Loading'){extraction=travel=1;load=ease(Math.min(1,t*1.8));armIn=ease(Math.max(0,(t-.56)/.44))}
   if(phase==='Playing'){
    extraction=travel=load=armIn=1
    if(!reduced.matches)angle-=radiansPerSecond*(spinTime(elapsed)-spinTime(elapsed-dt))
   }
   arm.rotation.y=.64*(1-armIn)
   arm.rotation.x=.072*armIn-.06*Math.sin(armIn*Math.PI)
   wheel.rotation.y=angle
   if(phase==='Extracting'&&extraction===0)sleeveOrigin()
   disc.visible=current!==null
   disc.position.lerpVectors(start,out,extraction).lerp(above,travel).lerp(end,load)
   disc.quaternion.slerpQuaternions(upright,landed,.20*extraction+.80*travel)
   // A rotationally symmetric rim stays fixed to avoid subpixel edge shimmer.
   face.rotation.z=angle;uniform.spin.value=angle
   disc.scale.setScalar(T.MathUtils.lerp(coverRadius,lpRadius,travel))
   renderer.render(scene,camera)
   if(t===1&&durations[phase])advance()
  }
  function tick(now:number){
   const dt=Math.max(0,(now-last)/1000);last=now
   if(durations[phase]||phase==='Playing'&&!reduced.matches)render(dt)
   id=0
   if(durations[phase]||phase==="Playing"&&!reduced.matches)wake()
  }
  refresh=()=>{if(reduced.matches&&phase==='Playing')render(0)}
  const ro=new ResizeObserver(resize)
  ro.observe(canvas);ro.observe(slot);ro.observe(rack);resize()
  function wake(){if(!id)id=requestAnimationFrame(tick)}
  reduced.addEventListener('change',wake)
  return {
   request(i:number){
    if(current===i)return
    current=i
    uniform.labelMap.value=label(i)
    angle=0
    last=performance.now()
    state('Extracting')
    render(0)
    wake()
   },
   stop(){reduced.removeEventListener("change",wake);refresh=()=>{};cancelAnimationFrame(id);ro.disconnect();renderer.dispose();renderer.forceContextLoss()}
  }
 }}
}


