import {print} from './print'
import type {Plate} from './Common'
export const github={profile:'',repositories:{} as Record<string,string>}
export const categories=['Graphics & Rendering','Creative Tools','Systems & Engine','Technical Journal']
export type Project={id:string,name:string,category:string,intro:string,purpose:string,stack:string,principle:string,period:string,status:string,problem:string,solution:string,performance:string,media:Plate[]}
export const projects:Project[]=categories.map((category,i)=>({
 id:'sample-'+i,category,name:['Surface studies','Pattern generator','Scene lifecycle','Rendering notes'][i],
 intro:'Sample entry / '+category,purpose:'Archive layout preview',stack:'SVG · TypeScript',
 principle:'Repeated contours with progressive scale and rotation.',period:'',status:'Demo',
 problem:'',solution:'',performance:'',
 media:['Before','After','Rendering pass'].map((label,j)=>({src:print(i+j, j===1?780:600,j===2?750:600,j===0),caption:label+' / Test image'}))
}))
