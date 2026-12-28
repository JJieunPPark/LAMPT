import {useTranslation} from 'react-i18next'
import {asset} from '../asset'
import {music,type Entry} from './content'

import './manuscript.css'
import './soundType.css'

// Decorative pen studies. No playback or score data.
const treble='M4 26 C-28 16 -10 -21 12 -12 C41 -1 25 42 -6 36 C-41 30 -42 -7 -13 -32 C19 -60 19 -79 10 -90 C-14 -73 3 -10 13 39 Q18 73 -7 66 C-20 62 -16 47 -7 50'
const bass='M-22 -12 C-28 -43 23 -55 15 -17 Q11 11 -30 31'
const quaver='M-1 0 Q12 -4 10 -11 C7 -19 -17 -8 -12 1 Q-9 6 -1 0 M9 -9 L11 -65 Q14 -54 29 -45 Q41 -34 25 -21 Q34 -36 10 -46'
const rest='M-8 -40 L8 -18 L-6 -1 L9 14 Q-16 5 -4 32 Q-29 4 -4 6 L-15 -7 L1 -25 Z'
const sweep='M-67 22 C-22 -10 31 -12 76 3 C31 -7 -18 -7 -67 22'
const flourish='M-91 10 C-45 8 11 -50 30 -31 C45 -14 -49 19 -29 30 C-11 41 55 -14 94 -18 M-51 21 Q-6 -6 41 -7'
function Staff(){
 return <svg className="staves" preserveAspectRatio="none" viewBox="0 0 1200 240" aria-hidden="true">
  <defs>
   <filter id="ink-grain" x="-5%" y="-12%" width="110%" height="124%" colorInterpolationFilters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".22 .54" numOctaves="2" seed="17" result="rough"/>
    <feDisplacementMap in="SourceGraphic" in2="rough" scale="1.55" xChannelSelector="R" yChannelSelector="G"/>
   </filter>
   <g id="penTreble">
    <path d={treble} stroke="currentColor" fill="none" strokeWidth="2.5"/>
    <path d="M4 26 C-38 10 -3 -36 21 -7 C3 -15 -17 5 4 26 M-26 24 Q-58 -6 -9 -44 Q25 -74 10 -90 Q32 -66 -9 -29 Q-37 -3 -26 24"/>
    <circle cx="-9" cy="56" r="7"/>
   </g>
   <g id="penBass">
    <path d={bass} fill="none" stroke="currentColor" strokeWidth="2.2"/>
    <path d="M-13 -36 Q28 -55 18 -12 Q14 16 -30 31 Q15 5 5 -29 Q0 -43 -13 -36"/>
    <circle cx="-16" cy="-17" r="8"/><circle cx="30" cy="-28" r="3.6"/><circle cx="29" cy="-9" r="3.8"/>
   </g>
   <g id="inkNote"><path d={quaver} stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></g>
  </defs>
  <g filter="url(#ink-grain)">
   {[0,1,2,3,4].map(i=><g key={i} transform={'translate(0 '+i*16+')'}>
    <path className="pen-line" pathLength="1" style={{animationDelay:i*.14+'s',strokeWidth:1+i%3*.19}} d="M-20 76 C170 60 270 108 444 94 S750 68 881 79 S1105 101 1220 77"/>
    <path className="pen-line nib" pathLength="1" style={{animationDelay:i*.14+'s'}} d="M-20 76 C170 60 270 108 444 94 S750 68 881 79 S1105 101 1220 77"/>
   </g>)}
   <g className="pen-mark" transform="translate(114 116) rotate(-9)"><use href="#penTreble"/></g>
   <g className="pen-mark" transform="translate(215 153) rotate(6) scale(.84)"><use href="#inkNote"/></g>
   <g className="pen-mark" transform="translate(311 134) rotate(-7) scale(.8)"><path d={rest}/></g>
   <g className="pen-mark" transform="translate(352 61) rotate(-4)"><path d={sweep}/></g>
   <g className="pen-mark" transform="translate(870 126) rotate(7) scale(.66)"><path d={rest}/></g>
   <g className="pen-mark" transform="translate(970 125) rotate(3)"><use href="#penBass"/></g>
   <g className="pen-mark" transform="translate(1107 156) rotate(12) scale(.9)"><use href="#inkNote"/></g>
   <g className="pen-mark" transform="translate(1030 192) scale(.8)"><path d={flourish} stroke="currentColor" strokeWidth="1.4" fill="none"/></g>
  </g>
 </svg>
}
function Monogram(){
 return <svg className="monogram" aria-hidden="true" viewBox="0 0 300 155">
  <defs><g id="penCluster">
   <path d="M59 105 Q58 73 64 39 L155 19 L151 85 M64 44 L154 24" stroke="currentColor" strokeWidth="3" fill="none"/>
   <path d="M63 38 L156 17 L155 27 L63 49 Z"/>
   <ellipse cx="47" cy="107" rx="16" ry="9" transform="rotate(-26 47 107)"/>
   <ellipse cx="139" cy="86" rx="16" ry="9" transform="rotate(-23 139 86)"/>
   <use href="#inkNote" transform="translate(220 109) scale(1.24) rotate(8)"/>
   <path d="M20 127 Q121 162 271 84 Q131 173 20 127"/>
  </g></defs>
  <use className="first-pass" href="#penCluster"/>
  <use className="second-pass" href="#penCluster"/>
 </svg>
}
type Service=keyof typeof music.embeds

