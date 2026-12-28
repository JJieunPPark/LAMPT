import {useTranslation} from 'react-i18next'
import {asset} from './asset'
import {useState} from 'react'
import {Arrow,Carousel,Fields,Modal,number,swipe} from './archive/Common'
import {works,groups} from './archive/works'
import {Gallery} from './archive/Gallery'
import './archive/art.css'

export default function Arts(){
 const {t}=useTranslation()
 const [group,choose]=useState('All'),[index,set]=useState(0),[detail,open]=useState(false)
 const work=works[index]
 const title=t(work.title,{n:number(index+1),defaultValue:work.title})
 const local=(value:string)=>t(value,{defaultValue:value})
 const filtered=works.filter(w=>group==='All'||w.category===group)
 const move=(d:number)=>{
  if(filtered.length<2){choose('All');set(i=>(i+d+works.length)%works.length);return}
  const next=(filtered.indexOf(work)+d+filtered.length)%filtered.length
  set(works.indexOf(filtered[next]))
 }
 return <div className="archive exhibition">
  <div className="art-head"><h1>Arts</h1><div>M6B1 &nbsp; / &nbsp; {t('gallery')}</div><div className="register" aria-hidden="true"/></div>
  <div className="filters">{['All',...groups].map(g=><button key={g} aria-pressed={group===g} onClick={()=>{choose(g);set(Math.max(0,works.findIndex(w=>w.category===g)))}}>{local(g)}</button>)}</div>
  <div className="exhibit" {...swipe(move)}>
   <button className="artwork" onClick={e=>{
    const box=e.currentTarget.getBoundingClientRect()
    const x=(e.clientX-box.left)/box.width
    if(e.detail&&group==='All'&&(x<.10||x>.90))move(x<.1?-1:1)
    else open(true)
   }} aria-label={t('view',{title})}><Gallery category={group} index={index} paused={detail}/></button>
   <Arrow d={-1} move={move}/><Arrow d={1} move={move}/>
  </div>
  <div className="legend"><small>{work.demo?t('sample')+' / ':''}{t('counter',{at:number(index+1),total:number(works.length)})}</small><button onClick={()=>open(true)}>{title} ↗</button><small>{local(work.category)}</small></div>
  {detail&&<Modal close={()=>open(false)}><div className="art-details">
   <Carousel images={[{src:work.original,caption:'original'},...work.process]}/>
   <div><h2>{title}</h2><p>{local(work.description)}</p>
    <Fields items={{Creator:work.author,Year:work.year,Category:work.category,Tools:work.tools,'Related projects':work.related,'Rights & assets':work.rights}}/>
    <a href={asset(work.original)} download={title}>{t('download')} ↓</a>
   </div>
  </div></Modal>}
  <aside id="asset-credits" tabIndex={-1} aria-labelledby="credit-title">
   <h2 id="credit-title">{t('credits')}</h2>
   {t('apollo')}<br/>
   {t('adapted')}
   <div>
    <a href="https://sketchfab.com/3d-models/apollo-head-1040fe4910bc47afae0b85eb8fe36b35" target="_blank" rel="noopener noreferrer">{t('model')}</a>
    <a href="https://sketchfab.com/daniszi" target="_blank" rel="noopener noreferrer">{t('author')}</a>
    <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">{t('license')}</a>
   </div>
  </aside>
 </div>
}
