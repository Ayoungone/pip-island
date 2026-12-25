"use strict";
/* ================= PARENT GATE ================= */
(function(){const b=$("holdBtn"),f=$("holdFill");let t0=0,raf=0;const stop=()=>{cancelAnimationFrame(raf);f.style.height="0"};
  const step=()=>{const p=Math.min(1,(now()-t0)/3000);f.style.height=(p*100)+"%";if(p>=1){stop();stopVoice();renderParent();show("parent")}else raf=requestAnimationFrame(step)};
  b.addEventListener("pointerdown",e=>{e.preventDefault();t0=now();raf=requestAnimationFrame(step)});["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,stop));b.addEventListener("contextmenu",e=>e.preventDefault())})();

/* ================= YOUR VOICE (recorded by a parent, kept on this device only) ================= */
const DAD={urls:{},db:null};const DAD_SLOTS=[["hi","Hello","“Hi buddy! Ready to play?” Plays when he taps Pip."],["great","Good job","“Great job! I'm proud of you.” Mixed in with Pip's praise."],["done","Treasure time","“You did it!” Plays when he opens the treasure chest."]];
const canRecord=()=>!!(window.PIP_APP&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder&&window.indexedDB);
function dadDB(){return DAD.db||(DAD.db=new Promise((res,rej)=>{const r=indexedDB.open("pip-voice",1);r.onupgradeneeded=()=>r.result.createObjectStore("clips");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))}
const dadTx=(mode,f)=>dadDB().then(d=>new Promise((res,rej)=>{const q=f(d.transaction("clips",mode).objectStore("clips"));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}));
if(canRecord())DAD_SLOTS.forEach(([k])=>dadTx("readonly",s=>s.get(k)).then(b=>{if(b)DAD.urls[k]=URL.createObjectURL(b)}).catch(()=>{}));
function dadClip(k){const u=DAD.urls[k];if(!u||!state.settings.voice)return null;return ()=>{stopVoice();const tok=VO.tok;return playURL(u,tok,"")}}
function renderDad(){const box=$("pDad");if(!canRecord()){box.innerHTML=`<p class="empty-msg">Recording works in the installed app, not here.</p>`;return}
  box.innerHTML=DAD_SLOTS.map(([k,n,d])=>`<div class="drow"><div><b>${n}</b><div class="small">${d}</div></div><div class="btnrow">${DAD.urls[k]?`<button class="pbtn ghost" data-play="${k}">Play</button><button class="pbtn ghost" data-del="${k}">Delete</button>`:""}<button class="pbtn" data-rec="${k}">${DAD.urls[k]?"Redo":"Record"}</button></div></div>`).join("")+`<p class="note" id="dadMsg">Recordings stay on this device. They aren't uploaded or synced.</p>`;
  box.querySelectorAll("[data-play]").forEach(b=>b.onclick=()=>dadClip(b.dataset.play)());box.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>dadTx("readwrite",s=>s.delete(b.dataset.del)).then(()=>{delete DAD.urls[b.dataset.del];renderDad()}));
  box.querySelectorAll("[data-rec]").forEach(b=>b.onclick=async()=>{if(b._r){b._r.stop();return}let ms;try{ms=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){$("dadMsg").textContent="The microphone is blocked. Allow it in your browser's settings for this site, then try again.";return}
    const r=new MediaRecorder(ms),ch=[];b._r=r;b.textContent="Stop";b.classList.add("danger");r.ondataavailable=e=>ch.push(e.data);r.onstop=()=>{ms.getTracks().forEach(t=>t.stop());const bl=new Blob(ch,{type:r.mimeType||"audio/mp4"});dadTx("readwrite",s=>s.put(bl,b.dataset.rec)).then(()=>{DAD.urls[b.dataset.rec]=URL.createObjectURL(bl);renderDad()})};r.start();setTimeout(()=>{if(r.state==="recording")r.stop()},6000)})}

/* ================= PARENT DASHBOARD ================= */
function statusOf(sk){const a=skillAttempts(sk),m=skillMastery(sk);if(!a&&m===0)return ["n","Not started"];if(!a)return ["g","Placed by check-up"];if(m>=0.8)return ["m","Mastered"];if(isSolid(sk))return ["m","Solid"];if(m>=0.45)return ["g","Getting there"];return ["l","Learning"]}
function itemLabel(k){const [sid,item]=k.split("|");const sk=SKILLMAP[sid];return sk?sk.label(item):item}
function weakItems(sk){return sk.items.map(i=>({i,s:ist(key(sk.id,i))})).filter(x=>x.s.a>=2&&x.s.m<0.5).sort((a,b)=>a.s.m-b.s.m).slice(0,6)}
function insights(){
  const started=SKILLS.filter(s=>(skillAttempts(s)>0||skillMastery(s)>0)&&!s.long);
  const onPath=new Set(AREAS.flatMap(a=>ladder(a.id).slice(0,frontierIx(a.id)+2)));const focus=started.filter(s=>onPath.has(s)&&skillMastery(s)<0.8&&skillAttempts(s)>0).map(s=>({s,m:skillMastery(s),acc:recentAcc(s),weak:weakItems(s)})).sort((a,b)=>(a.acc==null?1:a.acc)-(b.acc==null?1:b.acc)||a.m-b.m).slice(0,3);
  const strong=started.filter(s=>skillMastery(s)>=0.55).sort((a,b)=>skillMastery(b)-skillMastery(a)).slice(0,2);
  const mix={};state.log.forEach(e=>{if(e.ok||e.p==null)return;const [sid,item]=e.k.split("|");if(["letters","sounds","build","blends","magice","digraphs","numbers","sightfind","sightfind2","sightfind3","sightfind4","sightfind5","lsound","rhyme","readword","readword2","shapename","shapelike","shaperiddle"].includes(sid)){const kk=sid+"|"+item+"|"+e.p;mix[kk]=(mix[kk]||0)+1}});
  const mixups=Object.entries(mix).filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,n])=>{const [sid,item,p]=k.split("|");return {sid,item,p,n}});
  const next=AREAS.map(a=>ladder(a.id)[frontierIx(a.id)]).filter(s=>skillAttempts(s)===0).slice(0,3);
  return {focus,strong,mixups,next,started};
}
function mixLabel(m){const sk=SKILLMAP[m.sid];
  if(m.sid==="letters")return [`${m.item} → ${m.p}`,`Picked “${m.p}” when the letter was “${m.item}”`];
  if(m.sid==="digraphs")return [`${m.item} → ${m.p}`,`Heard a word starting with “${m.item}” and chose “${m.p}”`];
  if(m.sid==="blends"||m.sid==="magice")return [m.item,`Put “${m.p}” in the wrong place while building “${m.item}”`];
  if(m.sid==="readword2")return [`${m.item} → ${m.p}`,`Read “${m.item}” as “${m.p}”`];
  if(m.sid==="lsound")return [`${m.item} → ${m.p}`,`Heard the sound /${m.item}/ and picked “${m.p}”`];
  if(m.sid==="rhyme")return [`${m.item} → ${m.p}`,`Thought “${m.p}” rhymes with “${m.item}”`];
  if(m.sid==="sounds")return [`${m.item} → ${m.p}`,`Heard a word starting with /${m.item}/ and chose “${m.p}”`];
  if(m.sid==="build")return [m.item,`Put “${m.p}” in the wrong place while building “${m.item}”`];
  if(m.sid==="numbers")return [`${m.item} → ${m.p}`,`Picked ${m.p} when asked for ${m.item}`];
  if(m.sid==="readword")return [`${m.item} → ${m.p}`,`Read “${m.item}” as “${m.p}”`];
  if(m.sid.startsWith("sightfind"))return [`${m.item} → ${m.p}`,`Picked “${m.p}” for the word “${m.item}”`];
  return [`${sk.label(m.item)}`,`Chose ${SHAPE_NAME[m.p]||m.p} instead`]}

