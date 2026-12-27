import React, { useId } from 'react';

type HIRLogoProps = {
  variant?: 'primary' | 'navbar' | 'favicon' | 'admin';
  className?: string;
  animated?: boolean;
  title?: string;
};

export default function HIRLogo({variant='navbar',className='',animated=true,title='HIR — Haroon Ibn Rasheed'}:HIRLogoProps){
  const uid=useId().replace(/:/g,'');
  const compact=variant==='navbar'||variant==='favicon';
  const square=variant==='admin'||variant==='favicon';
  return <svg className={`hir-logo hir-logo--${variant} ${animated?'is-animated':''} ${className}`} viewBox={square?'0 0 160 160':compact?'0 0 230 112':'0 0 620 210'} role="img" aria-labelledby={`hir-logo-title-${uid}`} xmlns="http://www.w3.org/2000/svg">
    <title id={`hir-logo-title-${uid}`}>{title}</title>
    <defs>
      <linearGradient id={`hir-metal-${uid}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset=".24" stopColor="#8af5ed"/><stop offset=".52" stopColor="#e9f7ff"/><stop offset=".76" stopColor="#aebaff"/><stop offset="1" stopColor="#f5d99f"/></linearGradient>
      <linearGradient id={`hir-depth-${uid}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffffff"/><stop offset=".38" stopColor="#63eee5"/><stop offset=".72" stopColor="#a7b4ff"/><stop offset="1" stopColor="#f1d39a"/></linearGradient>
      <linearGradient id={`hir-spectrum-${uid}`}><stop stopColor="#a78bfa"/><stop offset=".52" stopColor="#36e5dc"/><stop offset="1" stopColor="#f2cf8e"/></linearGradient>
      <filter id={`hir-glow-${uid}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <path id={`hir-letterform-${uid}`} d="M20 24V108 M20 66H76 M76 24V108 M99 24H119 M109 24V108 M145 108V24H178C205 24 205 65 178 65H145 M178 65L207 108" />
    </defs>
    {square&&<><rect x="8" y="8" width="144" height="144" rx="28" fill="#0b1120" stroke="#d6ae72" strokeOpacity=".55"/><path d="M18 37H37M123 123H142" stroke={`url(#hir-spectrum-${uid})`} strokeWidth="2" strokeLinecap="round"/></>}
    <g transform={square?'translate( -4 15) scale(.76) translate(0 0)':compact?'translate(8 4) scale(.96)':'translate(18 14) scale(1.28)'}>
      <path d="M8 120C52 -5 180 -17 218 65" fill="none" stroke={`url(#hir-spectrum-${uid})`} strokeWidth="1.5" strokeDasharray="5 8" opacity=".65" className="hir-orbit"/>
      <path d="M7 120C53 160 169 160 218 65" fill="none" stroke="#d6ae72" strokeWidth="1" opacity=".42"/>
      <use href={`#hir-letterform-${uid}`} transform="translate(0 5)" fill="none" stroke="#080b14" strokeWidth="17" strokeLinejoin="round" strokeLinecap="square"/>
      <use href={`#hir-letterform-${uid}`} fill="none" stroke="url(#hir-depth-${uid})" strokeWidth="14" strokeLinejoin="round" strokeLinecap="square" className="hir-letter-stroke"/>
      <path d="M20 24V108 M76 24V108 M109 24V108 M145 108V24H178C205 24 205 65 178 65H145" fill="none" stroke="#fff4d9" strokeWidth="1.2" opacity=".62"/>
      <path d="M76 66H88L94 60 M119 45H130L136 39 M178 65H191L198 72" fill="none" stroke="#65f4ec" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="hir-circuit"/>
      <circle cx="94" cy="60" r="3.2" fill="#65f4ec" className="hir-node"/><circle cx="136" cy="39" r="3.2" fill="#a99aff" className="hir-node hir-node--delay"/><circle cx="198" cy="72" r="3.2" fill="#f2cf8e" className="hir-node"/>
      <path d="M28 18L34 12M200 113L206 119" stroke="#d6ae72" strokeWidth="2" strokeLinecap="round"/>
    </g>
    {!compact&&!square&&<g fill="#f4f2ed"><text x="315" y="94" fontFamily="Manrope, sans-serif" fontSize="35" fontWeight="800" letterSpacing="3">HAROON IBN RASHEED</text><text x="318" y="126" fill="#d6ae72" fontFamily="DM Mono, monospace" fontSize="13" letterSpacing="4">FULL-STACK DEVELOPER</text><text x="318" y="157" fill="#aeb6c5" fontFamily="DM Sans, sans-serif" fontSize="12">Building Modern Websites, ERP Systems &amp; AI-Powered Applications.</text></g>}
    {compact&&<text x="0" y="0" opacity="0" aria-hidden="true">HIR</text>}
  </svg>;
}
