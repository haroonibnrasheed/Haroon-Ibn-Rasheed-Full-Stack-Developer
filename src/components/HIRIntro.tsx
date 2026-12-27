import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import HIRLogo from './HIRLogo';
import './HIRIntroSound.css';
import { HIR_INTRO_SOUND_DURATION, playHIRIntroSound, type HIRIntroSoundHandle } from './hirIntroSound';

const SESSION_KEY='hir-cinematic-intro-seen';

export default function HIRIntro(){
  const [visible,setVisible]=useState(()=>{
    try{return !sessionStorage.getItem(SESSION_KEY)&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
    catch{return false;}
  });
  const [soundEnabled,setSoundEnabled]=useState(true);
  const [soundBlocked,setSoundBlocked]=useState(false);
  const [soundPlaying,setSoundPlaying]=useState(false);
  const canvasRef=useRef<HTMLCanvasElement|null>(null);
  const overlayRef=useRef<HTMLDivElement|null>(null);
  const markRef=useRef<HTMLDivElement|null>(null);
  const finished=useRef(false);
  const soundHandle=useRef<HIRIntroSoundHandle|null>(null);
  const soundEnabledRef=useRef(true);
  const resumeTimeline=useRef<null|(()=>void)>(null);
  const skipIntro=useRef<()=>void>(()=>{});

  useEffect(()=>{
    if(!visible)return;
    try{sessionStorage.setItem(SESSION_KEY,'1');}catch{/* session storage may be unavailable */}
    document.documentElement.classList.add('hir-intro-active');
    const canvas=canvasRef.current;
    const ctx=canvas?.getContext('2d');
    let raf=0;
    let width=0,height=0;
    const particleShape=document.createElement('canvas');
    particleShape.width=600;particleShape.height=220;
    const shapeCtx=particleShape.getContext('2d');
    const targets:Array<{x:number;y:number}>=[];
    if(shapeCtx){
      shapeCtx.clearRect(0,0,600,220);
      shapeCtx.fillStyle='#fff';shapeCtx.font='900 188px Arial, sans-serif';
      shapeCtx.textAlign='center';shapeCtx.textBaseline='middle';shapeCtx.fillText('HIR',300,112);
      const pixels=shapeCtx.getImageData(0,0,600,220).data;
      for(let y=0;y<220;y+=4)for(let x=0;x<600;x+=4){
        if(pixels[(y*600+x)*4+3]>120)targets.push({x,y});
      }
    }
    const stride=Math.max(1,Math.ceil(targets.length/1250));
    const particles=targets.filter((_,index)=>index%stride===0).map((target)=>({
      x:Math.random(),y:Math.random(),tx:target.x,ty:target.y,
      r:.45+Math.random()*1.15,a:.32+Math.random()*.58,
      c:Math.random()<.68?'#D6AE72':Math.random()<.72?'#36D9D0':'#7957FF',
      drift:Math.random()*Math.PI*2
    }));
    let startedAt=0;
    const resize=()=>{
      if(!canvas||!ctx)return;
      const dpr=Math.min(window.devicePixelRatio||1,1.5);
      width=window.innerWidth;height=window.innerHeight;
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    const draw=(now:number)=>{
      if(!ctx)return;
      if(!startedAt)startedAt=now;
      ctx.clearRect(0,0,width,height);
      const progress=Math.min(1,(now-startedAt)/1050);
      const scale=Math.min(width*.62/600,height*.32/220);
      const originX=(width-600*scale)/2;
      const originY=(height-220*scale)/2-24;
      particles.forEach(p=>{
        const tx=originX+p.tx*scale,ty=originY+p.ty*scale;
        if(progress<1.05){
          p.x+=(tx-p.x*width)*(.035+progress*.055)/width;
          p.y+=(ty-p.y*height)*(.035+progress*.055)/height;
        }else{
          p.x+=(tx-p.x*width)*.012/width+Math.sin(now*.001+p.drift)*.000018;
          p.y+=(ty-p.y*height)*.012/height+Math.cos(now*.0012+p.drift)*.000018;
        }
        const x=p.x*width,y=p.y*height;
        ctx.beginPath();ctx.arc(x,y,p.r,0,Math.PI*2);
        ctx.fillStyle=p.c;ctx.globalAlpha=p.a*(progress<.12?progress/.12:1);ctx.fill();
      });
      ctx.globalAlpha=1;
      raf=requestAnimationFrame(draw);
    };
    resize();window.addEventListener('resize',resize,{passive:true});raf=requestAnimationFrame(draw);
    const overlay=overlayRef.current;
    const mark=markRef.current;
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stopSound=()=>{
      soundHandle.current?.stop();
      soundHandle.current=null;
      setSoundPlaying(false);
    };
    const complete=()=>{
      if(finished.current)return;
      finished.current=true;
      stopSound();
      if(overlay){
        gsap.to(overlay,{autoAlpha:0,duration:.28,ease:'power2.out',onComplete:()=>setVisible(false)});
      }else setVisible(false);
    };
    const skip=()=>{
      stopSound();
      gsap.killTweensOf([overlay,mark]);
      complete();
    };
    skipIntro.current=skip;
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')skip();};
    window.addEventListener('keydown',onKey);
    let timeline:gsap.core.Timeline|null=null;
    const startSound=async()=>{
      if(!soundEnabledRef.current)return true;
      const handle=await playHIRIntroSound();
      if(!handle)return false;
      if(finished.current){handle.stop();return false;}
      soundHandle.current=handle;
      setSoundPlaying(true);
      setSoundBlocked(false);
      return true;
    };
    if(reduce){complete();}
    else if(overlay&&mark){
      timeline=gsap.timeline({onComplete:complete});
      const tl=timeline;
      resumeTimeline.current=()=>tl.resume();
      tl.fromTo('.hir-intro-energy',{scaleX:0,autoAlpha:0},{scaleX:1,autoAlpha:1,duration:.62,stagger:.12,ease:'power3.out'})
        .call(()=>{
          if(!soundEnabledRef.current)return;
          tl.pause();
          void startSound().then((ok)=>{
            if(ok)tl.resume();
            else setSoundBlocked(true);
          });
        })
        .fromTo(mark,{autoAlpha:0,scale:.38,rotationY:-42,rotationX:12,filter:'blur(12px)'},{autoAlpha:1,scale:1,rotationY:0,rotationX:0,filter:'blur(0px)',duration:.9,ease:'back.out(1.35)'})
        .fromTo('.hir-intro-particle-burst',{scale:.25,autoAlpha:0},{scale:1,autoAlpha:.9,duration:.48,ease:'power2.out'},'-=.55')
        .fromTo('.hir-intro-beam',{xPercent:-130,autoAlpha:0},{xPercent:130,autoAlpha:1,duration:.72,ease:'power2.inOut'},'-=.24')
        .fromTo('.hir-intro-name span',{y:24,autoAlpha:0},{y:0,autoAlpha:1,duration:.42,stagger:.018,ease:'power3.out'},'-=.22')
        .fromTo('.hir-intro-role',{y:12,autoAlpha:0},{y:0,autoAlpha:1,duration:.4,ease:'power2.out'},'-=.18')
        .to('.hir-intro-brand',{autoAlpha:0,y:-8,duration:.18},'+=.28');
      const brand=document.querySelector('.brand-logo-link') as HTMLElement|null;
      if(brand){
        tl.add(()=>{
          const target=brand.getBoundingClientRect();
          const source=mark.getBoundingClientRect();
          gsap.to(mark,{x:target.left+target.width/2-(source.left+source.width/2),y:target.top+target.height/2-(source.top+source.height/2),scale:.43,duration:.58,ease:'power3.inOut'});
        },'>');
        tl.to(overlay,{autoAlpha:0,duration:.32,ease:'power2.out'},'>+=.454');
      }
    }
    return()=>{
      stopSound();
      cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('keydown',onKey);
      gsap.killTweensOf([overlay,mark]);document.documentElement.classList.remove('hir-intro-active');
      resumeTimeline.current=null;
      skipIntro.current=()=>{};
    };
  },[visible]);

  const toggleSound=()=>{
    const next=!soundEnabled;
    soundEnabledRef.current=next;
    soundHandle.current?.setMuted(!next);
    setSoundEnabled(next);
    if(!next&&soundBlocked){
      setSoundBlocked(false);
      resumeTimeline.current?.();
    }
  };
  const enableSound=async()=>{
    if(!soundEnabledRef.current)return;
    const handle=await playHIRIntroSound();
    if(!handle)return;
    if(finished.current){handle.stop();return;}
    soundHandle.current=handle;
    setSoundPlaying(true);
    setSoundBlocked(false);
    resumeTimeline.current?.();
  };

  if(!visible)return null;
  return <div className="hir-intro-overlay" ref={overlayRef} aria-label="HIR brand introduction" role="dialog" aria-modal="true">
    <div className="hir-intro-energy hir-intro-energy--violet"/>
    <div className="hir-intro-energy hir-intro-energy--cyan"/>
    <div className="hir-intro-energy hir-intro-energy--gold"/>
    <div className="hir-intro-wave"/>
    <canvas ref={canvasRef} className="hir-intro-particles" aria-hidden="true"/>
    <div className="hir-intro-stage">
      <div className="hir-intro-mark" ref={markRef}><HIRLogo variant="navbar" animated={false} title="HIR — Haroon Ibn Rasheed"/></div>
      <div className="hir-intro-particle-burst" aria-hidden="true"/>
      <div className="hir-intro-beam" aria-hidden="true"/>
      <div className="hir-intro-brand">
        <h2 className="hir-intro-name" aria-label="Haroon Ibn Rasheed">{Array.from('HAROON IBN RASHEED').map((letter,index)=><span key={index}>{letter===' '?'\u00a0':letter}</span>)}</h2>
        <p className="hir-intro-role">FULL-STACK DEVELOPER</p>
      </div>
    </div>
    <div className="hir-intro-controls">
      {soundBlocked&&soundEnabled&&<button className="hir-intro-enable-sound" type="button" onClick={enableSound}>ENABLE INTRO SOUND <span>↗</span></button>}
      <button className="hir-intro-sound-toggle" type="button" onClick={toggleSound} aria-pressed={soundEnabled}>
        {soundEnabled?(soundPlaying?'SOUND ON':'SOUND READY'):'SOUND OFF'}
      </button>
    </div>
    <button className="hir-intro-skip" type="button" onClick={()=>skipIntro.current()}>SKIP INTRO <span>↗</span></button>
    <span className="hir-intro-corner">HIR / DIGITAL IDENTITY</span>
    <span className="hir-intro-sound-duration" aria-hidden="true">{HIR_INTRO_SOUND_DURATION.toFixed(2)}s</span>
  </div>;
}
