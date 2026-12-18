'use client'
import {useEffect,useRef} from 'react'
import c from '../../content/site.json'

const media=['stamp.svg','6.webp','cup.svg','4074925.mp4','1.webp','8.webp','12.webp','4.webp','3.webp','6201667.mp4','stamp.svg','5.webp','0.webp','9.webp','2.webp','11.webp','wave.svg','6715426.mp4','produtos.webp']
const widths=[14,16,9,18,16,14,16,15,16,18,9,13,14,16,16,13,10,15,16]
export default function Wall({base,running}:{base:string,running:boolean}){
 const wall=useRef<HTMLElement>(null)
 useEffect(()=>{
  const root=wall.current!,elements=Array.from(root.querySelectorAll<HTMLElement>('.collage-item'))
  let layer=30
  const cleanup=elements.map((el,i)=>{
   let x=0,y=0,vx=0,vy=0,ax=0,ay=0,last=0,raf=0,drag=false
   const clamp=(n:number,limit:number)=>Math.max(0,Math.min(limit,n))
   function place(left:number,top:number){
    x=clamp(left,root.clientWidth-el.offsetWidth);y=clamp(top,root.clientHeight-el.offsetHeight)
    if(x!==left)vx*=-.4
    if(y!==top)vy*=-.4
    el.style.left=x+'px';el.style.top=y+'px'
   }
   function layout(){
    const inner=i<10,n=inner?10:9,r=inner?.55:.98
    const angle=Math.PI*2*((inner?i:i-9.5)/n-.25)
    const w=root.clientWidth,h=root.clientHeight
    el.style.width=Math.min(400,Math.max(w<600?i%3===1?132:98:125,w*widths[i]/100))+'px'
    const offset=Math.min(45,w*.045)
    // Leave the left-hand photo clear of the central link and the wave sticker.
    if(w<600&&i===7){place(6,h*.695);return}
    place(w*(.5+r*.5*Math.cos(angle))-el.offsetWidth/2+Math.sin(i*17)*offset,h*(.5+r*.5*Math.sin(angle))-el.offsetHeight/2+Math.cos(i*11)*offset)
   }
   function coast(){
    if(!running||Math.max(Math.abs(vx),Math.abs(vy))<.3)return
    vx*=.88;vy*=.88;place(x+vx,y+vy)
    raf=requestAnimationFrame(coast)
   }
   function down(e:PointerEvent){
    if(!e.isPrimary||e.button!==0)return
    cancelAnimationFrame(raf);vx=vy=0;drag=true;ax=e.clientX;ay=e.clientY
    el.setPointerCapture(e.pointerId);el.style.zIndex=String(++layer)
   }
   function move(e:PointerEvent){
    if(!drag||!el.hasPointerCapture(e.pointerId))return
    vx=e.clientX-ax;vy=e.clientY-ay;ax=e.clientX;ay=e.clientY;last=e.timeStamp
    place(x+vx,y+vy)
   }
   function up(e:PointerEvent){
    if(!drag)return
    drag=false
    if(e.type==='pointerup'&&e.timeStamp-last<100)coast()
   }
   function key(e:KeyboardEvent){
    const step={ArrowUp:[0,-16],ArrowDown:[0,16],ArrowLeft:[-16,0],ArrowRight:[16,0]}[e.key]
    if(!step)return
    e.preventDefault();cancelAnimationFrame(raf);el.style.zIndex=String(++layer);place(x+step[0],y+step[1])
   }
   el.onpointerdown=down;el.onpointermove=move;el.onpointerup=el.onpointercancel=up;el.onkeydown=key
   layout()
   const observer=new ResizeObserver(layout);observer.observe(root)
   return ()=>{observer.disconnect();cancelAnimationFrame(raf);el.onpointerdown=el.onpointermove=el.onpointerup=el.onpointercancel=el.onkeydown=null}
  })
  return ()=>cleanup.forEach(fn=>fn())
 },[running])
 return <section id="galeria" ref={wall} aria-label={c.gallery}>
  <div className="wallLink"><small>{c.drag}</small><a href={base+'cardapio/'}>{c.galleryLink} ↗<span/></a></div>
  <div className="tiles">{media.map((file,i)=><button type="button" key={i} aria-label={c.piece+' '+(i+1)} className={'collage-item '+([0,2,10,16,18].includes(i)?'squareTile ':'')+([2,10,16].includes(i)?'iconTile':'')} style={{rotate:(Math.sin(i*18)*5)+'deg',aspectRatio:['1','1.35','.8','1.4'][i%4]}}>
   {file.endsWith('mp4')?<video playsInline muted loop preload="none" src={base+file}/>:file==='produtos.webp'?<span className="product p0"/>:<img draggable={false} loading="lazy" alt="" src={base+file}/>}
  </button>)}</div>
  <small className="credit">{c.illustration}</small>
 </section>
}
