import {useTranslation} from 'react-i18next'
import {asset} from './asset'
import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {Arrow,External,Fields,swipe} from './archive/Common'
import {albums} from './archive/albums'
import {prepareDeck,type Phase} from './archive/deck'
import {mountOrbit} from './archive/orbit'
import './archive/record.css'

type Engine=Awaited<ReturnType<typeof prepareDeck>>
export default function Sounds(){
 const {t}=useTranslation()
 const canvas=useRef<HTMLCanvasElement>(null)
 const deck=useRef<ReturnType<Engine['mount']>|null>(null)
 const [phase,change]=useState<Phase>('Idle')
 const [center,focus]=useState(0),[selected,select]=useState<number|null>(null)
 const [record,load]=useState<number|null>(null),[track,setTrack]=useState(0)
 const [ready,setReady]=useState(false)

 const finger=useRef<{x:number,y:number}|null>(null)
 const lastTouch=useRef(-Infinity)
 const rack=useRef<HTMLDivElement>(null)
 const orbit=useRef<ReturnType<typeof mountOrbit>|null>(null)
 useEffect(()=>{
  orbit.current=mountOrbit(rack.current!,focus)
  return ()=>orbit.current?.stop()
 },[])
 const audio=useRef<HTMLAudioElement>(null)
 useEffect(()=>{
  const element=audio.current
  return ()=>{if(element){element.pause();element.removeAttribute('src');element.load()}}
 },[record,track,selected,phase])
 const playing=phase==='Playing'
 const local=(key:string,i:number)=>t(key,{n:String(i+1).padStart(2,'0'),defaultValue:key})
 const chosen=albums[selected??center],song=chosen.tracks[track]
 const source=song?.audio||chosen.audio
 useEffect(()=>{
  let dead=false,engine:Engine|undefined
  prepareDeck().then(scene=>{
   if(dead){scene.dispose();return}
   engine=scene
   deck.current=scene.mount(canvas.current!,(s,i)=>{change(s);load(i)})
   setReady(true)
  }).catch(()=>{if(!dead)console.error('Turntable unavailable')})
  return ()=>{dead=true;deck.current?.stop();deck.current=null;engine?.dispose()}
 },[])
 function browse(d:number){orbit.current?.move(d)}
 function pick(i:number){
  orbit.current?.align(i)
  if(!ready||selected===i)return
  audio.current?.pause()
  select(i);setTrack(0)
  deck.current?.request(i)
 }
 function hoverSide(e:PointerEvent<HTMLDivElement>){
  if(e.pointerType!=='mouse')return
  const box=e.currentTarget.getBoundingClientRect()
  orbit.current?.hover(e.clientX-box.left-box.width/2)
 }
 return <div className="archive records" data-phase={phase}>
  <div className="record-book">
   <div className="machine">
    <canvas className="deck" ref={canvas} aria-label={t('deck')}/>
    <div className="rack" ref={rack} onPointerMove={hoverSide} onPointerLeave={()=>orbit.current?.hover(0)} {...swipe(browse)}>

     {albums.map((album,i)=>{
      const d=i-center-Math.round((i-center)/albums.length)*albums.length
      return <button key={album.id} data-album={i} className={'sleeve '+(d===0?'middle':'')} aria-label={t(d?'browse':'load',{title:local(album.title,i)})}
       tabIndex={d?-1:0}
       onPointerDown={e=>{if(e.pointerType==="touch")finger.current={x:e.clientX,y:e.clientY}}}
       onPointerCancel={()=>{finger.current=null}}
       onPointerUp={e=>{
        if(e.pointerType!=="touch"||!finger.current)return
        lastTouch.current=e.timeStamp
        const {x,y}=finger.current
        finger.current=null
        if(Math.hypot(e.clientX-x,e.clientY-y)<10)d?orbit.current?.align(i):pick(i)
       }}
       onClick={e=>{if(!e.detail||e.timeStamp-lastTouch.current>500)d?orbit.current?.align(i):pick(i)}}>
       <img src={asset(album.cover)} alt="" draggable={false}/>
      </button>
     })}
    </div>
    <div className="rack-nav">
     <Arrow d={-1} move={browse}/>
     <Arrow d={1} move={browse}/>
    </div>
    <div className="equipment">
     <div className="slot">
      {playing&&<div className="floating" aria-hidden="true">{['♪','♫','♪','♩','♫'].map((note,i)=><span key={i} style={{left:(20+i*14)+'%',animationDelay:-i*1.17+'s',animationDuration:3+i*.46+'s',fontSize:16+i*2}}>{note}</span>)}</div>}
     </div>
     <div className="record-info">
      <Fields items={{Artist:chosen.artist,Composer:chosen.composer,Year:chosen.year,...(chosen.genre?{Genre:chosen.genre}:{}),...(chosen.game?{Game:chosen.game}:{}),Contributors:chosen.contributors,Assets:local(chosen.assets,selected??center),Licenses:chosen.licenses,Sources:chosen.sources}}/>
      <External url={chosen.spotify}>Spotify ↗</External>
      <External url={chosen.youtube}>YouTube ↗</External>
     </div>
     <Fields items={{Description:chosen.description,Intent:chosen.intent,Concept:chosen.concept,Software:chosen.software,Instruments:chosen.instruments,Plugins:chosen.plugins}}/>
    </div>
   </div>
   <div className="now">
    <div className="controls">
     {selected!==null&&chosen.tracks.length>1&&<select aria-label={t('track')} value={track} onChange={e=>setTrack(+e.target.value)}>{chosen.tracks.map((t,i)=><option value={i} key={i}>{local(t.title,i)}</option>)}</select>}
     {playing&&record===selected&&source&&<audio ref={audio} key={selected+"-"+track+"-"+source} controls preload="none" src={asset(source)}/>}
    </div>
    <div className="model-credit"><External url="https://sketchfab.com/3d-models/turntable-9ad2eae3ce4742fba4f589f65921113b">{t('turntable')}</External> {t('by')} <External url="https://sketchfab.com/jesahel-benoist">Jésahel</External> — <External url="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</External>
     <div>{t('playback')} · <a href={asset('credits.txt')} target="_blank" rel="noopener noreferrer">{t('details')}</a></div>
    </div>
   </div>
  </div>
 </div>
}


