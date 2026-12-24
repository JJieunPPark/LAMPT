import {print} from './print'
import type {Plate} from './Common'
export const groups=['Illustration','Character Design','Visual Development','Sketchbook','Motion & 3D','Art Direction']
export type Artwork={demo?:boolean,title:string,author:string,year:string,category:string,description:string,tools:string,original:string,process:Plate[],related:string,rights:string}
export const works:Artwork[]=groups.map((category,i)=>({
 demo:true,category,title:'Print study 0'+(i+1),author:'Demo asset',year:'',description:'Gallery test print. Not an original work by M6B1.',
 tools:'Procedural SVG',original:print(i,600,[760,660,460,800,520,720][i]),
 process:[{src:print(i,600,600,true),caption:'Monochrome study / sample'}],related:'',rights:'Generated placeholder · LAMPT preview'
}))
