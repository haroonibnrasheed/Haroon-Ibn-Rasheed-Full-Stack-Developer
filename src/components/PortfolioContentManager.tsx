import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, ArrowUp, ArrowDown, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { defaultPortfolioContent, type PortfolioContent } from '../data/portfolioContent';

const sectionLabels:[string,string][]=[['about','About'],['services','Services'],['skills','Skills'],['projects','Projects'],['journey','Journey'],['contact','Contact']];
const makeId=()=> 'entry-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
export default function PortfolioContentManager({userId}:{userId:string}){
 const [content,setContent]=useState<PortfolioContent>(defaultPortfolioContent);
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[loaded,setLoaded]=useState(false);
 useEffect(()=>{let active=true;if(!supabase)return;supabase.from('site_settings').select('setting_value').eq('setting_key','portfolio_content').maybeSingle().then(({data,error})=>{if(!active)return;if(!error&&data?.setting_value){const saved=data.setting_value as Partial<PortfolioContent>;setContent({...defaultPortfolioContent,...saved,about:{...defaultPortfolioContent.about,...saved.about},visibility:{...defaultPortfolioContent.visibility,...saved.visibility},sectionOrder:{...defaultPortfolioContent.sectionOrder,...saved.sectionOrder},services:Array.isArray(saved.services)?saved.services:defaultPortfolioContent.services,skills:Array.isArray(saved.skills)?saved.skills:defaultPortfolioContent.skills,journey:Array.isArray(saved.journey)?saved.journey:[]});}setLoaded(true);});return()=>{active=false};},[]);
 const updateAbout=(key:keyof PortfolioContent['about'],value:string|string[])=>setContent(c=>({...c,about:{...c.about,[key]:value}}));
 const updateEntry=(group:'services'|'skills'|'journey',id:string,key:string,value:string|string[])=>setContent(c=>({...c,[group]:(c[group] as any[]).map(item=>item.id===id?{...item,[key]:value}:item)}));
 const addEntry=(group:'services'|'skills'|'journey')=>setContent(c=>({...c,[group]:[...(c[group] as any[]),group==='services'?{id:makeId(),title:'New service',description:''}:group==='skills'?{id:makeId(),title:'New skill category',items:[]}:{id:makeId(),date:'',title:'New milestone',description:''}]}));
 const removeEntry=(group:'services'|'skills'|'journey',id:string)=>setContent(c=>({...c,[group]:(c[group] as any[]).filter(item=>item.id!==id)}));
 async function save(){if(!supabase)return;setBusy(true);setNotice('');const {error}=await supabase.from('site_settings').upsert({setting_key:'portfolio_content',setting_value:content,updated_at:new Date().toISOString(),updated_by:userId});setBusy(false);setNotice(error?error.message:'Portfolio content saved successfully.');}
 if(!loaded)return <div className="admin-panel"><p>Loading portfolio content…</p></div>;
 return <div className="portfolio-manager">
  <div className="admin-panel portfolio-manager-intro"><p className="admin-eyebrow">PUBLIC WEBSITE CONTENT</p><h2>Portfolio content studio</h2><p className="admin-muted">Manage About, services, skills, journey, section visibility and order. Projects, images, demo links and source links remain in the existing Projects manager.</p><button className="admin-primary" onClick={save} disabled={busy}><Save size={16}/>{busy?'Saving…':'Save all content'}</button>{notice&&<p className="admin-notice">{notice}</p>}</div>
  <section className="admin-panel"><div className="admin-panel-head"><div><p className="admin-eyebrow">01 / PERSONAL IDENTITY</p><h2>About section</h2></div></div>
   <label>Section eyebrow<input value={content.about.eyebrow} onChange={e=>updateAbout('eyebrow',e.target.value)}/></label>
   <label>Heading<input value={content.about.title} onChange={e=>updateAbout('title',e.target.value)}/></label>
   <label>Highlighted heading<input value={content.about.highlight} onChange={e=>updateAbout('highlight',e.target.value)}/></label>
   <label>Introduction<textarea rows={4} value={content.about.intro} onChange={e=>updateAbout('intro',e.target.value)}/></label>
   <label>Additional paragraph<textarea rows={3} value={content.about.body} onChange={e=>updateAbout('body',e.target.value)}/></label>
   <label>Capabilities (one per line)<textarea rows={6} value={content.about.capabilities.join('\n')} onChange={e=>updateAbout('capabilities',e.target.value.split('\n').map(x=>x.trim()).filter(Boolean))}/></label>
   <label>About portrait image URL<input value={content.about.portraitImage} onChange={e=>updateAbout('portraitImage',e.target.value)} placeholder="images/your-portrait.png or https://…"/></label>
  </section>
  <section className="admin-panel"><div className="admin-panel-head"><div><p className="admin-eyebrow">02 / WHAT I OFFER</p><h2>Services ({content.services.length})</h2></div><button onClick={()=>addEntry('services')}><Plus size={15}/> Add service</button></div>
   {content.services.map((item,i)=><div className="portfolio-entry" key={item.id}><div className="portfolio-entry-title"><b>{String(i+1).padStart(2,'0')}</b><button className="admin-icon-button" onClick={()=>removeEntry('services',item.id)} aria-label="Remove service"><Trash2 size={15}/></button></div><label>Service name<input value={item.title} onChange={e=>updateEntry('services',item.id,'title',e.target.value)}/></label><label>Description<textarea rows={2} value={item.description} onChange={e=>updateEntry('services',item.id,'description',e.target.value)}/></label></div>)}
  </section>
  <section className="admin-panel"><div className="admin-panel-head"><div><p className="admin-eyebrow">03 / TECHNICAL TOOLKIT</p><h2>Skills ({content.skills.length} categories)</h2></div><button onClick={()=>addEntry('skills')}><Plus size={15}/> Add category</button></div><p className="admin-muted">No skill percentages or proficiency levels are shown. Enter only technologies and tools you want to publish.</p>
   {content.skills.map((item,i)=><div className="portfolio-entry" key={item.id}><div className="portfolio-entry-title"><b>{String(i+1).padStart(2,'0')}</b><button className="admin-icon-button" onClick={()=>removeEntry('skills',item.id)} aria-label="Remove skill category"><Trash2 size={15}/></button></div><label>Category name<input value={item.title} onChange={e=>updateEntry('skills',item.id,'title',e.target.value)}/></label><label>Technologies and tools (comma separated)<input value={item.items.join(', ')} onChange={e=>updateEntry('skills',item.id,'items',e.target.value.split(',').map(x=>x.trim()).filter(Boolean))}/></label></div>)}
  </section>
  <section className="admin-panel"><div className="admin-panel-head"><div><p className="admin-eyebrow">04 / REAL MILESTONES ONLY</p><h2>My journey ({content.journey.length})</h2></div><button onClick={()=>addEntry('journey')}><Plus size={15}/> Add milestone</button></div><p className="admin-muted">Add only genuine learning milestones, projects, dates or qualifications. Empty fields are not published.</p>
   {content.journey.map((item,i)=><div className="portfolio-entry" key={item.id}><div className="portfolio-entry-title"><b>MILESTONE {String(i+1).padStart(2,'0')}</b><button className="admin-icon-button" onClick={()=>removeEntry('journey',item.id)} aria-label="Remove milestone"><Trash2 size={15}/></button></div><label>Date or period<input value={item.date} onChange={e=>updateEntry('journey',item.id,'date',e.target.value)}/></label><label>Milestone title<input value={item.title} onChange={e=>updateEntry('journey',item.id,'title',e.target.value)}/></label><label>Description<textarea rows={3} value={item.description} onChange={e=>updateEntry('journey',item.id,'description',e.target.value)}/></label></div>)}
   {!content.journey.length&&<p className="admin-muted">No milestones yet — the public timeline will show a neutral placeholder until you add real entries.</p>}
  </section>
  <section className="admin-panel"><div className="admin-panel-head"><div><p className="admin-eyebrow">05 / LAYOUT CONTROL</p><h2>Section visibility & order</h2></div></div>
   {sectionLabels.map(([id,label])=><div className="portfolio-section-control" key={id}><strong>{label}</strong><label className="portfolio-visibility"><input type="checkbox" checked={content.visibility[id]!==false} onChange={e=>setContent(c=>({...c,visibility:{...c.visibility,[id]:e.target.checked}}))}/>{content.visibility[id]!==false?<Eye size={15}/>:<EyeOff size={15}/>} Visible</label><label>Order<input type="number" min="1" max="99" value={content.sectionOrder[id]??50} onChange={e=>setContent(c=>({...c,sectionOrder:{...c.sectionOrder,[id]:Number(e.target.value)}}))}/></label></div>)}
  </section>
  <div className="portfolio-manager-save"><button className="admin-primary" onClick={save} disabled={busy}><Save size={16}/>{busy?'Saving…':'Save all content'}</button></div>
 </div>;
}
