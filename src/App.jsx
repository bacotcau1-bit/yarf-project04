import {useEffect,useState,useCallback} from 'react';
import {supabase} from './supabase.js';
const TZ='Asia/Jakarta',ev=e=>new Date(`${e.event_date}T${e.event_time}Z`);
const fmt=(d,o)=>new Intl.DateTimeFormat('id-ID',{timeZone:TZ,...o}).format(d);
const fmtDT=d=>fmt(d,{day:'2-digit',month:'short',year:'numeric'})+', '+fmt(d,{hour:'2-digit',minute:'2-digit',hour12:false}).replace(':','.')+' WIB';
const dirCls=d=>d==='BUY'?'text-green-400':d==='SELL'?'text-red-400':'text-mut';
const impCls=i=>i==='High'?'text-red-400 border-red-400/40':i==='Medium'?'text-sky-300 border-sky-300/40':'text-mut border-line';
const Spin=()=><div className="p-10 text-center text-mut animate-pulse">Memuat…</div>;
const Err=({m})=>m?<div className="card border-red-500/40 text-red-300 text-sm">{m}</div>:null;
function useNow(){const[n,s]=useState(new Date());useEffect(()=>{const t=setInterval(()=>s(new Date()),1000);return()=>clearInterval(t)},[]);return n}
function Countdown({to}){const n=useNow(),ms=to-n;if(ms<=0)return<span className="text-mut">Sudah rilis</span>;const s=Math.floor(ms/1e3),d=Math.floor(s/86400),p=x=>String(x).padStart(2,'0');
return<span className="font-mono text-primary">{d}h · {p(Math.floor(s%86400/3600))}:{p(Math.floor(s%3600/60))}:{p(s%60)}</span>}
const Imp=({i})=><span className={`text-[11px] font-mono uppercase border rounded-full px-2 py-0.5 ${impCls(i)}`}>{i} impact</span>;
const Lines=({t})=>t?<ul className="list-disc pl-5 space-y-1 text-sm text-mut">{t.split('\n').filter(Boolean).map((x,i)=><li key={i}>{x}</li>)}</ul>:<p className="text-sm text-mut">—</p>;
function useRoute(){const g=()=>location.hash.slice(1)||'home';const[r,s]=useState(g());useEffect(()=>{const f=()=>s(g());addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);return r}

export default function App(){
 const[session,setSession]=useState(undefined),[profile,setProfile]=useState(null),route=useRoute();
 useEffect(()=>{supabase.auth.getSession().then(({data})=>setSession(data.session));const{data:l}=supabase.auth.onAuthStateChange((_,s)=>setSession(s));return()=>l.subscription.unsubscribe()},[]);
 useEffect(()=>{if(!session){setProfile(null);return}supabase.from('profiles').select('*').eq('id',session.user.id).maybeSingle().then(({data})=>setProfile(data))},[session]);
 if(session===undefined)return<Spin/>;
 if(!session)return<Login/>;
 const admin=profile?.role==='admin',tabs=[['home','Home'],['kalender','Kalender'],['disclaimer','Disclaimer'],['akun','Akun Saya'],...(admin?[['admin','Admin']]:[])];
 return<div className="min-h-screen flex flex-col">
  <header className="sticky top-0 z-20 backdrop-blur bg-bg/80 border-b border-line"><div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3 flex-wrap">
   <a href="#home" className="flex items-center gap-2"><img src="/logo.png" className="h-9 w-9 object-cover rounded-lg" alt="YARF"/><div><div className="font-extrabold leading-none">YARF <span className="text-primary">PROJECT</span></div><div className="text-[10px] font-mono text-mut">AI Economic News & Gold Intelligence</div></div></a>
   <nav className="flex gap-1 ml-auto overflow-x-auto bg-bg2 border border-line rounded-full p-1">{tabs.map(([k,l])=><a key={k} href={'#'+k} className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap ${route===k?'bg-primary text-white':'text-mut hover:text-tx'}`}>{l}</a>)}</nav></div></header>
  <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
   {route==='kalender'?<Calendar/>:route==='disclaimer'?<Disclaimer/>:route==='akun'?<Account session={session} admin={admin}/>:route==='admin'?(admin?<Admin session={session}/>:<Err m="Akses ditolak: hanya admin."/>):<Home/>}
  </main>
  <footer className="border-t border-line mt-10"><div className="max-w-6xl mx-auto px-4 py-6 text-sm text-mut flex flex-col md:flex-row gap-4 justify-between">
   <div><div className="font-extrabold text-tx">YARF PROJECT</div><div>AI Economic News & Gold Market Intelligence.</div><div className="mt-2">© 2026 YARF PROJECT. All Rights Reserved.</div><div className="text-xs">Educational Purposes Only — AI Generated Analysis.</div></div>
   <div className="flex gap-4"><a href="#home">Home</a><a href="#kalender">Kalender</a><a href="#disclaimer">Disclaimer</a></div></div></footer></div>}

function Login(){const[e,setE]=useState('');const go=async()=>{const{error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});if(error)setE(error.message)};
 return<div className="min-h-screen grid place-items-center p-4"><div className="card max-w-sm w-full text-center space-y-4"><img src="/logo.png" className="h-24 w-24 object-cover rounded-2xl mx-auto" alt="YARF"/>
 <h1 className="text-2xl font-extrabold">YARF <span className="text-primary">PROJECT</span></h1><p className="text-sm text-mut">AI Economic News & Gold Market Intelligence.</p>
 <button onClick={go} className="btn w-full">Masuk dengan Google</button><Err m={e}/><p className="text-[11px] text-mut">Educational Purposes Only — AI Generated Analysis.</p></div></div>}

function useEvents(){const[d,setD]=useState(null),[err,setErr]=useState('');const load=useCallback(()=>supabase.from('economic_events').select('*,ai_analysis(*)').order('event_date').order('event_time').then(({data,error})=>{if(error)setErr(error.message);else setD(data)}),[]);useEffect(()=>{load()},[load]);return{events:d,err,reload:load}}
const an=e=>Array.isArray(e.ai_analysis)?e.ai_analysis[0]:e.ai_analysis;

function Home(){const{events,err}=useEvents(),n=useNow();if(err)return<Err m={err}/>;if(!events)return<Spin/>;
 const up=events.filter(e=>ev(e)>n),f=up.find(e=>e.impact==='High')||up[0],a=f&&an(f),ok=a&&a.direction&&a.analysis_status!=='WAITING FOR DATA';
 return<div className="space-y-5">
  <div className="flex justify-between text-xs font-mono text-mut flex-wrap gap-2"><span><span className="text-green-400">●</span> SISTEM AKTIF · FOKUS XAUUSD</span><span>{fmt(n,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · {fmt(n,{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).replaceAll(':','.')} WIB</span></div>
  {!f?<div className="card text-mut">Belum ada event mendatang. Admin dapat menambahkannya di panel Admin.</div>:<>
  <section className="card" style={{background:'radial-gradient(circle at 90% 20%,rgba(0,89,255,.25),transparent 45%),#111B23'}}>
   <div className="lbl mb-2">{f.currency} / <Imp i={f.impact}/></div><h1 className="text-3xl md:text-5xl font-extrabold">{f.event_name}</h1>
   <p className="text-mut mt-2 text-sm">{fmtDT(ev(f))}</p><div className="mt-4 flex flex-wrap gap-3 items-center"><span className="border border-line rounded-lg px-3 py-1 text-sm">Rilis dalam <Countdown to={ev(f)}/></span>
   {f.source_url&&<a className="btn2" href={f.source_url} target="_blank" rel="noreferrer">Sumber resmi ↗</a>}</div></section>
  <div className="grid md:grid-cols-3 gap-5"><div className="card md:col-span-2 space-y-4">
   <div className="flex justify-between"><span className="lbl">Analisis AI XAUUSD</span><span className="lbl">{a?.analysis_status||'WAITING FOR DATA'}</span></div>
   {ok?<><div className={`text-5xl font-extrabold ${dirCls(a.direction)}`}>{a.direction}</div>
   {a.confidence!=null&&<div className="text-sm text-mut">Skor bukti: <b className="text-tx">{a.confidence}/10</b> (bukan jaminan akurasi)</div>}
   <div className="text-xs font-mono text-mut">{fmtDT(new Date(a.updated_at))} · {f.event_name}</div>
   <Expl a={a} f={f}/></>:<p className="text-mut">Data belum cukup — sinyal tidak ditampilkan.</p>}
   <p className="text-xs text-mut border-t border-line pt-3">Hanya informasi edukatif, bukan sinyal trading atau rekomendasi membuka posisi.</p></div>
  <div className="card space-y-3"><div className="lbl">Data ekonomi AS</div><Nums e={f}/><div className="lbl pt-2">Agenda berikutnya</div>
   {up.slice(1,5).map(e=><a key={e.id} href="#kalender" className="flex justify-between text-sm border-t border-line pt-2"><span>{e.event_name}</span><span className="text-mut font-mono text-xs">{fmtDT(ev(e))}</span></a>)}</div></div></>}</div>}

function Nums({e}){return<><div className="grid grid-cols-3 gap-2">{[['Previous',e.previous],['Forecast',e.forecast],['Actual',e.actual]].map(([l,v])=><div key={l} className="border border-line rounded-xl p-3"><div className="text-xs text-mut">{l}</div><div className="font-mono text-lg">{v||'—'}</div></div>)}</div>
 <div className="text-[11px] text-mut font-mono">Sumber: {e.data_source||'belum tersedia'} · Diperbarui {fmtDT(new Date(e.updated_at))}</div></>}
function Expl({a,f}){const S=({t,c})=><div><h4 className="font-semibold mb-1">{t}</h4>{c}</div>;
 return<div className="space-y-4"><S t={`Kenapa ${a.direction}?`} c={<p className="text-sm text-mut whitespace-pre-line">{a.reasons||'—'}</p>}/>
 <S t="Apa itu berita ini?" c={<p className="text-sm text-mut whitespace-pre-line">{f.description||'—'}</p>}/>
 <S t="Mengapa penting untuk XAUUSD & penjelasan AI" c={<p className="text-sm text-mut whitespace-pre-line">{a.news_explanation||'—'}</p>}/>
 <S t="Faktor pendukung arah analisis" c={<Lines t={a.supporting_factors}/>}/><S t="Faktor yang berlawanan" c={<Lines t={a.opposing_factors}/>}/>
 <p className="text-xs text-mut">Kesimpulan AI bersifat netral; reaksi pasar dapat berbeda dari perkiraan dan tidak ada kepastian arah harga.</p></div>}

function Calendar(){const{events,err}=useEvents(),n=new Date(),[m,setM]=useState(n.getMonth()),[y,setY]=useState(n.getFullYear()),[imp,setImp]=useState(''),[cur,setCur]=useState(''),[sel,setSel]=useState(null),[v2,setV2]=useState(false);
 if(err)return<Err m={err}/>;if(!events)return<Spin/>;
 const list=events.filter(e=>{const d=ev(e);return d.getMonth()===m&&d.getFullYear()===y&&(!imp||e.impact===imp)&&(!cur||e.currency===cur)}),curs=[...new Set(events.map(e=>e.currency))];
 const mn=Array.from({length:12},(_,i)=>new Date(2026,i,1).toLocaleString('id-ID',{month:'long'}));
 return<div className="space-y-8"><section className="card"><div className="flex flex-wrap gap-3 justify-between items-end"><div><h1 className="text-3xl md:text-5xl font-extrabold">Kalender Ekonomi</h1>
  <p className="text-mut text-sm mt-2">Agenda ekonomi global yang difokuskan pada peristiwa penting untuk XAUUSD.</p></div>
  <div className="grid grid-cols-2 md:flex gap-2"><select className="inp" value={m} onChange={e=>setM(+e.target.value)}>{mn.map((x,i)=><option key={i} value={i}>{x}</option>)}</select>
  <select className="inp" value={y} onChange={e=>setY(+e.target.value)}>{[2025,2026,2027,2028].map(x=><option key={x}>{x}</option>)}</select>
  <select className="inp" value={imp} onChange={e=>setImp(e.target.value)}><option value="">Semua impact</option><option>High</option><option>Medium</option><option>Low</option></select>
  <select className="inp" value={cur} onChange={e=>setCur(e.target.value)}><option value="">Semua mata uang</option>{curs.map(c=><option key={c}>{c}</option>)}</select></div></div>
  <div className="mt-5">{list.length===0&&<p className="text-mut py-6">Tidak ada event pada filter ini.</p>}
  {list.map(e=>{const d=ev(e),past=d<n;return<div key={e.id} className="border-t border-line py-4 flex flex-col md:flex-row md:items-center gap-3 justify-between">
   <div><div className="font-bold flex gap-2 flex-wrap items-center">{e.event_name}<Imp i={e.impact}/><span className="text-xs font-mono text-mut">{e.currency}</span></div><div className="text-sm text-mut">{e.description?.slice(0,110)||'—'}</div></div>
   <div className="md:text-right text-sm"><div className="font-mono text-xs text-mut">{fmtDT(d)}</div><div className="text-xs">{past?(e.actual?'Sudah rilis':'Menunggu data'):<Countdown to={d}/>}</div></div>
   <button className="btn2" onClick={()=>setSel(e)}>Detail</button></div>})}</div></section>
  <section className="card space-y-3"><h2 className="text-2xl font-extrabold">Memahami Dampak News terhadap XAUUSD</h2>
  {[['USD & emas','Emas dihargai dalam USD. Saat USD menguat, emas cenderung menjadi lebih mahal bagi pemegang mata uang lain sehingga permintaan bisa tertekan, dan sebaliknya.'],['Suku bunga','Emas tidak memberi bunga. Suku bunga/imbal hasil riil yang tinggi meningkatkan biaya peluang memegang emas; ekspektasi penurunan suku bunga cenderung mendukung emas.'],['Inflasi','Inflasi (CPI, PPI, Core PCE) memengaruhi ekspektasi kebijakan The Fed. Inflasi lebih panas dari perkiraan dapat menaikkan ekspektasi suku bunga tinggi.'],['Data tenaga kerja AS','NFP, Unemployment Rate, dan Jobless Claims menggambarkan kekuatan ekonomi. Data kuat dapat mendukung USD, data lemah dapat melonggarkan ekspektasi The Fed.'],['Previous, Forecast, Actual','Previous = data periode lalu; Forecast = konsensus perkiraan; Actual = hasil rilis. Pasar umumnya bereaksi pada selisih Actual terhadap Forecast, bukan angkanya saja.'],['Mengapa reaksi bisa berbeda & volatilitas','Pasar sudah memperhitungkan ekspektasi (priced in), membaca detail data, revisi, dan pernyataan pejabat. Berita High impact melebarkan spread dan memicu gerakan cepat dua arah.'],['Contoh ilustrasi','Jika CPI Actual lebih tinggi dari Forecast, ada skenario USD menguat dan emas tertekan — namun bisa juga emas naik karena kekhawatiran inflasi. Tidak ada kepastian arah.']].map(([t,c])=><div key={t}><h3 className="font-semibold">{t}</h3><p className="text-sm text-mut">{c}</p></div>)}</section>
  <section className="card text-center space-y-3" style={{background:'radial-gradient(circle at 50% 0,rgba(0,89,255,.25),transparent 60%),#111B23'}}><h2 className="text-2xl font-extrabold">Dukung Pengembangan YARF PROJECT</h2>
  <p className="text-sm text-mut">Jika website ini bermanfaat, kamu dapat mendukung pengembangan dan operasional YARF PROJECT melalui Saweria.</p>
  <a className="btn inline-block" href="https://saweria.co/YarfProject" target="_blank" rel="noreferrer">Support Admin</a></section>
  <section className="space-y-4"><div><h2 className="text-2xl font-extrabold">Cara Baca Arah News</h2><p className="text-sm text-mut">Pelajari dasar-dasar membaca berita ekonomi dan memahami bagaimana suatu event dapat memengaruhi pergerakan XAUUSD.</p></div>
  <div className="grid md:grid-cols-2 gap-5"><div className="card"><h3 className="font-semibold mb-1">NEWS FOREX 101 — PART 1 / 2</h3><p className="text-xs text-mut mb-2">Dasar membaca berita ekonomi.</p>
   <video id="v1" className="w-full rounded-xl bg-black" controls playsInline preload="metadata" src="/videos/part1.mp4" onEnded={()=>{setV2(true);document.getElementById('v2')?.scrollIntoView({behavior:'smooth'})}}/></div>
  <div className="card" id="v2"><h3 className="font-semibold mb-1">NEWS FOREX 101 — PART 2 / 2</h3><p className="text-xs text-mut mb-2">Lanjutan: membaca arah dan reaksi news.</p>
   <video className="w-full rounded-xl bg-black" controls playsInline preload="metadata" src="/videos/part2.mp4"/>{v2&&<p className="text-xs text-primary mt-2">Part 1 selesai — lanjut tonton Part 2.</p>}
   <button className="btn2 mt-2" onClick={e=>e.currentTarget.parentElement.querySelector('video').play()}>▶ Putar Part 2</button></div></div></section>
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
  <T k="previous" l="Previous"/><T k="forecast" l="Forecast"/><T k="actual" l="Actual"/><T k="data_source" l="Nama sumber data"/><T k="direction" l="Arah" opts={['','BUY','SELL','NEUTRAL']}/><T k="confidence" l="Skor bukti 0-10 (kosong = tidak ada)" type="number"/><T k="analysis_status" l="Status" opts={['WAITING FOR DATA','PRE-RELEASE','POST-RELEASE']}/>
  <T k="description" l="Apa itu berita ini?" area/><T k="reasons" l="Alasan analisis" area/><T k="news_explanation" l="Penjelasan / kesimpulan AI" area/><T k="supporting_factors" l="Faktor pendukung (1 baris 1 poin)" area/><T k="opposing_factors" l="Faktor berlawanan (1 baris 1 poin)" area/>
  <div className="flex gap-2 md:col-span-2"><button className="btn" onClick={save}>Simpan</button><button className="btn2" onClick={()=>setF(null)}>Batal</button></div></div>}
 <div className="card"><div className="lbl mb-2">Event</div>{events.map(e=><div key={e.id} className="flex justify-between gap-2 border-t border-line py-2 text-sm items-center"><span>{e.event_name} <span className="text-mut font-mono text-xs">{fmtDT(ev(e))}</span></span><span className="flex gap-2"><button className="btn2" onClick={()=>edit(e)}>Edit</button><button className="btn2" onClick={()=>del(e)}>Hapus</button></span></div>)}</div>
 <div className="card"><div className="lbl mb-2">Pengguna</div>{users.map(u=><div key={u.id} className="flex justify-between border-t border-line py-2 text-sm items-center gap-2"><span className="truncate">{u.email}</span><select className="inp !w-28" value={u.role} disabled={u.id===session.user.id} onChange={e=>role(u,e.target.value)}><option>user</option><option>admin</option></select></div>)}</div>
 <div className="card"><div className="lbl mb-2">Riwayat perubahan</div>{logs.map(l=><div key={l.id} className="text-xs font-mono text-mut border-t border-line py-1">{fmtDT(new Date(l.created_at))} · {l.action} · {l.target_id}</div>)}</div></div>}
