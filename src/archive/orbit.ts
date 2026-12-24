import {albums} from './albums'

export function mountOrbit(rack:HTMLElement,focus:(index:number)=>void){
 const covers=Array.from(rack.querySelectorAll<HTMLElement>('.sleeve'))
 const count=albums.length
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let radius=1,step=1,theta=0,target=0,velocity=0,drive=0
 let frame=0,last=0,center=0
 function paint(){
  const index=Math.round(-theta/step)
  const next=((index%count)+count)%count
  if(next!==center){center=next;focus(center)}
  covers.forEach((cover,i)=>{
   // Recycle only beyond the visible arc.
   const offset=(i+count*Math.round((index-i)/count))*step
   const angle=theta+offset
   const distance=Math.abs(angle/step)
   const scale=distance<1?1-distance/3:Math.max(.5,(5-distance)/6)
   const x=radius*Math.sin(angle),y=radius*(Math.cos(angle)-1)
   cover.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,0) scale(${scale})`
   cover.style.opacity=String(Math.min(1,Math.max(0,(2.38-distance)/.38)))
   cover.style.visibility=distance>=2.38?'hidden':'visible'
   cover.style.zIndex=String(5-Math.round(distance))
  })
 }
 function resize(){
  const box=rack.getBoundingClientRect()
  const pitch=Math.min(box.width*.246,box.height*1.18)
  radius=Math.max(box.top+box.height/2+24,pitch*6.1)
  const previous=step
  step=Math.asin(pitch/radius)
  theta*=step/previous
  target*=step/previous
  velocity*=step/previous
  paint()
 }
 function tick(now:number){
  frame=0
  const dt=Math.max(0,Math.min(.06,(now-last)/1000))
  last=now
  if(drive){
   const speed=drive*step
   const delta=velocity-speed
   velocity=speed+delta*Math.exp(-18*dt)
   theta+=speed*dt+(speed-velocity+delta)/18
   target=Math.round(theta/step)*step
  }else{
   // Critically damped snap, retaining angular velocity on release.
   const k=24,decay=Math.exp(-k*dt),error=theta-target
   const slope=velocity+k*error
   theta=target+(error+slope*dt)*decay
   velocity=(velocity-k*slope*dt)*decay
   if(reduced.matches||Math.abs(theta-target)+Math.abs(velocity)<step*.002){
    theta=target;velocity=0
   }
  }
  paint()
  if(drive||velocity||theta!==target)frame=requestAnimationFrame(tick)
 }
 function wake(){
  if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 const observer=new ResizeObserver(resize)
 observer.observe(rack);resize()
 return {
  hover(x:number){
   const side=Math.max(0,Math.abs(x)-rack.clientHeight/2)
   const speed=side?-Math.sign(x)*(2+Math.min(5,side/rack.clientHeight*2.6)):0
   if(speed===drive)return
   drive=speed
   target=Math.round(theta/step)*step
   wake()
  },
  move(d:number){
   drive=0
   target-=d*step
   wake()
  },
  align(i:number){
   drive=0
   target=-(i+count*Math.round((-theta/step-i)/count))*step
   wake()
  },
  stop(){observer.disconnect();cancelAnimationFrame(frame)}
 }
}
