export function print(id:number,w=600,h=600,mono=false){
 const combos=[['#11152a','#00e5ff','#2455ff'],['#112722','#adff2f','#f000ac'],['#250529','#ff5050','#ffe500'],['#320922','#fde5be','#f000ac'],['#101519','#00cbdc','#eebeff'],['#172003','#e8ff6f','#ff6033'],['#190c47','#dfbdff','#fd4b76']]
 const [bg,fg,mid]=mono?['#12151b','#e6e5dc','#7d8082']:combos[id%7]
 const motif=Array.from({length:34},(_,i)=>{
 const t=i/34
 const shape=id%3===0?'<ellipse rx="224" ry="'+(37+132*t)+'"/>':id%3===1?'<rect x="-165" y="-165" width="330" height="330"/>':'<path d="M-246 120 Q0 -380 246 120 Q0 -60 -246 120Z"/>'
 return '<g transform="rotate('+(i*(id%3===2?10.6:3.3))+') scale('+(1-.72*t)+')" stroke="'+(i%4?fg:mid)+'" stroke-width="'+(2+2*t)+'" fill="none">'+shape+'</g>'
 }).join('')
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 600 600"><rect x="-400" y="-400" width="1400" height="1400" fill="'+bg+'"/><g transform="translate(300 300)">'+motif+'</g><g font-family="monospace" font-size="18" fill="'+fg+'"><text x="24" y="37">LAMPT / STUDY</text><text x="540" y="575">0'+(id+1)+'</text></g></svg>'
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
