'use client'
import {useState,useRef,useEffect} from 'react'
import {Brand} from '../../../../packages/design-system/Brand'
import c from '../../content/site.json'
const base='/tertulia-by-balde/',menu=base+'cardapio/'
export default function Home(){
 const [running,setRunning]=useState(false),[open,toggle]=useState(false),[slide,change]=useState(0),[hover,focus]=useState(false)
 const film=useRef<HTMLVideoElement>(null), stage=useRef<HTMLDivElement>(null)
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion: reduce)'),sync=()=>setRunning(!q.matches);sync();q.addEventListener('change',sync);return()=>q.removeEventListener('change',sync)},[])
 useEffect(()=>{let v=film.current!;if(!running){v.pause();return}v.play().catch(()=>{});const wall=document.getElementById('galeria')!
 const move=()=>wall.style.setProperty('--shift',Math.round((wall.getBoundingClientRect().top/innerHeight)*55)+'px');move();addEventListener('scroll',move,{passive:true});return()=>removeEventListener('scroll',move)},[running])
 useEffect(()=>{let dispose=false,tl:any;import('gsap').then(({gsap})=>{if(dispose)return
 const photos=stage.current!.querySelectorAll('img')
 tl=gsap.timeline({paused:true})
 gsap.set(photos,{rotation:(i:number)=>90*i})
 for(let i=0;i<4;i++)tl.to(photos,{rotation:'-=90',duration:.62,ease:'power2.inOut'},2*i+1.38)
 ;((window as any).__timelines??={}).sabores=tl
 tl.seek(slide*2)
 if(running&&!hover){tl.repeat(-1).eventCallback('onUpdate',()=>change(Math.floor((tl.time()+.31)/2)%4)).play()}
 });return()=>{dispose=true;tl?.kill();stage.current?.querySelectorAll('img').forEach(i=>i.style.transform='')}} ,[running,hover,running?0:slide])
 const pause=<button className="control" onClick={()=>setRunning(!running)}><span aria-hidden>{running?'Ⅱ':'▶'}</span>{running?c.pause:c.play}</button>
 return <main className={running?'':'still'}>
 <section id="inicio" className="hero">
 <video ref={film} playsInline muted loop preload="none" poster={base+'poster.webp'} src={base+'cafe.mp4'} aria-hidden/>
 <header><a href={c.maps}>↗ &nbsp;{c.city}</a><Brand {...c}/><span>{c.place}</span></header>
 <div className="headline"><h1>{c.hero.map(t=><span key={t}>{t}</span>)}</h1><a className="heroBtn" href={menu}>{c.cta} <span>↗</span></a></div>
 <div className="edges"><a href="#sabores">{c.nav[0]} ↓</a>{pause}</div></section>
 <nav className={open?'dock show':'dock'} onKeyDown={e=>{if(e.key==='Escape')toggle(false)}}><button aria-expanded={open} onClick={()=>toggle(!open)}>{open?c.close:c.options}　{open?'×':'☰'}</button>{['#sabores',menu,'#preparo','#visita',c.wa].map((l,i)=><a key={l} href={l} onClick={()=>toggle(false)}>{c.nav[i]}</a>)}</nav>
 <section id="sabores" onMouseEnter={()=>focus(true)} onMouseLeave={()=>focus(false)} onFocus={()=>focus(true)} onBlur={()=>focus(false)} className="wheel">
 <p>{c.tag}</p><h2>{c.slides[slide]}</h2>
 <div className="orbit" ref={stage} data-composition-id="sabores" data-duration="8">{[2,6,5,9].map((n,i)=><img key={n} alt="" src={base+n+'.webp'} className="clip" data-start="0" data-duration="8" data-track-index={i} style={{transformOrigin:'50% 160%'}}/>)}</div>
 <div className="switches">{[-1,1].map(n=><button key={n} aria-label={n<0?c.prev:c.next} onClick={()=>{setRunning(false);change((slide+n+4)%4)}}>{n<0?'←':'→'}</button>)}{pause}</div></section>
 <div className="wash">
 <section id="escolhas" className="frame"><h2>{c.browse}</h2><div className="grid md:grid-cols-3 gap-5">{c.cards.map(([title,desc,id,pic])=><a className="feature" key={title} href={menu+'?grupo='+id}><img alt="" loading="lazy" src={base+pic+'.webp'}/><h3>{title} ↗</h3><p>{desc}</p></a>)}</div></section>
 <section id="cardapio-digital" className="row"><div><h2>{c.qr}</h2><p>{c.qrBody}</p><a className="action" href={menu}>{c.open} ↗</a><div className="flex flex-wrap gap-5 text-sm underline"><a download href={base+'cardapio-qr.svg'}>{c.download}</a><a href={base+'mesa.pdf'}>{c.print}</a></div></div><img src={base+'cardapio-qr.png'} width="230" height="230" alt={c.alt}/></section>
 <section id="preparo"><div className="row"><h2>{c.prep}</h2><p>{c.time}</p></div><div className="row"><h2>{c.take}</h2><div><p>{c.fee}</p><a className="action" href={c.delivery}>{c.order} ↗</a></div></div></section></div>
 <section id="galeria"><h2>{c.gallery}</h2>{[0,1,4,12,11,3,8,6].map(n=><img key={n} loading="lazy" alt="" src={base+n+'.webp'}/>)}<small>{c.credit}</small></section>
 <footer className="wash"><div className="sign">{c.name}</div><div className="frame grid md:grid-cols-2 gap-5">
 <section id="visita"><h3>{c.visit}</h3><p>{c.address}<br/>{c.place} · {c.city}</p><p>{c.hours}</p><a className="action" href={c.maps}>{c.go} ↗</a></section>
 <section id="contato"><h3>{c.contact}</h3><p>{c.phone}</p><a className="action" href={c.wa}>{c.nav[4]} ↗</a></section></div><p className="text-center text-sm">{c.preview} · <a href="#inicio">{c.back} ↑</a></p></footer>
 </main>
}
