import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import HIRLogo from './HIRLogo';

const SESSION_KEY='hir-cinematic-intro-seen';

export default function HIRIntro(){
  const [visible,setVisible]=useState(()=>{
    try{return !sessionStorage.getItem(SESSION_KEY)&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
    catch{return false;}
  });
  const canvasRef=useRef<HTMLCanvasElement|null>(null);
  const overlayRef=useRef<HTMLDivElement|null>(null);
  const markRef=useRef<HTMLDivElement|null>(null);
  const finished=useRef(false);

  useEffect(()=>{
    if(!visible)return;
    try{sessionStorage.setItem(SESSION_KEY,'1');}catch{/* session storage may be unavailable */}
    document.documentElement.classList.add('hir-intro-active');
    const canvas=canvasRef.current;
    const ctx=canvas?.getContext('2d');
    let raf=0;
    let width=0,height=0;
    const particles=Array.from({length:105},()=>({x:Math.random(),y:Math.random(),r:.45+Math.random()*1.45,v:.0005+Math.random()*.0016,a:.25+Math.random()*.65,c:Math.random()>.5?'#D6AE72':Math.random()>.5?'#36D9D0':'#7957FF'}));
    const resize=()=>{
      if(!canvas||!ctx)return;
      const dpr=Math.min(window.devicePixelRatio||1,1.5);
      width=window.innerWidth;height=window.innerHeight;
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    const draw=()=>{
      if(!ctx)return;
      ctx.clearRect(0,0,width,height);
      particles.forEach(p=>{
        p.x+=p.v*(p.x<.5?1:-1);
        if(p.x<-.03||p.x>1.03){p.x=p.x<0?1:0;p.y=Math.random();}
        const x=p.x*width,y=p.y*height;
        ctx.beginPath();ctx.arc(x,y,p.r,0,Math.PI*2);
        ctx.fillStyle=p.c;ctx.globalAlpha=p.a;ctx.fill();
      });
      ctx.globalAlpha=1;
      raf=requestAnimationFrame(draw);
    };
    resize();window.addEventListener('resize',resize,{passive:true});raf=requestAnimationFrame(draw);
    const overlay=overlayRef.current;
    const mark=markRef.current;
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const complete=()=>{
      if(finished.current)return;
      finished.current=true;
      if(overlay){
        gsap.to(overlay,{autoAlpha:0,duration:.28,ease:'power2.out',onComplete:()=>setVisible(false)});
      }else setVisible(false);
    };
    const skip=()=>{
      gsap.killTweensOf([overlay,mark]);
      complete();
    };
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')skip();};
    window.addEventListener('keydown',onKey);
    if(reduce){complete();}
    else if(overlay&&mark){
      const tl=gsap.timeline({onComplete:complete});
      tl.fromTo('.hir-intro-energy',{scaleX:0,autoAlpha:0},{scaleX:1,autoAlpha:1,duration:.62,stagger:.12,ease:'power3.out'})
        .fromTo(mark,{autoAlpha:0,scale:.38,rotationY:-42,rotationX:12,filter:'blur(12px)'},{autoAlpha:1,scale:1,rotationY:0,rotationX:0,filter:'blur(0px)',duration:.9,ease:'back.out(1.35)'},'-=.12')
        .fromTo('.hir-intro-particle-burst',{scale:.25,autoAlpha:0},{scale:1,autoAlpha:.9,duration:.48,ease:'power2.out'},'-=.55')
        .fromTo('.hir-intro-beam',{xPercent:-130,autoAlpha:0},{xPercent:130,autoAlpha:1,duration:.72,ease:'power2.inOut'},'-=.24')
        .fromTo('.hir-intro-name span',{y:24,autoAlpha:0},{y:0,autoAlpha:1,duration:.42,stagger:.018,ease:'power3.out'},'-=.22')
        .fromTo('.hir-intro-role',{y:12,autoAlpha:0},{y:0,autoAlpha:1,duration:.4,ease:'power2.out'},'-=.18')
        .to('.hir-intro-brand',{autoAlpha:0,y:-8,duration:.18},'+=.28');
      const skipButton=overlay.querySelector('.hir-intro-skip');
      skipButton?.addEventListener('click',skip);
      const brand=document.querySelector('.brand-logo-link') as HTMLElement|null;
      if(brand){
        tl.add(()=>{
          const target=brand.getBoundingClientRect();
          const source=mark.getBoundingClientRect();
          gsap.to(mark,{x:target.left+target.width/2-(source.left+source.width/2),y:target.top+target.height/2-(source.top+source.height/2),scale:.43,duration:.58,ease:'power3.inOut'});
        },'>');
        tl.to(overlay,{autoAlpha:0,duration:.32,ease:'power2.out'},'>-.12');
      }
    }
    return()=>{
      cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('keydown',onKey);
      gsap.killTweensOf([overlay,mark]);document.documentElement.classList.remove('hir-intro-active');
    };
  },[visible]);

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
    <button className="hir-intro-skip" type="button" onClick={()=>{gsap.killTweensOf([overlayRef.current,markRef.current]);gsap.to(overlayRef.current,{autoAlpha:0,duration:.2,onComplete:()=>setVisible(false)});}}>SKIP INTRO <span>↗</span></button>
    <span className="hir-intro-corner">HIR / DIGITAL IDENTITY</span>
  </div>;
}