const knows=(sid,th)=>SKILLMAP[sid].items.filter(i=>ist(key(sid,i)).m>=(th||0.6)).length;
/* Everyday kindergarten goals (letters, sounds, words, counting to 20, adding and taking away within 10, solid shapes, spaces between words) */
function milestones(){const sw=["sightfind","sightfind2","sightfind3","sightfind4","sightfind5"];const swN=sw.reduce((t,s)=>t+knows(s),0),cv=new Set([...SKILLMAP.readword.items.filter(i=>ist(key("readword",i)).m>=.6),...SKILLMAP.build.items.filter(i=>ist(key("build",i)).m>=.6)]).size;
  return [["Names letters",knows("letters"),26],["Knows letter sounds",knows("lsound"),SKILLMAP.lsound.items.length,skillAttempts(SKILLMAP.lsound)],["Reads sight words",swN,60],["Reads or builds short words",cv,SKILLMAP.readword.items.length],["Reads numbers 0 to 20",knows("numbers"),21],["Counts objects to 20",knows("count",.5),20],["Names 3D shapes",knows("shapename"),6],["Writes lowercase letters",knows("trace",.4),26,skillAttempts(SKILLMAP.trace)],["Leaves finger spaces",knows("writewords",.4)+knows("spacepick"),SKILLMAP.writewords.items.length+SKILLMAP.spacepick.items.length]]}
