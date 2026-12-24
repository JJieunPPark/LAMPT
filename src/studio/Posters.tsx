import {memo,useEffect,useRef} from 'react'
import * as T from 'three'
import {brand} from '../themes'
import fragmentShader from './print.frag?raw'

const palette=[brand.red,brand.yellow,brand.blue,brand.magenta,brand.cyan,brand.green]
// x, y, width, height (percent), rotation
const desktop=[
 [4,19,24,41,12],[21,9,21,30,-9],[41,1,20,26,6],[59,3,19,26,-8],[78,8,24,31,7],[96,23,22,42,-14],
 [6,50,26,39,-9],[96,53,28,34,13],[18,68,18,33,13],[84,69,17,36,-8],
 [3,91,27,37,-12],[25,98,26,31,-5],[47,98,21,26,9],[65,101,21,30,-8],[87,96,28,32,13],
 [20,32,15,25,-7],[81,30,14,22,9],[100,80,17,23,6]
]
const portrait=[
 [3,16,45,23,11],[39,13,37,24,-7],[69,9,33,25,9],[96,16,32,24,-11],
 [0,36,23,26,-8],[101,40,23,22,8],[0,57,20,25,9],[101,62,25,27,-9],
 [3,80,27,25,-13],[94,83,36,28,7],[21,97,41,32,6],[55,94,41,23,-6],[80,102,36,24,10]
]
export default memo(function Posters(){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const canvas=ref.current!
  let renderer:T.WebGLRenderer|undefined
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,2),scene=new T.Scene()
  camera.position.z=1
  const time={value:0},mouse={value:new T.Vector2()}
  const geometry=new T.PlaneGeometry()
  const material=new T.ShaderMaterial({
   depthTest:false,depthWrite:false,
   uniforms:{time,mouse,id:{value:0},inks:{value:palette.map(c=>new T.Color(c).convertLinearToSRGB())}},
   vertexShader:'varying vec2 paper; void main(){paper=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader
  })
  const pages=desktop.map((_,i)=>{
   const mesh=new T.Mesh(geometry,material)
   mesh.renderOrder=i
   mesh.onBeforeRender=()=>{material.uniforms.id.value=i;material.uniformsNeedUpdate=true}
   scene.add(mesh)
   return mesh
  })
  let frame=0,last=0,visible=false
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function draw(now:number){
   if(!visible||!renderer)return
   if(last)time.value+=Math.min(.1,(now-last)/1000)
   last=now
   renderer.render(scene,camera)
   if(!reduced.matches)frame=requestAnimationFrame(draw)
  }
  function resize(){
   if(!renderer)return
   const w=canvas.clientWidth,h=canvas.clientHeight,layout=w<h?portrait:desktop
   renderer.setPixelRatio(Math.min(devicePixelRatio,w<800?1:1.4))
   renderer.setSize(w,h,false)
   camera.right=w;camera.top=h;camera.left=camera.bottom=0;camera.updateProjectionMatrix()
   pages.forEach((mesh,i)=>{
    mesh.visible=!!layout[i]
    if(!mesh.visible)return
    const [x,y,width,height,deg]=layout[i]
    mesh.position.set(x*w/100,(1-y/100)*h,0)
    mesh.scale.set(w*width/100,h*height/100,1)
    mesh.rotation.z=deg*Math.PI/180
   })
   if(visible)renderer.render(scene,camera)
  }
  let intersecting=false
  const feed=canvas.closest(".feed")!
  function sync(){
   visible=intersecting&&!feed.hasAttribute("inert")
   cancelAnimationFrame(frame)
   if(!visible)return
   renderer??=new T.WebGLRenderer({canvas,alpha:true,depth:false})
   resize();last=0;frame=requestAnimationFrame(draw)
  }
  const observer=new IntersectionObserver(([entry])=>{intersecting=entry.isIntersecting;sync()})
  const changes=new MutationObserver(sync)
  changes.observe(feed,{attributes:true,attributeFilter:["inert"]})
  reduced.addEventListener("change",sync)
  const ro=new ResizeObserver(resize)
  ro.observe(canvas);observer.observe(canvas)
  function aim(e:PointerEvent){
   if(visible&&!reduced.matches)mouse.value.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
  }
  window.addEventListener('pointermove',aim,{passive:true})
  return ()=>{window.removeEventListener('pointermove',aim);changes.disconnect();reduced.removeEventListener("change",sync);ro.disconnect();observer.disconnect();cancelAnimationFrame(frame);material.dispose();geometry.dispose();renderer?.dispose()}
 },[])
 return <canvas ref={ref} aria-hidden="true" className="posters"/>
})

