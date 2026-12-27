import { useEffect, useState } from 'react';
import { MessageCircle, Phone, Mail, Plus, Trash2, Smartphone, Monitor, Save, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';

type PhoneEntry={id:string;label:string;number:string;enabled:boolean;isPrimary:boolean};
type EmailEntry={id:string;address:string;enabled:boolean;isPrimary:boolean};
const defaultPhones:PhoneEntry[]=[
 {id:'primary',label:'Primary Phone',number:'+923478140162',enabled:true,isPrimary:true},
 {id:'secondary',label:'Secondary Phone',number:'+923189842581',enabled:true,isPrimary:false}
];
const defaultWhatsApp={phones:defaultPhones,whatsappNumber:'923478140162',floatingEnabled:true,greetingEnabled:false,greetingText:"Need help with a project? Let's talk!",visibility:'all'};
export default function WebsiteSettings({userId}:{userId:string}){
 const [phones,setPhones]=useState<PhoneEntry[]>(defaultPhones);
 const [whatsappNumber,setWhatsappNumber]=useState('923478140162');
 const [floatingEnabled,setFloatingEnabled]=useState(true);
 const [greetingEnabled,setGreetingEnabled]=useState(false);
 const [greetingText,setGreetingText]=useState("Need help with a project? Let's talk!");
 const [visibility,setVisibility]=useState('all');
 const [emails,setEmails]=useState<EmailEntry[]>([]);
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [preview,setPreview]=useState<'desktop'|'mobile'>('desktop');
 useEffect(()=>{if(!supabase)return;supabase.from('site_settings').select('setting_key,setting_value').in('setting_key',['contact_whatsapp','contact_email']).then(({data,error})=>{if(error){setNotice(error.message);return;}(data||[]).forEach((row:any)=>{if(row.setting_key==='contact_whatsapp'){const v={...defaultWhatsApp,...row.setting_value};setPhones(Array.isArray(v.phones)?v.phones:defaultPhones);setWhatsappNumber(v.whatsappNumber||'923478140162');setFloatingEnabled(v.floatingEnabled!==false);setGreetingEnabled(!!v.greetingEnabled);setGreetingText(v.greetingText||'');setVisibility(v.visibility||'all');}if(row.setting_key==='contact_email')setEmails(Array.isArray(row.setting_value?.emails)?row.setting_value.emails:[]);});});},[]);
 function updatePhone(id:string,patch:Partial<PhoneEntry>){setPhones(old=>old.map(p=>p.id===id?{...p,...patch}:patch.isPrimary?{...p,isPrimary:false}:p));}
 function addPhone(){setPhones(old=>[...old,{id:'phone-'+Date.now(),label:'Additional Phone',number:'',enabled:true,isPrimary:old.length===0}]);}
 function removePhone(id:string){setPhones(old=>{const next=old.filter(p=>p.id!==id);if(next.length&&!next.some(p=>p.isPrimary))next[0]={...next[0],isPrimary:true};return next;});}
 function updateEmail(id:string,patch:Partial<EmailEntry>){setEmails(old=>old.map(e=>e.id===id?{...e,...patch}:patch.isPrimary?{...e,isPrimary:false}:e));}
 function addEmail(){setEmails(old=>[...old,{id:'email-'+Date.now(),address:'',enabled:true,isPrimary:old.length===0}]);}
 function removeEmail(id:string){setEmails(old=>{const next=old.filter(e=>e.id!==id);if(next.length&&!next.some(e=>e.isPrimary))next[0]={...next[0],isPrimary:true};return next;});}
 async function save(){if(!supabase)return;setBusy(true);setNotice('');const cleanPhones=phones.map(p=>({...p,number:p.number.trim()}));const cleanEmails=emails.map(e=>({...e,address:e.address.trim()}));const wa={phones:cleanPhones,whatsappNumber:whatsappNumber.replace(/\D/g,''),floatingEnabled,greetingEnabled,greetingText,visibility};const rows=[{setting_key:'contact_whatsapp',setting_value:wa,updated_by:userId,updated_at:new Date().toISOString()},{setting_key:'contact_email',setting_value:{emails:cleanEmails},updated_by:userId,updated_at:new Date().toISOString()}];const {error}=await supabase.from('site_settings').upsert(rows,{onConflict:'setting_key'});setBusy(false);setNotice(error?'Could not save settings: '+error.message:'Contact, WhatsApp and email settings saved. Public pages will use the updated values.');}
 const enabledPhones=phones.filter(p=>p.enabled&&p.number.trim());
 const enabledEmails=emails.filter(e=>e.enabled&&e.address.trim());
 return <div className="website-settings">
  <section className="admin-panel">
   <div className="admin-panel-head"><div><p className="admin-eyebrow">WEBSITE SETTINGS</p><h2>Contact & WhatsApp</h2></div><MessageCircle/></div>
   <p className="admin-muted">Manage the public contact numbers and the single floating WhatsApp action.</p>
   <div className="settings-subhead"><h3><Phone size={17}/> Contact phone numbers</h3><button type="button" onClick={addPhone}><Plus size={15}/> Add number</button></div>
   {phones.map(p=><div className="settings-entry" key={p.id}>
    <label>Label<input value={p.label} onChange={e=>updatePhone(p.id,{label:e.target.value})}/></label>
    <label>International phone number<input value={p.number} onChange={e=>updatePhone(p.id,{number:e.target.value})} placeholder="+923XXXXXXXXX"/></label>
    <label className="settings-inline-check"><input type="checkbox" checked={p.enabled} onChange={e=>updatePhone(p.id,{enabled:e.target.checked})}/> Visible</label>
    <label className="settings-inline-check"><input type="radio" name="primary-phone" checked={p.isPrimary} onChange={()=>updatePhone(p.id,{isPrimary:true})}/> Primary</label>
    <button type="button" className="settings-icon-button" aria-label="Remove phone number" onClick={()=>removePhone(p.id)}><Trash2 size={16}/></button>
   </div>)}
   <div className="settings-subhead"><h3><MessageCircle size={17}/> Floating WhatsApp button</h3></div>
   <label>WhatsApp number (international digits, no + or spaces)<input value={whatsappNumber} onChange={e=>setWhatsappNumber(e.target.value)} placeholder="923478140162"/></label>
   <div className="settings-checks">
    <label><input type="checkbox" checked={floatingEnabled} onChange={e=>setFloatingEnabled(e.target.checked)}/> Enable floating WhatsApp button</label>
    <label><input type="checkbox" checked={greetingEnabled} onChange={e=>setGreetingEnabled(e.target.checked)}/> Enable greeting bubble</label>
   </div>
   <label>Greeting text<input value={greetingText} onChange={e=>setGreetingText(e.target.value)} placeholder="Need help with a project? Let's talk!"/></label>
   <label>Button visibility<select value={visibility} onChange={e=>setVisibility(e.target.value)}><option value="all">All public pages · Desktop and mobile</option><option value="desktop">Desktop only</option><option value="mobile">Mobile only</option></select></label>
   <div className="settings-preview">
    <div className="settings-preview-head"><h3><Eye size={16}/> Live preview</h3><div><button type="button" className={preview==='desktop'?'active':''} onClick={()=>setPreview('desktop')}><Monitor size={14}/> Desktop</button><button type="button" className={preview==='mobile'?'active':''} onClick={()=>setPreview('mobile')}><Smartphone size={14}/> Mobile</button></div></div>
    <div className={'settings-preview-stage '+(preview==='mobile'?'mobile':'desktop')}><span>HIR PUBLIC WEBSITE</span>{floatingEnabled&&(visibility==='all'||visibility===preview)&&<><div className="settings-preview-greeting">{greetingEnabled?greetingText:''}</div><div className="settings-preview-button"><MessageCircle/></div></>}</div>
   </div>
  </section>
  <section className="admin-panel">
   <div className="admin-panel-head"><div><p className="admin-eyebrow">EMAIL MANAGER</p><h2>Public email addresses</h2></div><Mail/></div>
   <p className="admin-muted">No email address is configured by default. Add one when you are ready; the public email section stays hidden while this list is empty.</p>
   <div className="settings-subhead"><h3><Mail size={17}/> Email addresses</h3><button type="button" onClick={addEmail}><Plus size={15}/> Add email</button></div>
   {emails.map(e=><div className="settings-entry email-entry" key={e.id}>
    <label>Email address<input type="email" value={e.address} onChange={ev=>updateEmail(e.id,{address:ev.target.value})} placeholder="name@example.com"/></label>
    <label className="settings-inline-check"><input type="checkbox" checked={e.enabled} onChange={ev=>updateEmail(e.id,{enabled:ev.target.checked})}/> Visible</label>
    <label className="settings-inline-check"><input type="radio" name="primary-email" checked={e.isPrimary} onChange={()=>updateEmail(e.id,{isPrimary:true})}/> Primary</label>
    <button type="button" className="settings-icon-button" aria-label="Remove email address" onClick={()=>removeEmail(e.id)}><Trash2 size={16}/></button>
   </div>)}
   {!emails.length&&<p className="admin-muted">Email is currently unconfigured and will not appear on the public website.</p>}
   {notice&&<p className="admin-notice" role="status">{notice}</p>}
   <button type="button" className="admin-primary settings-save" onClick={save} disabled={busy}><Save size={16}/>{busy?'Saving settings…':'Save all contact settings'}</button>
  </section>
 </div>;
}
