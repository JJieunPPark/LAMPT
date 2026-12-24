import {useState} from 'react'
import {Carousel,External,Fields} from './archive/Common'
import {categories,github,projects} from './archive/projects'
import './archive/tech.css'
export default function Technologies(){
 const [category,choose]=useState(categories[0])
 const [index,set]=useState(0)
 const list=projects.filter(p=>p.category===category),p=list[index]
 return <div className="archive lab">
  <div className="labHead"><h1>Technologies<span>_</span></h1>
  {github.profile?<External url={github.profile}>↗ GitHub profile</External>:<small>GitHub / not linked</small>}</div>
  <div className="filters">{categories.map(c=><button key={c} aria-pressed={c===category} onClick={()=>{choose(c);set(0)}}>{c}</button>)}</div>
  <div className="labBody"><div className="tree"><small>~/archive</small>{list.map((item,i)=><button key={item.id} aria-pressed={i===index} onClick={()=>set(i)}>{i===index?'› ':'  '}{item.name}</button>)}</div>
  {p?<div className="research" key={p.id}><div>
  <small>{p.status} / {p.period||'Undated'}</small><h2>{p.name}</h2><p>{p.intro}</p>
  <Carousel images={p.media}/></div>
  <div><Fields items={{Purpose:p.purpose,Stack:p.stack,Implementation:p.principle,Problem:p.problem,Solution:p.solution,Performance:p.performance}}/>
  {github.repositories[p.id]?<External url={github.repositories[p.id]}>&gt; View on GitHub ↗</External>:<small>Repository / not linked</small>}</div></div>:<p>No entries yet.</p>}
  </div>
 </div>
}
