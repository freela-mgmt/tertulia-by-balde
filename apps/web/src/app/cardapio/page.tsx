'use client'
import {useEffect,useState} from 'react'
import groups from '../../../content/menu.json'
import c from '../../../content/site.json'
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
export default function Menu(){
 const [q,setQ]=useState(''),[group,pick]=useState(-1)
 useEffect(()=>{const g=new URLSearchParams(location.search).get('grupo');if(g&&groups[Number(g)]){pick(Number(g));document.getElementById("lista")?.scrollIntoView()}},[])
 const filtered=groups.map((g,i)=>({...g,items:g.items.filter(a=>(group===-1||group===i)&&norm(q).split(/\s+/).every(t=>norm(a.name+' '+a.description+' '+g.title).includes(t)))})).filter(g=>g.items.length)
 function select(i:number){pick(i);history.replaceState(null,'',i<0?'./':'?grupo='+i);document.getElementById('lista')?.scrollIntoView()}
 return <main>
 <section id="capa">
  <div className="menuSheet">
   <div className="menuRibbon" aria-hidden/>
   <div className="menuSpread">
    <div className="menuPhoto"><div><img alt="" src="../1.webp"/></div></div>
    <div className="menuIntro"><div><h1>{c.menuCover}</h1><p>{c.menuIntro}</p></div></div>
   </div>
  </div>
 </section>
 <div className="menuLinks"><a href="../">← {c.name}</a><a href="#lista">{c.search} ↓</a></div>
 <section id="lista"><div className="find"><input type="search" placeholder={c.search} aria-label={c.search} value={q} onChange={e=>setQ(e.target.value)}/><select aria-label={c.all} value={group} onChange={e=>select(Number(e.target.value))}><option value="-1">{c.all}</option>{groups.map((g,i)=><option value={i} key={g.title}>{g.title}</option>)}</select></div>
 {(q||group!==-1)&&<button className="underline p-3" onClick={()=>{setQ('');select(-1)}}>{c.reset} ×</button>}
 {!filtered.length&&<p role="status">{c.none}</p>}
 {filtered.map(g=><article key={g.title}><div className="flex items-center gap-5">{g.pic!==null&&<img className="size-20 rounded-full object-cover" alt="" loading="lazy" src={'../'+g.pic+'.webp'}/>}<h2>{g.title}</h2></div>
 <ul>{g.items.map(a=><li key={a.name}><div><b>{a.name}</b>{a.description&&<p>{a.description}</p>}</div><strong>{(a.cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</strong></li>)}</ul></article>)}
 <div className="my-12"><p>{c.time} {c.fee}</p><a className="action" href={c.wa}>{c.nav[4]} ↗</a> <a className="underline" href="https://canva.link/cardapiotertulia">{c.source} ↗</a></div>
 <a href="../">← {c.back}</a></section></main>
}
