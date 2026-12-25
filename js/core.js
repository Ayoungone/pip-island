"use strict";
/* ================= HELPERS ================= */
const $=id=>document.getElementById(id);
const now=()=>Date.now();
const dayKey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>dayKey(new Date());
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const calm=()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}};
function wpick(arr,wf){const ws=arr.map(wf);const tot=ws.reduce((a,b)=>a+b,0);let r=Math.random()*tot;for(let i=0;i<arr.length;i++){r-=ws[i];if(r<=0)return arr[i]}return arr[arr.length-1]}
const NUMW=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"];

/* ================= STATE & STORAGE ================= */
const LS_KEY="pip-island-v1";
function freshState(){return {v:2,updated:0,name:"",stars:0,spent:0,stickers:[],items:{},log:[],days:{},sessions:[],padCount:0,
  owned:["zippy","none"],car:"zippy",paint:"#ff5a3c",hat:"none",races:{},books:{},hist:{},quest:{},
  settings:{len:10,games:3,voice:true,natural:true,rate:0.88,unlockAll:false,breakMin:25,sfx:true,areas:{phonics:true,sight:true,reading:true,math:true,shapes:true,writing:true}}}}
function normalize(s){const f=freshState();if(!s||typeof s!=="object")return f;const o=Object.assign(f,s);o.settings=Object.assign(freshState().settings,s.settings||{});o.settings.areas=Object.assign(freshState().settings.areas,(s.settings||{}).areas||{});
  ["zippy","none"].forEach(x=>{if(!Array.isArray(o.owned))o.owned=[];if(!o.owned.includes(x))o.owned.push(x)});return o}
let state=freshState();
try{const raw=localStorage.getItem(LS_KEY);if(raw)state=normalize(JSON.parse(raw))}catch(e){}

/* Two devices can both add progress: combine them, never overwrite. */
function cleanBefore(S,R){if(!S)return null;if(!R)return S;
  if((S.updated||0)<R)return {updated:S.updated,name:S.name,settings:S.settings,resetAt:R};
  const o=JSON.parse(JSON.stringify(S));Object.keys(o.items||{}).forEach(k=>{if((o.items[k].t||0)<R)delete o.items[k]});
  o.log=(o.log||[]).filter(e=>e.t>=R);o.sessions=(o.sessions||[]).filter(e=>e.t>=R);
  Object.keys(o.diag||{}).forEach(k=>{if(o.diag[k].t<R)delete o.diag[k]});
  ["days","hist"].forEach(f=>Object.keys(o[f]||{}).forEach(d=>{if(new Date(d+"T23:59:59").getTime()<R)delete o[f][d]}));return o}
function mergeStates(A0,B0){
  const R=Math.max((A0&&A0.resetAt)||0,(B0&&B0.resetAt)||0),A=cleanBefore(A0,R),B=cleanBefore(B0,R);if(!A)return B;if(!B)return A;
  const o=JSON.parse(JSON.stringify((A.updated||0)>=(B.updated||0)?A:B));
  const keys=(x,y)=>[...new Set([...Object.keys(x||{}),...Object.keys(y||{})])];
  const mergeMap=(f,pick)=>{const r={};keys(A[f],B[f]).forEach(k=>{const x=(A[f]||{})[k],y=(B[f]||{})[k];r[k]=x==null?y:y==null?x:pick(x,y)});o[f]=r};
  mergeMap("items",(x,y)=>((x.t||0)>(y.t||0)||((x.t||0)===(y.t||0)&&(x.a||0)>=(y.a||0)))?x:y);
  const uniq=(f,id,n)=>{const seen=new Set();o[f]=[...(A[f]||[]),...(B[f]||[])].filter(e=>{const k=id(e);if(seen.has(k))return false;seen.add(k);return true}).sort((x,y)=>x.t-y.t).slice(-n)};
  uniq("log",e=>e.k+"@"+e.t,400);uniq("sessions",e=>e.t,120);
  mergeMap("days",(x,y)=>Object.assign({},(x.n||0)>=(y.n||0)?x:y,{secs:Math.max(x.secs||0,y.secs||0),play:Math.max(x.play||0,y.play||0)}));
  mergeMap("diag",(x,y)=>x.t>=y.t?x:y);
  mergeMap("hist",(x,y)=>{const r={};keys(x,y).forEach(k=>r[k]=Math.max(x[k]||0,y[k]||0));return r});
  mergeMap("races",(x,y)=>({n:Math.max(x.n||0,y.n||0),w:Math.max(x.w||0,y.w||0)}));
  mergeMap("books",(x,y)=>({n:Math.max(x.n||0,y.n||0),t:Math.max(x.t||0,y.t||0)}));
  o.stickers=[...new Set([...(A.stickers||[]),...(B.stickers||[])])];o.owned=[...new Set([...(A.owned||[]),...(B.owned||[])])];
  ["stars","spent","padCount"].forEach(f=>o[f]=Math.max(A[f]||0,B[f]||0));
  o.updated=Math.max(A.updated||0,B.updated||0);if(R)o.resetAt=R;return o}
