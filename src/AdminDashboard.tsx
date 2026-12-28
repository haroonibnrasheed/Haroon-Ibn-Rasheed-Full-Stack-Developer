import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './lib/supabase';
import HIRLogo from './components/HIRLogo';
import WebsiteSettings from './components/WebsiteSettings';
import PortfolioContentManager from './components/PortfolioContentManager';
import FooterManager from './components/FooterManager';
import { ArrowLeft, LogOut, LayoutDashboard, FolderKanban, Mail, ImagePlus, Plus, Trash2, Pencil, ExternalLink, RefreshCw, ArrowUp, ArrowDown } from 'lucide-react';

type Project={id?:string;title:string;slug:string;description:string;category:string;thumbnail_url:string;preview_video_url:string;live_demo_url:string;github_url:string;technology_stack:string[];is_featured:boolean;is_published:boolean;sort_order:number};
type Message={id:string;name:string;email:string;subject:string;project_type:string;budget:string;message:string;status:string;created_at:string};
const blank:Project={title:'',slug:'',description:'',category:'Websites',thumbnail_url:'',preview_video_url:'',live_demo_url:'',github_url:'',technology_stack:[],is_featured:false,is_published:false,sort_order:0};
export default function AdminDashboard(){
 const [session,setSession]=useState<any>(null),[allowed,setAllowed]=useState(false),[checking,setChecking]=useState(true);
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [accessError,setAccessError]=useState('');
 const authCheckVersion=useRef(0);
 const [tab,setTab]=useState<'overview'|'projects'|'messages'|'media'|'settings'|'content'|'footer'>('overview');
 const [projects,setProjects]=useState<Project[]>([]),[messages,setMessages]=useState<Message[]>([]);
 const [draft,setDraft]=useState<Project>(blank),[editing,setEditing]=useState(false),[notice,setNotice]=useState('');
 const [uploading,setUploading]=useState(false),[mediaUrl,setMediaUrl]=useState('');
 const verify=useCallback(async(user:any)=>{
  const version=++authCheckVersion.current;
  if(!supabase||!user){setAllowed(false);setAccessError('');setChecking(false);return;}
  setChecking(true);
  try{
   const {data,error:membershipError}=await supabase.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
   if(version!==authCheckVersion.current)return;
   if(membershipError){setAllowed(false);setAccessError('Could not verify administrator access. Check your connection and try again.');return;}
   setAllowed(Boolean(data));setAccessError('');
  }catch{
   if(version===authCheckVersion.current){setAllowed(false);setAccessError('Could not verify administrator access. Check your connection and try again.');}
  }finally{
   if(version===authCheckVersion.current)setChecking(false);
  }
 },[]);
 useEffect(()=>{
  if(!supabase){setChecking(false);return;}
  let active=true;
  let authEventSeen=false;
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,nextSession)=>{
   if(!active)return;
   authEventSeen=true;
   setSession(nextSession);
   void verify(nextSession?.user);
  });
  void supabase.auth.getSession().then(({data,error:sessionError})=>{
   if(!active||authEventSeen)return;
   if(sessionError){setSession(null);setAllowed(false);setAccessError('Could not restore your login session. Please sign in again.');setChecking(false);return;}
   setSession(data.session);
   void verify(data.session?.user);
  }).catch(()=>{
   if(!active||authEventSeen)return;
   setSession(null);setAllowed(false);setAccessError('Could not restore your login session. Please sign in again.');setChecking(false);
  });
  return()=>{active=false;authCheckVersion.current+=1;subscription.unsubscribe();};
 },[verify]);
 async function load(){if(!supabase||!allowed)return;const [p,m]=await Promise.all([supabase.from('projects').select('*').order('sort_order').order('created_at',{ascending:false}),supabase.from('contact_messages').select('*').order('created_at',{ascending:false})]);if(!p.error)setProjects(p.data||[]);if(!m.error)setMessages(m.data||[]);}
 useEffect(()=>{load()},[allowed]);
 async function signIn(e:React.FormEvent){
  e.preventDefault();if(!supabase)return;setBusy(true);setError('');setAccessError('');
  try{
   const {data,error:signInError}=await supabase.auth.signInWithPassword({email:email.trim(),password});
   if(signInError){setError(signInError.message);return;}
   setSession(data.session);
   await verify(data.user);
  }catch{
   setError('Unable to reach the sign-in service. Check your connection and try again.');
  }finally{setBusy(false);}
 }
 async function signOut(){
  if(!supabase)return;setBusy(true);setError('');
  try{
   const {error:signOutError}=await supabase.auth.signOut();
   if(signOutError){setError(signOutError.message);return;}
   setSession(null);setAllowed(false);setAccessError('');
  }catch{setError('Sign out could not be completed. Please try again.');}
  finally{setBusy(false);}
 }
 function edit(p:Project){setDraft({...p,thumbnail_url:p.thumbnail_url||'',preview_video_url:p.preview_video_url||'',live_demo_url:p.live_demo_url||'',github_url:p.github_url||''});setEditing(true);setTab('projects');}
 async function saveProject(e:React.FormEvent){e.preventDefault();if(!supabase)return;setBusy(true);setNotice('');const payload={...draft,slug:draft.slug||draft.title.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),updated_at:new Date().toISOString()};const result=draft.id?await supabase.from('projects').update(payload).eq('id',draft.id):await supabase.from('projects').insert(payload);setBusy(false);if(result.error){setNotice(result.error.message);return;}setNotice('Project saved.');setDraft(blank);setEditing(false);await load();}
 async function deleteProject(id:string){if(!supabase||!confirm('Delete this project permanently?'))return;const {error}=await supabase.from('projects').delete().eq('id',id);setNotice(error?.message||'Project deleted.');await load();}
 async function updateMessage(id:string,status:string){if(!supabase)return;const {error}=await supabase.from('contact_messages').update({status}).eq('id',id);setNotice(error?.message||'Message updated.');await load();}
 async function upload(file?:File){if(!supabase||!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024){setNotice('Use JPG, PNG or WEBP up to 5 MB.');return;}setUploading(true);const path='uploads/'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'-');const {error}=await supabase.storage.from('portfolio-media').upload(path,file,{contentType:file.type,upsert:false});setUploading(false);if(error){setNotice(error.message);return;}const {data}=supabase.storage.from('portfolio-media').getPublicUrl(path);setMediaUrl(data.publicUrl);setNotice('Image uploaded. You can now set it as your profile image or use it in a project.');}
 async function uploadProjectAsset(file:File|undefined,kind:'image'|'video'){
  if(!supabase||!file)return;
  const allowed=kind==='image'?['image/jpeg','image/png','image/webp']:['video/mp4','video/webm'];
  const limit=kind==='image'?5*1024*1024:50*1024*1024;
  if(!allowed.includes(file.type)||file.size>limit){setNotice(kind==='image'?'Use JPG, PNG or WEBP up to 5 MB.':'Use MP4 or WEBM video up to 50 MB.');return;}
  setUploading(true);setNotice('');
  const path='project-previews/'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'-');
  const {error}=await supabase.storage.from('portfolio-media').upload(path,file,{contentType:file.type,upsert:false});
  setUploading(false);if(error){setNotice(error.message);return;}
  const {data}=supabase.storage.from('portfolio-media').getPublicUrl(path);
  setDraft(current=>({...current,[kind==='image'?'thumbnail_url':'preview_video_url']:data.publicUrl}));
  setNotice(kind==='image'?'Project thumbnail uploaded. Save the project to publish it.':'Project preview video uploaded. Save the project to publish it.');
 }
 async function moveProject(index:number,direction:-1|1){
  if(!supabase)return;const client=supabase;const targetIndex=index+direction;if(targetIndex<0||targetIndex>=projects.length)return;
  const next=[...projects];[next[index],next[targetIndex]]=[next[targetIndex],next[index]];setProjects(next);
  const updates=await Promise.all(next.map((project,i)=>client.from('projects').update({sort_order:(i+1)*10,updated_at:new Date().toISOString()}).eq('id',project.id)));
  const failed=updates.find(result=>result.error);setNotice(failed?.error?.message||'Project order updated and published.');await load();
 }
 if(checking)return <div className="admin-screen"><p>Checking administrator access…</p></div>;
 if(!supabase)return <div className="admin-screen"><div className="admin-auth"><div className="admin-auth-brand"><HIRLogo variant="admin" title="HIR admin emblem"/><div><strong>HIR ADMIN</strong><span>PRIVATE WORKSPACE</span></div></div><p>Supabase connection is not configured.</p><p>Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the GitHub Actions repository variables, then redeploy.</p><a href="../">← Back to portfolio</a></div></div>;
 if(!session)return <div className="admin-screen"><form className="admin-auth" onSubmit={signIn}><a className="admin-back" href="../"><ArrowLeft size={16}/> Portfolio</a><div className="admin-auth-brand"><HIRLogo variant="admin" title="HIR admin emblem"/><div><strong>HIR ADMIN</strong><span>PRIVATE WORKSPACE</span></div></div><h1>Welcome <em>back.</em></h1><p>Sign in with your approved administrator account.</p>{accessError&&<p className="admin-error" role="alert">{accessError}</p>}<label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@example.com"/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/></label>{error&&<p className="admin-error" role="alert">{error}</p>}<button className="admin-primary" disabled={busy}>{busy?'Signing in…':'Sign in securely'}</button></form></div>;
 if(!allowed)return <div className="admin-screen"><div className="admin-auth"><p className="admin-eyebrow">{accessError?'ACCESS CHECK':'ACCESS RESTRICTED'}</p>{accessError?<><h1>Unable to verify <em>access.</em></h1><p className="admin-error" role="alert">{accessError}</p><button className="admin-primary" onClick={()=>verify(session.user)}>Try again</button></>:<><h1>Not an <em>admin.</em></h1><p>This account is signed in, but it is not listed in the secure admin_users allow-list. The site owner must approve this account before the dashboard can open.</p></>}<button className="admin-primary" onClick={signOut}>Sign out</button><a href="../">Back to portfolio</a></div></div>;
 return <div className="admin-layout"><aside className="admin-sidebar"><a className="admin-logo" href="../" aria-label="HIR portfolio home"><HIRLogo variant="admin" title="HIR admin emblem"/><span>HIR</span></a><p className="admin-eyebrow">MANAGEMENT</p>{([{id:'overview',name:'Overview',icon:LayoutDashboard},{id:'projects',name:'Project Manager',icon:FolderKanban},{id:'messages',name:'Messages',icon:Mail},{id:'media',name:'Media library',icon:ImagePlus},{id:'settings',name:'Website Settings',icon:RefreshCw},{id:'footer',name:'Footer Manager',icon:LayoutDashboard},{id:'content',name:'Portfolio Content',icon:LayoutDashboard}] as const).map(({id,name,icon:Icon})=><button key={id} className={tab===id?'selected':''} onClick={()=>setTab(id)}><Icon size={17}/>{name}{id==='messages'&&messages.filter(m=>m.status==='new').length>0&&<b>{messages.filter(m=>m.status==='new').length}</b>}</button>)}<div className="admin-sidebar-bottom"><span>{session.user.email}</span><button onClick={signOut}><LogOut size={16}/> Sign out</button><a href="../">← View website</a></div></aside><main className="admin-main"><header className="admin-top"><div><div className="admin-top-brand"><HIRLogo variant="favicon" title="HIR emblem"/><p className="admin-eyebrow">HIR / CONTROL CENTER</p></div><h1>{tab==='overview'?'Overview':tab==='projects'?'Project manager':tab==='messages'?'Inbox':tab==='settings'?'Website Settings':tab==='content'?'Portfolio Content':tab==='footer'?'Footer Manager':'Media library'}</h1></div><button className="admin-refresh" onClick={load}><RefreshCw size={15}/> Refresh</button></header>{notice&&<div className="admin-notice">{notice}</div>}
 {tab==='settings'&&<WebsiteSettings userId={session.user.id}/>} {tab==='footer'&&<FooterManager userId={session.user.id}/>} {tab==='content'&&<PortfolioContentManager userId={session.user.id}/>}{tab==='overview'&&<><div className="admin-stats"><article><span>ALL PROJECTS</span><strong>{projects.length}</strong></article><article><span>PUBLISHED</span><strong>{projects.filter(p=>p.is_published).length}</strong></article><article><span>TOTAL MESSAGES</span><strong>{messages.length}</strong></article><article><span>NEW MESSAGES</span><strong>{messages.filter(m=>m.status==='new').length}</strong></article></div><section className="admin-panel"><div className="admin-panel-head"><div><p className="admin-eyebrow">LATEST ACTIVITY</p><h2>Recent messages</h2></div><button onClick={()=>setTab('messages')}>View inbox →</button></div>{messages.slice(0,5).map(m=><div className="admin-message-row" key={m.id}><div><strong>{m.name}</strong><span>{m.subject} · {m.email}</span></div><small>{new Date(m.created_at).toLocaleDateString()}</small><b className={'status-'+m.status}>{m.status}</b></div>)}{!messages.length&&<p className="admin-muted">No messages received yet.</p>}</section></>}
 {tab==='projects'&&<div className="admin-content-grid"><section className="admin-panel"><div className="admin-panel-head"><div><p className="admin-eyebrow">PORTFOLIO CONTENT</p><h2>{editing?'Edit project':'Add a project'}</h2></div>{editing&&<button onClick={()=>{setDraft(blank);setEditing(false)}}>Cancel</button>}</div><form className="admin-project-form" onSubmit={saveProject}><label>Project title<input required value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label><label>URL slug<input value={draft.slug} onChange={e=>setDraft({...draft,slug:e.target.value})} placeholder="generated-from-title"/></label><label>Description<textarea rows={4} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label><label>Category<select value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}>{['Websites','ERP Systems','CRM Systems','SaaS Platforms','AI Applications','Game Development','Quran Academy Platforms','Business Automation'].map(x=><option key={x}>{x}</option>)}</select></label><label>Thumbnail URL<input value={draft.thumbnail_url} onChange={e=>setDraft({...draft,thumbnail_url:e.target.value})}/></label><label className="admin-project-upload">Upload thumbnail (JPG/PNG/WEBP · max 5 MB)<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={e=>uploadProjectAsset(e.target.files?.[0],'image')}/></label><label>Preview video URL<input value={draft.preview_video_url} onChange={e=>setDraft({...draft,preview_video_url:e.target.value})} placeholder="Uploaded video URL"/></label><label className="admin-project-upload">Upload preview video (MP4/WEBM · max 50 MB)<input type="file" accept="video/mp4,video/webm" disabled={uploading} onChange={e=>uploadProjectAsset(e.target.files?.[0],'video')}/></label>{draft.preview_video_url&&<video className="admin-project-video" src={draft.preview_video_url} controls muted playsInline/>}<label>Live demo URL<input value={draft.live_demo_url} onChange={e=>setDraft({...draft,live_demo_url:e.target.value})}/></label><label>GitHub URL<input value={draft.github_url} onChange={e=>setDraft({...draft,github_url:e.target.value})}/></label><label>Technologies (comma separated)<input value={draft.technology_stack.join(', ')} onChange={e=>setDraft({...draft,technology_stack:e.target.value.split(',').map(x=>x.trim()).filter(Boolean)})}/></label><label>Sort order<input type="number" value={draft.sort_order} onChange={e=>setDraft({...draft,sort_order:Number(e.target.value)})}/></label><div className="admin-checks"><label><input type="checkbox" checked={draft.is_featured} onChange={e=>setDraft({...draft,is_featured:e.target.checked})}/> Featured</label><label><input type="checkbox" checked={draft.is_published} onChange={e=>setDraft({...draft,is_published:e.target.checked})}/> Published</label></div><button className="admin-primary" disabled={busy}>{busy?'Saving…':editing?'Update project':'Create project'}</button></form></section><section className="admin-panel"><div className="admin-panel-head"><div><p className="admin-eyebrow">CONTENT INVENTORY</p><h2>All projects ({projects.length})</h2></div></div>{projects.map((p,i)=><div className="admin-project-row" key={p.id}><div><strong>{p.title}</strong><span>{p.category} · {p.is_published?'Published':'Disabled'} · #{i+1}</span></div><button title="Move up" disabled={i===0} onClick={()=>moveProject(i,-1)}><ArrowUp size={15}/></button><button title="Move down" disabled={i===projects.length-1} onClick={()=>moveProject(i,1)}><ArrowDown size={15}/></button><button title="Edit" onClick={()=>edit(p)}><Pencil size={15}/></button><button title="Delete" onClick={()=>deleteProject(p.id!)}><Trash2 size={15}/></button></div>)}</section></div>}
 {tab==='messages'&&<section className="admin-panel"><div className="admin-panel-head"><div><p className="admin-eyebrow">INCOMING ENQUIRIES</p><h2>Contact messages ({messages.length})</h2></div></div>{messages.map(m=><article className="admin-inbox-card" key={m.id}><div className="admin-inbox-head"><div><h3>{m.subject}</h3><p>{m.name} · <a href={'mailto:'+m.email}>{m.email}</a></p></div><select value={m.status} onChange={e=>updateMessage(m.id,e.target.value)}><option value="new">New</option><option value="read">Read</option><option value="replied">Replied</option><option value="archived">Archived</option></select></div><p>{m.message}</p><small>{m.project_type} {m.budget&&'· '+m.budget} · {new Date(m.created_at).toLocaleString()}</small></article>)}{!messages.length&&<p className="admin-muted">Your inbox is empty.</p>}</section>}
 {tab==='media'&&<section className="admin-panel"><p className="admin-eyebrow">IMAGE STORAGE</p><h2>Upload portfolio images</h2><p className="admin-muted">JPG, PNG or WEBP · Maximum 5 MB. Uploaded files are public portfolio assets.</p><label className="admin-upload"><ImagePlus/><strong>{uploading?'Uploading…':'Choose an image'}</strong><input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={e=>upload(e.target.files?.[0])}/></label>{mediaUrl&&<div className="admin-upload-result"><img src={mediaUrl} alt="Uploaded asset"/><div><p>Public image URL</p><input readOnly value={mediaUrl} onFocus={e=>e.currentTarget.select()}/><button onClick={()=>navigator.clipboard.writeText(mediaUrl)}>Copy URL</button><button onClick={async()=>{if(!supabase)return;const {error}=await supabase.from('site_settings').upsert({setting_key:'public_profile_image',setting_value:{url:mediaUrl},updated_at:new Date().toISOString()});setNotice(error?.message||'Profile image updated on the public website.');}}>Set as profile image</button></div></div>}</section>}
 </main></div>;
}