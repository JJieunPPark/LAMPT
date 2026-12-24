// Original test sleeves. Replace cover/label with local image paths.
function sleeve(i:number){
 const [paper,ink]=[['#202024','#f3e9d2'],['#ded6bf','#2c3e54'],['#3b2724','#eab69c'],['#143637','#d5e7b1'],['#e4e2d9','#402a37'],['#3b3852','#ffeacc'],['#372f2a','#dfceb4']][i]
 const strokes=Array.from({length:37},(_,j)=>{
  const t=j/36
  return '<ellipse rx="'+(32+t*140)+'" ry="'+(175-75*t)+'" transform="rotate('+(j*(2.5+i*.73))+')"/>'
 }).join('')
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480"><rect width="480" height="480" fill="'+paper+'"/><g fill="'+ink+'" font-family="Georgia,serif"><text x="25" y="44" font-size="24" letter-spacing="4">LAMPT</text><text x="448" y="450" font-size="40" text-anchor="end" font-style="italic">0'+(i+1)+'</text><text x="25" y="450" font-size="14" letter-spacing="2">TEST PRESSING</text></g><g fill="none" transform="translate(240 240)" stroke="'+ink+'" stroke-width="2">'+strokes+'</g></svg>')
}
export type Album={
 id:string,title:string,cover:string,label:string,artist:string,composer:string,year:string,genre?:string,game?:string,
 contributors:string,assets:string,licenses:string,sources:string,description:string,intent:string,
 concept:string,software:string,instruments:string,plugins:string,
 audio?:string,tracks:{title:string,audio:string}[],spotify:string,youtube:string,demo?:boolean
}
export const albums:Album[]=Array.from({length:7},(_,i)=>({
 id:'demo-'+i,title:'Test pressing 0'+(i+1),cover:sleeve(i),label:sleeve(i),demo:true,
 artist:'',composer:'',year:'',contributors:'',assets:'Test sleeve 0'+(i+1),licenses:'',sources:'',
 description:'',intent:'',concept:'',software:'',instruments:'',plugins:'',
 tracks:[{title:'Sample 0'+(i+1),audio:''}],spotify:'',youtube:''
}))
