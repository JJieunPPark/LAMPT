import * as THREE from 'three'
import {motion} from './motion'

export function createRipple(canvas:HTMLCanvasElement){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false})
 const renderer=gl?new THREE.WebGLRenderer({canvas,context:gl,alpha:true}):null
 const ctx=gl?null:canvas.getContext('2d')
 const {speed,rippleRate,interval}=motion


 const radii=new Float32Array(5)
 const origin=new THREE.Vector2()
 const colors=[new THREE.Vector3(),new THREE.Vector3()]
 const material=new THREE.ShaderMaterial({
  depthTest:false,depthWrite:false,
  uniforms:{origin:{value:origin},radii:{value:radii},colors:{value:colors}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   uniform float radii[5];
   uniform vec2 origin;
   uniform vec3 colors[2];
   void main(){
    float d=length(gl_FragCoord.xy-origin);
    // Composite opaque disks oldest first. Only the pixel boundary is filtered.
    vec4 layer=vec4(0.);
    for(int i=0;i<5;i++){
     float coverage=clamp(radii[i]-d+.5,0.,1.);
     layer=mix(layer,vec4(colors[i%2],1.),coverage);
    }
    gl_FragColor=layer;   }`
 })
 const plane=new THREE.PlaneGeometry(2,2),mesh=new THREE.Mesh(plane,material),camera=new THREE.Camera()
 let id=0
 function resize(){
  if(renderer)renderer.setSize(innerWidth,innerHeight,false)
  else {canvas.width=innerWidth;canvas.height=innerHeight}
 }
 resize()
 radii.fill(-1)
 renderer?.render(mesh,camera)
 window.addEventListener('resize',resize)
 function clear(){
  canvas.style.backgroundColor='transparent'
  renderer?.clear()
  ctx?.clearRect(0,0,canvas.width,canvas.height)
 }
 function play(x:number,y:number,palette:[string,string]){
  clear()
  palette.forEach((hex,i)=>{
   const rgb=new THREE.Color(hex).convertLinearToSRGB()
   colors[i].set(rgb.r,rgb.g,rgb.b)
  })
  let last=performance.now(),time=0
  return new Promise<void>(resolve=>{
   function frame(now:number){
    const deltaTime=Math.max(0,now-last)/1000
    last=now
    time+=deltaTime*speed*rippleRate
    const w=canvas.width,h=canvas.height
    const span=Math.hypot(w,h)+1
    const farthest=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))
    origin.set(x,h-y)
    ctx?.clearRect(0,0,w,h)
    for(let i=0;i<5;i++){
     const t=Math.min(1,time-i*interval)
     radii[i]=t<0?-1:span*t*(2-t)
     if(ctx&&t>=0){
      ctx.fillStyle=palette[i%2]
      ctx.beginPath()
      ctx.arc(x,y,radii[i],0,Math.PI*2)
      ctx.fill()
     }
    }
    if(radii[4]>=farthest+.5){
     // Keep the final solid field through loading, even on resize.
     renderer?.clear()
     ctx?.clearRect(0,0,w,h)
     canvas.style.backgroundColor=palette[0]
     resolve()
     return
    }
    renderer?.render(mesh,camera)
    id=requestAnimationFrame(frame)
   }
   id=requestAnimationFrame(frame)
  })
 }
 return {play,clear,dispose(){
  cancelAnimationFrame(id)
  window.removeEventListener('resize',resize)
  plane.dispose();material.dispose();renderer?.dispose()
 }}
}