function renderParent(){
  const nm=childName();$("pTitle").textContent=nm?`${nm}'s progress`:"Progress";const days=Object.keys(state.days).sort(),wk=days.filter(d=>(now()-new Date(d+"T12:00:00").getTime())<7*864e5);
  const mins=Math.round(wk.reduce((t,d)=>t+state.days[d].secs,0)/60),gm=Math.round(wk.reduce((t,d)=>t+(state.days[d].play||0),0)/60);const rec=state.log.slice(-60),acc=rec.length?Math.round(rec.reduce((t,e)=>t+e.ok,0)/rec.length*100):0;const books=Object.values(state.books||{}).reduce((t,b)=>t+b.n,0),races=Object.values(state.races||{}).reduce((t,b)=>t+b.n,0);
  $("kpis").innerHTML=[[mins+" min",`learning this week, plus ${gm} min of games`],[rec.length?acc+"%":"—","right on the first try lately. About 70–90% is a good range"],[wk.length+(wk.length===1?" day":" days"),"played in the last 7 days"],[books,`book${books===1?"":"s"} read · ${races} race${races===1?"":"s"}`]].map(([b,s])=>`<div class="kpi"><b>${b}</b><span>${s}</span></div>`).join("");
  const I=insights(),who=nm||"Your child";let sum;
  if(!I.started.length)sum=`${who} hasn't played yet. Start with Today's Adventure. The first few rounds show Pip where to begin.`;
  else{sum=I.strong.length?`Strongest: ${I.strong.map(s=>s.name).join(" and ")}. `:"It's early, so nothing is solid yet. ";if(I.focus.length){const f=I.focus[0];sum+=`Needs the most practice: ${f.s.name}${f.weak.length?`, especially ${f.weak.slice(0,3).map(w=>itemLabel(f.s.id+"|"+w.i)).join(", ")}`:""}. `}
    sum+=rec.length>=20?(acc<60?"Lately most questions have been hard for him, so Pip will mix in more he knows.":acc>92?"He's getting nearly everything right, so new material will come faster.":"The difficulty looks about right."):""}
  $("pSummary").textContent=sum;$("pUnlock").hidden=!state.settings.unlockAll;
  $("pMile").innerHTML=milestones().map(([t,n,of,tried])=>`<div class="mile"><span>${t}</span><span class="meter"><i style="width:${Math.round(n/of*100)}%"></i></span><b>${tried===0?"Not yet tried":`${n} of ${of}`}</b></div>`).join("");
  $("pFocus").innerHTML=I.focus.length?I.focus.map(f=>`<div class="focus" style="--zc:${AREAMAP[f.s.area].color}"><b>${f.s.name} <span class="small">· ${AREAMAP[f.s.area].name}${f.acc!=null?` · ${Math.round(f.acc*100)}% right recently`:""}</span></b>${f.weak.length?`<div class="items">${f.weak.map(w=>`<span>${esc(itemLabel(f.s.id+"|"+w.i))}</span>`).join("")}</div>`:""}<div class="tip"><b>Try at home:</b> ${esc(f.s.tip)}</div></div>`).join(""):`<p class="empty-msg">Nothing flagged yet. Focus areas appear after a few games.</p>`;
  $("pMix").innerHTML=I.mixups.length?I.mixups.map(m=>{const [p,d]=mixLabel(m);return `<div class="mix"><span class="pair">${esc(p)}</span><span>${esc(d)} <span class="small">(${m.n} times)</span></span></div>`}).join("")+`<p class="note">Mixing up b, d, p and q is common at this age.</p>`:`<p class="empty-msg">No repeated mix-ups yet.</p>`;
  $("pAreas").innerHTML=AREAS.map(a=>{const m=areaMastery(a.id),f=ladder(a.id)[frontierIx(a.id)];return `<details class="arearow" style="--zc:${a.color}"><summary><span class="dot"></span><b>${a.name}</b><span class="small wk">Working on: ${f.name}</span><span class="pct">${Math.round(m*100)}%</span></summary><div class="meter"><i style="width:${Math.round(m*100)}%"></i></div>${skillsOf(a.id).map(s=>{const [c,l]=statusOf(s),sm=skillMastery(s);return `<div class="sk"><span>${s.name}</span><div class="meter"><i style="width:${Math.round(sm*100)}%"></i></div><span class="st ${c}">${l}</span></div>`}).join("")}</details>`}).join("");
  const DG=state.diag||{};let stale=false;$("pDiag").innerHTML=AREAS.map(a=>{const d=DG[a.id];if(!d)return `<div class="drow"><div><b>${a.name}</b><div class="small">Not taken yet</div></div><button class="pbtn ghost" data-diag="${a.id}">Start</button></div>`;if(now()-d.t>35*864e5)stale=true;
    return `<div class="drow"><div><b>${a.name}</b> <span class="small">${new Date(d.t).toLocaleDateString()}</span><div class="small">${d.placed&&SKILLMAP[d.placed]?`Started him at ${SKILLMAP[d.placed].name}`:"Passed every level checked"}</div></div><button class="pbtn ghost" data-diag="${a.id}">Retake</button></div>`}).join("")+`<p class="note">${stale?"Some check-ups are over a month old. A retake keeps his level accurate. ":""}Each part takes 2–5 minutes.</p>`;
  document.querySelectorAll("[data-diag]").forEach(b=>b.onclick=()=>startCheckup(b.dataset.diag));
  renderGrowth();renderChart();renderDad();renderSettings();updateSyncNote()}
