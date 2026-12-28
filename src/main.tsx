import {useTranslation} from 'react-i18next'
import './i18n'
import {LanguagePicker} from './LanguagePicker'
import {motion,seconds} from './motion'
import {useEffect,useState,useRef,type ComponentType,type MouseEvent} from 'react'
import {createRoot} from 'react-dom/client'
import gsap from 'gsap'
import '@fontsource-variable/manrope'
import './style.css'
import './studio/studio.css'
import {About,Technologies,Arts} from './studio/Sections'
import Sounds from './studio/Sounds'
import StudioFooter from './studio/StudioFooter'
import {brand,themes,divisions,type Division} from './themes'
import Logo from './Logo'
import HeroLogo from './HeroLogo'
import {TechBoot,playBoot} from './TechBoot'
import {createRipple} from './ripple'

document.documentElement.style.setProperty('--muted',brand.muted)
document.documentElement.style.setProperty('--white',brand.white)
gsap.defaults({ease:'sine.inOut'})
document.documentElement.style.setProperty('--duration',seconds(1)+'s')
document.documentElement.style.setProperty('--hover',motion.hoverMs+'ms')
document.documentElement.style.setProperty('--menu',motion.menuMs+'ms')
for(const [key,value] of Object.entries(brand))document.documentElement.style.setProperty('--'+key,value)
function Clock(){
 const {t}=useTranslation()
 const [now,set]=useState(new Date())
 useEffect(()=>{const timer=setInterval(()=>set(new Date()),1000);return ()=>clearInterval(timer)},[])
 return <small><b/>{t('seoul')} &nbsp; {now.toLocaleTimeString('en-GB',{timeZone:'Asia/Seoul'})}</small>
}
function App(){
 const {t}=useTranslation()
 const [active,set]=useState<Division|null>(null)
 const [Page,show]=useState<ComponentType|null>(null)
 const [busy,lock]=useState(false), guard=useRef(false)
 const [error,fail]=useState(false)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const [hidden,hide]=useState(false)
 const [paused,pause]=useState(reduced)
 const canvas=useRef<HTMLCanvasElement>(null)
 const spot=useRef<HTMLDivElement>(null)
 const waves=useRef<ReturnType<typeof createRipple>|null>(null)
 useEffect(()=>{
  const effect=reduced?null:createRipple(canvas.current!)
  waves.current=effect
  return ()=>effect?.dispose()
 },[reduced])
 function point(x:number,y:number){
  if(spot.current)spot.current.style.transform='translate3d('+x+'px,'+y+'px,0)'
 }
 const feed=useRef<HTMLDivElement>(null)
 const [current,select]=useState('Hero')
 const [onScreen,visible]=useState(true)
 const previous=useRef<HTMLElement|null>(null)
 useEffect(()=>{
  const root=feed.current!
  const panels=Array.from(root.children).filter(panel=>panel.id)
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    entry.target.classList.toggle('in-view',entry.isIntersecting)
    if(entry.target.id==='Hero')visible(entry.isIntersecting)
    if(!entry.isIntersecting)entry.target.querySelectorAll('video,audio').forEach(el=>(el as HTMLMediaElement).pause())
   }
  },{root})
  panels.forEach(p=>observer.observe(p))
  let last='Hero'
  function update(){
   const id=panels.find(p=>p.getBoundingClientRect().bottom>root.clientHeight*.42)?.id||'Sounds'
   if(id!==last){last=id;select(id)}
   root.parentElement!.classList.toggle('scrolled',root.scrollTop>12)
  }
  update()
  root.addEventListener('scroll',update,{passive:true})
  window.addEventListener('resize',update)
  return ()=>{observer.disconnect();root.removeEventListener('scroll',update);window.removeEventListener('resize',update)}
 },[])
 async function go(id:string){
  if(guard.current)return
  if(Page)await home(false)
  set(null)
  const destination=document.getElementById(id)!
  destination.focus({preventScroll:true})
  feed.current!.scrollTo({top:destination.offsetTop,behavior:reduced?'instant':'smooth'})
 }
 async function enter(d:Division,e:MouseEvent<HTMLElement>){
  if(guard.current)return
  guard.current=true;lock(true);set(d);fail(false)
  previous.current=e.currentTarget
  const rect=e.currentTarget.getBoundingClientRect()
  const [x,y]=e.detail?[e.clientX,e.clientY]:[rect.x+rect.width/2,rect.y+rect.height/2]
  point(x,y)
  feed.current!.scrollTo({top:feed.current!.scrollTop,behavior:'instant'})
  if(d==='Technologies'){
   const boot=document.querySelector<HTMLElement>('.tech-boot')!
   try{
    const [mod]=await Promise.all([themes.Technologies.load().catch(()=>null),playBoot(boot,x,y,reduced)])
    if(!mod)throw Error("Technologies failed to load")
    gsap.set('.feed',{autoAlpha:0})
    hide(true)
    show(()=>mod.default)
    gsap.set('.page',{autoAlpha:1})
    if(!reduced)await gsap.to(boot,{opacity:0,duration:.28,ease:'sine.inOut'})
   }catch{
    fail(true);set(null)
   }finally{
    boot.style.visibility='hidden'
    guard.current=false;lock(false)
   }
   return
  }
  gsap.set(canvas.current,{opacity:1})
  const covered=waves.current?.play(x,y,[themes[d].color,themes[d].alternate])
  await gsap.timeline().timeScale(reduced?5:motion.speed)
   .to('.feed',{autoAlpha:0,duration:.56,onComplete:()=>hide(true)})
  await covered
  const rate=reduced?5:motion.speed
  const delay=reduced?0:.6*rate
  await gsap.timeline().timeScale(rate)
   .set('.loading',{autoAlpha:1})
   .fromTo('.intro-brand',{opacity:0},{opacity:1,duration:.48},0)
   .fromTo('.intro-division, .loading .track',{opacity:0,y:reduced?0:16},{opacity:1,y:0,duration:.48},delay)
  try{
   const mod=await themes[d].load()

   await gsap.to('.loading',{autoAlpha:0,duration:seconds(.24)})
   show(()=>mod.default)
   gsap.to(canvas.current,{opacity:0,duration:seconds(.4)})
   await gsap.fromTo('.page',{autoAlpha:0},{autoAlpha:1,duration:seconds(.4)})
   waves.current?.clear()
  }catch{
   waves.current?.clear()
   show(null);hide(false);fail(true);set(null)
   gsap.set('.loading',{autoAlpha:0})
   gsap.set('.feed',{autoAlpha:1})
  }finally{guard.current=false;lock(false)}
 }
 async function home(restore=true){
  if(!Page||guard.current)return
  guard.current=true;lock(true)
  await gsap.to('.page',{autoAlpha:0,duration:seconds(.26)})
  hide(false);show(null);set(null)
  await gsap.to('.feed',{autoAlpha:1,duration:seconds(.45)})
  if(restore)requestAnimationFrame(()=>previous.current?.focus({preventScroll:true}))
  guard.current=false;lock(false)
 }
 return <main data-neutral={!active} data-page={!!Page} aria-busy={busy} style={{color:active&&hidden?themes[active].ink:brand.ink}} onPointerMove={e=>{if(active&&!Page&&!guard.current)point(e.clientX,e.clientY)}}>
  <div className="wash" style={{opacity:active?1:0}}>
   <div ref={spot} className="spot" style={{transitionDuration:motion.followMs+"ms"}}>
    {divisions.map(d=><div className="wash" key={d} style={{
     opacity:active===d?1:0,
     background:"radial-gradient(circle hypot(100vw,100vh) at 33.333% 33.333%, "+themes[d].alternate+", "+themes[d].color+" 65%)"
    }}/>)}
   </div>
  </div>
  <header><button className="logo" onClick={()=>Page?home():go('Hero')} disabled={busy} aria-label={t('home')}><Logo/></button>
   <nav className="top-nav" aria-label={t('main')}>
    <button disabled={busy} aria-current={!Page&&current==='About'?'location':undefined} onClick={()=>go('About')}>{t('about')}</button>
    {divisions.map(d=><button key={d} disabled={busy} aria-current={(Page?active:current)===d?'location':undefined}
     onClick={()=>go(d)}>{d==='Technologies'?'Tech':d}</button>)}
   </nav>
   <div className="header-tools"><Clock/><LanguagePicker/></div></header>
  <div className="feed" ref={feed} inert={busy||!!Page}>
  <div className="home" id="Hero" tabIndex={-1}>
   <HeroLogo active={active} paused={paused||hidden||!onScreen}/>
   <nav aria-label={t('divisions')} className="division-index">
   {divisions.map((d,i)=><button key={d} className={active===d?'current':''}
    onPointerEnter={e=>{if(!guard.current&&e.pointerType==='mouse'){point(e.clientX,e.clientY);set(d)}}}
    onPointerLeave={()=>{if(!guard.current)set(null)}}
    onFocus={e=>{if(e.target.matches(':focus-visible'))set(d)}} onBlur={()=>{if(!guard.current)set(null)}}
    onClick={()=>go(d)}>
     <span className="division-number">0{i+1}</span>
     <span className="division-name">{d}</span>
     <span className="division-swatch" aria-hidden="true" style={{backgroundColor:themes[d].alternate}}/>
     <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 20 20 4M5 4h15v15"/>
     </svg>
    </button>)}
   </nav>
   <footer><small>{t(error?'retry':'choose')} <em>↗</em></small>
   <button className="pause" aria-label={t(paused?'play':'pause')} onClick={()=>pause(!paused)}>{paused?'▶':<strong/>}</button></footer>
  </div>
  <About/>
  <Technologies enter={enter}/>
  <Arts enter={enter}/>
  <Sounds enter={enter}/>
  <StudioFooter/>
  </div>
  <TechBoot/>
  <canvas ref={canvas} className="waves"/>
  <section className="loading" style={{color:active?themes[active].ink:brand.ink}} role="status">
   <div className="intro-brand">{busy&&'LAMPT'}</div>
   <div className="intro-division">{busy&&active}</div>
   <div className="track" aria-hidden="true"/>
  </section>
  <section className="page" style={{color:brand.black}}>{Page&&<Page/>}</section>
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>)










