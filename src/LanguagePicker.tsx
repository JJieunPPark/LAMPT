import {useTranslation} from 'react-i18next'
import {useRef,useState,useEffect} from 'react'
import {languages,setLanguage} from './i18n'
import './languages.css'

export function LanguagePicker(){
 const {t,i18n}=useTranslation()
 const [open,toggle]=useState(false)
 const container=useRef<HTMLDivElement>(null)
 const trigger=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  if(!open)return
  const outside=(e:PointerEvent)=>{if(!container.current?.contains(e.target as Node))toggle(false)}
  document.addEventListener('pointerdown',outside)
  return ()=>document.removeEventListener('pointerdown',outside)
 },[open])
 return <div className="language" ref={container}
  onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))toggle(false)}}
  onKeyDown={e=>{if(e.key==='Escape'){toggle(false);trigger.current?.focus()}}}>
  <button ref={trigger} className="language-toggle" aria-label={t('language')+' '+i18n.language.toUpperCase()}
    aria-expanded={open} aria-controls="locale-list" onClick={()=>toggle(!open)}>
   <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12H22"/>
   </svg>{i18n.language.toUpperCase()}
  </button>
  <div id="locale-list" hidden={!open}>
   {languages.map(lang=><button key={lang} lang={lang} aria-pressed={lang===i18n.language}
    onClick={()=>{setLanguage(lang);toggle(false);trigger.current?.focus({preventScroll:true})}}>{t(lang)}</button>)}
  </div>
 </div>
}
