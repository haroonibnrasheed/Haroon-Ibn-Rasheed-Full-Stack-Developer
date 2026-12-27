import { useEffect, useRef } from 'react';

type Particle = { x:number; y:number; radius:number; speed:number; drift:number; phase:number; color:number; alpha:number };

export default function HeroAtmosphere(){
  const canvasRef=useRef<HTMLCanvasElement|null>(null);

  useEffect(()=>{
    const canvas=canvasRef.current;
    const hero=canvas?.closest('.hero') as HTMLElement|null;
    const context=canvas?.getContext('2d',{alpha:true});
    if(!canvas||!hero||!context)return;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer=window.matchMedia('(pointer:fine)').matches;
    let width=0,height=0,raf=0,active=!document.hidden;
    let pointerX=.72,pointerY=.48,targetX=.72,targetY=.48;
    const dpr=Math.min(window.devicePixelRatio||1,1.5);
    const palette=['#7957FF','#36D9D0','#D6AE72'];
    const particles:Particle[]=Array.from({length:reduced?12:42},(_,i)=>({
      x:Math.random(),y:Math.random(),radius:.55+Math.random()*1.35,
      speed:.000035+Math.random()*.00009,drift:.000025+Math.random()*.00007,
      phase:Math.random()*Math.PI*2,color:i%3,alpha:.14+Math.random()*.3
    }));
    const resize=()=>{
      const rect=hero.getBoundingClientRect();
      width=rect.width;height=rect.height;
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      canvas.style.width=width+'px';canvas.style.height=height+'px';
      context.setTransform(dpr,0,0,dpr,0,0);
    };
    const onPointer=(event:PointerEvent)=>{
      const rect=hero.getBoundingClientRect();
      targetX=Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));
      targetY=Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));
      hero.style.setProperty('--spot-x',(targetX*100)+'%');
      hero.style.setProperty('--spot-y',(targetY*100)+'%');
    };
    const draw=(timestamp:number)=>{
      context.clearRect(0,0,width,height);
      if(!reduced){
        pointerX+=(targetX-pointerX)*.035;
        pointerY+=(targetY-pointerY)*.035;
        particles.forEach(p=>{
          p.x+=p.speed*(1+pointerX*.12);
          p.y+=Math.sin(timestamp*.00022+p.phase)*p.drift;
          if(p.x>1.02){p.x=-.02;p.y=Math.random();}
          if(p.y<-.02)p.y=1.02;
          if(p.y>1.02)p.y=-.02;
          const px=p.x*width+(pointerX-.5)*12;
          const py=p.y*height+(pointerY-.5)*9;
          context.beginPath();context.arc(px,py,p.radius,0,Math.PI*2);
          context.fillStyle=palette[p.color];context.globalAlpha=p.alpha;
          context.fill();
        });
        context.globalAlpha=1;
        const trail=(y:number,curve:number,color:string,phase:number)=>{
          const shift=Math.sin(timestamp*.00012+phase)*22;
          const gradient=context.createLinearGradient(0,y*height,width,y*height);
          gradient.addColorStop(0,'rgba(121,87,255,0)');
          gradient.addColorStop(.25,color);
          gradient.addColorStop(.72,color);
          gradient.addColorStop(1,'rgba(54,217,208,0)');
          context.beginPath();
          context.moveTo(-30,y*height+shift);
          context.bezierCurveTo(width*.28,y*height+curve+shift,width*.58,y*height-curve+shift,width+30,y*height+shift);
          context.strokeStyle=gradient;context.globalAlpha=.24;context.lineWidth=1.1;
          context.shadowColor=color;context.shadowBlur=9;context.stroke();context.shadowBlur=0;
        };
        trail(.12,38,'#7957FF',0);
        trail(.88,-34,'#36D9D0',2.2);
        trail(.96,22,'#D6AE72',4.1);
        context.globalAlpha=1;
      }else{
        particles.forEach(p=>{
          context.beginPath();context.arc(p.x*width,p.y*height,p.radius,0,Math.PI*2);
          context.fillStyle=palette[p.color];context.globalAlpha=p.alpha*.55;context.fill();
        });
        context.globalAlpha=1;
      }
      if(!reduced&&active)raf=window.requestAnimationFrame(draw);
    };
    resize();
    const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(hero);
    const visibilityObserver=new IntersectionObserver(([entry])=>{
      active=entry.isIntersecting&&!document.hidden;
      if(active&&!reduced&&!raf)raf=window.requestAnimationFrame(draw);
      if(!active&&raf){window.cancelAnimationFrame(raf);raf=0;}
    },{threshold:0});
    visibilityObserver.observe(hero);
    const onVisibility=()=>{active=!document.hidden;if(active&&!reduced&&!raf)raf=window.requestAnimationFrame(draw);if(!active&&raf){window.cancelAnimationFrame(raf);raf=0;}};
    document.addEventListener('visibilitychange',onVisibility);
    if(finePointer&&!reduced)hero.addEventListener('pointermove',onPointer,{passive:true});
    if(reduced)draw(0);else if(active)raf=window.requestAnimationFrame(draw);
    return()=>{
      window.cancelAnimationFrame(raf);resizeObserver.disconnect();visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange',onVisibility);
      hero.removeEventListener('pointermove',onPointer);
      hero.style.removeProperty('--spot-x');hero.style.removeProperty('--spot-y');
    };
  },[]);

  return <canvas ref={canvasRef} className="hero-particle-canvas" aria-hidden="true"/>;
}
