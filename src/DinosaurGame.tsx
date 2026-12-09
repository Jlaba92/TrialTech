import {useEffect,useRef,useState} from 'react';
import type {PointerEvent as ReactPointerEvent} from 'react';
import StickerPeel from './StickerPeel';
import './DinosaurGame.css';
import valley from './dino-backgrounds/valley.webp';
import volcano from './dino-backgrounds/volcano.webp';
import jungle from './dino-backgrounds/jungle.webp';
const backgrounds=[valley,volcano,jungle];
const names=['Tyrannosaurus rex','Triceratops','Stegosaurus','Brachiosaurus','Velociraptor','Ankylosaurus','Spinosaurus','Parasaurolophus','Diplodocus','Carnotaurus','Pteranodon'];
const assets=import.meta.glob('./dino-art/*.webp',{eager:true,query:'?url',import:'default'}) as Record<string,string>;
const image=(i:number)=>assets[`./dino-art/dino-${i}.webp`];
const scenes=['Prehistoric Valley','Volcano Island','Jurassic Jungle'];
type Piece={id:number;kind:number;x:number;y:number;intro:boolean};
export default function DinosaurGame(){
 const [scene,setScene]=useState(0); const [worlds,setWorlds]=useState<Piece[][]>([[],[],[]]);
 const [drag,setDrag]=useState<{kind:number;x:number;y:number}|null>(null); const active=useRef<number|null>(null); const area=useRef<HTMLDivElement>(null); const serial=useRef(0);
 const game=useRef<HTMLElement>(null);
 const [nativeFull,setNativeFull]=useState(false);
 const [expanded,setExpanded]=useState(false);
 const full=nativeFull||expanded;
 useEffect(()=>{
  const sync=()=>setNativeFull(document.fullscreenElement===game.current);
  document.addEventListener('fullscreenchange',sync);
  return ()=>document.removeEventListener('fullscreenchange',sync);
 },[]);
 useEffect(()=>{
  if(!expanded)return;
  const previous=document.body.style.overflow;
  document.body.style.overflow='hidden';
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setExpanded(false);};
  document.addEventListener('keydown',escape);
  return ()=>{document.body.style.overflow=previous;document.removeEventListener('keydown',escape);};
 },[expanded]);
 async function toggleFullscreen(){
  if(expanded){setExpanded(false);return;}
  if(document.fullscreenElement===game.current){await document.exitFullscreen();return;}
  try{if(game.current?.requestFullscreen){await game.current.requestFullscreen();return;}}catch{/* Use expanded view if fullscreen is unavailable. */}
  setExpanded(true);
 }
 const pieces=worlds[scene];
 const [selected,setSelected]=useState<number|null>(null);
 function remember(id:number,x:number,y:number){setWorlds(old=>old.map(w=>w.map(p=>p.id===id?{...p,x,y,intro:false}:p)));}
 function place(kind:number,x:number,y:number){const id=++serial.current; const r=area.current?.getBoundingClientRect(); if(r){const a=Math.max(0,r.width/2-200),b=Math.max(0,r.height/2-200);x=Math.max(-a,Math.min(a,x));y=Math.max(-b,Math.min(b,y));} setWorlds(old=>old.map((w,i)=>i===scene?[...w,{id,kind,x,y,intro:true}]:w));setSelected(id);}
 function change(n:number){setSelected(null);setWorlds(old=>old.map(w=>w.map(p=>({...p,intro:false}))));setScene((scene+n+3)%3);}
 function end(e:ReactPointerEvent<HTMLButtonElement>,kind:number){if(active.current!==e.pointerId)return;active.current=null;setDrag(null);const r=area.current?.getBoundingClientRect();if(r&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)place(kind,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);}
 return <section ref={game} className={`panel dinosaur-game${expanded?' dino-expanded':''}${full?' dino-full':''}`}><div className="dino-heading"><h2>Dinosaur Sticker Play</h2><button type="button" className="dino-full-toggle" onClick={()=>void toggleFullscreen()} aria-label={full?'Exit fullscreen':'Enter fullscreen'} aria-pressed={full} title={full?'Exit fullscreen':'Fullscreen'}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={full?'M3 9h6V3 M21 9h-6V3 M3 15h6v6 M21 15h-6v6':'M9 3H3v6 M15 3h6v6 M3 15v6h6 M21 15v6h-6'}/></svg><span>{full?'Exit fullscreen':'Fullscreen'}</span></button></div><p className="hint">Drag a dinosaur into the scene, or select a dinosaur to place it in the center.</p><div className="dino-stage" ref={area}>
 <img className="dino-landscape" src={backgrounds[scene]} alt="" draggable={false} style={{objectFit:"cover"}}/>
 <div className="dino-controls"><button type="button" aria-label="Previous scene" onClick={()=>change(-1)}>&lsaquo;</button><strong>{scenes[scene]}</strong><button type="button" aria-label="Next scene" onClick={()=>change(1)}>&rsaquo;</button></div>
 {pieces.map(p=>p.id!==selected?<button type="button" key={p.id} className="dino-static" aria-label={`Select ${names[p.kind]}`} style={{left:`calc(50% + ${p.x}px)`,top:`calc(50% + ${p.y}px)`}} onClick={()=>setSelected(p.id)}><img src={image(p.kind)} alt={names[p.kind]} draggable={false}/></button>:<StickerPeel key={`${scene}-${p.id}`} imageSrc={image(p.kind)} width={400} finish="gloss" peelBackHoverPct={25} peelBackActivePct={40} rotate={0} peelDirection={0} curlRadius={12} backColor="#d4d4d8" lightingIntensity={0.5} shadowIntensity={0.6} followPointer swing={1} friction={0.5} bounce={0.35} draggable intro={p.intro} initialPosition={{x:p.x,y:p.y}} dpr={1} onPositionChange={(x,y)=>remember(p.id,x,y)}/>)}
 </div><div className="dino-tray">{names.map((name,i)=><button type="button" key={name} aria-label={`Place ${name}`} title={name} onPointerDown={e=>{if(e.button!==0)return;active.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);setDrag({kind:i,x:e.clientX,y:e.clientY});}} onPointerMove={e=>{if(active.current===e.pointerId)setDrag({kind:i,x:e.clientX,y:e.clientY});}} onPointerUp={e=>end(e,i)} onPointerCancel={()=>{active.current=null;setDrag(null);}} onClick={e=>{if(e.detail===0)place(i,0,0);}}><img src={image(i)} alt={name} draggable={false}/></button>)}</div><div className="dino-footer"><span>{pieces.length} stickers</span><button type="button" onClick={()=>{setSelected(null);setWorlds(old=>old.map((w,i)=>i===scene?[]:w));}}>Clear scene</button></div>{drag&&<img className="dino-ghost" src={image(drag.kind)} alt="" style={{left:drag.x,top:drag.y}}/>}</section>;
}

