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
    <div className="hir-intro-energy hir-intro-energy--violet"/>
    <div className="hir-intro-energy hir-intro-energy--cyan"/>
    <div className="hir-intro-energy hir-intro-energy--gold"/>
    <div className="hir-intro-wave"/>
    <div className="hir-intro-corner-light hir-intro-corner-light--top-left" aria-hidden="true"/>
    <div className="hir-intro-corner-light hir-intro-corner-light--top-right" aria-hidden="true"/>
    <div className="hir-intro-corner-light hir-intro-corner-light--bottom-left" aria-hidden="true"/>
    <div className="hir-intro-corner-light hir-intro-corner-light--bottom-right" aria-hidden="true"/>
      <div className="hr-rocket-flight" aria-hidden="true">
        <svg className="hr-rocket-craft" viewBox="0 0 260 80" role="presentation">
          <defs>
            <linearGradient id="hr-rocket-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff"/>
              <stop offset=".22" stopColor="#dce6f0"/>
              <stop offset=".52" stopColor="#8f9eaf"/>
              <stop offset=".78" stopColor="#e7edf3"/>
              <stop offset="1" stopColor="#718096"/>
            </linearGradient>
            <linearGradient id="hr-rocket-nose" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#dbe4ed"/>
              <stop offset=".72" stopColor="#ffffff"/>
              <stop offset="1" stopColor="#aebdca"/>
            </linearGradient>
            <linearGradient id="hr-rocket-flame" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ff6a24" stopOpacity="0"/>
              <stop offset=".38" stopColor="#ff8d35" stopOpacity=".48"/>
              <stop offset=".72" stopColor="#fff0c0" stopOpacity=".95"/>
              <stop offset="1" stopColor="#ffffff"/>
            </linearGradient>
            <linearGradient id="hr-rocket-trail" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0"/>
              <stop offset=".54" stopColor="#ffb35a" stopOpacity=".16"/>
              <stop offset="1" stopColor="#fff4d4" stopOpacity=".82"/>
            </linearGradient>
            <radialGradient id="hr-rocket-window">
              <stop offset="0" stopColor="#bffaff"/>
              <stop offset=".58" stopColor="#3685a8"/>
              <stop offset="1" stopColor="#101d35"/>
            </radialGradient>
            <filter id="hr-rocket-soft-glow" x="-30%" y="-100%" width="160%" height="300%">
              <feGaussianBlur stdDeviation="5"/>
            </filter>
          </defs>
          <path d="M0 40 C34 25 75 26 116 34 L116 46 C75 54 34 55 0 40Z" fill="url(#hr-rocket-trail)" filter="url(#hr-rocket-soft-glow)"/>
          <path className="hr-rocket-exhaust" d="M88 40 C58 28 27 31 0 40 C31 49 58 52 88 40Z" fill="url(#hr-rocket-flame)"/>
          <path d="M103 29 L83 10 L119 25 L132 29Z" fill="#8795a5" stroke="#e7edf3" strokeWidth="1"/>
          <path d="M103 51 L83 70 L119 55 L132 51Z" fill="#718092" stroke="#c6d0da" strokeWidth="1"/>
          <path d="M104 28 C137 17 187 18 226 28 L252 40 L226 52 C187 62 137 63 104 52Z" fill="url(#hr-rocket-body)" stroke="#f7fbff" strokeWidth="1.15"/>
          <path d="M202 24 C222 27 239 33 252 40 C239 47 222 53 202 56Z" fill="url(#hr-rocket-nose)"/>
          <path d="M109 31 C141 22 181 23 211 30" fill="none" stroke="#ffffff" strokeOpacity=".88" strokeWidth="2"/>
          <path d="M110 49 C148 58 186 57 214 50" fill="none" stroke="#526274" strokeOpacity=".48" strokeWidth="1.5"/>
          <path d="M123 28 L123 52 M132 25 L132 55" stroke="#66788a" strokeOpacity=".65" strokeWidth="1.2"/>
          <circle cx="154" cy="34" r="4.3" fill="url(#hr-rocket-window)" stroke="#ffffff" strokeWidth="1.2"/>
          <circle cx="170" cy="32.5" r="3.2" fill="url(#hr-rocket-window)" stroke="#ffffff" strokeWidth="1"/>
          <path d="M99 34 L88 34 L88 46 L99 46Z" fill="#27384a"/>
          <path d="M89 35 L77 40 L89 45Z" fill="#c5d0db"/>
          <path d="M107 39 H222" stroke="#ffffff" strokeOpacity=".32" strokeWidth=".8"/>
        </svg>
      </div>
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
