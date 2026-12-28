import {useTranslation} from 'react-i18next'
import {asset} from '../asset'
import {useRef,useState,type TouchEvent,type ReactNode,type ComponentType,useEffect} from 'react'
import './common.css'

export const number=(i:number)=>String(i).padStart(2,'0')
export function swipe(step:(d:number)=>void){
 let start=0,y=0
 return {onTouchStart:(e:TouchEvent)=>{start=e.touches[0].clientX;y=e.touches[0].clientY},
 onTouchEnd:(e:TouchEvent)=>{
 const dx=e.changedTouches[0].clientX-start
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)){step(dx<0?1:-1)}
 }}
}
export function External({url,children}:{url:string,children:ReactNode}){
 return url?<a href={url} target="_blank" rel="noopener noreferrer">{children}</a>:null
}
export function Fields({items}:{items:Record<string,string>}){
 const {t}=useTranslation()
 return <dl>{Object.entries(items).map(([k,v])=><div key={k}><dt>{t('fields.'+k,{defaultValue:k})}</dt><dd>{v?t(v,{defaultValue:v}):'—'}</dd></div>)}</dl>
}
export type ArrowProps={d:number,move:(d:number)=>void}
export function Arrow({d,move}:ArrowProps){
 const {t}=useTranslation()
 return <button className="arw" aria-label={t(d<0?'prev':'next')} onClick={()=>move(d)}>{d<0?'←':'→'}</button>
}
export function Modal({children,close}:{children:ReactNode,close:()=>void}){
 const {t}=useTranslation()
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const node=ref.current!;node.showModal();return ()=>node.close()},[])
 return <dialog className="viewer" ref={ref} onCancel={close}><button className="dismiss" onClick={close} aria-label={t('close')}>×</button>{children}</dialog>
}
export type Plate={src:string,caption:string,video?:boolean}
export function Carousel({images,Control=Arrow}:{images:Plate[],Control?:ComponentType<ArrowProps>}){
 const {t}=useTranslation()
 const [index,set]=useState(0),[zoom,open]=useState(false)
 if(!images.length)return null
 const move=(d:number)=>set(i=>(i+d+images.length)%images.length)
 const {src,caption:key,video}=images[index]
 const caption=t(key,{defaultValue:key})
 function view(full:boolean){
 return <div className="plates" {...swipe(move)} onKeyDown={e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}}>
 <div className="plate-view">
 {images.length>1&&<Control d={-1} move={move}/>}
 {video?<video src={asset(src)} controls playsInline/>:<button className="picture" aria-label={t(full?'unzoom':'zoom')} onClick={()=>open(!full)}><img src={asset(src)} alt={caption}/></button>}
 {images.length>1&&<Control d={1} move={move}/>}
 </div>
 <div className="caption" aria-live="polite">{number(index+1)} / {number(images.length)}　{caption}</div>
 </div>
 }
 return <>{!zoom&&view(false)}{zoom&&<Modal close={()=>open(false)}>{view(true)}</Modal>}</>
}
