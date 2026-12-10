import {useEffect,useState,useCallback} from 'react';
import {supabase} from './supabase.js';
const TZ='Asia/Jakarta',ev=e=>new Date(`${e.event_date}T${e.event_time}Z`);
const fmt=(d,o)=>new Intl.DateTimeFormat('id-ID',{timeZone:TZ,...o}).format(d);
const fmtDT=d=>fmt(d,{day:'2-digit',month:'short',year:'numeric'})+', '+fmt(d,{hour:'2-digit',minute:'2-digit',hour12:false}).replace(':','.')+' WIB';
const dirCls=d=>d==='BUY'?'text-green-400':d==='SELL'?'text-red-400':d==='WAIT'?'text-yellow-400':'text-mut';
const impCls=i=>i==='High'?'text-red-400 border-red-400/40':i==='Medium'?'text-sky-300 border-sky-300/40':'text-mut border-line';
const Spin=()=><div className="p-10 text-center text-mut animate-pulse">Memuat…</div>;
const Err=({m})=>m?<div className="card border-red-500/40 text-red-300 text-sm">{m}</div>:null;
function useNow(){const[n,s]=useState(new Date());useEffect(()=>{const t=setInterval(()=>s(new Date()),1000);return()=>clearInterval(t)},[]);return n}
function Countdown({to}){const n=useNow(),ms=to-n;if(ms<=0)return<span className="text-mut">Sudah rilis</span>;const s=Math.floor(ms/1e3),d=Math.floor(s/86400),p=x=>String(x).padStart(2,'0');
return<span className="font-mono text-primary">{d} hari · {p(Math.floor(s%86400/3600))}:{p(Math.floor(s%3600/60))}:{p(s%60)} menuju rilis</span>}
const Imp=({i})=><span className={`text-[11px] font-mono uppercase border rounded-full px-2 py-0.5 ${impCls(i)}`}>{i} impact</span>;
const Lines=({t})=>t?<ul className="list-disc pl-5 space-y-1 text-sm text-mut">{t.split('\n').filter(Boolean).map((x,i)=><li key={i}>{x}</li>)}</ul>:<p className="text-sm text-mut">—</p>;
function useRoute(){const g=()=>location.hash.slice(1)||'home';const[r,s]=useState(g());useEffect(()=>{const f=()=>s(g());addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);return r}

export default function App(){
 const[session,setSession]=useState(undefined),[profile,setProfile]=useState(null),route=useRoute();
 useEffect(()=>{supabase.auth.getSession().then(({data})=>setSession(data.session));const{data:l}=supabase.auth.onAuthStateChange((_,s)=>setSession(s));return()=>l.subscription.unsubscribe()},[]);
 useEffect(()=>{if(!session){setProfile(null);return}supabase.from('profiles').select('*').eq('id',session.user.id).maybeSingle().then(({data})=>setProfile(data))},[session]);
 if(session===undefined)return<Spin/>;
 if(!session)return route==='disclaimer'?<div className="min-h-screen p-4 py-8"><a href="#home" className="btn2 inline-block mb-4">← Kembali ke login</a><Disclaimer/></div>:<Login/>;
 const admin=profile?.role==='admin',tabs=[['home','Home'],['kalender','Kalender'],['disclaimer','Disclaimer'],['akun','Akun Saya'],...(admin?[['admin','Admin']]:[])];
 return<div className="min-h-screen flex flex-col">
  <header className="sticky top-0 z-20 backdrop-blur bg-bg/80 border-b border-line"><div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3 flex-wrap">
   <a href="#home" className="flex items-center gap-2"><img src="/logo.png" className="h-9 w-9 object-cover rounded-lg" alt="YARF"/><div><div className="font-extrabold leading-none">YARF <span className="text-primary">PROJECT</span></div><div className="text-[10px] font-mono text-mut">AI Economic News & Gold Intelligence</div></div></a>
   <nav className="flex gap-1 ml-auto overflow-x-auto bg-bg2 border border-line rounded-full p-1">{tabs.map(([k,l])=><a key={k} href={'#'+k} className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap ${route===k?'bg-primary text-white':'text-mut hover:text-tx'}`}>{l}</a>)}</nav></div></header>
  <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
   {route==='kalender'?<Calendar/>:route==='disclaimer'?<Disclaimer/>:route==='akun'?<Account session={session} admin={admin}/>:route==='admin'?(admin?<Admin session={session}/>:<Err m="Akses ditolak: hanya admin."/>):<Home/>}
  </main>
  <footer className="border-t border-line mt-10 bg-bg2/60"><div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
   <div><div className="text-xs font-bold">YARF PROJECT</div><div className="text-[10px] font-mono text-mut">AI Economic News & Gold Market Intelligence.</div></div>
   <div className="flex gap-4 text-xs font-semibold text-primary"><a href="https://saweria.co/YarfProject" target="_blank" rel="noreferrer">Support Admin ↗</a><a href="#disclaimer">Disclaimer ↗</a></div></div>
   <div className="text-center text-[10px] font-mono text-mut pb-3">© 2026 YARF PROJECT. All Rights Reserved. · Educational Purposes Only — AI Generated Analysis.</div></footer></div>}

function Login(){const[e,setE]=useState(''),[c,setC]=useState([false,false,false]);const T=['Risiko ditanggung sendiri','Sudah mengetahui risikonya','Menyetujui semua persyaratan'];const go=async()=>{const{error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});if(error)setE(error.message)};
 return<div className="min-h-screen grid place-items-center p-4"><div className="card max-w-sm w-full text-center space-y-4"><img src="/logo.png" className="h-24 w-24 object-cover rounded-2xl mx-auto" alt="YARF"/>
 <h1 className="text-2xl font-extrabold">YARF <span className="text-primary">PROJECT</span></h1><p className="text-sm text-mut">AI Economic News & Gold Market Intelligence.</p>
 <div className="text-left space-y-2 border border-line rounded-xl p-3 bg-bg2/60"><p className="text-xs text-mut">Pengingat untuk pengguna yang mengikuti sinyal:</p>
 {T.map((t,i)=><label key={i} className="flex items-start gap-2 text-sm cursor-pointer"><input type="checkbox" className="mt-1 accent-[#0059FF]" checked={c[i]} onChange={()=>setC(c.map((v,k)=>k===i?!v:v))}/><span>{t}</span></label>)}<a href="#disclaimer" className="inline-block text-xs text-primary underline pt-1">Baca Disclaimer lengkap ↗</a></div>
 <button onClick={go} disabled={!c.every(Boolean)} className="btn w-full">Masuk dengan Google</button><Err m={e}/><p className="text-[11px] text-mut">Educational Purposes Only — AI Generated Analysis.</p></div></div>}

function useEvents(){const[d,setD]=useState(null),[err,setErr]=useState('');const load=useCallback(()=>supabase.from('economic_events').select('*,ai_analysis(*)').order('event_date').order('event_time').then(({data,error})=>{if(error)setErr(error.message);else setD(data)}),[]);useEffect(()=>{load()},[load]);return{events:d,err,reload:load}}
const an=e=>Array.isArray(e.ai_analysis)?e.ai_analysis[0]:e.ai_analysis;

const nyT=d=>new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'short'}).format(d);
function Home(){const{events,err}=useEvents(),n=useNow();if(err)return<Err m={err}/>;if(!events)return<Spin/>;
 const f=events.find(e=>ev(e)>n)||events[events.length-1];
 if(!f)return<div className="card text-mut">Belum ada event. Admin dapat menambahkannya di panel Admin.</div>;
 const a=an(f),ok=a&&a.direction&&a.analysis_status!=='WAITING FOR DATA',col={BUY:'#7ee2a0',SELL:'#ff9a8f',NEUTRAL:'#9AA9B8',WAIT:'#f5c451'},st={'PRE-RELEASE':'PRA-RILIS','POST-RELEASE':'PASCA-RILIS'}[a?.analysis_status]||'MENUNGGU DATA',d=ev(f);
 return<div className="space-y-5">
  <section className="card !p-6 md:!p-8" style={{background:'radial-gradient(circle at 92% 30%,rgba(0,89,255,.18),transparent 45%),#111B23'}}>
   <div className="font-mono text-[11px] uppercase tracking-widest text-primary">{f.currency}<span className="mx-3">/</span>{f.impact} impact</div>
   <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mt-3">{f.event_name}</h1>
   <p className="text-mut text-sm mt-3">{[short(f.event_name),f.data_source,fmtDT(d),nyT(d)+' New York'].filter(Boolean).join(' · ')}</p>
   {f.source_url&&<a className="inline-block mt-4 text-xs font-mono underline" href={f.source_url} target="_blank" rel="noreferrer">Jadwal resmi ↗</a>}
   <div className="mt-3"><span className="inline-block border border-line rounded-lg px-3 py-1 text-xs bg-bg/40"><Countdown to={d}/></span></div></section>
  <div className="grid md:grid-cols-[1.5fr_1fr] gap-5 items-start">
   <div className="card !p-6"><div className="flex justify-between font-mono text-[11px] uppercase tracking-widest"><span className="text-primary">Sinyal XAUUSD</span><span className="text-mut">{st}</span></div>
    <div className="flex justify-between items-end gap-3 mt-3"><div className="text-6xl md:text-7xl font-extrabold tracking-tight" style={{color:ok?col[a.direction]:'#9AA9B8'}}>{ok?a.direction:'—'}</div>
     {ok&&a.confidence!=null&&<div className="text-sm text-right pb-2">Skor bukti <span className="text-xs text-mut">(confidence)</span> <b>{a.confidence} / 10</b></div>}</div>
    {a?.analysis_status!=='POST-RELEASE'&&<p className="mt-4 text-[11px] font-mono uppercase tracking-wider text-yellow-400">Signal final akan ditampilkan 3 menit sebelum news</p>}
    <div className="border-t border-line mt-4 pt-5"><h3 className="font-bold mb-2">Analisis</h3>
     <p className="text-sm leading-relaxed whitespace-pre-line">{ok&&a.reasons?a.reasons:'Data belum cukup — analisis belum tersedia.'}</p>
     {ok&&a.news_explanation&&<p className="mt-3 font-mono text-[11px] text-mut">{a.news_explanation}</p>}</div></div>
   <div className="card !p-6"><div className="font-mono text-[11px] uppercase tracking-widest text-primary">Data ekonomi AS</div><h2 className="text-2xl font-extrabold mt-3 mb-6">Angka rilis</h2>
    <div className="grid grid-cols-3 gap-2">{[['Previous',f.previous],['Consensus',f.forecast],['Actual',f.actual]].map(([l,v])=><div key={l} className="border border-line rounded-xl p-3 bg-bg/50"><div className="text-xs">{l}</div><div className="font-mono font-bold text-lg mt-1">{v||'—'}</div></div>)}</div></div></div></div>}

function Nums({e}){return<><div className="grid grid-cols-3 gap-2">{[['Previous',e.previous],['Consensus',e.forecast],['Actual',e.actual]].map(([l,v])=><div key={l} className="border border-line rounded-xl p-3"><div className="text-xs text-mut">{l}</div><div className="font-mono text-lg">{v||'—'}</div></div>)}</div>
 <div className="text-[11px] text-mut font-mono">Sumber: {e.data_source||'belum tersedia'} · Diperbarui {fmtDT(new Date(e.updated_at))}</div></>}
function Expl({a,f}){const S=({t,c})=><div><h4 className="font-semibold mb-1">{t}</h4>{c}</div>;
 return<div className="space-y-4"><S t="Analisis" c={<p className="text-sm text-mut whitespace-pre-line">{a.reasons||'—'}</p>}/>
 <S t="Apa itu berita ini?" c={<p className="text-sm text-mut whitespace-pre-line">{f.description||'—'}</p>}/>
 <S t="Mengapa penting untuk XAUUSD & penjelasan AI" c={<p className="text-sm text-mut whitespace-pre-line">{a.news_explanation||'—'}</p>}/>
 <S t="Faktor pendukung arah analisis" c={<Lines t={a.supporting_factors}/>}/><S t="Faktor yang berlawanan" c={<Lines t={a.opposing_factors}/>}/>
 <p className="text-xs text-mut">Kesimpulan AI bersifat netral; reaksi pasar dapat berbeda dari perkiraan dan tidak ada kepastian arah harga.</p></div>}

const short=n=>{const l=n.toLowerCase();if(/^fomc/.test(l))return n;if(l.includes('nonfarm'))return'NFP';if(l.includes('consumer price'))return'CPI';if(l.includes('producer price'))return'PPI';if(l.includes('press conf'))return'FOMC Press Conference';if(l.includes('minutes'))return'FOMC Minutes';if(l.includes('federal funds')||l.includes('interest rate'))return'FOMC';if(l.includes('core pce'))return'Core PCE';if(l.includes('unemployment rate'))return'Unemployment Rate';if(l.includes('jobless'))return'Jobless Claims';return n};
function Calendar(){const{events,err}=useEvents(),[sel,setSel]=useState(null);
 if(err)return<Err m={err}/>;if(!events)return<Spin/>;
 const start=new Date(new Date().getTime()+252e5);start.setUTCDate(1);start.setUTCHours(0,0,0,0);const from=start.getTime()-252e5;
 const list=events.filter(e=>ev(e).getTime()>=from);
 return<div className="space-y-8"><section className="card !p-6 md:!p-8"><h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-8">Kalender ekonomi</h1>
  {list.length===0&&<p className="text-mut py-6 border-t border-line">Belum ada event.</p>}
  {list.map(e=>{const t=short(e.event_name);return<button key={e.id} onClick={()=>setSel(e)} className="w-full text-left border-t border-line py-4 flex items-center justify-between gap-3 hover:bg-bg2/50 transition">
   <div><div className="font-bold text-[15px]">{t}</div><div className="text-sm text-mut">{e.event_name}</div></div>
   <div className="font-mono text-[11px] whitespace-nowrap" style={{color:'#8fb3c9'}}>{fmtDT(ev(e))} ↗</div></button>})}</section>
  <section className="space-y-3"><h2 className="text-lg font-extrabold">Cara Baca Arah News</h2><p className="text-xs text-mut">Pelajari dasar-dasar membaca berita ekonomi dan memahami bagaimana suatu event dapat memengaruhi pergerakan XAUUSD.</p>
  {[1,2].map(n=><details key={n} id={'vd'+n} className="card !p-3"><summary className="cursor-pointer text-sm font-semibold">▶ NEWS FOREX 101 — PART {n} / 2</summary>
   <video className="mx-auto mt-3 w-full max-w-[260px] rounded-xl bg-black" controls playsInline preload="metadata" src={`/videos/part${n}.mp4`} onEnded={()=>{if(n===1){document.getElementById('vd1').open=false;document.getElementById('vd2').open=true}}}/></details>)}</section>
  {sel&&<Detail e={sel} close={()=>setSel(null)}/>}</div>}

function Detail({e,close}){const a=an(e);return<div className="fixed inset-0 z-30 bg-black/70 grid place-items-center p-3" onClick={close}><div className="card max-w-2xl w-full max-h-[90vh] overflow-auto space-y-4" onClick={x=>x.stopPropagation()}>
 <div className="flex justify-between gap-3"><div><h2 className="text-2xl font-extrabold">{e.event_name}</h2><div className="text-xs font-mono text-mut mt-1">{e.currency} · {fmtDT(ev(e))}</div></div><button className="btn2 h-fit" onClick={close}>✕</button></div><Imp i={e.impact}/>
 <Nums e={e}/>{e.source_url&&<a className="text-sm text-primary" href={e.source_url} target="_blank" rel="noreferrer">Sumber ↗</a>}
 <div className="border-t border-line pt-3"><div className="lbl mb-2">Analisis AI · {a?.analysis_status||'WAITING FOR DATA'}</div>
 {a?.direction&&a.analysis_status!=='WAITING FOR DATA'?<><div className={`text-3xl font-extrabold mb-3 ${dirCls(a.direction)}`}>{a.direction}</div><Expl a={a} f={e}/></>:<p className="text-sm text-mut">Data belum cukup untuk analisis.</p>}</div>
 <p className="text-xs text-mut">Edukatif, bukan rekomendasi trading.</p></div></div>}

function Disclaimer(){const P=({children})=><p className="text-sm text-mut leading-relaxed">{children}</p>;
 return<article className="card max-w-3xl mx-auto space-y-4"><h1 className="text-2xl md:text-3xl font-extrabold">DISCLAIMER / PENAFIAN KERAS</h1>
 <P>Seluruh konten yang ditampilkan di website ini, termasuk berita, analisis, prediksi, outlook, serta opini terkait pasar Forex, sepenuhnya dihasilkan oleh sistem kecerdasan buatan (AI) dan hanya bersifat informatif serta edukatif.</P>
 <P><b className="text-tx">Website ini BUKAN sumber nasihat keuangan, rekomendasi trading, sinyal trading, maupun saran investasi dalam bentuk apa pun.</b></P><P>Kami menegaskan dengan tegas bahwa:</P>
 <ol className="list-decimal pl-5 space-y-2 text-sm text-mut">{['Semua berita, analisis, dan prediksi Forex yang ada di website ini adalah hasil olahan AI. AI dapat salah, bias, terlambat, atau memberikan informasi yang tidak akurat.','Pasar Forex sangat berisiko tinggi dan bersifat spekulatif. Harga dapat bergerak secara ekstrem dalam waktu singkat. Tidak ada jaminan bahwa prediksi AI akan sesuai dengan pergerakan pasar yang sebenarnya.','Kami tidak bertanggung jawab atas segala bentuk kerugian finansial, kehilangan modal, maupun dampak lainnya yang timbul dari keputusan trading yang Anda ambil berdasarkan konten di website ini.','Keputusan untuk membuka, menutup, atau menahan posisi trading sepenuhnya menjadi tanggung jawab Anda sendiri. Risiko ditanggung 100% oleh pengguna.','Kami tidak menjamin keakuratan, kelengkapan, maupun ketepatan waktu dari berita maupun analisis yang disajikan.'].map((t,i)=><li key={i}>{t}</li>)}</ol>
 <P>Dengan mengakses dan menggunakan website ini, Anda secara sadar menyatakan bahwa:</P>
 <ul className="list-disc pl-5 space-y-2 text-sm text-mut">{['Anda memahami konten ini adalah analisis AI, bukan rekomendasi dari trader atau analis profesional.','Anda menerima bahwa AI dapat keliru dan hasilnya tidak bisa dijadikan acuan mutlak.','Anda bersedia menanggung seluruh risiko trading Forex yang Anda lakukan.','Anda tidak akan menuntut atau meminta pertanggungjawaban kepada kami atas kerugian apa pun.'].map((t,i)=><li key={i}>{t}</li>)}</ul>
 <P>Kami sangat menyarankan Anda untuk selalu melakukan riset mandiri (DYOR), mengelola risiko dengan ketat, dan berkonsultasi dengan penasihat keuangan berlisensi sebelum mengambil keputusan trading.</P>
 <P><b className="text-tx">Penggunaan website ini sepenuhnya atas risiko Anda sendiri.</b></P></article>}

function Account({session,admin}){const u=session.user,ver=!!(u.email_confirmed_at||u.user_metadata?.email_verified);
 const sw=async()=>{await supabase.auth.signOut();supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin,queryParams:{prompt:'select_account'}}})};
 return<div className="card max-w-md mx-auto space-y-3"><h1 className="text-2xl font-extrabold">Akun Saya</h1><div className="lbl">Email</div><div>{u.email}</div>
 <div className="lbl">Verifikasi email</div><div className={ver?'text-green-400':'text-red-400'}>{ver?'Terverifikasi':'Belum terverifikasi'}</div><div className="lbl">Role</div><div>{admin?'Admin':'User'}</div>
 <div className="flex gap-2 pt-2"><button className="btn2" onClick={sw}>Ganti akun</button><button className="btn" onClick={()=>supabase.auth.signOut()}>Logout</button></div></div>}

const blank={event_name:'',currency:'USD',impact:'High',event_date:'',event_time:'',previous:'',forecast:'',actual:'',description:'',source_url:'',data_source:'',direction:'',confidence:'',analysis_status:'WAITING FOR DATA',reasons:'',supporting_factors:'',opposing_factors:'',news_explanation:''};
function Admin({session}){const{events,err,reload}=useEvents(),[f,setF]=useState(null),[msg,setMsg]=useState(''),[users,setUsers]=useState([]),[logs,setLogs]=useState([]);
 const loadAux=()=>{supabase.from('profiles').select('*').order('created_at').then(r=>setUsers(r.data||[]));supabase.from('admin_logs').select('*').order('created_at',{ascending:false}).limit(30).then(r=>setLogs(r.data||[]))};useEffect(loadAux,[]);
 const log=(action,target)=>supabase.from('admin_logs').insert({admin_id:session.user.id,action,target_id:String(target)});
 const edit=e=>{const a=an(e)||{};setF({...blank,...e,...a,id:e.id,confidence:a.confidence??''})};
 const save=async()=>{setMsg('Menyimpan…');const now=new Date().toISOString();const E={event_name:f.event_name,currency:f.currency,impact:f.impact,event_date:f.event_date,event_time:f.event_time.slice(0,8).length===5?f.event_time+':00':f.event_time,previous:f.previous,forecast:f.forecast,actual:f.actual,description:f.description,source_url:f.source_url,data_source:f.data_source,updated_at:now};
  const r=f.id?await supabase.from('economic_events').update(E).eq('id',f.id).select().single():await supabase.from('economic_events').insert(E).select().single();if(r.error)return setMsg(r.error.message);
  const A=await supabase.from('ai_analysis').upsert({event_id:r.data.id,direction:f.direction||null,confidence:f.confidence===''?null:+f.confidence,reasons:f.reasons,supporting_factors:f.supporting_factors,opposing_factors:f.opposing_factors,news_explanation:f.news_explanation,analysis_status:f.analysis_status,updated_at:now},{onConflict:'event_id'});
  if(A.error)return setMsg(A.error.message);await log(f.id?'update_event':'create_event',r.data.id);setMsg('Tersimpan ✓');setF(null);reload();loadAux()};
 const del=async e=>{if(!confirm(`Hapus ${e.event_name}?`))return;const r=await supabase.from('economic_events').delete().eq('id',e.id);if(r.error)return setMsg(r.error.message);await log('delete_event',e.id);reload();loadAux()};
 const role=async(u,r)=>{const x=await supabase.from('profiles').update({role:r}).eq('id',u.id);if(x.error)return setMsg(x.error.message);await log(`set_role_${r}`,u.id);loadAux()};
 const T=({k,l,area,type='text',opts})=><label className="block"><span className="lbl">{l}</span>{opts?<select className="inp" value={f[k]??''} onChange={e=>setF({...f,[k]:e.target.value})}>{opts.map(o=><option key={o}>{o}</option>)}</select>:area?<textarea rows={3} className="inp" value={f[k]??''} onChange={e=>setF({...f,[k]:e.target.value})}/>:<input type={type} className="inp" value={f[k]??''} onChange={e=>setF({...f,[k]:e.target.value})}/>}</label>;
 if(err)return<Err m={err}/>;if(!events)return<Spin/>;
 return<div className="space-y-6"><div className="flex justify-between items-center"><h1 className="text-2xl font-extrabold">Dashboard Admin</h1><button className="btn" onClick={()=>setF({...blank})}>+ Tambah event</button></div><Err m={msg&&msg!=='Tersimpan ✓'&&msg!=='Menyimpan…'?msg:''}/>{msg==='Tersimpan ✓'&&<div className="text-green-400 text-sm">{msg}</div>}
 {f&&<div className="card grid md:grid-cols-2 gap-3"><T k="event_name" l="Nama event"/><T k="currency" l="Mata uang"/><T k="impact" l="Impact" opts={['High','Medium','Low']}/><T k="event_date" l="Tanggal (UTC)" type="date"/><T k="event_time" l="Jam (UTC)" type="time"/><T k="source_url" l="URL sumber resmi"/>
  <T k="previous" l="Previous"/><T k="forecast" l="Consensus"/><T k="actual" l="Actual"/><T k="data_source" l="Nama sumber data"/><T k="direction" l="Arah" opts={['','BUY','SELL','NEUTRAL','WAIT']}/><T k="confidence" l="Skor bukti 0-10 (kosong = tidak ada)" type="number"/><T k="analysis_status" l="Status" opts={['WAITING FOR DATA','PRE-RELEASE','POST-RELEASE']}/>
  <T k="description" l="Apa itu berita ini?" area/><T k="reasons" l="Analisis (teks utama di Home)" area/><T k="news_explanation" l="Catatan kecil di bawah Analisis (Home)" area/><T k="supporting_factors" l="Faktor pendukung (1 baris 1 poin)" area/><T k="opposing_factors" l="Faktor berlawanan (1 baris 1 poin)" area/>
  <div className="flex gap-2 md:col-span-2"><button className="btn" onClick={save}>Simpan</button><button className="btn2" onClick={()=>setF(null)}>Batal</button></div></div>}
 <div className="card"><div className="lbl mb-2">Event</div>{events.map(e=><div key={e.id} className="flex justify-between gap-2 border-t border-line py-2 text-sm items-center"><span>{e.event_name} <span className="text-mut font-mono text-xs">{fmtDT(ev(e))}</span></span><span className="flex gap-2"><button className="btn2" onClick={()=>edit(e)}>Edit</button><button className="btn2" onClick={()=>del(e)}>Hapus</button></span></div>)}</div>
 <div className="card"><div className="lbl mb-2">Pengguna</div>{users.map(u=><div key={u.id} className="flex justify-between border-t border-line py-2 text-sm items-center gap-2"><span className="truncate">{u.email}</span><select className="inp !w-28" value={u.role} disabled={u.id===session.user.id} onChange={e=>role(u,e.target.value)}><option>user</option><option>admin</option></select></div>)}</div>
 <div className="card"><div className="lbl mb-2">Riwayat perubahan</div>{logs.map(l=><div key={l.id} className="text-xs font-mono text-mut border-t border-line py-1">{fmtDT(new Date(l.created_at))} · {l.action} · {l.target_id}</div>)}</div></div>}
