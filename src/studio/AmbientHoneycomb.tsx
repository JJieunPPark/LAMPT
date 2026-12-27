import {useEffect,useRef} from 'react'

type Tile={path:Path2D,phase:number,rate:number,alpha:number}
const tau=2*Math.PI

function pattern(canvas:HTMLCanvasElement,bar:HTMLElement,entry:HTMLElement){
 const box=canvas.getBoundingClientRect(),w=box.width,h=box.height
 const first=bar.getBoundingClientRect(),last=entry.getBoundingClientRect()
 const margin=Math.min(first.left-box.left,box.right-first.right)
 const gap=Math.min(w<740?6:24,margin*.18)
 const compact=margin<w*.09 && w>560
 const columns=Math.ceil(w/(1.5*Math.max(15,Math.min(42,w/42))))
 const inset=compact?1.03:-.3
 const r=w/(1.5*columns+2*inset),pitch=Math.sqrt(3)*r
 const tiles:Tile[]=[]
 // A stable seed keeps the same layout when reopening the section.
 let seed=467
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 for(let col=0;col<=columns;col++){
  const x=(col*1.5+inset)*r
  let previous=false
  for(let row=0;row*pitch<h+pitch;row++){
   const y=(row-(col%2)*.5)*pitch
   // Bias the next cell toward a short cluster, with 25% long-run occupancy.
   previous=random()<(previous ? .43 : .19)
   if(!previous)continue
   if(x+r>=first.left-box.left-gap && x-r<=first.right-box.left+gap &&
      y+pitch/2>=first.top-box.top-gap && y-pitch/2<=last.bottom-box.top+gap)continue
   const distance=Math.max(0,Math.min(x/w,1-x/w,y/h,1-y/h))
   if(distance>=.28)continue
   const path=new Path2D()
   for(let j=0;j<6;j++)path.lineTo(x+r*Math.cos(j*tau/6),y+r*Math.sin(j*tau/6))
   path.closePath()
   tiles.push({path,phase:random()*tau,rate:tau/(6+6*random()),alpha:.36*(1-distance/.28)})
  }
 }
 return tiles
}

export default function AmbientHoneycomb(){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const canvas=ref.current!,panel=canvas.parentElement!
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const bar=canvas.nextElementSibling as HTMLElement
  const entry=panel.lastElementChild as HTMLElement
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let tiles:Tile[]=[],visible=false,frame=0,last=0,time=0,dirty=true
  function draw(){
   if(dirty){
    const scale=Math.min(devicePixelRatio,2)
    canvas.width=Math.round(canvas.clientWidth*scale)
    canvas.height=Math.round(canvas.clientHeight*scale)
    ctx!.setTransform(scale,0,0,scale,0,0)
    ctx!.strokeStyle='#888'
    ctx!.lineWidth=1
    tiles=pattern(canvas,bar,entry)
    dirty=false
   }
   ctx!.clearRect(0,0,canvas.width,canvas.height)
   for(const tile of tiles){
    ctx!.globalAlpha=tile.alpha*(1-Math.cos(tile.phase+tile.rate*time))*.5
    ctx!.stroke(tile.path)
   }
  }
  function tick(now:number){
   if(now-last>=1000/24){
    time+=(now-last)/1000
    last=now
    draw()
   }
   frame=requestAnimationFrame(tick)
  }
  function sync(){
   cancelAnimationFrame(frame)
   if(!visible||document.hidden||panel.closest('[inert]'))return
   last=performance.now()
   draw()
   if(!reduced.matches)frame=requestAnimationFrame(tick)
  }
  // Edge contact alone counts as intersecting even when no pixels are visible.
  const intersection=new IntersectionObserver(([item])=>{
   visible=item.intersectionRatio>=.001
   sync()
  },{threshold:.001})
  intersection.observe(panel)
  const resize=new ResizeObserver(()=>{dirty=true;sync()})
  for(const el of panel.children)resize.observe(el)
  const state=new MutationObserver(sync)
  state.observe(panel.parentElement!,{attributes:true,attributeFilter:['inert']})
  document.addEventListener('visibilitychange',sync)
  reduced.addEventListener('change',sync)
  return ()=>{
   cancelAnimationFrame(frame)
   intersection.disconnect();resize.disconnect();state.disconnect()
   document.removeEventListener('visibilitychange',sync)
   reduced.removeEventListener('change',sync)
  }
 },[])
 return <canvas ref={ref} className="ambient-honeycomb" aria-hidden="true"/>
}
