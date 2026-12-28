import { useCallback, useEffect, useRef, useState } from 'react';
import HIRLogo from './HIRLogo';
import { playHIRIntroSound, type HIRIntroSoundHandle } from './hirIntroSound';

export default function HIRIntro(){
  const [visible,setVisible]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const soundHandle=useRef<HIRIntroSoundHandle|null>(null);
  const finished=useRef(false);

  const finish=useCallback(()=>{
    if(finished.current)return;
    finished.current=true;
    soundHandle.current?.stop();
    soundHandle.current=null;
    document.documentElement.classList.remove('hir-intro-active');
    setVisible(false);
  },[]);

  useEffect(()=>{
    if(!visible)return;
    finished.current=false;
    document.documentElement.classList.add('hir-intro-active');
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finishTimer=window.setTimeout(finish,reduce?0:9100);
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')finish();};
    window.addEventListener('keydown',onKey);
    if(!reduce){
      const soundTimer=window.setTimeout(()=>{
        void playHIRIntroSound().then(handle=>{
          if(!handle||finished.current){handle?.stop();return;}
          soundHandle.current=handle;
        }).catch(()=>{});
      },420);
      return()=>{
        window.clearTimeout(finishTimer);
        window.clearTimeout(soundTimer);
        window.removeEventListener('keydown',onKey);
        soundHandle.current?.stop();
        soundHandle.current=null;
        document.documentElement.classList.remove('hir-intro-active');
      };
    }
    return()=>{
      window.clearTimeout(finishTimer);
      window.removeEventListener('keydown',onKey);
      document.documentElement.classList.remove('hir-intro-active');
    };
  },[visible,finish]);

  if(!visible)return null;
  return <div className="hir-intro-overlay hir-intro-overlay--safe" aria-label="HR brand introduction" role="dialog" aria-modal="true">
    <video className="hir-intro-coding-video" autoPlay muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1}>
      <source src="https://www.pexels.com/download/video/7534244/" type="video/mp4"/>
    </video>
    <div className="hir-intro-energy hir-intro-energy--violet"/>
    <div className="hir-intro-energy hir-intro-energy--cyan"/>
    <div className="hir-intro-energy hir-intro-energy--gold"/>
    <div className="hir-intro-wave"/>
    <div className="hir-intro-corner-light hir-intro-corner-light--top-left" aria-hidden="true"/>
    <div className="hir-intro-corner-light hir-intro-corner-light--top-right" aria-hidden="true"/>
    <div className="hir-intro-corner-light hir-intro-corner-light--bottom-left" aria-hidden="true"/>
    <div className="hir-intro-corner-light hir-intro-corner-light--bottom-right" aria-hidden="true"/>
    <div className="hir-intro-stage hir-intro-stage--safe">
      <div className="hir-intro-orbit hir-intro-orbit--cinematic" aria-hidden="true">
        <span className="hir-intro-orbit__ring hir-intro-orbit__ring--outer"/>
        <span className="hir-intro-orbit__ring hir-intro-orbit__ring--middle"/>
        <span className="hir-intro-orbit__ring hir-intro-orbit__ring--inner"/>
        <span className="hir-intro-orbit__satellite hir-intro-orbit__satellite--gold"/>
        <span className="hir-intro-orbit__satellite hir-intro-orbit__satellite--cyan"/>
      </div>
      <div className="hir-intro-mark hir-intro-mark--safe">
        <HIRLogo variant="navbar" animated={false} title="HR — Haroon Ibn Rasheed"/>
        <div className="hr-writing-overlay" aria-hidden="true">
          <svg viewBox="0 0 240 140" preserveAspectRatio="none" role="presentation">
            <defs>
              <linearGradient id="hr-write-metal" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fffdf5"/>
                <stop offset=".25" stopColor="#9ffaf0"/>
                <stop offset=".52" stopColor="#eefaff"/>
                <stop offset=".77" stopColor="#c6baff"/>
                <stop offset="1" stopColor="#f6d69a"/>
              </linearGradient>
              <filter id="hr-write-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.2" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            <g className="hr-write-lines" fill="none" stroke="url(#hr-write-metal)" strokeWidth="14" strokeLinecap="square" strokeLinejoin="round" filter="url(#hr-write-glow)">
              <path className="hr-write-path hr-write-h-one" d="M25 28V112"/>
              <path className="hr-write-path hr-write-h-cross" d="M25 70H95"/>
              <path className="hr-write-path hr-write-h-two" d="M95 28V112"/>
              <path className="hr-write-path hr-write-r-one" d="M139 112V28"/>
              <path className="hr-write-path hr-write-r-bowl" d="M139 28H175C208 28 208 70 175 70H139"/>
              <path className="hr-write-path hr-write-r-leg" d="M175 70L213 112"/>
            </g>
          </svg>
        </div>
      </div>
      <div className="hir-intro-particle-burst"/>
      <div className="hir-intro-beam"/>
      <div className="hir-intro-brand hir-intro-brand--safe">
        <h2 className="hir-intro-name">HAROON IBN RASHEED</h2>
        <p className="hir-intro-role">FULL-STACK DEVELOPER</p>
      </div>
    </div>
    <button className="hir-intro-skip" type="button" onClick={finish}>SKIP INTRO <span>↗</span></button>
    <span className="hir-intro-corner">HR / DIGITAL IDENTITY</span>
  </div>;
}