window.pipMergeStates=mergeStates;

let remote={ref:null,status:"local",writing:false,dirty:false},saveTimer=null;
function save(){state.updated=now();try{localStorage.setItem(LS_KEY,JSON.stringify(state))}catch(e){}clearTimeout(saveTimer);saveTimer=setTimeout(pushRemote,1500);if(typeof window.onPipSaved==="function")try{window.onPipSaved()}catch(e){}}
async function pushRemote(){
  if(!remote.ref)return;if(remote.writing){remote.dirty=true;return}remote.writing=true;remote.dirty=false;
  try{await remote.ref.set({json:JSON.stringify(state),updated:state.updated});remote.status="synced"}
  catch(e){if(e&&e.code==="invalid_argument"){remote.ref=null;remote.status="local"}else if(e&&e.code==="quota_exceeded")remote.status="full"}
  remote.writing=false;if(remote.dirty)pushRemote();updateSyncNote()}
async function initRemote(){
  if(!window.claude||typeof window.claude.use!=="function")return;
  try{
    const [user,db]=await Promise.all([window.claude.use("user"),window.claude.use("db")]);if(!user||!db)return;const id=await user.id();if(!id)return;
    const ref=db.collection("data/users/"+id).doc("progress");
    const snap=await Promise.race([ref.get(),new Promise((_,rej)=>setTimeout(()=>rej({code:"timeout"}),10000))]);
    remote.ref=ref;remote.status="synced";
    if(snap.exists){let rs=null;try{rs=JSON.parse(snap.data().json)}catch(e){}
      if(rs){const had=state.updated||0;state=normalize(had?mergeStates(state,rs):rs);try{localStorage.setItem(LS_KEY,JSON.stringify(state))}catch(e){}
        if(current==="home")renderHome();if(current==="parent")renderParent();if(had>(rs.updated||0))pushRemote()}}
    else if(state.updated)pushRemote();
  }catch(e){remote.ref=null;remote.status="local"}
  updateSyncNote()}
function updateSyncNote(){const n=$("syncNote");if(!n)return;
  if(window.PIP_APP){n.textContent="Progress is saved in this app on this device. Turn on “Sync across devices” to share it with other devices.";return}
  n.textContent=remote.status==="synced"?"Progress is saved to your Claude account, so it follows you to any device where you open this page while signed in."
   :remote.status==="full"?"The account save space is full; progress is saved on this device only.":"Progress is saved in this browser only. Open this page while signed in to Claude to save it to your account."}

