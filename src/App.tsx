import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail, Menu, X, Code2, Database, Layers3, Sparkles, Workflow, Gamepad2, Globe2, MessageCircle, Users, CalendarDays, Palette } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import AdminDashboard from './AdminDashboard';
import AccountPage from './AccountPage';
import HIRLogo from './components/HIRLogo';
import HIRIntro from './components/HIRIntro';
import PremiumFooter from './components/PremiumFooter';
import HeroAtmosphere from './components/HeroAtmosphere';
import LiveProjectPreview from './components/LiveProjectPreview';
import { defaultPortfolioContent } from './data/portfolioContent';

const skills = [
  { title:'Frontend', items:['HTML','CSS','JavaScript','React','Tailwind CSS'], icon:Code2 },
  { title:'Backend', items:['Node.js','APIs','Authentication','Server-side development'], icon:Layers3 },
  { title:'Database', items:['PostgreSQL','Supabase','Database architecture'], icon:Database },
  { title:'Tools & Focus', items:['Git','GitHub','VS Code','ERP','CRM','SaaS','AI integration','Automation'], icon:Workflow },
];
const marqueeItems = [{label:'WEB EXPERIENCES',icon:Globe2},{label:'ERP SYSTEMS',icon:Database},{label:'CRM SOLUTIONS',icon:Users},{label:'AI APPLICATIONS',icon:Sparkles},{label:'GAME DEVELOPMENT',icon:Gamepad2},{label:'SAAS PLATFORMS',icon:Layers3},{label:'BUSINESS AUTOMATION',icon:Workflow},{label:'FULL-STACK DEVELOPMENT',icon:Code2}];
const categories = ['All','Websites','ERP Systems','CRM Systems','SaaS Platforms','AI Applications','Game Development','Quran Academy Platforms','Business Automation'];
const serviceIcons=[Globe2,Code2,Database,Layers3,Sparkles,Gamepad2,CalendarDays,Workflow];
const skillIcons=[Code2,Layers3,Database,Sparkles,Gamepad2,Palette,Workflow];
export function PublicPortfolio(){
  const [menuOpen,setMenuOpen]=useState(false);
  const [filter,setFilter]=useState('All');
  const [search,setSearch]=useState('');
  const [projects,setProjects]=useState<any[]>([]);
  const [activePreviewId,setActivePreviewId]=useState<string|null>(null);
  const [expandedProjectId,setExpandedProjectId]=useState<string|null>(null);
  const [portfolioContent,setPortfolioContent]=useState<any>(defaultPortfolioContent);
  const [form,setForm]=useState({name:'',email:'',subject:'',project_type:'',budget:'',message:''});
  const [sending,setSending]=useState(false);
  const [notice,setNotice]=useState('');
  const [contactSettings,setContactSettings]=useState<any>({phones:[{id:'primary',label:'Primary Phone',number:'+923478140162',enabled:true,isPrimary:true},{id:'secondary',label:'Secondary Phone',number:'+923189842581',enabled:true,isPrimary:false}],whatsappNumber:'923478140162',floatingEnabled:true,greetingEnabled:false,greetingText:"Need help with a project? Let's talk!",visibility:'all'});
  const [emailSettings,setEmailSettings]=useState<any>({emails:[]});
  const [profileImage,setProfileImage]=useState(`${import.meta.env.BASE_URL}images/Modern%20Studio%20Portrait%20with%20MacBook%20and%20Plants.png`);
  useEffect(()=>{if(!supabase)return;supabase.from('site_settings').select('setting_key,setting_value').in('setting_key',['public_profile_image','contact_whatsapp','contact_email','portfolio_content']).then(({data})=>{(data||[]).forEach((row:any)=>{if(row.setting_key==='public_profile_image'){const url=row.setting_value?.url;if(url)setProfileImage(url);}if(row.setting_key==='contact_whatsapp'&&row.setting_value)setContactSettings((old:any)=>({...old,...row.setting_value}));if(row.setting_key==='contact_email'&&row.setting_value)setEmailSettings(row.setting_value);if(row.setting_key==='portfolio_content'&&row.setting_value){const saved=row.setting_value;setPortfolioContent({...defaultPortfolioContent,...saved,about:{...defaultPortfolioContent.about,...saved.about},visibility:{...defaultPortfolioContent.visibility,...saved.visibility},sectionOrder:{...defaultPortfolioContent.sectionOrder,...saved.sectionOrder},services:Array.isArray(saved.services)?saved.services:defaultPortfolioContent.services,skills:Array.isArray(saved.skills)?saved.skills:defaultPortfolioContent.skills,journey:Array.isArray(saved.journey)?saved.journey:[]});}});});},[]);
  useEffect(()=>{ if(!supabase)return; supabase.from('projects').select('*').eq('is_published',true).order('sort_order',{ascending:true}).order('created_at',{ascending:false}).then(({data,error})=>{if(!error&&data)setProjects(data)}); },[]);
  const visibleProjects=useMemo(()=>projects.filter(p=>(filter==='All'||p.category===filter)&&[p.title,p.description,p.category].join(' ').toLowerCase().includes(search.toLowerCase())),[projects,filter,search]);
  useEffect(()=>{if(!visibleProjects.length){setActivePreviewId(null);return;}if(!activePreviewId||!visibleProjects.some(p=>p.id===activePreviewId))setActivePreviewId(visibleProjects[0].id);},[visibleProjects,activePreviewId]);
  // Keep content visible by default; decorative entrance animations are intentionally disabled during recovery.
  const reveal={};
  async function submit(e:React.FormEvent){e.preventDefault();setNotice('');if(!supabase){setNotice('Contact form is temporarily unavailable. The site owner must configure the Supabase connection to receive messages.');return;}setSending(true);const {error}=await supabase.from('contact_messages').insert({...form});setSending(false);if(error){setNotice('Your message could not be sent right now. Please try the email link.');return;}setForm({name:'',email:'',subject:'',project_type:'',budget:'',message:''});setNotice('Thank you — your message has been sent.');}
  const about=portfolioContent.about||defaultPortfolioContent.about;
  const visible=(id:string)=>portfolioContent.visibility?.[id]!==false;
  const order=(id:string)=>portfolioContent.sectionOrder?.[id]??defaultPortfolioContent.sectionOrder[id]??50;
  const aboutImage=String(about.portraitImage||defaultPortfolioContent.about.portraitImage);
  const aboutImageSrc=/^(https?:|data:|\/)/i.test(aboutImage)?aboutImage:import.meta.env.BASE_URL+aboutImage.split('/').map(encodeURIComponent).join('/');
  const closeMenu=()=>setMenuOpen(false);
  return <div className="site-shell">
    <div className="grain" aria-hidden="true"/><div className="scroll-progress" aria-hidden="true"><span/></div><div className="ambient-light" aria-hidden="true"/>
    <header className="nav-wrap"><nav className="nav container"><a className="brand brand-logo-link" href="#home" onClick={closeMenu} aria-label="HR — Home"><HIRLogo variant="navbar" className="hir-navbar-wordmark" animated={false} title="HR — Haroon Ibn Rasheed"/></a><button className="menu-toggle" aria-label="Toggle navigation" onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?<X/>:<Menu/>}</button><div className={'nav-links '+(menuOpen?'open':'')}>{['Home','About','Services','Skills','Projects','Approach','Stack','My Journey','Contact'].map((n,i)=><a key={n} href={'#'+['home','about','services','skills','projects','approach','ecosystem','journey','contact'][i]} onClick={closeMenu}>{n}</a>)}</div><a className="nav-cta" href="#contact">Let's talk <ArrowUpRight size={15}/></a></nav></header>
    <main className="portfolio-main">
      <section className="hero" id="home" style={{order:order('hero'),display:visible('hero')?'':'none'}}>
        <div className="hero-backdrop" aria-hidden="true">
          <img src={profileImage} alt="" fetchPriority="high"/>
          <div className="hero-aurora hero-aurora--violet"/>
          <div className="hero-aurora hero-aurora--cyan"/>
          <div className="hero-aurora hero-aurora--gold"/>
          <svg className="hero-orbits" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
            <defs><linearGradient id="heroOrbitGradient" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#7957FF" stopOpacity=".05"/><stop offset=".48" stopColor="#36D9D0" stopOpacity=".52"/><stop offset="1" stopColor="#D6AE72" stopOpacity=".18"/></linearGradient></defs>
            <ellipse cx="1050" cy="450" rx="390" ry="245" fill="none" stroke="url(#heroOrbitGradient)" strokeWidth="1.2" transform="rotate(-19 1050 450)"/>
            <ellipse cx="1050" cy="450" rx="335" ry="300" fill="none" stroke="#36D9D0" strokeOpacity=".18" strokeWidth="1" transform="rotate(27 1050 450)"/>
            <path d="M720 760C900 570 1200 570 1430 310" fill="none" stroke="#7957FF" strokeOpacity=".3" strokeWidth="1"/>
            <circle cx="1338" cy="275" r="3" fill="#36D9D0"/><circle cx="742" cy="710" r="2.5" fill="#D6AE72"/>
          </svg>
          <HeroAtmosphere/>
          <div className="hero-spotlight"/>
        </div>
        <div className="hero-copy">
          <div className="eyebrow hero-reveal"><span className="status-dot"/> AVAILABLE FOR SELECT PROJECTS</div>
          <p className="hero-kicker hero-reveal">INDEPENDENT DIGITAL CRAFTSMANSHIP</p>
          <h1 className="hero-reveal">I build more than<br/><span>digital products.</span></h1>
          <p className="hero-lead hero-reveal">I'm <strong>Haroon Ibn Rasheed</strong> — a Full-Stack Developer turning thoughtful ideas into useful websites, business systems and intelligent digital experiences.</p>
          <div className="hero-actions hero-reveal"><a className="btn btn-gold" href="#projects">Explore my work <ArrowUpRight size={17}/></a><a className="text-link" href="#contact">Start a conversation <ArrowUpRight size={16}/></a></div>
          <div className="hero-foot hero-reveal"><span>BASED IN PAKISTAN · WORKING WORLDWIDE</span><span>SCROLL TO EXPLORE ↓</span></div>
        </div>
        <div className="hero-index">01 <span/> 05</div>
      </section>
      <section className="ticker" aria-label="Technology services" style={{order:order('ticker'),display:visible('ticker')?'':'none'}}><div className="ticker-track"><div className="ticker-sequence">{marqueeItems.map(({label,icon:Icon})=><span className="ticker-item" key={label}><Icon aria-hidden="true"/><b>{label}</b><i aria-hidden="true"/></span>)}</div><div className="ticker-sequence" aria-hidden="true">{marqueeItems.map(({label,icon:Icon})=><span className="ticker-item" key={label}><Icon aria-hidden="true"/><b>{label}</b><i aria-hidden="true"/></span>)}</div></div><span className="ticker-light-sweep" aria-hidden="true"/></section>
      <section className="section container about" id="about" style={{order:order('about'),display:visible('about')?'':'none'}}>
        <motion.div {...reveal} className="about-portrait" aria-label="Portrait of Haroon Ibn Rasheed">
          <div className="about-portrait-glow" aria-hidden="true"/>
          <div className="about-portrait-frame">
            <img src={aboutImageSrc} alt="Haroon Ibn Rasheed in a cinematic dark studio portrait" loading="lazy"/>
          </div>
          <span className="about-portrait-caption">HAROON IBN RASHEED <i>·</i> FULL-STACK DEVELOPER</span>
        </motion.div>
        <motion.div {...reveal} className="about-content">
          <p className="eyebrow">{about.eyebrow}</p>
          <h2 className="about-title">{about.title}<br/><em>{about.highlight}</em></h2>
          <p className="about-intro">{about.intro}</p>
          <p className="body-copy">{about.body}</p>
          <ul className="about-capabilities">
            {(about.capabilities||[]).map((item:string,i:number)=><li className="about-capability" key={item}><span>{String(i+1).padStart(2,'0')}</span>{item}</li>)}
          </ul>
          <div className="about-actions">
            <a className="btn btn-gold" href="#projects">Explore My Projects <ArrowUpRight size={17}/></a>
            <a className="text-link" href="#contact">Contact Me <ArrowUpRight size={16}/></a>
          </div>
        </motion.div>
      </section>
      <section className="section services-section" id="services" style={{order:order("services"),display:visible("services")?"":"none"}}><div className="container"><div className="section-heading"><p className="eyebrow">WHAT I CAN BUILD / 02</p><h2>Solutions with<br/><em>purpose and precision.</em></h2></div><div className="services-grid">{(portfolioContent.services||[]).map((service:any,i:number)=>{const Icon=serviceIcons[i%serviceIcons.length];return <article className="service-card" key={service.id||service.title}><div className="service-card-top"><span>{String(i+1).padStart(2,"0")}</span><Icon/></div><h3>{service.title}</h3><p>{service.description}</p><a href="#contact" aria-label={"Discuss "+service.title}>Discuss this service <ArrowUpRight size={15}/></a></article>})}</div></div></section>
      <section className="section skills-section" id="skills" style={{order:order("skills"),display:visible("skills")?"":"none"}}><div className="container"><motion.div {...reveal} className="section-heading"><p className="eyebrow">THE TOOLKIT / 03</p><h2>Built on curiosity.<br/><em>Driven by craft.</em></h2></motion.div><div className="skills-grid">{(portfolioContent.skills||[]).map((skill:any,i:number)=>{const Icon=skillIcons[i%skillIcons.length];return <motion.article {...reveal} className="skill-card" key={skill.id||skill.title}><div className="skill-icon"><Icon/></div><span className="skill-number">{String(i+1).padStart(2,"0")}</span><h3>{skill.title}</h3><div className="skill-tags">{(skill.items||[]).map((x:string)=><span key={x}>{x}</span>)}</div></motion.article>})}</div><p className="fine-print">Technologies are listed without proficiency scores; no skill levels are claimed.</p></div></section>
      <section className="section container projects" id="projects" style={{order:order("projects"),display:visible("projects")?"":"none"}}><motion.div {...reveal} className="section-heading project-heading"><div><p className="eyebrow">SELECTED WORK / 03</p><h2>Made to <em>matter.</em></h2></div><p className="body-copy">Explore selected digital work, practical solutions and the thinking behind each build. New published projects appear here automatically.</p></motion.div><div className="project-controls"><div className="filters">{categories.map(c=><button key={c} className={filter===c?'active':''} onClick={()=>setFilter(c)}>{c}</button>)}</div><input aria-label="Search projects" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects..."/></div>{visibleProjects.length?<div className="project-grid">{visibleProjects.map((p,i)=><article className="project-card" id={"project-"+p.id} key={p.id??i}><LiveProjectPreview project={p} active={activePreviewId===p.id} onActivate={()=>setActivePreviewId(p.id)}/><div className="project-info"><div><h3>{p.title}</h3>{p.description&&<p>{p.description}</p>}<span className="project-category project-category-inline">{p.category}</span></div><div className="project-links"><button type="button" onClick={()=>setActivePreviewId(p.id)} aria-label={"Load live preview: "+p.title}>Live Preview <ArrowUpRight size={14}/></button>{p.live_demo_url&&<a href={p.live_demo_url} target="_blank" rel="noopener noreferrer" aria-label={"Open full website: "+p.title}>Open Full Website <ArrowUpRight size={14}/></a>}<button type="button" onClick={()=>setExpandedProjectId(expandedProjectId===p.id?null:p.id)} aria-expanded={expandedProjectId===p.id}>View Project <ArrowUpRight size={14}/></button></div></div>{expandedProjectId===p.id&&<div className="project-detail-panel"><p className="eyebrow">PROJECT DETAILS</p><h4>{p.title}</h4>{p.description&&<p>{p.description}</p>}<p className="project-detail-url">{p.live_demo_url}</p><div className="project-stack">{(p.technology_stack||[]).map((t:string)=><span key={t}>{t}</span>)}</div></div>}</article>)}</div>:<div className="empty-projects"><div className="empty-mark"><Code2/></div><p className="eyebrow">THE CANVAS IS READY</p><h3>Good work deserves<br/><em>the right showcase.</em></h3><p>Projects will be displayed here once real project details are published from the admin dashboard.</p><a className="text-link" href="#contact">Have a project in mind? <ArrowUpRight size={16}/></a></div>}</section>
      <section className="hir-approach-section" id="approach" style={{order:order("journey")-0.2,display:visible("approach")?"":"none"}}>
        <div className="container">
          <div className="hir-section-intro">
            <p className="eyebrow">THE HIR METHOD / 04</p>
            <h2>From first thought<br/><em>to finished experience.</em></h2>
            <p className="body-copy">Good digital work starts with understanding the real problem. A clear process keeps the result useful, considered and ready to grow.</p>
          </div>
          <div className="hir-process-grid">
            <article><span>01 / DISCOVER</span><h3>Understand</h3><p>Clarify the audience, goals, constraints and the problem the product needs to solve.</p></article>
            <article><span>02 / PLAN</span><h3>Architect</h3><p>Shape the user journey, information structure, technical approach and delivery priorities.</p></article>
            <article><span>03 / CREATE</span><h3>Engineer</h3><p>Build the interface and supporting systems with care for usability, reliability and performance.</p></article>
            <article><span>04 / REFINE</span><h3>Deliver</h3><p>Test the experience, resolve rough edges and prepare the product for its next stage.</p></article>
          </div>
          <div className="hir-approach-signature"><span>THE PRINCIPLE</span><p>Technology should make the experience <em>clearer, not more complicated.</em></p></div>
        </div>
      </section>
      <section className="hir-ecosystem-section" id="ecosystem" style={{order:order("journey")-0.1,display:visible("ecosystem")?"":"none"}}>
        <div className="container">
          <div className="hir-section-intro">
            <p className="eyebrow">THE TECHNOLOGY ECOSYSTEM / 05</p>
            <h2>Tools chosen<br/><em>with purpose.</em></h2>
            <p className="body-copy">A practical toolkit for shaping complete web products — from the interface to data, authentication and deployment.</p>
          </div>
          <div className="hir-ecosystem-grid">
            <article><span>01</span><h3>Frontend</h3><p>HTML · CSS · JavaScript · React · Tailwind CSS</p></article>
            <article><span>02</span><h3>Backend & APIs</h3><p>Node.js · REST APIs · Authentication · Server-side development</p></article>
            <article><span>03</span><h3>Data & Platform</h3><p>PostgreSQL · Supabase · Database design</p></article>
            <article><span>04</span><h3>Workflow</h3><p>Git · GitHub · VS Code · Deployment workflows</p></article>
          </div>
          <p className="hir-stack-note">The stack shown reflects technologies currently listed in this portfolio. Project-specific tools are documented with each published case study.</p>
        </div>
      </section>
      <section className="journey-section" id="journey" style={{order:order("journey"),display:visible("journey")?"":"none"}}><div className="container journey-inner"><motion.div {...reveal} className="section-heading"><p className="eyebrow">PROGRESS, NOT PERFECTION / 06</p><h2>Always in<br/><em>the making.</em></h2></motion.div><div className="journey-copy"><div className="timeline-line"><span/></div><p className="eyebrow">MY JOURNEY</p>{portfolioContent.journey?.length?<div className="journey-milestones">{portfolioContent.journey.filter((m:any)=>m.title&&m.description).map((milestone:any,i:number)=><article className="journey-milestone" key={milestone.id||i}><span className="journey-node"/><p className="journey-date">{milestone.date}</p><h3>{milestone.title}</h3><p className="body-copy">{milestone.description}</p></article>)}</div>:<><h3>Every builder has a beginning.</h3><p className="body-copy">This timeline is intentionally open until personal milestones and dates are confirmed. It will grow with real learning moments, shipped projects and future goals.</p><div className="journey-pills"><span>LEARN</span><span>BUILD</span><span>IMPROVE</span><span>REPEAT</span></div></>}</div></div></section>
      <section className="contact-section" id="contact" style={{order:order("contact"),display:visible("contact")?"":"none"}}><div className="container"><motion.div {...reveal} className="contact-top"><p className="eyebrow">HAVE AN IDEA? / 07</p><h2>Let's build<br/><em>what's next.</em></h2><p className="body-copy">Have a project, a question or a useful challenge to solve? Share a few details and start a focused conversation.</p><a className="btn btn-gold contact-project-cta" href="#contact-form">Start a Project <ArrowUpRight size={17}/></a></motion.div><div className="contact-grid"><form className="contact-form" id="contact-form" onSubmit={submit}><div className="form-row"><label>Your name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Name"/></label><label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label></div><div className="form-row"><label>Subject<input required value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} placeholder="What's this about?"/></label><label>Project type<select value={form.project_type} onChange={e=>setForm({...form,project_type:e.target.value})}><option value="">Choose a type</option>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label></div><label>Budget <span className="optional">(optional)</span><input value={form.budget} onChange={e=>setForm({...form,budget:e.target.value})} placeholder="Your approximate budget"/></label><label>Your message<textarea required rows={5} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Tell me a little about your idea..."/></label><button className="btn btn-gold" disabled={sending}>{sending?'Sending...':'Send message'} <ArrowUpRight size={17}/></button>{notice&&<p className="form-notice" role="status">{notice}</p>}{!isSupabaseConfigured&&<p className="fine-print">The form is ready for Supabase. Until credentials and database policies are configured, use the email contact option.</p>}</form><aside className="contact-aside"><p className="eyebrow">CONNECT DIRECTLY</p>{(contactSettings.phones||[]).filter((p:any)=>p.enabled&&p.number).map((p:any)=><a key={p.id} href={"tel:"+p.number.replace(/[^+0-9]/g,"")}><MessageCircle/> <span>{p.label}{p.isPrimary?" · Primary":""}<br/><strong>{p.number}</strong></span><ArrowUpRight/></a>)}{(emailSettings.emails||[]).filter((x:any)=>x.enabled&&x.address).sort((a:any,b:any)=>Number(b.isPrimary)-Number(a.isPrimary)).map((x:any)=><a key={x.id} href={"mailto:"+x.address}><Mail/> <span>{x.address}{x.isPrimary?" · Primary":""}</span><ArrowUpRight/></a>)}<a href="https://github.com/haroonibnrasheed" target="_blank" rel="noreferrer"><Github/> GitHub <ArrowUpRight/></a><div className="contact-aside-note"><MessageCircle/><p>Let's turn a good idea into something useful.</p></div></aside></div></div></section>
    </main><PremiumFooter/><FloatingWhatsAppButton settings={contactSettings}/><a href="#home" className="back-top" aria-label="Back to top"><ArrowDown/></a>
  </div>;
}

