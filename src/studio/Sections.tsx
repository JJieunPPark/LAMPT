import {ConsoleAction} from '../ConsoleAction'
import {asset} from '../asset'
import {useLayoutEffect,useRef} from 'react'
import {studio,technology,art,type Entry} from './content'
import Posters from './Posters'
import AmbientHoneycomb from './AmbientHoneycomb'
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
 const command=<>{'> ./enter_technologies'}<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none">
  <path d="M3 12h17m-7-7 7 7-7 7"/>
 </svg></>
 return <section tabIndex={-1} className="panel terminal console-theme" id="Technologies">
  <AmbientHoneycomb/>
  <div className="termBar">LAMPT / research <span>01 &nbsp; / &nbsp; 03</span></div>
  <h2>Technologies</h2>
  <div className="console">
   <div>
    <code>$ cat about.txt</code>
    <pre>{technology.about}</pre>
   </div>
   <div>
    <code>$ tree ./research</code>
    <pre>{technology.research}</pre>
   </div>
  </div>
  <div className="command-row">
   <ConsoleAction className="command" onClick={e=>enter('Technologies',e)}>{command}</ConsoleAction>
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