/* ================= STARS ================= */
const wallet=()=>Math.max(0,(state.stars||0)-(state.spent||0));
function earn(n){state.stars=(state.stars||0)+n;save();paintStars()}
function paintStars(){document.querySelectorAll(".starCount").forEach(e=>e.textContent=wallet())}
function questDo(k,n){const d=today();if(!state.quest||state.quest.d!==d)state.quest={d};const q=state.quest;q[k]=(q[k]||0)+(n||1);
  if(!q.paid&&QUESTS.every(x=>(q[x.k]||0)>=x.n)){q.paid=1;state.stars+=15;q.justPaid=1}save()}
const QUESTS=[{k:"adv",n:1,t:"Finish an adventure",e:"🧭"},{k:"book",n:1,t:"Read a book",e:"📖"},{k:"write",n:3,t:"Write 3 letters",e:"✏️"}];

/* ================= LEARNING ENGINE ================= */
const key=(sid,item)=>sid+"|"+item;
const ist=k=>state.items[k]||{a:0,c:0,m:0,t:0};
/* how: "test" = normal question, "redo" = second look after a miss (worth less), "race" = answered while racing */
function record(sid,item,ok,pick,secs,how){
  const k=key(sid,item),s=Object.assign({},ist(k));s.a++;
  if(ok){s.c++;s.m=s.m+(1-s.m)*(how==="redo"?0.18:how==="race"?0.28:secs<6?0.42:0.34)}else s.m=s.m*(how==="race"?0.7:0.55);
  s.m=Math.round(s.m*1000)/1000;s.t=now();state.items[k]=s;
  state.log.push({k,ok:ok?1:0,p:pick==null?null:String(pick),t:s.t});if(state.log.length>400)state.log=state.log.slice(-400);
  const d=today(),day=state.days[d]||{secs:0,n:0,c:0};day.secs+=Math.min(60,secs||0);day.n++;if(ok)day.c++;state.days[d]=day;
  const ks=Object.keys(state.days).sort();if(ks.length>90)ks.slice(0,ks.length-90).forEach(x=>delete state.days[x]);
  const h={};AREAS.forEach(a=>h[a.id]=Math.round(areaMastery(a.id)*1000)/1000);state.hist[d]=h;const hk=Object.keys(state.hist).sort();if(hk.length>180)hk.slice(0,hk.length-180).forEach(x=>delete state.hist[x]);
  save()}
function skillMastery(sk){let t=0;sk.items.forEach(i=>t+=ist(key(sk.id,i)).m);return t/sk.items.length}
function skillAttempts(sk){let t=0;sk.items.forEach(i=>t+=ist(key(sk.id,i)).a);return t}
function skillLast(sk){let t=0;sk.items.forEach(i=>t=Math.max(t,ist(key(sk.id,i)).t||0));return t}
function recentLog(sk,n){return state.log.filter(e=>e.k.startsWith(sk.id+"|")).slice(-(n||20))}
function recentAcc(sk,n){const l=recentLog(sk,n);if(!l.length)return null;return l.reduce((t,e)=>t+e.ok,0)/l.length}
/* "Solid" = ready to build on. Three ways to get there: most items learned, a long run of right answers, or a perfect quick start. */
function isSolid(sk){if(skillMastery(sk)>=0.6)return true;const l=recentLog(sk,15);const acc=l.length?l.reduce((t,e)=>t+e.ok,0)/l.length:0;
  if(l.length>=10&&acc>=0.85)return true;const f=l.slice(-5);return f.length>=5&&f.every(e=>e.ok)&&l.length<10}