function FloatingWhatsAppButton({settings}:{settings:any}){
 const [expanded,setExpanded]=useState(false);
 const number=String(settings?.whatsappNumber??'923478140162').replace(/\D/g,'');
 if(settings?.floatingEnabled===false||!number)return null;
 return <div className={'whatsapp-float-wrap whatsapp-visibility-'+(settings?.visibility||'all')}>
 {settings?.greetingEnabled&&settings?.greetingText&&<div className={'whatsapp-greeting '+(expanded?'is-open':'')} role="status">{settings.greetingText}</div>}
 <a className="whatsapp-float" href={'https://wa.me/'+number} target="_blank" rel="noopener noreferrer" aria-label="Chat with me on WhatsApp" title="Chat with me on WhatsApp" onMouseEnter={()=>setExpanded(true)} onMouseLeave={()=>setExpanded(false)} onFocus={()=>setExpanded(true)} onBlur={()=>setExpanded(false)}>
 <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16.04 3C9.02 3 3.31 8.7 3.31 15.72c0 2.24.59 4.43 1.71 6.37L3.2 28.8l6.87-1.8a12.7 12.7 0 0 0 5.97 1.49h.01c7.02 0 12.73-5.71 12.73-12.73A12.65 12.65 0 0 0 25.05 6.7 12.65 12.65 0 0 0 16.04 3Zm0 23.33h-.01a10.6 10.6 0 0 1-5.4-1.48l-.39-.23-4.08 1.07 1.09-3.98-.25-.41a10.56 10.56 0 0 1-1.62-5.58c0-5.87 4.78-10.65 10.66-10.65 2.84 0 5.52 1.11 7.53 3.12a10.58 10.58 0 0 1 3.12 7.54c0 5.87-4.78 10.65-10.65 10.65Zm5.85-7.98c-.32-.16-1.9-.94-2.2-1.05-.3-.11-.51-.16-.72.16-.21.32-.83 1.05-1.02 1.26-.19.21-.38.24-.7.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.38.48-.57.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.99-2.37-.26-.62-.52-.54-.72-.55h-.62c-.21 0-.56.08-.86.4-.3.32-1.13 1.1-1.13 2.68 0 1.58 1.16 3.1 1.32 3.31.16.21 2.28 3.48 5.52 4.88.77.33 1.37.53 1.84.68.77.24 1.47.21 2.02.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.39.19-1.53-.08-.13-.29-.21-.61-.37Z"/></svg></a></div>;
}

export default function App(){
  const path = `/${window.location.pathname.split('/').filter(Boolean).join('/')}`;
  if(path.endsWith('/admin') || path.endsWith('/admin/login')) return <AdminDashboard/>;
  if(path.endsWith('/account')) return <AccountPage/>;
  return <><HIRIntro/><PublicPortfolio/></>;
}
