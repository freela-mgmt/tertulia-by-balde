'use client'
import {useState,useRef,useEffect} from 'react'
import {Brand} from '../../../../packages/design-system/Brand'
import c from '../../content/site.json'
import Wall from './Wall'
import type {createStage} from './beans'

const base='/tertulia-by-balde/',menu=base+'cardapio/'
const strip=[5,1,6,12,2,4]
const clips=['4074925',null,'6715426']
const angle=360/c.slides.length
type Stage=Awaited<ReturnType<typeof createStage>>
export default function Home(){
 const [running,play]=useState(false),[open,toggle]=useState(false),[step,setStep]=useState(0)
 const [manual,hold]=useState(false)
 const [canDrop,allow]=useState(true),[edge,atEdge]=useState(true)
 const canvas=useRef<HTMLCanvasElement>(null),stage=useRef<Stage|null>(null)
 const menuButton=useRef<HTMLButtonElement>(null),fired=useRef(false)
 const slide=(step%c.slides.length+c.slides.length)%c.slides.length
 useEffect(()=>{
  const q=matchMedia('(prefers-reduced-motion: reduce)'),sync=()=>play(!q.matches)
  sync();q.addEventListener('change',sync)
  let gone=false
  const load=()=>import('./beans').then(m=>m.createStage(canvas.current!,base)).then(s=>{
   if(gone)s.dispose()
   else {stage.current=s;s.play(document.querySelector('main')?.classList.contains('alive')===true)}
  }).catch(()=>allow(false))
  const timer=setTimeout(load,250)
  return ()=>{gone=true;clearTimeout(timer);q.removeEventListener('change',sync);stage.current?.dispose();stage.current=null}
 },[])
 useEffect(()=>{
  const footer=document.querySelector('footer')!,hero=document.querySelector('.hero')!
  const timeouts:number[]=[]
  let pending=false
  function check(){
   pending=false
   const y=footer.getBoundingClientRect().top
   atEdge(hero.getBoundingClientRect().bottom>innerHeight-66||y<innerHeight-66)
   if(running&&!fired.current&&!timeouts.length&&y<=innerHeight/2){
    for(let i=0;i<3;i++)timeouts.push(window.setTimeout(()=>{if(stage.current){stage.current.drop();fired.current=true}},3000+i*350))
   }
  }
  function onScroll(){if(!pending){pending=true;requestAnimationFrame(check)}}
  check();addEventListener('scroll',onScroll,{passive:true})
  stage.current?.play(running)
  const videos=document.querySelectorAll('video')
  const media=new IntersectionObserver(entries=>entries.forEach(entry=>{
   const v=entry.target as HTMLVideoElement
   if(running&&entry.isIntersecting)v.play().catch(()=>{})
   else v.pause()
  }))
  videos.forEach(v=>media.observe(v))
  const cycle=running&&!manual?window.setInterval(()=>setStep(i=>i+1),2000):0
  return ()=>{media.disconnect();clearInterval(cycle);timeouts.forEach(clearTimeout);removeEventListener('scroll',onScroll)}
 },[running,manual])
 useEffect(()=>{
  let closed=false,ctx:any
  if(!running)return
  import('gsap').then(({gsap})=>{
   if(closed)return
   ctx=gsap.context(()=>{
    // Observe stationary parents so the offset of a child never delays its own trigger.
    const show=new IntersectionObserver(entries=>entries.forEach(entry=>{
     if(!entry.isIntersecting)return
     const group=entry.target
     show.unobserve(group)
     reveals.get(group)?.play()
    }),{rootMargin:'0px 0px -22% 0px'})
    const reveals=new Map<Element,ReturnType<typeof gsap.timeline>>()
    document.querySelectorAll('.story,.categories,.service,.contactGroup').forEach(group=>{
     const tl=gsap.timeline({paused:true,defaults:{ease:'power2.out'}})
     const child=(selector:string)=>group.querySelectorAll(selector)
     if(group.matches('.story')){
      tl.from(child('h2'),{yPercent:50,opacity:0,duration:.24})
        .from(child('.seal'),{rotation:-18,scale:.68,opacity:0,duration:.5,ease:'back.out(1.3)'},0)
     }else if(group.matches('.categories')){
      tl.from(child('.feature'),{yPercent:50,opacity:0,duration:.42,stagger:.12})
     }else if(group.matches('.service')){
      tl.from(child('h2'),{yPercent:50,opacity:0,duration:.5})
        .from(child('p'),{yPercent:50,opacity:0,duration:.5},.24)
        .from(child('.action'),{x:24,opacity:0,duration:.35},.32)
        .from(child('.serviceIcon'),{scale:0,opacity:0,duration:.45,ease:'back.out(1.5)'},.14)
     }else{
      tl.from(child('section'),{yPercent:16,opacity:0,duration:.55,stagger:.16})
     }
     reveals.set(group,tl)
     show.observe(group)
    })
    const cup=document.querySelector('.cupMark')!
    const shrink=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){cup.classList.add('settled');shrink.disconnect()}},{rootMargin:'-45% 0px'})
    shrink.observe(document.querySelector('#escolhas')!)
    const ribbon=document.querySelector('.ribbon')!
    let tween:any
    const loop=()=>{
     tween?.kill()
     const width=ribbon.scrollWidth/2
     tween=gsap.fromTo(ribbon,{x:0},{x:-width,duration:width/(innerWidth>1000?50:15),ease:'none',repeat:-1})
    }
    loop();addEventListener('resize',loop)
    return ()=>{show.disconnect();shrink.disconnect();removeEventListener('resize',loop);tween.kill()}
   })
  })
  return ()=>{closed=true;ctx?.revert()}
 },[running])
 const pause=<button className="control" onClick={()=>{hold(false);play(!running)}}><span aria-hidden>{running?'Ⅱ':'▶'}</span>{running?c.pause:c.play}</button>
 const drop=()=>{if(!running){play(true);stage.current?.play(true)}stage.current?.drop()}
 const services=[[c.qr,c.qrBody,c.open,menu],[c.prep,c.time,c.price,menu],[c.take,c.fee,c.order,c.delivery]]
 return <main className={running?'alive':'still'}>
 <section id="inicio" className="hero">
  <video playsInline muted loop preload="none" poster={base+'poster.webp'} src={base+'cafe.mp4'} aria-hidden/>
  <header><a href={c.maps}><img src={base+'sun.svg'} alt=""/>{c.city}</a><Brand {...c}/><span>{c.place}</span></header>
  <div className="headline"><h1>{c.hero.map(t=><span key={t}>{t}</span>)}</h1><a className="heroBtn sheen" href={menu}>{c.cta}<img src={base+'arrow.svg'} alt=""/></a></div>
  <div className="edges">{canDrop?<button id="drop" onClick={drop}>{c.drop}<img src={base+'wave.svg'} alt=""/></button>:<a href="#sabores">{c.nav[0]} ↓</a>}{pause}</div>
 </section>
 <section id="sabores" className="wheel">
  <p>{c.tag}</p>
  <div className="titles">{c.slides.map((label,i)=><h2 key={i} className={slide===i?'current':''} aria-hidden={slide!==i}>{label}</h2>)}</div>
  <div className="rotor" style={{transform:'translate(-50%,-25%) rotate('+(45-step*angle)+'deg)'}}>
   {c.slides.map((_,i)=><div key={i} className="arm" style={{transform:'rotate('+(angle*i-45)+'deg)'}}><span className={'product '+['p0','p1','p2','bolinhos','p3'][i]+(i===0?' spinning':'')}/></div>)}
  </div>
  <div className="switches">{[-1,1].map(n=><button key={n} aria-label={n<0?c.prev:c.next} onClick={()=>{hold(true);setStep(i=>i+n)}}>{n<0?'←':'→'}</button>)}<button className="control" onClick={()=>{hold(running&&!manual);if(!running)play(true)}}><span aria-hidden>{running&&!manual?'Ⅱ':'▶'}</span>{running&&!manual?c.pause:c.play}</button></div>
 </section>
 <section className="wash" id="escolhas">
  <div className="story">
   <img className="seal enter" src={base+'stamp.svg'} alt=""/>
   <h2 className="enter">{c.browse.slice(0,-2)}<span className="cupMark"><span className="product p0"/>{c.browse.at(-2)}</span>{c.browse.slice(-1)}</h2>
   <div className="categories">{c.cards.map(([title,desc,id,pic],i)=>
    <a className="feature enter" key={title} href={menu+'?grupo='+id}>
     <div className="categoryPhoto"><img loading="lazy" alt={pic==='bolinhos'?'Seis bolinhos de chuva com açúcar e canela':''} src={base+pic+'.webp'}/>{clips[i]&&<video muted playsInline loop preload="none" src={base+clips[i]+'.mp4'}/>}</div>
     <div className="cardText"><h3>{title}</h3><p>{desc}</p></div>
    </a>)}</div>
  </div>
  <div className="strip" aria-hidden><div className="ribbon">{[...strip,...strip].map((n,i)=><img key={i} alt="" src={base+n+'.webp'}/>)}</div></div>
  <section id="preparo">{services.map(([title,body,cta,href],i)=>
   <section key={i} id={['cardapio-digital','tempo','viagem'][i]} className="service"
    onPointerMove={e=>{
     const box=e.currentTarget.getBoundingClientRect(),el=e.currentTarget.querySelector<HTMLElement>('.float')!
     el.style.left=e.clientX-box.left+'px';el.style.top=e.clientY-box.top+'px'
    }} onPointerEnter={e=>e.currentTarget.style.setProperty('--tilt',Math.round(Math.random()*24-12)+'deg')}>
    <h2 className="enter">{title}</h2>
    <div className="details"><p className="enter">{body}</p><a href={href} className="action sheen enter">{cta} ↗</a></div>
    <img className="serviceIcon enter" src={base+'cup.svg'} alt=""/>
    {i===0?<><aside className="qr"><img src={base+'cardapio-qr.png'} alt={c.alt}/><a download href={base+'cardapio-qr.svg'}>{c.download}</a><a href={base+'mesa.pdf'}>{c.print}</a></aside><div className="float product p3"/></>:i===1?<img className="float" src={base+'11.webp'} alt=""/>:<video className="float" playsInline muted loop preload="none" src={base+'9399042.mp4'}/>}
   </section>)}</section>
 </section>
 <Wall running={running} base={base}/>
 <footer className="wash">
  <div className="sign">{c.name}</div>
  <div className="contactGroup">
   {canDrop&&<button className="stampHolder enter" onClick={drop} aria-label={c.drop}><span className="stamp"><img src={base+'stamp.svg'} alt=""/><img src={base+'cup.svg'} alt=""/><strong>{c.drop}</strong></span></button>}
   <section id="visita" className="enter"><h3>{c.visit}</h3><a href={c.maps}>{c.address}<br/>{c.place} · {c.city} ↗</a><p>{c.hours}</p></section>
   <section id="contato" className="enter"><h3>{c.contact}</h3><a href={c.wa}>{c.phone}</a><a className="action sheen" href={c.wa}>{c.nav[4]} ↗</a></section>
  </div>
  <div className="bottom"><p>{c.name} · {c.preview}</p>{pause}<a href="#inicio">{c.back} ↑</a></div>
 </footer>
 <nav id="navegacao" className={'dock '+(edge?'edge ':'')+(open?'show':'')} onKeyDown={e=>{if(e.key==='Escape'){toggle(false);menuButton.current?.focus()}}}>
  <button ref={menuButton} aria-expanded={open} onClick={()=>toggle(!open)}>{open?c.close:c.options}　<span aria-hidden className="inline-block">{open?'×':'☰'}</span></button>
  <div className="links">{['#sabores',menu,'#preparo','#visita',c.wa].map((l,i)=><a key={l} href={l} onClick={()=>toggle(false)}>{c.nav[i]}</a>)}</div>
 </nav>
 <canvas ref={canvas} id="graos" aria-hidden/>
 </main>
}
