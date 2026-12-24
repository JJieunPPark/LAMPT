import {asset} from '../asset'
import {useLayoutEffect,useRef} from 'react'
import {studio,technology,art,type Entry} from './content'
import Posters from './Posters'
import {brand} from '../themes'
export function Links({items}:{items:Record<string,string>}){
 return <div className="social">{Object.entries(items).map(([name,url])=>url?
 <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name} ↗</a>:
 <span key={name} aria-disabled="true">{name}</span>)}</div>
}
export function About(){
 const panel=useRef<HTMLElement>(null)
 useLayoutEffect(()=>{
  const element=panel.current!
  const header=element.closest('main')!.querySelector('header')!
  const nav=header.querySelector('nav')!
  function measure(){
   const bottom=Math.max(header.getBoundingClientRect().bottom,nav.getBoundingClientRect().bottom)
   element.style.setProperty('--nav-height',Math.ceil(bottom)+'px')
  }
  const observer=new ResizeObserver(measure)
  observer.observe(header);observer.observe(nav)
  window.addEventListener('resize',measure)
  measure()
  return ()=>{observer.disconnect();window.removeEventListener('resize',measure)}
 },[])
 return <section ref={panel} tabIndex={-1} id="About" className="panel editorial">
  <div className="about-layout">
   <h2>LAMPT</h2>
   <div className="spread">
    <div className="copy">
     <div>{studio.paragraphs.map((text,i)=><p key={i}>{text}</p>)}</div>
     <Links items={studio.links}/>
    </div>
    {studio.youtubeId?
     <iframe title="LAMPT Studio showreel" loading="lazy" allowFullScreen src={'https://www.youtube-nocookie.com/embed/'+studio.youtubeId}/>:
     studio.video?<video src={asset(studio.video)} controls preload="none"/>:
     <div className="reel"><div>///</div><small>Studio showreel · Coming soon</small></div>}
   </div>
  </div>
 </section>
}
export function Technologies({enter}:Entry){
 const command='> ./enter_technologies'
 return <section tabIndex={-1} className="panel terminal" id="Technologies">
  <div className="termBar">LAMPT / research <span>01 &nbsp; / &nbsp; 03</span></div>
  <h2>Technologies</h2>
  <div className="console">
   <div><small>~ / boot sequence · simulation</small>
    {['kernel / graphics','render / shaders','engine / runtime','tools / technical-art','research / operating-systems'].map((name,i)=>
    <div className="log" key={name} style={{animationDelay:i*.24+'s'}}><span>[ 0x{(i*4096).toString(16).padStart(5,'0')} ]</span> {name}</div>)}
   </div>
   <div><small># Development focus</small>
    <p className="research-line">{technology.goal||'Systems, rendering and creative tools'}</p>
    {technology.fields.map((name,i)=><div className="field" key={name}><span>0{i+1}</span>{name}</div>)}
    <small># Projects</small>
    {technology.projects.length?technology.projects.map(p=><a key={p.name} href={p.url}>{p.name}</a>):<p>Project notes forthcoming</p>}
   </div>
  </div>
  <div className="command-row">
   <button className="command" onClick={e=>enter('Technologies',e)}>
    <span>{command}</span>
    <span aria-hidden="true">{command}</span>
   </button>
  </div>
 </section>
}
export function Arts({enter}:Entry){
 return <section tabIndex={-1} id="Arts" className="panel prints">
  <Posters/>
  <div className="printCopy">
   <div className="eyebrow">LAMPT / Visual Arts</div>
   <h2>Arts</h2>
   <p>Artist / Designer &nbsp; <strong>{art.designer}</strong></p>
   <p className="art-goal">{art.goal||'Illustration & visual storytelling'}</p>
   <div className="fields">{art.fields.map(x=><div key={x}>{x}</div>)}</div>
   <button className="strip" onClick={e=>enter('Arts',e)}>
    <div>{[brand.red,brand.yellow,brand.green,brand.magenta,brand.blue,brand.cyan].map(c=><span key={c} style={{background:c}}/>)}</div>
    Enter Arts ↗
   </button>
  </div>
 </section>
}


