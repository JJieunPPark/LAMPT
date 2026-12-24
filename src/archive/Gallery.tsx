import {asset} from '../asset'
import {useEffect,useRef} from 'react'
import * as T from 'three'
import {works} from './works'

export function Gallery({index,paused,category}:{index:number,paused:boolean,category:string}){
 const ref=useRef<HTMLCanvasElement>(null)
 const state=useRef({index,paused,category})
 useEffect(()=>{state.current={index,paused,category}},[index,paused,category])
 useEffect(()=>{
  const canvas=ref.current!,renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  const camera=new T.PerspectiveCamera(38,1,.1,24),scene=new T.Scene()
  camera.position.z=5
  const plane=new T.PlaneGeometry(1,1,56,40),loader=new T.TextureLoader()
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  let dead=false
  const frames=works.map(work=>{
   const texture=loader.load(asset(work.original),tex=>{
    if(dead){tex.dispose();return}
    tex.colorSpace=T.SRGBColorSpace
   })
   const mat=new T.ShaderMaterial({
    transparent:true,uniforms:{alpha:{value:1},image:{value:texture},bend:{value:0},pointer:{value:new T.Vector2()}},
    vertexShader:`
     varying vec2 v;uniform float bend;uniform vec2 pointer;
     void main(){
      v=uv;
      vec3 p=position;
      p.z+=sin(3.14159*uv.x)*(.34*bend+.065*pointer.x)
       +.12*pointer.y*sin(uv.y*3.14159)*p.x;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
    fragmentShader:`
     varying vec2 v;uniform sampler2D image;uniform float alpha;
     void main(){
      gl_FragColor=texture2D(image,v);gl_FragColor.a*=alpha;
      #include <colorspace_fragment>
     }`
   })
   const mesh=new T.Mesh(plane,mat)
   scene.add(mesh)
   return {mesh,texture}
  })
  const pointer=new T.Vector2(),aim=new T.Vector2()
  const move=(e:PointerEvent)=>{
   const r=canvas.getBoundingClientRect()
   if(!reduced)aim.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)
  }
  const reset=()=>aim.set(0,0)
  canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerleave',reset)
  const ro=new ResizeObserver(()=>{
   camera.aspect=canvas.clientWidth/canvas.clientHeight
   renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);camera.updateProjectionMatrix()
  })
  ro.observe(canvas)
  let id=0,last=0,at=index
  const wrap=(n:number)=>n-Math.round(n/frames.length)*frames.length
  function draw(now:number){
   id=requestAnimationFrame(draw)
   const dt=Math.min(.07,(now-last)/1000);last=now
   if(state.current.paused)return
   const diff=wrap(state.current.index-at)
   at+=diff*(reduced?1:1-Math.exp(-6*dt))
   pointer.lerp(aim,1-Math.exp(-11*dt))
   const width=3.44*camera.aspect
   frames.forEach(({mesh,texture},i)=>{
    const offset=wrap(i-at),distance=Math.abs(offset)
    const alpha=mesh.material.uniforms.alpha
    const matches=state.current.category==='All'||works[i].category===state.current.category
    alpha.value+=((matches?1:0)-alpha.value)*(reduced?1:1-Math.exp(-9*dt))
    mesh.visible=!!texture.image&&distance<1.95&&alpha.value>.002
    if(!mesh.visible)return
    const aspect=texture.image.width/texture.image.height
    const h=Math.min(2.92,width*.78/aspect)
    mesh.scale.set(h*aspect,h,1)
    mesh.position.set(offset*width*.49+pointer.x*.14,pointer.y*.1,-distance*1.64)
    mesh.rotation.y=-offset*.54+pointer.x*.19
    mesh.rotation.x=-pointer.y*.13
    mesh.material.uniforms.pointer.value.copy(pointer)
    mesh.material.uniforms.bend.value=reduced?0:Math.min(1,Math.abs(diff)*1.8)
   })
   renderer.render(scene,camera)
  }
  id=requestAnimationFrame(draw)
  return ()=>{dead=true;cancelAnimationFrame(id);ro.disconnect();canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerleave',reset);plane.dispose();frames.forEach(({mesh,texture})=>{texture.dispose();mesh.material.dispose()});renderer.dispose();renderer.forceContextLoss()}
 },[])
 return <canvas ref={ref} aria-hidden="true"/>
}