function renderGrowth(){const ks=Object.keys(state.hist||{}).sort().slice(-60),box=$("pGrow");if(ks.length<2){box.innerHTML=`<p class="empty-msg">This fills in as he plays. Check back after a few days.</p>`;return}
  const W=640,H=200,l=36,r=12,t=12,b=26,n=ks.length,mx=Math.max(.2,...ks.flatMap(k=>Object.values(state.hist[k])));const top=Math.ceil(mx*10)/10,X=i=>l+(W-l-r)*(n===1?0:i/(n-1)),Y=v=>t+(H-t-b)*(1-v/top);const C={phonics:"#ff7a59",sight:"#8f6ae8",reading:"#13a89e",math:"#d99a00",shapes:"#45a94f",writing:"#3b82f6"};
  const f=k=>new Date(k+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"});box.innerHTML=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Progress by subject over time">${[0,top/2,top].map(v=>`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#eee6d6"/><text x="${l-6}" y="${Y(v)+4}" font-size="12" text-anchor="end" fill="#56607d">${Math.round(v*100)}%</text>`).join("")}${AREAS.map(a=>`<polyline fill="none" stroke="${C[a.id]}" stroke-width="3" stroke-linejoin="round" points="${ks.map((k,i)=>X(i)+","+Y(state.hist[k][a.id]||0)).join(" ")}"/><circle cx="${X(n-1)}" cy="${Y(state.hist[ks[n-1]][a.id]||0)}" r="4.500" fill="${C[a.id]}"/>`).join("")}<text x="${l}" y="${H-7}" font-size="12" fill="#56607d">${f(ks[0])}</text><text x="${W-r}" y="${H-7}" font-size="12" text-anchor="end" fill="#56607d">${f(ks[n-1])}</text></svg><div class="legend">${AREAS.map(a=>`<span><i style="background:${C[a.id]}"></i>${a.name}</span>`).join("")}</div>`}
function renderChart(){const W=640,H=180,pl=34,pb=26,pt=12;const ds=[];for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");ds.push({k,lab:d.toLocaleDateString(undefined,{weekday:"narrow"}),m:state.days[k]?state.days[k].secs/60:0})}
  const max=Math.max(10,Math.ceil(Math.max(...ds.map(d=>d.m))/5)*5);const bw=(W-pl-10)/14;let g=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Minutes practiced per day over the last 14 days">`;
  [0,max/2,max].forEach(v=>{const y=pt+(H-pt-pb)*(1-v/max);g+=`<line x1="${pl}" x2="${W-6}" y1="${y}" y2="${y}" stroke="#eee6d6"/><text x="${pl-6}" y="${y+4}" font-size="12" text-anchor="end" fill="#56607d" font-family="Andika">${Math.round(v)}</text>`});
  ds.forEach((d,i)=>{const h=(H-pt-pb)*(d.m/max);const x=pl+i*bw+bw*0.18;g+=`<rect x="${x}" y="${H-pb-h}" width="${bw*0.64}" height="${Math.max(0,h)}" rx="5" fill="${i===13?"#13a89e":"#7cc9e8"}"><title>${d.k}: ${Math.round(d.m)} min</title></rect><text x="${x+bw*0.32}" y="${H-8}" font-size="12" text-anchor="middle" fill="#56607d" font-family="Andika">${d.lab}</text>`});
  g+=`<text x="4" y="12" font-size="11" fill="#56607d" font-family="Andika">min</text></svg>`;document.getElementById("pChart").innerHTML=g}
function setSwitch(el,v){el.setAttribute("aria-checked",v?"true":"false")}
function renderSettings(){const s=state.settings;document.getElementById("sName").value=state.name||"";document.getElementById("sLen").value=String(s.len);document.getElementById("sRate").value=String(s.rate);document.getElementById("sGames").value=String(s.games);document.getElementById("sNat").value=s.natural===false?"0":"1";document.getElementById("sBreak").value=String(s.breakMin||0);setSwitch(document.getElementById("sSfx"),s.sfx!==false);
  setSwitch(document.getElementById("sVoice"),s.voice);setSwitch(document.getElementById("sUnlock"),s.unlockAll);
  document.getElementById("sAreas").innerHTML=AREAS.map(a=>`<label id="la-${a.id}">${a.name}</label><button class="switch" role="switch" aria-labelledby="la-${a.id}" data-area="${a.id}" aria-checked="${s.areas[a.id]?"true":"false"}"></button>`).join("");
  document.querySelectorAll("[data-area]").forEach(b=>b.onclick=()=>{const id=b.dataset.area;const onCount=Object.values(s.areas).filter(Boolean).length;if(s.areas[id]&&onCount<=1)return;s.areas[id]=!s.areas[id];setSwitch(b,s.areas[id]);save()})}
document.getElementById("sName").addEventListener("change",e=>{state.name=e.target.value.trim().slice(0,20);save();renderParent()});
document.getElementById("sLen").onchange=e=>{state.settings.len=+e.target.value;save()};
document.getElementById("sGames").onchange=e=>{state.settings.games=+e.target.value;save()};
document.getElementById("sRate").onchange=e=>{state.settings.rate=+e.target.value;save();say("This is how fast I will talk.")};
document.getElementById("sNat").onchange=e=>{state.settings.natural=e.target.value==="1";save();say("This is how fast I will talk.")};
document.getElementById("sBreak").onchange=e=>{state.settings.breakMin=+e.target.value;save()};
document.getElementById("sSfx").onclick=e=>{state.settings.sfx=state.settings.sfx===false;setSwitch(e.currentTarget,state.settings.sfx);save()};
document.getElementById("sVoice").onclick=e=>{state.settings.voice=!state.settings.voice;setSwitch(e.currentTarget,state.settings.voice);save()};
document.getElementById("sUnlock").onclick=e=>{state.settings.unlockAll=!state.settings.unlockAll;setSwitch(e.currentTarget,state.settings.unlockAll);save();renderParent()};
(function(){const box=document.getElementById("xfer"),ta=document.getElementById("xferText"),msg=document.getElementById("xferMsg"),go=document.getElementById("xferGo");
  document.getElementById("exportBtn").onclick=async()=>{const code="PIP1:"+btoa(unescape(encodeURIComponent(JSON.stringify(state))));box.hidden=false;go.hidden=true;ta.value=code;ta.readOnly=true;
    let copied=false;try{await navigator.clipboard.writeText(code);copied=true}catch(e){}
    msg.textContent=(copied?"Copied! ":"Select all of the code below and copy it. ")+"On the other device, open Grown-ups → Load progress code and paste it.";ta.focus();ta.select()};
  document.getElementById("importBtn").onclick=()=>{box.hidden=false;go.hidden=false;ta.readOnly=false;ta.value="";msg.textContent="Paste a progress code from another device, or type a short transfer code (T-XXXX-…). It replaces the progress saved here.";ta.focus()};
  document.getElementById("xferClose").onclick=()=>{box.hidden=true};
  const fileIn=document.getElementById("xferFile");
  document.getElementById("xferFileBtn").onclick=()=>{fileIn.value="";fileIn.click()};
  fileIn.onchange=async()=>{const f=fileIn.files&&fileIn.files[0];if(!f)return;msg.textContent="Reading the file…";
    try{const t=(await f.text()).trim();ta.readOnly=false;ta.value=t;go.hidden=false;go.onclick()}catch(e){msg.textContent="That file couldn't be read. Make sure it's the progress code file (it starts with PIP1:)."}};
  go.onclick=async()=>{let raw=ta.value.trim();
    if(/^T[-\s]?[0-9A-Z]{4}/i.test(raw)&&!raw.startsWith("PIP1:")){if(!window.pipFetchTransfer){msg.textContent="Short transfer codes work in the installed app.";return}
      msg.textContent="Loading…";try{raw=await window.pipFetchTransfer(raw)}catch(e){msg.textContent="That transfer code didn't work. Check each letter and number, then try again.";return}}
    try{if(!raw.startsWith("PIP1:"))throw 0;const obj=JSON.parse(decodeURIComponent(escape(atob(raw.slice(5)))));if(!obj||typeof obj!=="object"||!obj.items)throw 0;
      state=normalize(obj);save();msg.textContent="Progress loaded!";renderHome();renderParent();document.getElementById("xfer").hidden=false;document.getElementById("xferMsg").textContent="Progress loaded!";document.getElementById("xferGo").hidden=true}
    catch(e){msg.textContent="That code didn't work. Copy the whole code again, starting with PIP1:, and paste it here."}}})();
document.getElementById("resetBtn").onclick=()=>{document.getElementById("resetConfirm").hidden=false};
document.getElementById("resetNo").onclick=()=>{document.getElementById("resetConfirm").hidden=true};
document.getElementById("resetYes").onclick=()=>{const keep={name:state.name,settings:state.settings};state=freshState();state.name=keep.name;state.settings=keep.settings;state.resetAt=Date.now();save();document.getElementById("resetConfirm").hidden=true;renderParent()};
document.getElementById("copyBtn").onclick=async function(){const I=insights();const nm=childName()||"Child";
  let t=`${nm} — learning progress (${new Date().toLocaleDateString()})\n\n`;AREAS.forEach(a=>{t+=`${a.name}: ${Math.round(areaMastery(a.id)*100)}%\n`;skillsOf(a.id).forEach(s=>{t+=`  - ${s.name}: ${statusOf(s)[1]} (${Math.round(skillMastery(s)*100)}%)\n`})});
  if(I.focus.length){t+=`\nFocus areas:\n`;I.focus.forEach(f=>{t+=`  - ${f.s.name}${f.weak.length?": "+f.weak.map(w=>itemLabel(f.s.id+"|"+w.i)).join(", "):""}\n`})}
  if(I.mixups.length){t+=`\nRepeated mix-ups:\n`;I.mixups.forEach(m=>{t+=`  - ${mixLabel(m)[1]} (${m.n}x)\n`})}
  try{await navigator.clipboard.writeText(t);this.textContent="Copied!"}catch(e){this.textContent="Copy didn't work in this view"}setTimeout(()=>this.textContent="Copy progress summary",2200)};