function embedURL(service:Service,value:string){
 if(!value.trim())return ''
 try{
  const url=new URL(value)
  const host=url.hostname.replace(/^(www|m)\./,'')
  const parts=url.pathname.split('/').filter(Boolean)
  if(service==='Spotify'&&host==='open.spotify.com'){
   const [kind,id]=parts.slice(-2)
   if(['track','album','playlist','artist','episode','show'].includes(kind)&&/^[a-zA-Z0-9]{22}$/.test(id))
    return 'https://open.spotify.com/embed/'+kind+'/'+id
  }
  if(service==='YouTube'&&['youtu.be','youtube.com','youtube-nocookie.com'].includes(host)){
   const id=host==='youtu.be'?parts[0]:parts[0]==='watch'?url.searchParams.get('v'):parts[1]
   if(id&&/^[a-zA-Z0-9_-]{11}$/.test(id))return 'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=0'
  }
 }catch{return ''}
 return ''
}

function Player({service}:{service:Service}){
 const {t}=useTranslation()
 const src=embedURL(service,music.embeds[service])
 const link=music.links[service]||(src?music.embeds[service]:'')
 const audio=service==='Spotify'
 return <div className={audio?'audio-plate':'film-plate'}>
  <div className="plate-heading">{link?<a href={link} target="_blank" rel="noopener noreferrer">{service} ↗</a>:service}</div>
  {src?<iframe title={t('player',{service})} src={src} loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen/>:
   <div className="player-proof">
    {audio?<svg viewBox="0 0 64 64" aria-hidden="true">
     <circle cx="32" cy="32" r="31" fill="currentColor"/>
     {[14,18,22,26].map(r=><circle key={r} cx="32" cy="32" r={r} fill="none" stroke="white" opacity=".32" strokeWidth=".6"/>)}
     <circle cx="32" cy="32" r="10" fill="white"/><circle cx="32" cy="32" r="2"/>
    </svg>:<div className="film-mark" aria-hidden="true">///</div>}
    <div>{t(audio?'audioSoon':'videoSoon')}</div>
   </div>}
 </div>
}

function RuledPaper(){
 return <svg className="ruled-paper" viewBox="0 0 700 400" preserveAspectRatio="none" aria-hidden="true">
  {[0,1,2].map(row=><g key={row} transform={'translate(0 '+(row*142+39)+')'}>
   {[0,1,2,3,4].map(i=><path key={i} transform={'translate(0 '+i*14+')'} d="M0 5 Q125 -4 290 4 T710 1" vectorEffect="non-scaling-stroke"/>)}
  </g>)}
 </svg>
}

export default function Sounds({enter}:Entry){
 const {t}=useTranslation()
 const local=(value:string)=>t(value,{defaultValue:value})
 return <section tabIndex={-1} className="panel manuscript" id="Sounds">
  <div className="folio"><div>LAMPT Studio</div><div aria-hidden="true">✧</div><div>{t('divisionIII')}</div></div>
  <div className="sound-spread">
   <div className="sound-copy">
    <RuledPaper/>
    <h2>Sounds</h2>
    {music.intro&&<p>{local(music.intro)}</p>}
    <p className="subtitle">{music.goal?local(music.goal):t('soundGoal')}</p>
    {music.paragraphs.map((text,i)=><p key={i}>{local(text)}</p>)}
    <div className="repertoire">{music.fields.map((f,i)=><div key={f}><span>{'I'.repeat(i+1)}.</span>{t(f)}</div>)}</div>
    <div className="performer"><small>{t('artistIntro')}</small>{music.artist||t('soon')}{music.bio&&<p>{local(music.bio)}</p>}
     {music.audio&&<audio controls src={asset(music.audio)} preload="none"/>}
    </div>
   </div>
   <div className="sound-players"><Player service="Spotify"/><Player service="YouTube"/></div>
  </div>
  <div className="manuscript-art">
   <Staff/>
   <button className="chord" aria-label={t('enterSounds')} onClick={e=>enter('Sounds',e)}>
    <Monogram/><span>{t('enterSounds')} ↗</span>
   </button>
  </div>
 </section>
}
