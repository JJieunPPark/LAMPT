import i18n from 'i18next'
import {initReactI18next} from 'react-i18next'
import en from './locales/en.json'
import ko from './locales/ko.json'
import ja from './locales/ja.json'

export const languages=['ko','en','ja'] as const
export type Language=typeof languages[number]
const key='lampt.language'
function initialLanguage(){
 let preference:string|null=null
 try{preference=localStorage.getItem(key)}catch{}
 const browser=navigator.language.toLowerCase().split('-')[0]
 return languages.find(code=>code===(preference||browser))??'en'
}
void i18n.use(initReactI18next).init({
 resources:{en:{translation:en},ko:{translation:ko},ja:{translation:ja}},
 lng:initialLanguage(),fallbackLng:'en',supportedLngs:[...languages],
 interpolation:{escapeValue:false},react:{useSuspense:false}
})
function updateMetadata(){
 const lang=i18n.language
 document.documentElement.lang=lang
 document.title=i18n.t('title')
 const values:Record<string,string>={
  description:i18n.t('description'),'og:title':document.title,'og:description':i18n.t('og'),
  'og:locale':({ko:'ko_KR',ja:'ja_JP',en:'en_US'} as Record<string,string>)[lang]
 }
 for(const [key,value] of Object.entries(values)){
  document.querySelector<HTMLMetaElement>('meta[name="'+key+'"],meta[property="'+key+'"]')?.setAttribute('content',value)
 }
}
updateMetadata()
i18n.on('languageChanged',updateMetadata)

export function setLanguage(lang:Language){
 try{localStorage.setItem(key,lang)}catch{}
 if(i18n.language===lang)return
 const feed=document.querySelector<HTMLElement>('.feed')!
 const archive=document.querySelector<HTMLElement>('.archive')
 // Anchor to the same section when translated sections above it change height.
 const atBottom=(el:HTMLElement)=>el.scrollTop>0 && el.scrollHeight-el.clientHeight-el.scrollTop<2
 const feedEnd=atBottom(feed)
 const archiveEnd=archive && atBottom(archive)
 const section=Array.from(feed.children).find(el=>el.getBoundingClientRect().bottom>innerHeight*.42)
 const offset=section?.getBoundingClientRect().top??0
 const top=archive?.scrollTop??0
 void i18n.changeLanguage(lang)
 requestAnimationFrame(()=>{
  if(feedEnd)feed.scrollTop=feed.scrollHeight
  else if(section)feed.scrollTop+=section.getBoundingClientRect().top-offset
  if(archive)archive.scrollTop=archiveEnd?archive.scrollHeight:top
 })
}
