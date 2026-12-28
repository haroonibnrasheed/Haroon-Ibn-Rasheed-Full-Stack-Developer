import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Globe2, RefreshCw } from 'lucide-react';

type ProjectPreviewData = {
  id?: string;
  title: string;
  live_demo_url?: string | null;
  thumbnail_url?: string | null;
  preview_video_url?: string | null;
};

export default function LiveProjectPreview({project,active,onActivate}:{project:ProjectPreviewData;active:boolean;onActivate:()=>void}){
  const stageRef=useRef<HTMLDivElement|null>(null);
  const [inView,setInView]=useState(false);
  const [frameState,setFrameState]=useState<'idle'|'loading'|'loaded'|'error'>('idle');
  const [attempt,setAttempt]=useState(0);
  const [viewport,setViewport]=useState(typeof window!=='undefined'&&window.innerWidth<=650?390:1280);
  const frameHeight=viewport===390?720:800;
  const [scale,setScale]=useState(1);
  useEffect(()=>{
    const node=stageRef.current;
    if(!node)return;
    const observer=new IntersectionObserver(entries=>setInView(entries.some(entry=>entry.isIntersecting)),{rootMargin:'180px 0px',threshold:.01});
    observer.observe(node);
    return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    const update=()=>setViewport(window.innerWidth<=650?390:1280);
    update();window.addEventListener('resize',update,{passive:true});
    return()=>window.removeEventListener('resize',update);
  },[]);
  useEffect(()=>{
    const node=stageRef.current;if(!node)return;
    const update=()=>{const next=node.clientWidth/viewport;setScale(next);};
    update();
    const observer=new ResizeObserver(update);observer.observe(node);
    return()=>observer.disconnect();
  },[viewport]);
  const shouldLoad=Boolean(active&&inView&&project.live_demo_url);
  useEffect(()=>{setFrameState(shouldLoad?'loading':'idle');},[shouldLoad,attempt]);
  useEffect(()=>{if(!shouldLoad||frameState!=='loading')return;const timeout=window.setTimeout(()=>setFrameState('error'),15000);return()=>window.clearTimeout(timeout);},[shouldLoad,frameState,attempt]);
  return <div className={'live-showcase '+(active?'is-selected':'')} ref={stageRef}>
    <div className="browser-chrome">
      <div className="browser-lights"><i/><i/><i/></div>
      <div className="browser-address"><Globe2 size={12}/><span>{project.live_demo_url||'Project website'}</span></div>
      <span className={'preview-status '+(frameState==='loaded'?'is-live':'')}>{frameState==='loaded'?'LIVE':frameState==='loading'?'LOADING':'WEB PREVIEW'}</span>
    </div>
    <div className={'live-preview-stage '+(viewport===390?'mobile':'desktop')} data-state={frameState}>
      {shouldLoad&&frameState!=='error'&&<iframe key={(project.live_demo_url||'')+'-'+attempt} title={project.title+' live website preview'} src={project.live_demo_url||undefined} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="fullscreen" onLoad={()=>setFrameState('loaded')} onError={()=>setFrameState('error')} style={{width:viewport,height:frameHeight,transform:'scale('+scale+')'}}/>}
      {shouldLoad&&frameState==='loading'&&<div className="preview-loading"><span className="preview-spinner"/><b>Opening the real website</b><small>Connecting to the original project…</small></div>}
      {(!shouldLoad||frameState==='error')&&project.preview_video_url&&frameState==='error'&&<video className="preview-fallback-video" src={project.preview_video_url} poster={project.thumbnail_url||undefined} autoPlay muted loop playsInline controls/>}
      {(!shouldLoad||frameState==='error')&&!(frameState==='error'&&project.preview_video_url)&&<div className="preview-fallback">
        {project.thumbnail_url?<img src={project.thumbnail_url} alt={project.title+' preview thumbnail'} loading="lazy"/>:<div className="preview-fallback-art"><span>HIR / LIVE PROJECT</span><Globe2 size={38}/><b>{project.title}</b></div>}
        <div className="preview-fallback-overlay"><span>{frameState==='error'?'EMBEDDING UNAVAILABLE':'REAL WEBSITE PREVIEW'}</span><small>{frameState==='error'?'This website could not be displayed in the embedded window.':'Select Live Preview to load the original website here.'}</small>{frameState==='error'&&<button type="button" onClick={()=>{setAttempt(value=>value+1);onActivate();}}><RefreshCw size={14}/> Retry preview</button>}</div>
      </div>}
    </div>
    <div className="live-preview-caption"><span>{active?'Selected preview':'Preview paused until selected'}</span><button type="button" onClick={onActivate}>{active?'Preview selected':'Load Live Preview'} <ArrowUpRight size={13}/></button></div>
  </div>;
}
