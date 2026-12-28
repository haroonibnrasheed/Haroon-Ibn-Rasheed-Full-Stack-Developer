import React, { useId } from 'react';

type HIRLogoProps = {
  variant?: 'primary' | 'navbar' | 'favicon' | 'admin';
  className?: string;
  animated?: boolean;
  title?: string;
};

export default function HIRLogo({variant='navbar',className='',animated=true,title='HR — Haroon Ibn Rasheed'}:HIRLogoProps){
  const uid=useId().replace(/:/g,'');
  const square=variant==='admin'||variant==='favicon';
  const hPath='M25 28V112 M25 70H95 M95 28V112';
  const rPath='M139 112V28H175C208 28 208 70 175 70H139 M175 70L213 112';
  return <svg className={`hir-logo hir-logo--${variant} ${animated?'is-animated':''} ${className}`} viewBox={square?'0 0 160 160':'0 0 240 140'} role="img" aria-labelledby={`hr-logo-title-${uid}`} xmlns="http://www.w3.org/2000/svg">
    <title id={`hr-logo-title-${uid}`}>{title}</title>
    <defs>
      <linearGradient id={`hr-metal-${uid}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fffdf5"/><stop offset=".25" stopColor="#9ffaf0"/>
        <stop offset=".52" stopColor="#eefaff"/><stop offset=".77" stopColor="#c6baff"/><stop offset="1" stopColor="#f6d69a"/>
      </linearGradient>
      <linearGradient id={`hr-orbit-${uid}`} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#a78bfa"/><stop offset=".52" stopColor="#36e5dc"/><stop offset="1" stopColor="#f2cf8e"/>
      </linearGradient>
      <linearGradient id={`hr-sweep-${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0"/><stop offset=".32" stopColor="#f5d89d" stopOpacity=".22"/>
        <stop offset=".5" stopColor="#fff" stopOpacity="1"/><stop offset=".68" stopColor="#a9fff6" stopOpacity=".9"/><stop offset="1" stopColor="#fff" stopOpacity="0"/>
      </linearGradient>
      <filter id={`hr-glow-${uid}`} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="3.2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <clipPath id={`hr-letters-clip-${uid}`}>
        <path d={hPath} fill="none" stroke="#fff" strokeWidth="18" strokeLinecap="square" strokeLinejoin="round"/>
        <path d={rPath} fill="none" stroke="#fff" strokeWidth="18" strokeLinecap="square" strokeLinejoin="round"/>
      </clipPath>
    </defs>
    {square&&<rect x="5" y="5" width="150" height="150" rx="28" fill="#0b1120" stroke="#d6ae72" strokeOpacity=".62" strokeWidth="1.8"/>}
    <g className="hr-lettermark-art" transform={square?'translate(11 43) scale(.73)':'translate(0 0)'}>
      <path className="hir-orbit" d="M15 120C48 4 180 -7 227 48" fill="none" stroke={`url(#hr-orbit-${uid})`} strokeWidth="1.5" strokeDasharray="4 8" opacity=".6"/>
      <path d="M18 124C73 145 181 140 228 52" fill="none" stroke="#d6ae72" strokeWidth="1" opacity=".38"/>
      <g className="hir-letter hir-letter-h">
        <path d={hPath} fill="none" stroke="#07101d" strokeWidth="21" strokeLinecap="square" strokeLinejoin="round" transform="translate(0 3)"/>
        <path className="hir-letter-stroke" d={hPath} fill="none" stroke={`url(#hr-metal-${uid})`} strokeWidth="14" strokeLinecap="square" strokeLinejoin="round" filter={`url(#hr-glow-${uid})`}/>
        <path d="M25 30V110 M95 30V110" fill="none" stroke="#fff8e8" strokeWidth="1.15" opacity=".64"/>
        <path d="M95 70H108L115 63" fill="none" stroke="#65f4ec" strokeWidth="2.2" strokeLinecap="round" className="hir-circuit"/>
        <circle cx="115" cy="63" r="2.8" fill="#65f4ec" className="hir-node"/>
      </g>
      <g className="hir-letter hir-letter-r">
        <path d={rPath} fill="none" stroke="#07101d" strokeWidth="21" strokeLinecap="square" strokeLinejoin="round" transform="translate(0 3)"/>
        <path className="hir-letter-stroke" d={rPath} fill="none" stroke={`url(#hr-metal-${uid})`} strokeWidth="14" strokeLinecap="square" strokeLinejoin="round" filter={`url(#hr-glow-${uid})`}/>
        <path d="M140 30H175C204 30 204 69 175 69H140" fill="none" stroke="#fff8e8" strokeWidth="1.15" opacity=".64"/>
        <path d="M175 70H190L198 79" fill="none" stroke="#a99aff" strokeWidth="2.2" strokeLinecap="round" className="hir-circuit"/>
        <circle cx="198" cy="79" r="2.8" fill="#f2cf8e" className="hir-node hir-node--delay"/>
      </g>
      <g className="hir-logo-sweep" clipPath={`url(#hr-letters-clip-${uid})`} aria-hidden="true">
        <rect className="hir-light-sweep" x="-34" y="12" width="48" height="120" fill={`url(#hr-sweep-${uid})`}/>
      </g>
      <path d="M19 22L27 14M215 119L223 127" stroke="#d6ae72" strokeWidth="2" strokeLinecap="round"/>
    </g>
  </svg>;
}
