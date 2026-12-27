import { useEffect, useMemo, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail, Menu, X, Code2, Database, Layers3, Sparkles, Workflow, Gamepad2, Globe2, MessageCircle, Users } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import AdminDashboard from './AdminDashboard';
import HIRLogo from './components/HIRLogo';

const skills = [
  { title:'Frontend', items:['HTML','CSS','JavaScript','React','Tailwind CSS'], icon:Code2 },
  { title:'Backend', items:['Node.js','APIs','Authentication','Server-side development'], icon:Layers3 },
  { title:'Database', items:['PostgreSQL','Supabase','Database architecture'], icon:Database },
  { title:'Tools & Focus', items:['Git','GitHub','VS Code','ERP','CRM','SaaS','AI integration','Automation'], icon:Workflow },
];
const marqueeItems = [{label:'WEB EXPERIENCES',icon:Globe2},{label:'ERP SYSTEMS',icon:Database},{label:'CRM SOLUTIONS',icon:Users},{label:'AI APPLICATIONS',icon:Sparkles},{label:'GAME DEVELOPMENT',icon:Gamepad2},{label:'SAAS PLATFORMS',icon:Layers3},{label:'BUSINESS AUTOMATION',icon:Workflow},{label:'FULL-STACK DEVELOPMENT',icon:Code2}];
const categories = ['All','Websites','ERP Systems','CRM Systems','SaaS Platforms','AI Applications','Game Development','Quran Academy Platforms','Business Automation'];
const capabilities = [
  ['01','Full-Stack Development','Thoughtful interfaces backed by reliable application architecture.'],
  ['02','ERP & Business Systems','Connected workflows that help teams manage complex operations.'],
  ['03','AI-Powered Applications','Useful AI integrations designed around real user needs.'],
  ['04','Automation & Platforms','Scalable digital products, SaaS tools and streamlined processes.'],
];
export function PublicPortfolio(){
  const reduceMotion = useReducedMotion();
  const [menuOpen,setMenuOpen]=useState(false);
  const [filter,setFilter]=useState('All');
  const [search,setSearch]=useState('');
  const [projects,setProjects]=useState<any[]>([]);
  const [form,setForm]=useState({name:'',email:'',subject:'',project_type:'',budget:'',message:''});
  const [sending,setSending]=useState(false);
  const [notice,setNotice]=useState('');
  const [profileImage,setProfileImage]=useState(`${import.meta.env.BASE_URL}images/Modern%20Studio%20Portrait%20with%20MacBook%20and%20Plants.png`);
  useEffect(()=>{if(!supabase)return;supabase.from('site_settings').select('setting_value').eq('setting_key','public_profile_image').maybeSingle().then(({data})=>{const url=(data?.setting_value as any)?.url;if(url)setProfileImage(url);});},[]);
  useEffect(()=>{ if(!supabase)return; supabase.from('projects').select('*').eq('is_published',true).order('created_at',{ascending:false}).then(({data,error})=>{if(!error&&data)setProjects(data)}); },[]);
  const visibleProjects=useMemo(()=>projects.filter(p=>(filter==='All'||p.category===filter)&&[p.title,p.description,p.category].join(' ').toLowerCase().includes(search.toLowerCase())),[projects,filter,search]);
  const reveal=reduceMotion?{}:{initial:{opacity:0,y:28},whileInView:{opacity:1,y:0},viewport:{once:true,amount:.18},transition:{duration:.65,ease:'easeOut' as const}};
  async function submit(e:React.FormEvent){e.preventDefault();setNotice('');if(!supabase){setNotice('Contact form is temporarily unavailable. The site owner must configure the Supabase connection to receive messages.');return;}setSending(true);const {error}=await supabase.from('contact_messages').insert({...form});setSending(false);if(error){setNotice('Your message could not be sent right now. Please try the email link.');return;}setForm({name:'',email:'',subject:'',project_type:'',budget:'',message:''});setNotice('Thank you — your message has been sent.');}
  useEffect(()=>{
    if(reduceMotion)return;
    gsap.registerPlugin(ScrollTrigger);
    const cleanups:Array<()=>void>=[];
    const ctx=gsap.context(()=>{
      const reveal=(selector: string,from: gsap.TweenVars = {})=>gsap.fromTo(selector,{autoAlpha:0,y:30,...from},{autoAlpha:1,y:0,duration:.78,ease:'power3.out',stagger:.12,scrollTrigger:{trigger:selector,start:'top 86%',once:true}});
      reveal('.about-portrait',{x:-34,y:18});reveal('.about-content',{x:34,y:18});reveal('.about-capability',{y:22,scale:.98});
      gsap.to('.about-portrait img',{y:-18,ease:'none',scrollTrigger:{trigger:'.about',start:'top bottom',end:'bottom top',scrub:1}});
      reveal('.skills-section .section-heading');reveal('.skill-card',{y:26,rotateX:3});reveal('.project-heading');reveal('.project-card',{y:34,scale:.98});
      reveal('.journey-inner .section-heading',{x:-25});reveal('.journey-copy',{x:25});reveal('.contact-top');
      reveal('.contact-form > *',{y:18});reveal('.contact-aside > *',{x:20});
      gsap.fromTo('.timeline-line',{scaleY:0,transformOrigin:'top center'},{scaleY:1,ease:'none',scrollTrigger:{trigger:'.journey-copy',start:'top 72%',end:'bottom 55%',scrub:1}});
      gsap.fromTo('.timeline-line span',{scale:.65,autoAlpha:.5},{scale:1,autoAlpha:1,scrollTrigger:{trigger:'.journey-copy',start:'top 70%',end:'bottom 50%',scrub:1}});
      gsap.to('.scroll-progress span',{scaleX:1,ease:'none',transformOrigin:'left center',scrollTrigger:{trigger:document.documentElement,start:'top top',end:'bottom bottom',scrub:.2}});
      gsap.utils.toArray('.project-card').forEach((node:any)=>{const el=node as HTMLElement;const move=(e:MouseEvent)=>{const r=el.getBoundingClientRect();gsap.to(el,{rotateY:((e.clientX-r.left)/r.width-.5)*3,rotateX:-((e.clientY-r.top)/r.height-.5)*3,transformPerspective:900,duration:.35,ease:'power2.out'});};const reset=()=>gsap.to(el,{rotateX:0,rotateY:0,duration:.5,ease:'power3.out'});el.addEventListener('mousemove',move);el.addEventListener('mouseleave',reset);ctx.add(()=>{el.removeEventListener('mousemove',move);el.removeEventListener('mouseleave',reset);});});
    });
    const ambient=document.querySelector('.ambient-light') as HTMLElement|null;
    const onPointer=(e:PointerEvent)=>{if(ambient)gsap.to(ambient,{x:e.clientX,y:e.clientY,duration:.7,ease:'power2.out',overwrite:true});};
    if(window.matchMedia('(pointer:fine)').matches)window.addEventListener('pointermove',onPointer,{passive:true});
    return()=>{window.removeEventListener('pointermove',onPointer);cleanups.forEach(cleanup=>cleanup());ctx.revert();};
  },[reduceMotion,projects.length]);
  useEffect(()=>{if(reduceMotion)return;gsap.fromTo('.project-card',{autoAlpha:0,y:18,scale:.99},{autoAlpha:1,y:0,scale:1,duration:.42,stagger:.055,ease:'power2.out',overwrite:true});},[filter,search,visibleProjects.length,reduceMotion]);
  const closeMenu=()=>setMenuOpen(false);
  return <div className="site-shell">
    <div className="grain" aria-hidden="true"/><div className="scroll-progress" aria-hidden="true"><span/></div><div className="ambient-light" aria-hidden="true"/>
    <header className="nav-wrap"><nav className="nav container"><a className="brand brand-logo-link" href="#home" onClick={closeMenu} aria-label="HIR — Home"><HIRLogo variant="navbar" title="HIR home"/></a><button className="menu-toggle" aria-label="Toggle navigation" onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?<X/>:<Menu/>}</button><div className={'nav-links '+(menuOpen?'open':'')}>{['Home','About','Projects','My Journey','Contact'].map((n,i)=><a key={n} href={'#'+['home','about','projects','journey','contact'][i]} onClick={closeMenu}>{n}</a>)}</div><a className="nav-cta" href="#contact">Let's talk <ArrowUpRight size={15}/></a></nav></header>
    <main>
      <section className="hero" id="home"><div className="hero-backdrop" aria-hidden="true"><img src={profileImage} alt="" fetchPriority="high"/></div><div className="hero-copy"><div className="eyebrow"><span className="status-dot"/> AVAILABLE FOR SELECT PROJECTS</div><motion.p className="hero-kicker" {...reveal}>INDEPENDENT DIGITAL CRAFTSMANSHIP</motion.p><motion.h1 {...reveal}>Ideas into<br/><span>digital impact.</span></motion.h1><motion.p className="hero-lead" {...reveal}>I'm <strong>Haroon Ibn Rasheed</strong>, a Full-Stack Developer building modern websites, ERP systems and AI-powered applications.</motion.p><div className="hero-actions"><a className="btn btn-gold" href="#projects">Explore my work <ArrowUpRight size={17}/></a><a className="text-link" href="#contact">Start a conversation <ArrowUpRight size={16}/></a></div><div className="hero-foot"><span>BASED IN PAKISTAN · WORKING WORLDWIDE</span><span>SCROLL TO EXPLORE ↓</span></div></div><div className="hero-index">01 <span/> 05</div></section>
      <section className="ticker" aria-label="Technology services"><div className="ticker-track">{[...marqueeItems,...marqueeItems].map(({label,icon:Icon},i)=><span className="ticker-item" key={label+'-'+i}><Icon aria-hidden="true"/><b>{label}</b><i aria-hidden="true"/></span>)}</div></section>
      <section className="section container about" id="about">
        <motion.div {...reveal} className="about-portrait" aria-label="Portrait of Haroon Ibn Rasheed">
          <div className="about-portrait-glow" aria-hidden="true"/>
          <div className="about-portrait-frame">
            <img src={`${import.meta.env.BASE_URL}images/Cinematic%20Tech%20Creator%20Portrait%20(1).png`} alt="Haroon Ibn Rasheed in a cinematic dark studio portrait" loading="lazy"/>
          </div>
          <span className="about-portrait-caption">HAROON IBN RASHEED <i>·</i> FULL-STACK DEVELOPER</span>
        </motion.div>
        <motion.div {...reveal} className="about-content">
          <p className="eyebrow">ABOUT ME / 01</p>
          <h2 className="about-title">Building Digital<br/><em>Experiences That Matter.</em></h2>
          <p className="about-intro">I am Haroon Ibn Rasheed, a Full-Stack Developer passionate about building modern websites, powerful ERP and CRM systems, SaaS platforms, AI-powered applications and interactive games.</p>
          <p className="body-copy">I enjoy turning ideas into practical digital products through thoughtful design, clean development and reliable functionality.</p>
          <ul className="about-capabilities">
            {['Full-Stack Web Development','ERP & CRM Development','SaaS Platforms','AI-Powered Applications','Game Development','Database Integration','Business Automation'].map((item,i)=><li className="about-capability" key={item}><span>0{i+1}</span>{item}</li>)}
          </ul>
          <div className="about-actions">
            <a className="btn btn-gold" href="#projects">Explore My Projects <ArrowUpRight size={17}/></a>
            <a className="text-link" href="#contact">Contact Me <ArrowUpRight size={16}/></a>
          </div>
        </motion.div>
      </section>
      <section className="section skills-section"><div className="container"><motion.div {...reveal} className="section-heading"><p className="eyebrow">THE TOOLKIT / 02</p><h2>Built on curiosity.<br/><em>Driven by craft.</em></h2></motion.div><div className="skills-grid">{skills.map(({title,items,icon:Icon},i)=><motion.article {...reveal} className="skill-card" key={title}><div className="skill-icon"><Icon/></div><span className="skill-number">0{i+1}</span><h3>{title}</h3><div className="skill-tags">{items.map(x=><span key={x}>{x}</span>)}</div></motion.article>)}</div><p className="fine-print">Skills and tools are presented as areas of focus; the portfolio owner can refine this list as experience is confirmed.</p></div></section>
      <section className="section container projects" id="projects"><motion.div {...reveal} className="section-heading project-heading"><div><p className="eyebrow">SELECTED WORK / 03</p><h2>Made to <em>matter.</em></h2></div><p className="body-copy">A growing collection of real-world digital work. More projects will appear here as they are added through the portfolio manager.</p></motion.div><div className="project-controls"><div className="filters">{categories.map(c=><button key={c} className={filter===c?'active':''} onClick={()=>setFilter(c)}>{c}</button>)}</div><input aria-label="Search projects" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects..."/></div>{visibleProjects.length?<div className="project-grid">{visibleProjects.map((p,i)=><article className="project-card" key={p.id??i}><div className="project-image">{p.thumbnail_url?<img src={p.thumbnail_url} alt=""/>:<div className="project-art"><span>HIR / PROJECT {String(i+1).padStart(2,'0')}</span><Layers3 size={42}/></div>}<span className="project-category">{p.category}</span></div><div className="project-info"><div><h3>{p.title}</h3><p>{p.description}</p></div><a href={p.live_demo_url||p.github_url||'#contact'} target={p.live_demo_url||p.github_url?'_blank':undefined} rel="noreferrer" aria-label={'Open '+p.title}><ArrowUpRight/></a></div><div className="project-stack">{(p.technology_stack||[]).map((t:string)=><span key={t}>{t}</span>)}</div></article>)}</div>:<div className="empty-projects"><div className="empty-mark"><Code2/></div><p className="eyebrow">THE CANVAS IS READY</p><h3>Good work deserves<br/><em>the right showcase.</em></h3><p>Projects will be displayed here once real project details are published from the admin dashboard.</p><a className="text-link" href="#contact">Have a project in mind? <ArrowUpRight size={16}/></a></div>}</section>
      <section className="journey-section" id="journey"><div className="container journey-inner"><motion.div {...reveal} className="section-heading"><p className="eyebrow">PROGRESS, NOT PERFECTION / 04</p><h2>Always in<br/><em>the making.</em></h2></motion.div><motion.div {...reveal} className="journey-copy"><div className="timeline-line"><span/></div><p className="eyebrow">MY JOURNEY</p><h3>Every builder has a beginning.</h3><p className="body-copy">This timeline is intentionally open until personal milestones and dates are confirmed. It will grow with real learning moments, shipped projects and future goals.</p><div className="journey-pills"><span>LEARN</span><span>BUILD</span><span>IMPROVE</span><span>REPEAT</span></div></motion.div></div></section>
      <section className="contact-section" id="contact"><div className="container"><motion.div {...reveal} className="contact-top"><p className="eyebrow">HAVE AN IDEA? / 05</p><h2>Let's build<br/><em>what's next.</em></h2><p className="body-copy">Have a project, a question or an interesting challenge? Send a message and let's explore what we can create.</p></motion.div><div className="contact-grid"><form className="contact-form" onSubmit={submit}><div className="form-row"><label>Your name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Name"/></label><label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label></div><div className="form-row"><label>Subject<input required value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} placeholder="What's this about?"/></label><label>Project type<select value={form.project_type} onChange={e=>setForm({...form,project_type:e.target.value})}><option value="">Choose a type</option>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label></div><label>Budget <span className="optional">(optional)</span><input value={form.budget} onChange={e=>setForm({...form,budget:e.target.value})} placeholder="Your approximate budget"/></label><label>Your message<textarea required rows={5} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Tell me a little about your idea..."/></label><button className="btn btn-gold" disabled={sending}>{sending?'Sending...':'Send message'} <ArrowUpRight size={17}/></button>{notice&&<p className="form-notice" role="status">{notice}</p>}{!isSupabaseConfigured&&<p className="fine-print">The form is ready for Supabase. Until credentials and database policies are configured, use the email contact option.</p>}</form><aside className="contact-aside"><p className="eyebrow">CONNECT DIRECTLY</p><a href="https://github.com/haroonibnrasheed" target="_blank" rel="noreferrer"><Github/> GitHub <ArrowUpRight/></a><div className="contact-aside-note"><MessageCircle/><p>Let's turn a good idea into something useful.</p></div></aside></div></div></section>
    </main><footer className="footer"><div className="container footer-inner"><div className="footer-brand-lockup"><a className="footer-logo-link" href="#home" aria-label="HIR — Home"><HIRLogo variant="primary" title="HIR — Haroon Ibn Rasheed"/></a><div><strong>HAROON IBN RASHEED</strong><span>FULL-STACK DEVELOPER</span></div></div><p>Building modern things with intention.</p><span>© {new Date().getFullYear()} HAROON IBN RASHEED</span></div></footer><a href="#home" className="back-top" aria-label="Back to top"><ArrowDown/></a>
  </div>;
}

export default function App(){
  const path=window.location.pathname;
  if(path.endsWith('/admin') || path.endsWith('/admin/login')) return <AdminDashboard/>;
  return <PublicPortfolio/>;
}