function ladder(area){return skillsOf(area).filter(s=>!s.long)}
function frontierIx(area){const l=ladder(area);const i=l.findIndex(s=>!isSolid(s));return i<0?l.length-1:i}
function isUnlocked(sk){if(state.settings.unlockAll||sk.long)return true;const l=ladder(sk.area),ix=l.indexOf(sk);return ix<=frontierIx(sk.area)+1||skillMastery(sk)>=0.35}
function areaMastery(area){const l=ladder(area);return l.reduce((t,s)=>t+skillMastery(s),0)/l.length}
function areaLast(area){return Math.max(0,...skillsOf(area).map(skillLast))}
/* What Today's Adventure may use. Ignores the "unlock every level" switch on purpose: free play can roam, the adventure stays where he can win. */
function adventureSkills(area){const l=ladder(area),f=frontierIx(area);return l.map((s,i)=>{
    const acc=recentAcc(s,8);
    if(i===f)return {s,w:1};if(i===f+1&&(acc==null||acc>=0.4))return {s,w:0.45};
    if(i<f)return {s,w:0.22};if(acc!=null&&acc>=0.7&&skillAttempts(s)>=5)return {s,w:0.25};return null}).filter(Boolean)}
const isNew=(sid,i)=>{const s=ist(key(sid,i));return s.a===0&&!s.p};
function pickItem(sk,avoid,known){
  const seen=sk.items.filter(i=>!isNew(sk.id,i)),unseen=sk.items.filter(i=>isNew(sk.id,i));
  if(known){const good=seen.filter(i=>ist(key(sk.id,i)).m>=0.55&&!(avoid||[]).includes(i));if(good.length)return rnd(good)}
  const shaky=seen.filter(i=>{const s=ist(key(sk.id,i));return s.m<0.45}).length;
  let allow=seen.length<2?2:shaky>=5?0:shaky>=3?1:2;const hot=recentAcc(sk,8);if(seen.length>=3&&hot!=null&&hot>=0.875)allow=Math.max(allow,4);
  let pool=seen.concat(unseen.slice(0,allow));if(!pool.length)pool=sk.items.slice(0,3);
  const f=pool.filter(i=>!(avoid||[]).includes(i));if(f.length)pool=f;
  return wpick(pool,i=>{const s=ist(key(sk.id,i));if(s.a===0&&!s.p)return 1.4;const weak=Math.pow(1-s.m,2)*3,days=(now()-(s.t||0))/864e5;
    const review=s.m>0.6?Math.min(1.1,days*0.12*(1.3-s.m)*2):0;return weak+review+0.1})}
/* An item he can win with: used for the warm-up, after a rough patch, and to end on a high note. */
function easyPick(areas,avoid){const c=[];SKILLS.filter(s=>!s.long&&!s.hands&&areas.includes(s.area)).forEach(s=>s.items.forEach(i=>{const x=ist(key(s.id,i));if(x.m>=0.6&&!avoid.has(key(s.id,i)))c.push({sid:s.id,item:i,w:0.4+Math.min(1,(now()-x.t)/864e5/10)})}));
  if(!c.length)return null;const p=wpick(c,x=>x.w);return {sid:p.sid,item:p.item,easy:true}}
function buildAdventure(){
  let use=AREAS.filter(a=>state.settings.areas[a.id]).map(a=>a.id);if(!use.length)use=AREAS.map(a=>a.id);
  const n=state.settings.len,q=[],used=new Set(),byArea={};const literacy=["phonics","sight","reading"].filter(a=>use.includes(a));
  const push=e=>{if(e){q.push(e);used.add(key(e.sid,e.item));byArea[SKILLMAP[e.sid].area]=(byArea[SKILLMAP[e.sid].area]||0)+1}};
  const from=(area,known)=>{const sk=wpick(adventureSkills(area).filter(x=>!x.s.hands),x=>x.w);if(!sk)return null;const avoid=sk.s.items.filter(i=>used.has(key(sk.s.id,i)));return {sid:sk.s.id,item:pickItem(sk.s,avoid,known)}};
  const need=a=>{const days=areaLast(a)?(now()-areaLast(a))/864e5:2;return ((1-areaMastery(a))*0.8+Math.min(0.5,days*0.1)+0.25)*(["phonics","sight","reading"].includes(a)?1.25:1)/(1+(byArea[a]||0)*0.9)};
  push(easyPick(use,used)||from(rnd(use),true));
  if(literacy.length){const a=wpick(literacy,need),sk=adventureSkills(a)[0]&&ladder(a)[frontierIx(a)];if(sk&&!sk.hands){const fresh=sk.items.find(i=>isNew(sk.id,i)),it=fresh||pickItem(sk,[]);push({sid:sk.id,item:it,learn:true})}}
  const learn=q[1];const spots=use.filter(a=>a!=="writing"||true);
  while(q.length<n-2){let last=q.length?SKILLMAP[q[q.length-1].sid].area:null;const a=wpick(spots,x=>need(x)*(x===last&&spots.length>1?0.08:1));const nonHands=adventureSkills(a).some(x=>!x.s.hands);if(!nonHands&&a==="writing"&&spots.length>1){byArea.writing=(byArea.writing||0)+1;continue}push(from(a))}
  if(learn){q.splice(Math.min(q.length,4),0,{sid:learn.sid,item:learn.item,recall:true});if(q.length>n-2)q.splice(q.length-1,1)}
  if(use.includes("writing")){const h=adventureSkills("writing").map(x=>x.s).filter(s=>s.hands);const sk=h.length?h[0]:SKILLMAP.trace;push({sid:sk.id,item:pickItem(sk,[])})}else push(from(rnd(use)));
  push(easyPick(use,used)||from(rnd(use),true));
  return q.filter(Boolean)}
