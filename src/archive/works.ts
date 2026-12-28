import {print} from './print'
import type {Plate} from './Common'
export const groups=['illustration','character','development','sketch','motion','direction']
export type Artwork={demo?:boolean,title:string,author:string,year:string,category:string,description:string,tools:string,original:string,process:Plate[],related:string,rights:string}
export const works:Artwork[]=groups.map((category,i)=>({
 demo:true,category,title:'print',author:'demoAsset',year:'',description:'artDescription',
 tools:'svg',original:print(i,600,[760,660,460,800,520,720][i]),
 process:[{src:print(i,600,600,true),caption:'mono'}],related:'',rights:'rights'
}))
