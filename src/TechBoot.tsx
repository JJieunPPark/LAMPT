import {useTranslation} from 'react-i18next'
import './techBoot.css'

const title='Technologies'
export function TechBoot(){
 const {t}=useTranslation()
 return <div className="tech-boot" role="status" aria-label={t('loading')}>
  <canvas/>
  <div className="boot-mask">
   <div aria-hidden="true">LAMPT</div>
  </div>
  <div className="boot-type" aria-hidden="true"><code/></div>
 </div>
}

const clamp=(v:number)=>Math.min(1,Math.max(0,v))
function hexField(canvas:HTMLCanvasElement,x:number,y:number){
 const w=canvas.clientWidth,h=canvas.clientHeight
 const ratio=Math.min(2,devicePixelRatio)
 canvas.width=Math.round(w*ratio)
 canvas.height=Math.round(h*ratio)
 const ctx=canvas.getContext('2d')!
 const r=Math.min(54,Math.max(23,Math.max(w,h)/33))
 const pitch=Math.sqrt(3)*r
 const hex=new Path2D()
 for(let i=0;i<6;i++)hex.lineTo(Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3))
 hex.closePath()
 const tiles:{left:number,top:number,distance:number}[]=[]
 let far=0
 for(let col=Math.floor(-x/(1.5*r))-1;col<=Math.ceil((w-x)/(1.5*r))+1;col++){
  const left=x+col*1.5*r
  const first=y+(col%2)*pitch/2
  for(let row=Math.floor(-first/pitch);row<=Math.ceil((h-first)/pitch);row++){
   const top=first+row*pitch
   const distance=Math.hypot(left-x,top-y)
   far=Math.max(far,distance)
   tiles.push({left,top,distance})
  }
 }
 return (t:number)=>{
  ctx.resetTransform()
  ctx.clearRect(0,0,canvas.width,canvas.height)
  for(const tile of tiles){
   const age=t-1.2*tile.distance/far
   if(age<=0)continue
   const u=clamp(age/.3)
   const size=(r+1)*ratio*u*u*(3-2*u)
   ctx.setTransform(size,0,0,size,tile.left*ratio,tile.top*ratio)
   ctx.fillStyle='#191919'
   ctx.fill(hex)
   ctx.globalAlpha=1-clamp((age-.15)/.4)
   ctx.fillStyle=age<.16?'#bdbdbd':'#777'
   ctx.fill(hex)
   ctx.globalAlpha=1
   ctx.strokeStyle='#383838'
   ctx.lineWidth=1/(r+1)
   ctx.stroke(hex)
  }
 }
}

export function playBoot(root:HTMLElement,x:number,y:number,reduced:boolean){
 const canvas=root.querySelector('canvas')!
 const mask=root.querySelector<HTMLElement>('.boot-mask')!
 const logo=mask.querySelector('div')!
 const type=root.querySelector<HTMLElement>('.boot-type')!
 const code=root.querySelector('code')!
 const typingEnd=4.5
 const fadeDuration=.22
 const hold=2
 const fadeStart=typingEnd+hold
 const start=performance.now()
 root.style.opacity='1'
 root.style.visibility='visible'
 const draw=reduced?null:hexField(canvas,x,y)
 return new Promise<void>(resolve=>{
  function frame(){
   const t=reduced?fadeStart+fadeDuration:(performance.now()-start)/1000
   root.style.backgroundColor=t>=1.5?'#101010':'transparent'
   if(t<1.5)draw?.(t)
   canvas.style.opacity=String(clamp((2-t)/.5))
   mask.hidden=t<2||t>=3.2
   const slide=clamp((t-2.7)/.5)
   logo.style.transform='translateY('+(-100*slide*slide*(3-2*slide))+'%)'
   type.hidden=t<3.2
   const length=t<3.2?0:t>=typingEnd?title.length:1+Math.floor((t-3.2)/1.3*(title.length-1))
   if(code.textContent?.length!==length)code.textContent=title.slice(0,length)
   const fade=clamp((t-fadeStart)/fadeDuration)
   type.style.opacity=String(1-fade*fade*(3-2*fade))
   if(t<fadeStart+fadeDuration)requestAnimationFrame(frame)
   else resolve()
  }
  frame()
 })
}