function buildSkillSession(sk,n){if(sk.long)return [{sid:sk.id,item:pickItem(sk)}];if(sk.hands)n=Math.min(n,4);const q=[],used=[];for(let i=0;i<n;i++){const it=pickItem(sk,used.slice(-Math.max(1,Math.min(3,sk.items.length-1))));used.push(it);q.push({sid:sk.id,item:it})}return q}
function buildAreaSession(area,n){const q=[],used={};for(let i=0;i<n;i++){const c=adventureSkills(area);const sk=wpick(c,x=>x.w).s;used[sk.id]=used[sk.id]||[];const it=pickItem(sk,used[sk.id]);used[sk.id].push(it);q.push({sid:sk.id,item:it})}return q}

/* ================= VOICE ================= */
let voice=null;
function chooseVoice(){if(!("speechSynthesis" in window))return;const vs=speechSynthesis.getVoices().filter(v=>/^en(-|_)?/i.test(v.lang));
  const pref=["Samantha","Google US English","Microsoft Aria","Microsoft Jenny","Karen","Moira","Tessa","Female"];voice=vs.find(v=>pref.some(p=>v.name.includes(p)))||vs.find(v=>/en-US/i.test(v.lang))||vs[0]||null}
if("speechSynthesis" in window){chooseVoice();speechSynthesis.onvoiceschanged=chooseVoice}
const talking=on=>document.body.classList.toggle("talking",!!on);
const VO={manifest:null,packs:{},loading:{},urls:{},el:null,tok:0,unlocked:false,timing:{}};
const norm=t=>String(t).replace(/[“”]/g,'"').replace(/[‘’]/g,"'").toLowerCase().replace(/\s+/g," ").trim();
const vfetch=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()});
const VQ=window.PIP_BUILD?"?v="+window.PIP_BUILD:"";
const manifestReady=vfetch("voice/index.json"+VQ).then(j=>VO.manifest=j).catch(()=>VO.manifest={});
vfetch("voice/timing.json"+VQ).then(j=>VO.timing=j).catch(()=>{});
function loadPack(p){if(VO.packs[p])return Promise.resolve(VO.packs[p]);if(!VO.loading[p])VO.loading[p]=vfetch("voice/"+p+".json"+VQ).then(j=>VO.packs[p]=j).catch(()=>{delete VO.loading[p];return {}});return VO.loading[p]}
const PACKS_FOR={trace:["write"],tracecap:["write"],tracenum:["write"],writewords:["write"],shapeparts:["lab"],lsound:["ph"],sounds:["ph"],build:["ph"],readword:["ph"],readword2:["ph"],blends:["ph"],magice:["ph"],digraphs:["ph"],letters:["ph"]};
function prefetchSkill(sid){manifestReady.then(()=>{["common","teach"].forEach(loadPack);if(sid){if(Object.values(VO.manifest).includes(sid))loadPack(sid);(PACKS_FOR[sid]||[]).forEach(loadPack)}})}
function clipURL(k){if(VO.urls[k])return VO.urls[k];const p=VO.manifest&&VO.manifest[k],b64=p&&VO.packs[p]&&VO.packs[p][k];if(!b64)return null;const bin=atob(b64),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return VO.urls[k]=URL.createObjectURL(new Blob([a],{type:"audio/mpeg"}))}
function audioEl(){if(!VO.el){VO.el=new Audio();VO.el.preload="auto";try{VO.el.preservesPitch=true;VO.el.webkitPreservesPitch=true}catch(e){}}return VO.el}
const SILENT="data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//OEwAAAAAAAAAAAAEluZm8AAAAPAAAABwAAA2AAVVVVVVVVVVVVVVVVVVVxcXFxcXFxcXFxcXFxcY6Ojo6Ojo6Ojo6Ojo6Oqqqqqqqqqqqqqqqqqqqqx8fHx8fHx8fHx8fHx8fj4+Pj4+Pj4+Pj4+Pj4///////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQEIAAAAAAAAANgmVBi7QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";
function unlockAudio(){if(VO.unlocked)return;VO.unlocked=true;try{const el=audioEl();el.src=SILENT;const pr=el.play();if(pr&&pr.catch)pr.catch(()=>{VO.unlocked=false})}catch(e){VO.unlocked=false}try{ac()}catch(e){}}
document.addEventListener("pointerdown",unlockAudio,true);
function stopVoice(){VO.tok++;talking(false);if(VO.el){try{VO.el.pause()}catch(e){}VO.el.onended=null}if("speechSynthesis" in window)try{speechSynthesis.cancel()}catch(e){}}
function playRate(){const r=state.settings.rate;return r<=0.8?0.86:r<0.95?1:1.12}
/* sound tokens: PH("s") is the letter's sound, LN("s") is its name */
const PH=l=>"/"+l+"/",LN=l=>"#"+l.toLowerCase();
const PH_TTS={a:"aah",b:"buh",c:"kuh",d:"duh",e:"eh",f:"fff",g:"guh",h:"huh",i:"ih",j:"juh",k:"kuh",l:"ull",m:"mmm",n:"nnn",o:"ah",p:"puh",q:"kwuh",r:"rrr",s:"sss",t:"tuh",u:"uh",v:"vvv",w:"wuh",x:"ks",y:"yuh",z:"zzz",sh:"shh",ch:"chuh",th:"thh",wh:"wuh"};
function ttsText(k){if(/^\/.+\/$/.test(k))return PH_TTS[k.slice(1,-1)]||k.slice(1,-1);if(k[0]==="#")return k.slice(1).toUpperCase();return k}
function ttsOne(text,tok){return new Promise(res=>{if(!("speechSynthesis" in window)||!text)return setTimeout(res,350);try{const u=new SpeechSynthesisUtterance(ttsText(text));if(voice)u.voice=voice;u.lang=voice?voice.lang:"en-US";u.rate=state.settings.rate;u.onend=u.onerror=()=>res();speechSynthesis.speak(u);setTimeout(res,1200+text.length*110)}catch(e){res()}})}
/* say("a line","another",PH("s"),250,()=>{...}) plays in order. Numbers are pauses, functions run on cue. Resolves true if it finished. */
async function say(...parts){
  parts=parts.flat().filter(x=>x!=null&&(typeof x!=="string"||x.trim()!==""));stopVoice();const tok=VO.tok;
  if(!state.settings.voice){for(const p of parts)if(typeof p==="function")p();return true}
  await manifestReady;if(tok!==VO.tok)return false;
  const natural=state.settings.natural!==false;
  const packs=natural?[...new Set(parts.filter(p=>typeof p==="string").map(p=>VO.manifest[norm(p)]).filter(Boolean))]:[];
  if(packs.length)await Promise.all(packs.map(loadPack));if(tok!==VO.tok)return false;
  for(let i=0;i<parts.length;i++){const p=parts[i];if(tok!==VO.tok)return false;
    if(typeof p==="function"){try{p()}catch(e){}continue}
    if(typeof p==="number"){await new Promise(r=>setTimeout(r,p));continue}
    const url=natural?clipURL(norm(p)):null;talking(true);
    if(url)await playURL(url,tok,p);else await ttsOne(p,tok);
    if(tok!==VO.tok)return false;talking(false);if(typeof parts[i+1]==="string")await new Promise(r=>setTimeout(r,110))}
  return tok===VO.tok}
