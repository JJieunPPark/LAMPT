import {useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import gsap from 'gsap'
import {asset} from './asset'
import type {Division} from './themes'
import Sculpture from './Sculpture'

type Props={active:Division|null,paused:boolean}
const power=15
const sources=[
 {name:'Technologies',color:0x00e5ff,x:-.12,y:.78},
 {name:'Arts',color:0xff00ff,x:.52,y:-.59},
 {name:'Sounds',color:0xffff00,x:1.42,y:.63}
] as const

function disposeModel(root:T.Object3D){
 root.traverse(item=>{
  if(item instanceof T.Mesh){
   item.geometry.dispose()
   for(const material of [item.material].flat())material.dispose()
  }
 })
}

export default function HeroLogo({active,paused}:Props){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [failed,fail]=useState(false)
 const controls=useRef<{focus:(name:Division|null)=>void,pause:(value:boolean)=>void}|null>(null)
 useEffect(()=>{
  if(failed)return
  const el=canvas.current!
  const renderer=new T.WebGLRenderer({canvas:el,antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  // Only light intensity and camera can change, so shadow depths stay valid.
  renderer.shadowMap.autoUpdate=false
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(20,1,.1,30)
  const target=new T.Vector3(-.125,.34,0)
  const lights=sources.map(({x,y,color})=>{
   const light=new T.SpotLight(color,power,0,.67,.88,2)
   light.position.set(target.x+x,target.y+y,3.25)
   light.target.position.copy(target)
   light.castShadow=true
   light.shadow.mapSize.set(1024,1024)
   light.shadow.camera.near=.35
   light.shadow.camera.far=7
   light.shadow.bias=-.00015
   light.shadow.normalBias=.002
   scene.add(light,light.target)
   return light
  })
  let model:T.Group|undefined,dead=false,stopped=true,time=0
  let transition:gsap.core.Tween|undefined
  function draw(){
   if(!model)return
   camera.position.set(target.x+.32+.14*Math.sin(.38*time),target.y+.22,5)
   camera.lookAt(target)
   renderer.render(scene,camera)
  }
  function frame(_time:number,dt:number){
   time+=Math.min(80,dt)/1000
   draw()
  }
  function resize(){
   const w=el.clientWidth,h=el.clientHeight
   if(!w||!h)return
   renderer.setPixelRatio(Math.min(devicePixelRatio,2))
   renderer.setSize(w,h,false)
   const portrait=w/h<=.8
   const span=Math.min(w*(portrait ? .9 : .46),h*(portrait ? .73 : 1.38))
   camera.fov=T.MathUtils.radToDeg(2*Math.atan(2.38*h/(10*span)))
   camera.setViewOffset(w,h,portrait?0:-.24*w,portrait ? .175*h : 0,w,h)
   camera.updateProjectionMatrix()
   draw()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(el)
  resize()
  controls.current={
   focus(name){
    transition?.kill()
    transition=gsap.to(lights,{intensity:(i:number)=>(!name||sources[i].name===name) ? power : 0,
     duration:.4,ease:'sine.inOut',onUpdate:()=>{if(stopped)draw()}})
   },
   pause(value){
    if(value===stopped)return
    stopped=value
    if(value)gsap.ticker.remove(frame)
    else gsap.ticker.add(frame)
   }
  }
  new GLTFLoader().loadAsync(asset('models/lampt_logo.glb')).then(({scene:root})=>{
   if(dead){disposeModel(root);return}
   model=root
   root.traverse(item=>{
    if(item instanceof T.Mesh){
     item.castShadow=item.name!=='Plane'
     item.receiveShadow=true
    }
   })
   scene.add(root)
   renderer.shadowMap.needsUpdate=true
   draw()
  }).catch(error=>{if(!dead){console.error(error);fail(true)}})
  return ()=>{
   dead=true
   controls.current=null
   gsap.ticker.remove(frame)
   transition?.kill()
   observer.disconnect()
   if(model)disposeModel(model)
   lights.forEach(light=>light.dispose())
   renderer.dispose()
  }
 },[failed])
 useEffect(()=>controls.current?.focus(active),[active])
 useEffect(()=>controls.current?.pause(paused),[paused])
 return failed?<Sculpture active={active} paused={paused}/>:<canvas className="hero-model" ref={canvas} aria-hidden="true"/>
}
