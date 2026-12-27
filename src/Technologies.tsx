import {ConsoleAction} from './ConsoleAction'
import AmbientHoneycomb from './studio/AmbientHoneycomb'
import {useState} from 'react'
import {Carousel,type ArrowProps,Fields} from './archive/Common'
import {categories,github,projects} from './archive/projects'
import './archive/tech.css'
function ConsoleArrow({d,move}:ArrowProps){
 return <ConsoleAction className="arw" label={d<0?'Previous':'Next'} onClick={()=>move(d)}>{d<0?'←':'→'}</ConsoleAction>
}

export default function Technologies(){
 const [category,choose]=useState(categories[0])
 const [index,set]=useState(0)
 const list=projects.filter(p=>p.category===category),p=list[index]
 return <div className="archive lab console-theme">
  <div className="lab-content">
  <AmbientHoneycomb/>
  <div className="labHead"><h1>Technologies<span>_</span></h1>
  {github.profile?<ConsoleAction href={github.profile}>↗ GitHub profile</ConsoleAction>:<small>GitHub / not linked</small>}</div>
  <div className="filters">{categories.map(c=><button key={c} aria-pressed={c===category} onClick={()=>{choose(c);set(0)}}>{c}</button>)}</div>
  <div className="labBody"><div className="tree"><small>~/archive</small>{list.map((item,i)=><button key={item.id} aria-pressed={i===index} onClick={()=>set(i)}>{i===index?'› ':'  '}{item.name}</button>)}</div>
  {p?<div className="research" key={p.id}><div>
  <small>{p.status} / {p.period||'Undated'}</small><h2>{p.name}</h2><p>{p.intro}</p>
  <Carousel Control={ConsoleArrow} images={p.media}/></div>
  <div><Fields items={{Purpose:p.purpose,Stack:p.stack,Implementation:p.principle,Problem:p.problem,Solution:p.solution,Performance:p.performance}}/>
  {github.repositories[p.id]?<ConsoleAction href={github.repositories[p.id]}>&gt; View on GitHub ↗</ConsoleAction>:<small>Repository / not linked</small>}</div></div>:<p>No entries yet.</p>}
  </div>
  </div>
 </div>
}