function playURL(url,tok,text){return new Promise(res=>{const el=audioEl();let done=false;const fin=()=>{if(done)return;done=true;clearTimeout(g);res()};el.onended=fin;el.onerror=fin;el.src=url;el.playbackRate=playRate();
  const pr=el.play();if(pr&&pr.catch)pr.catch(()=>{if(tok===VO.tok)ttsOne(text,tok).then(fin);else fin()});const g=setTimeout(fin,15000)})}
/* Reads one line and calls onWord(i) as each word is spoken. */
async function sayWords(text,onWord){const k=norm(text),tm=VO.timing[k];const p=say(text);if(!onWord)return p;const n=text.split(" ").length,tok=VO.tok;let live=true,last=-1;p.then(()=>{live=false;onWord(-1)});
  await manifestReady;const tick=()=>{if(!live||tok!==VO.tok)return;const el=VO.el;if(el&&!el.paused&&el.duration){const t=el.currentTime;let i=-1;if(tm){for(let j=0;j<tm.length;j++)if(t>=tm[j]-0.03)i=j}else i=Math.min(n-1,Math.floor(t/el.duration*n));if(i!==last){last=i;onWord(i)}}requestAnimationFrame(tick)};tick();return p}

/* ================= SOUND EFFECTS ================= */
let actx=null;function ac(){actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==="suspended")actx.resume();return actx}
function tone(seq,vol){if(state.settings.sfx===false)return;try{const c=ac(),t0=c.currentTime;seq.forEach(([f,st,du,type,f2])=>{const o=c.createOscillator(),g=c.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t0+st);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+st+du);g.gain.setValueAtTime(0.0001,t0+st);g.gain.exponentialRampToValueAtTime(vol||0.16,t0+st+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t0+st+du);o.connect(g).connect(c.destination);o.start(t0+st);o.stop(t0+st+du+0.05)})}catch(e){}}
function noise(du,f,vol,q){if(state.settings.sfx===false)return;try{const c=ac(),n=c.sampleRate*du|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource();s.buffer=b;const fl=c.createBiquadFilter();fl.type="bandpass";fl.frequency.value=f;fl.Q.value=q||0.8;const g=c.createGain();g.gain.value=vol||0.2;s.connect(fl).connect(g).connect(c.destination);s.start()}catch(e){}}
const sfxRight=()=>tone([[659,0,.16],[784,.08,.16],[1047,.16,.34]]);
const sfxWrong=()=>tone([[330,0,.16,"triangle"],[277,.12,.24,"triangle"]],.12);
const sfxStar=()=>tone([[1047,0,.1],[1319,.07,.1],[1568,.14,.22]]);
const sfxTap=()=>tone([[520,0,.07]],.1);
const sfxPop=()=>tone([[420,0,.09,"sine",900]],.14);
const sfxFanfare=()=>tone([[523,0,.16,"triangle"],[659,.13,.16,"triangle"],[784,.26,.16,"triangle"],[1047,.39,.5,"triangle"],[784,.39,.5],[1319,.62,.5]],.14);
