"use strict";
/* ================= NAV ================= */
let current="home",S=null;
function show(id){document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("on",s.id===id));current=id;document.body.dataset.screen=id;window.scrollTo(0,0);const s=$(id);if(s)s.scrollTop=0;paintStars();if(id!=="play")stopVoice()}
function goHome(){stopGame();stopVoice();S=null;renderHome();show("home")}
document.addEventListener("click",e=>{const h=e.target.closest("[data-home]");if(h){sfxTap();goHome()}});

/* ================= SESSION PLAYER ================= */
const later=(f,ms)=>{const s=S;setTimeout(()=>{if(S===s)f()},ms)};
function startSession(queue,mode){if(!queue.length)return;unlockAudio();stopGame();S={queue,i:0,stars:0,right:0,asked:0,mode,taught:new Set(),miss:0,streak:0,redos:0,t0:now()};show("play");paintRoad();
  if(mode==="adventure"){say("First, a warm up.").then(()=>{});later(nextQ,1300)}else nextQ()}
/* bonus stops: small games on the way, and one race near the end */
function withMinis(q){const every=+state.settings.games||0;if(!every)return q;const out=[],n=q.length;let raced=false;q.forEach((x,i)=>{out.push(x);const left=n-1-i;if((i+1)%every===0&&left>0){if(!raced&&left<=every&&webglOK()){out.push({mini:"race"});raced=true}else out.push({mini:true})}});return out}
function paintRoad(){if(!S)return;const el=$("road");const n=S.diag?S.diag.max:S.queue.length,p=S.diag?Math.min(.95,S.diag.asked/n):S.i/n;
  const flags=S.diag?"":S.queue.map((x,i)=>x.mini?`<i class="stop ${i<S.i?"done":""}" style="left:${i/n*100}%">${x.mini==="race"?"🏁":"🎈"}</i>`:"").join("");
  el.innerHTML=`<div class="rfill" style="width:${p*100}%"></div>${flags}<span class="rcar" style="left:${p*100}%">${carIcon(state.car)}</span><span class="rend">${S.diag?"🔎":`<svg viewBox="0 0 40 34"><path d="M4 16Q4 4 20 4t16 12z" fill="#b8733a" stroke="#ffc933" stroke-width="3"/><rect x="4" y="15" width="32" height="16" rx="2" fill="#9a5c2c" stroke="#ffc933" stroke-width="3"/><rect x="16" y="12" width="8" height="9" rx="2" fill="#ffc933"/></svg>`}</span>`;$("sessStars").textContent=S.stars}
function nextQ(){if(!S)return;stopGame();const st=$("stage");let e;
  if(S.diag){e=diagNext();if(!e)return finishDiag()}
  else{if(S.i>=S.queue.length)return finishSession();e=S.queue[S.i];
    if(!e.mini&&!e.easy&&S.miss>=2&&!e.learn){const p=easyPick([...new Set(S.queue.filter(x=>x.sid).map(x=>SKILLMAP[x.sid].area))],new Set(S.queue.filter(x=>x.sid).map(x=>key(x.sid,x.item))));S.miss=0;if(p){S.queue.splice(S.i,0,p);e=p;S.cheer=true}}}
  paintRoad();st.innerHTML="";st.className="stage";st.style.setProperty("--zc",e.sid?AREAMAP[SKILLMAP[e.sid].area].color:"var(--sun)");
  if(e.mini)return runMini(st,e);
  const {sid,item}=e;prefetchSkill(sid);const nx=!S.diag&&S.queue[S.i+1];if(nx&&nx.sid)prefetchSkill(nx.sid);
  const s=ist(key(sid,item)),tk=TEACH_ONCE.has(sid)?sid:key(sid,item);
  const wants=!S.diag&&TEACH[sid]&&!S.taught.has(tk)&&!e.easy&&!e.recall&&(e.learn||(isNew(sid,item)&&(!TEACH_ONCE.has(sid)||skillAttempts(SKILLMAP[sid])<6))||(s.a>=2&&s.m<0.3)||e.redo);
  if(wants){S.taught.add(tk);st.classList.add("teach");TEACH[sid](st,item,()=>{if(!S)return;st.classList.remove("teach");st.innerHTML="";ask(e,st)});return}
  ask(e,st)}
function ask(e,st){const {sid,item}=e;const q=((S.diag&&GEN_DIAG[sid])||GEN[sid])(item);Object.assign(q,{sid,item,t0:now(),tries:0,firstPick:null,entry:e});if(S.cheer){q.lead="Let's do one you know.";S.cheer=false}
  ({mc:renderMC,build:renderBuild,spacefix:renderSpaceFix,story:renderStoryQ,wordbuild:renderWordBuild,trace:renderTrace,writewords:renderWriteWords})[q.type](q,st)}
function promptRow(txt){return `<div class="prompt">${state.settings.voice?`<button class="speak" data-say aria-label="Hear it again"><svg viewBox="0 0 64 64" width="34"><path d="M8 24h12l16-13v42L20 40H8z" fill="#fff"/><path d="M44 22q8 10 0 20M52 14q14 18 0 36" stroke="#fff" stroke-width="5.500" fill="none" stroke-linecap="round"/></svg></button>`:""}<div class="txt">${txt}</div></div>`}
function bindSay(st,fn){const b=st.querySelector("[data-say]");if(b)b.onclick=fn}
function toast(st,t){let el=st.querySelector(".toast");if(!el){el=document.createElement("div");el.className="toast";st.appendChild(el)}el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),950)}
function burst(st,el){if(calm()||!el)return;const r=el.getBoundingClientRect(),b=st.getBoundingClientRect(),x=r.left-b.left+r.width/2,y=r.top-b.top+r.height/2;for(let i=0;i<12;i++){const s=document.createElement("span");s.className="spark";s.textContent="★";s.style.cssText=`left:${x}px;top:${y}px;color:${["#f4b400","#ff7a59","#3b82f6","#45a94f","#8f6ae8"][i%5]}`;st.appendChild(s);const a=i/12*6.283,d=60+Math.random()*60;s.animate([{transform:"translate(-50%,-50%) scale(.4)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(1.300) rotate(${a*60}deg)`,opacity:0}],{duration:650+Math.random()*250,easing:"cubic-bezier(.2,.7,.3,1)"}).onfinish=()=>s.remove()}}
const DIAG_ACK=["Okay!","Got it.","Thank you!","Next one!"];
function complete(q,ok,delay){const secs=(now()-q.t0)/1000;record(q.sid,q.item,ok,q.firstPick,secs,q.entry&&q.entry.redo?"redo":"test");
  if(S.diag){diagAfter(ok);later(nextQ,delay);return}
  S.asked++;const redo=q.entry&&q.entry.redo;
  if(ok){S.miss=0;S.streak++;const n=redo?1:2;S.stars+=n;S.right++;earn(n);later(sfxStar,300)}
  else{S.miss++;S.streak=0;if(!redo&&S.redos<3&&!q.entry.learn){S.redos++;S.queue.splice(Math.min(S.queue.length,S.i+3),0,{sid:q.sid,item:q.item,redo:true})}}
  $("sessStars").textContent=S.stars;S.i++;later(nextQ,delay)}
function praiseFor(q){const r=q.entry&&q.entry;if(r&&r.redo)return "You fixed it!";if(r&&r.recall)return "You remembered!";if(S.streak&&S.streak%4===3)return "You're getting faster!";if(["readword2","readq","truesilly"].includes(q.sid)&&Math.random()<.5)return "Nice reading!";if(q.sid==="count"&&Math.random()<.5)return "Good counting!";return rnd(PRAISE)}
function nudge(q,fn){clearTimeout(S.nudge);const s=S;S.nudge=setTimeout(()=>{if(S===s&&!q.over&&current==="play")fn()},14000)}

function renderMC(q,st){
  const lines=[].concat(q.lead||[],q.say);
  st.innerHTML=promptRow(q.rawTxt?q.txt:esc(q.txt))+`<div class="visual">${q.visual||""}</div><div class="reveal" aria-live="polite"></div><div class="opts c${q.cols} n${q.opts.length}"></div>`;
  const box=st.querySelector(".opts"),rev=st.querySelector(".reveal"),vis=st.querySelector(".visual");
  const helpful=!S.diag;
  if(helpful&&(q.sid==="readword"||q.sid==="readword2")){vis.innerHTML=soundWord(q.item,true);bindSounds(vis)}
  if(q.sid==="shapeparts"&&helpful){const [sh,part]=SHAPE_PARTS[q.item];const d=document.createElement("div");d.className="m3d";vis.innerHTML="";vis.appendChild(d);if(!mountShape(d,sh,partMode(part),{quiet:false}))vis.innerHTML=shapeSVG(sh,150);else lines.push(partMode(part)==="faces"?"Tap each flat face to count it.":partMode(part)==="corners"?"Tap each corner to count it.":"Tap each edge to count it.")}
  if(helpful&&(q.sid==="truesilly"||q.sid==="readq")){const el=vis.querySelector(".sentence,.passage");if(el){el.innerHTML=el.textContent.split(" ").map(w=>`<button class="tapw">${esc(w)}</button>`).join(" ");el.querySelectorAll(".tapw").forEach(b=>b.onclick=()=>{b.classList.add("lit");setTimeout(()=>b.classList.remove("lit"),700);say(b.textContent.replace(/[^\w']/g,""))})}}
  q.opts.forEach(o=>{const b=document.createElement("button");b.className="opt";b.innerHTML=o.h;b.setAttribute("aria-label",o.lab);b.onclick=()=>choose(o,b);box.appendChild(b)});
  const tour=()=>q.tour?q.opts.flatMap((o,i)=>[()=>bump(box.children[i]),o.v,120]):[];
  const speak=()=>say(...(q.tries>0&&q.hint?[q.hint]:q.again&&q.heard?q.again:[].concat(q.say)),...tour());
  bindSay(st,speak);const ear=st.querySelector("[data-ear]");if(ear)ear.onclick=()=>{bump(ear);say(PH(q.item))};
  say(...lines,...tour()).then(()=>{q.heard=true;nudge(q,speak)});
  let locked=false;const lock=()=>{locked=true;q.over=true;box.querySelectorAll(".opt").forEach(x=>x.disabled=true)};
  function choose(o,b){if(locked)return;clearTimeout(S.nudge);
    if(S.diag){lock();b.classList.add("picked");tone([[620,0,.08]]);say(rnd(DIAG_ACK));if(o.v!==q.ans)q.firstPick=o.lab;complete(q,o.v===q.ans,900);return}
    if(o.v===q.ans){lock();b.classList.add("right","pop");burst(st,b);sfxRight();const p=q.tries?"You kept trying!":praiseFor(q);toast(st,p);if(q.after)rev.innerHTML=q.after;
      let went=false;const go=()=>{if(went)return;went=true;complete(q,q.tries===0,250)};const s=S,dad=!q.tries&&Math.random()<.3&&dadClip("great");(dad?dad():say(p,q.afterSay)).then(()=>{if(S===s)go()});later(go,6500);return}
    q.tries++;if(q.firstPick==null)q.firstPick=o.lab;b.classList.add("wrong","shake");b.disabled=true;sfxWrong();
    if(q.tries>=2||q.opts.length<=2){lock();const rb=[...box.children].find((x,ix)=>q.opts[ix].v===q.ans);rb.classList.add("right","pop");rev.innerHTML=q.after||"Here's the right one.";
      let went=false;const go=()=>{if(went)return;went=true;complete(q,false,500)};const s=S;say(...pickedLine(q,o),"This one.",q.afterSay||q.hint||"").then(()=>{if(S===s)go()});later(go,9000)}
    else say(...pickedLine(q,o),"Good try.",q.sid==="lsound"?PH(q.item):q.sid.startsWith("sightfind")&&q.txt!=="Which word fits?"?["Find the word, "+q.item+"."]:q.hint&&["readword","readword2"].includes(q.sid)?soundsOf(q.item).filter(t=>t.s).map(t=>t.s):q.hint||"Try again. You can tap the speaker for help.").then(()=>nudge(q,speak))}
}
function renderBuild(q,st){
  const toks=soundsOf(q.word),letters=toks.map(t=>t.g);const pool=shuffle(LETTER_ORDER.filter(l=>!q.word.includes(l)&&l!=="q"&&l!=="x"));const weak=ist(key(q.sid,q.item)).m<0.4;const tiles=shuffle(letters.concat(pool.slice(0,weak?1:2)));
  st.innerHTML=promptRow("Build the word")+`<div class="visual"><div class="emoji-xl">${q.emoji}</div></div><div class="slots${letters.length>4?" long":""}">${letters.map(()=>'<div class="slot"></div>').join("")}</div><div class="reveal"></div><div class="tiles"></div>`;
  const speak=()=>say(q.word,200,...toks.filter(t=>t.s).map(t=>t.s));bindSay(st,speak);say(q.lead,`Build the word ${q.word}.`).then(()=>nudge(q,speak));
  const slots=[...st.querySelectorAll(".slot")],tb=st.querySelector(".tiles");let pos=0,miss=0,done=false;slots[0].classList.add("next");
  tiles.forEach(l=>{const b=document.createElement("button");b.className="tile";b.textContent=l;b.setAttribute("aria-label","letter "+l);b.onclick=()=>{if(done)return;
    if(l===letters[pos]){const t=toks[pos];slots[pos].textContent=l;slots[pos].classList.remove("next");slots[pos].classList.add("filled");b.classList.add("used");pos++;if(slots[pos])slots[pos].classList.add("next");
      if(pos===letters.length){done=true;q.over=true;if(S.diag){say(rnd(DIAG_ACK));complete(q,miss===0,900);return}sfxRight();burst(st,slots[1]||slots[0]);const p=praiseFor(q);toast(st,p);st.querySelector(".reveal").innerHTML=`You built <b>${q.word}</b>!`;
        let went=false;const go=()=>{if(went)return;went=true;complete(q,miss===0,250)};const s=S;say(...toks.flatMap((t,i)=>[()=>bump(slots[i]),t.s||120]),150,q.word,p).then(()=>{if(S===s)go()});later(go,8000)}
      else if(t.s&&!S.diag)say(t.s);else sfxPop()}
    else{miss++;if(q.firstPick==null)q.firstPick=l;if(S.diag){done=true;say(rnd(DIAG_ACK));complete(q,false,900);return}b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");sfxWrong();
      const need=toks[pos];if(miss>=2)st.querySelector(".reveal").innerHTML=`Next: <b>${need.g}</b>`;say("Listen.",need.s||q.word,250,need.s||"")}};tb.appendChild(b)})}
function renderSpaceFix(q,st){
  const words=q.sentence.split(" "),chars=[],own=[];words.forEach((w,wi)=>w.split("").forEach(c=>{chars.push(c);own.push(wi)}));const correct=new Set();let c=0;words.slice(0,-1).forEach(w=>{c+=w.length;correct.add(c-1)});
  const x=ist(key(q.sid,q.item)),help=!S.diag&&(skillMastery(SKILLMAP.spacefix)<0.35||x.m<0.4);
  st.innerHTML=promptRow(help?"Tap between the colors":"Tap where the spaces go")+`<div class="primary"><div class="jam ${help?"tint":""}" id="jam"></div></div><div class="reveal"></div><button class="bigbtn" id="chk">Check</button>`;
  const heads=[];const sayIt=()=>say(q.lead,help?"Tap between the colors.":"Tap between the words to add finger spaces.",150,...words.flatMap((w,i)=>[()=>lightWord(i),w.replace(/[^\w']/g,""),180]),()=>lightWord(-1));bindSay(st,sayIt);sayIt();
  const jam=st.querySelector("#jam"),on=new Set(),gaps=[],els=[];const lightWord=i=>els.forEach((e,j)=>e.classList.toggle("lit",own[j]===i));
  chars.forEach((ch,i)=>{const sp=document.createElement("button");sp.className="ch c"+own[i]%2;sp.textContent=ch;sp.onclick=()=>{lightWord(own[i]);say(words[own[i]].replace(/[^\w']/g,"")).then(()=>lightWord(-1))};jam.appendChild(sp);els.push(sp);
    if(i<chars.length-1){const g=document.createElement("button");g.className="gap";g.setAttribute("aria-label","space after "+ch);g.onclick=()=>{if(on.has(i)){on.delete(i);g.classList.remove("sp");g.innerHTML=""}else{on.add(i);g.classList.add("sp");g.innerHTML=pipBox("mini");sfxPop()}};jam.appendChild(g);gaps[i]=g}});
  let tries=0;st.querySelector("#chk").onclick=function(){const ok=[...correct].every(i=>on.has(i))&&[...on].every(i=>correct.has(i)),rev=st.querySelector(".reveal");
    if(ok){this.disabled=true;q.over=true;if(S.diag){say(rnd(DIAG_ACK));complete(q,true,900);return}sfxRight();burst(st,jam);const p=praiseFor(q);toast(st,p);rev.textContent="Now there's a finger space between each word.";say(p,q.sentence);complete(q,tries===0,2600)}
    else{tries++;if(q.firstPick==null)q.firstPick=on.size<correct.size?"missed spaces":"extra spaces";if(S.diag){this.disabled=true;say(rnd(DIAG_ACK));complete(q,false,900);return}sfxWrong();jam.classList.add("tint");
      gaps.forEach((g,i)=>{if(!g)return;g.classList.toggle("miss",correct.has(i)&&!on.has(i));g.classList.toggle("extra",!correct.has(i)&&on.has(i))});rev.textContent="Red marks show what to change.";say("Almost! Look at the red marks.");
      if(tries>=3){this.disabled=true;q.over=true;gaps.forEach((g,i)=>{if(!g)return;g.classList.remove("miss","extra");const y=correct.has(i);g.classList.toggle("sp",y);g.innerHTML=y?pipBox("mini"):""});rev.textContent="Here's how it looks with finger spaces.";say(q.sentence);complete(q,false,3000)}}}}
function renderStoryQ(q,st){openBook(q.item,{st,done:ok=>complete(q,ok,300)})}
function renderWordBuild(q,st){
  const words=q.sentence.split(" ");const tiles=shuffle(words.map((w,i)=>({w,i})));
  st.innerHTML=promptRow("Build the sentence")+`<div class="primary"><div class="sline">${words.map(()=>'<span class="wslot"></span>').join('<span class="fs"></span>')}</div></div><div class="reveal"></div><div class="tiles"></div>`;
  bindSay(st,()=>say(q.sentence));say(q.lead,"Build the sentence.",q.sentence);
  const slots=[...st.querySelectorAll(".wslot")];const tb=st.querySelector(".tiles");let pos=0,miss=0,done=false;
  tiles.forEach(t=>{const b=document.createElement("button");b.className="tile wt";b.textContent=t.w;b.onclick=()=>{if(done)return;
    if(t.w===words[pos]){slots[pos].textContent=t.w;slots[pos].classList.add("filled");b.classList.add("used");pos++;tone([[520+pos*80,0,.12]]);
      if(pos===words.length){done=true;if(S.diag){say(rnd(DIAG_ACK));complete(q,miss===0,900);return}q.over=true;sfxRight();const p=praiseFor(q);toast(st,p);say(p,q.sentence);st.querySelector(".reveal").textContent="Capital at the start, finger spaces between words, period at the end.";complete(q,miss===0,2300)}}
    else{miss++;if(q.firstPick==null)q.firstPick=t.w;if(S.diag){done=true;say(rnd(DIAG_ACK));complete(q,false,900);return}
      b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");sfxWrong();
      if(miss>=3){st.querySelector(".reveal").innerHTML=`Next word: <b>${esc(words[pos])}</b>`}say("Listen.",q.sentence)}};tb.appendChild(b)});
}


/* ================= CHECK-UP (placement) ================= */
function diagSamples(sk){const it=sk.items;if(it.length<=3)return it.slice();return [...new Set([0.15,0.5,0.85].map(f=>Math.min(it.length-1,Math.floor(f*it.length))))].map(i=>it[i])}
function seedSkill(sk,count,m){sk.items.slice(0,count).forEach(i=>{const k=key(sk.id,i);const s=Object.assign({a:0,c:0,m:0,t:0},state.items[k]);s.m=Math.max(s.m,m);s.p=1;s.t=s.t||now();state.items[k]=s})}
function nextCheckArea(){return AREAS.find(a=>!(state.diag||{})[a.id])}

function startCheckup(area){unlockAudio();stopGame();const skills=ladder(area).filter(x=>!x.hands);
  S={diag:{area,skills,si:0,samples:null,res:[],out:{},placed:null,asked:0,max:skills.reduce((t,x)=>t+Math.min(3,x.items.length),0)},queue:[],i:0,stars:0,right:0,asked:0,miss:0,streak:0,redos:0,taught:new Set(),mode:"diag:"+area};
  show("play");paintRoad();const st=$("stage");st.className="stage";st.innerHTML=`<div class="intro">${pipBox("bob")}<h2>Check-Up: ${AREAMAP[area].name}</h2><p>Pip wants to see what you already know. Do your best. It's okay if some are tricky!</p><button class="bigbtn" id="diagGo">Start</button></div>`;
  say("Let's see what you know!","Do your best. It's okay if some are tricky.");$("diagGo").onclick=()=>nextQ()}
function diagNext(){const D=S.diag;if(D.si>=D.skills.length)return null;const sk=D.skills[D.si];if(!D.samples){D.samples=diagSamples(sk);D.res=[]}return {sid:sk.id,item:D.samples[D.res.length]}}
function diagAfter(ok){const D=S.diag,sk=D.skills[D.si];D.res.push(ok);D.asked++;
  if(!ok&&D.res.length===1){D.out[sk.id]=[0,1];D.placed=sk.id;D.si=D.skills.length;return}if(D.res.length<D.samples.length)return;
  const k=D.res.filter(Boolean).length,n=D.samples.length;D.out[sk.id]=[k,n];if(k===n){seedSkill(sk,sk.items.length,0.72);D.si++;D.samples=null;return}
  let last=-1;D.res.forEach((r,i)=>{if(r)last=Math.max(last,sk.items.indexOf(D.samples[i]))});if(last>=0)seedSkill(sk,last+1,0.55);D.placed=sk.id;D.si=D.skills.length}
function finishDiag(){const D=S.diag;state.diag=state.diag||{};state.diag[D.area]={t:now(),placed:D.placed,skills:D.out};state.stars+=10;S.stars=10;save();const nx=nextCheckArea();S.mode="diag";doneScreen({title:"Check-up done!",line:"Pip knows just what to practice next.",stars:10,again:nx?["Next: "+nx.name,()=>startCheckup(nx.id)]:["Today's Adventure",startAdventure],speak:["Check-up done! Great thinking!"]})}

/* ================= FINISH: THE TREASURE CHEST ================= */
function startAdventure(){startSession(withMinis(buildAdventure()),"adventure")}
function newSticker(){const left=STICKERS.filter(x=>!state.stickers.includes(x));if(!left.length)return null;const page=STICKER_PAGES.find(p=>p.s.some(x=>left.includes(x)));const pick=rnd(page.s.filter(x=>left.includes(x)));state.stickers.push(pick);save();return pick}
function finishSession(){const mode=S.mode,asked=S.asked,right=S.right;state.sessions.push({t:now(),n:asked,c:right,m:mode});if(state.sessions.length>120)state.sessions=state.sessions.slice(-120);
  if(mode==="adventure")questDo("adv");else save();
  const again=mode==="adventure"?["Another adventure",startAdventure]:mode.startsWith("area:")?["Play again",()=>startSession(buildAreaSession(mode.slice(5),6),mode)]:["Play again",()=>{const sk=SKILLMAP[mode.slice(6)];startSession(buildSkillSession(sk,6),mode)}];
  doneScreen({title:childName()?`You did it, ${childName()}!`:"You did it!",line:"",stars:S.stars,again,speak:["You did it!"],worked:right<asked*.7})}
function doneScreen(o){const s=S;S=null;show("done");$("doneTitle").textContent=o.title;const box=$("doneBody");
  box.innerHTML=`<button class="chest" aria-label="Open the treasure chest"><svg viewBox="0 0 200 170"><ellipse cx="100" cy="158" rx="80" ry="10" fill="#1f2a4a" opacity=".15"/><g class="lid"><path d="M24 74q0-52 76-52t76 52z" fill="#b8733a"/><path d="M24 74q0-52 76-52t76 52" fill="none" stroke="#ffc933" stroke-width="9"/><path d="M62 30v44M138 30v44" stroke="#ffc933" stroke-width="8"/></g><rect x="24" y="72" width="152" height="80" rx="9" fill="#9a5c2c"/><path d="M24 96h152" stroke="#7c4720" stroke-width="4"/><path d="M62 74v78M138 74v78" stroke="#ffc933" stroke-width="8"/><rect x="24" y="72" width="152" height="80" rx="9" fill="none" stroke="#ffc933" stroke-width="7"/><rect x="84" y="66" width="32" height="36" rx="7" fill="#ffc933"/><circle cx="100" cy="82" r="5.500" fill="#7c4720"/><path d="M100 84v10" stroke="#7c4720" stroke-width="5"/></svg></button><p class="tapit">Tap the chest!</p>`;
  $("againBtn").textContent=o.again[0];$("againBtn").onclick=()=>{sfxTap();o.again[1]()};$("doneBtns").hidden=true;
  const chest=box.querySelector(".chest");let opened=false;const cheer=dadClip("done");say(...(o.worked?["You worked hard on that!"]:[]),...(o.speak||[]),"Open the treasure chest!");
  chest.onclick=()=>{if(opened)return;opened=true;chest.classList.add("open");sfxFanfare();confetti();const st=newSticker();
    setTimeout(()=>{box.querySelector(".tapit").innerHTML=`<span class="loot">${o.stars?`<b>+${o.stars} ★</b>`:""}${st?`<span class="newst">${st}</span>`:""}</span><span class="lootline">${st?"A new sticker for your album!":"Your album is full. You're a champion!"}${o.line?"<br>"+esc(o.line):""}</span>`;$("doneBtns").hidden=false;if(cheer)cheer();else say(o.stars<=30?`You got ${o.stars} ${o.stars===1?"star":"stars"}${st?" and a new sticker!":"!"}`:rnd(PRAISE));
      const q=state.quest||{};if(q.justPaid){q.justPaid=0;save();setTimeout(()=>{toast($("done"),"All 3 goals done! +15 ★")},1600)}},650)};
  setTimeout(()=>{if(!opened&&current==="done")$("doneBtns").hidden=false},9000)}

/* ================= BONUS GAMES ================= */
let GAME={stop:null};
function stopGame(){if(GAME.stop){const f=GAME.stop;GAME.stop=null;try{f()}catch(e){}}if(typeof RACE!=="undefined"&&RACE)RACE.quit(true)}
const MINIS=["balloons","memory","catcher","peek"];
function runMini(st,e){S.miniT0=now();if(e.mini==="race"){st.innerHTML=`<div class="intro"><div class="emoji-xl">🏁</div><h2>Race time!</h2></div>`;say("Race time!").then(()=>{});later(()=>startRace({map:raceMapToday(),short:true,done:r=>{if(!S)return;show("play");endMini(st,r.quit?"Good driving!":PLACE_TXT[r.place-1],r.quit?0:r.stars,r.quit?"What a race!":null)}}),1100);return}
  const pick=rnd(MINIS.filter(m=>m!==S.lastMini));S.lastMini=pick;({balloons:gameBalloons,memory:gameMemory,catcher:gameCatcher,peek:gamePeek})[pick](st,(score,msg,bonus,line)=>endMini(st,msg,bonus,line))}
function endMini(st,msg,bonus,line){stopGame();if(!S)return;const secs=Math.min(120,(now()-S.miniT0)/1000);const d=today();const day=state.days[d]||{secs:0,n:0,c:0};day.play=(day.play||0)+secs;state.days[d]=day;
  S.stars+=bonus;earn(bonus);$("sessStars").textContent=S.stars;sfxStar();
  const ov=document.createElement("div");ov.className="gameover";ov.innerHTML=`<div>${esc(msg)}</div>${bonus?`<div class="star">+${bonus} ★</div>`:""}`;st.appendChild(ov);
  if(line!==null)say(line||"Time's up! Great playing!");S.i++;later(nextQ,2400)}
function gameTop(st,html,line){st.innerHTML=promptRow(html)+`<div class="gametop"><div class="timer"><i></i></div><div class="score">★ <span>0</span></div></div><div class="arena"></div>`;
  bindSay(st,()=>say(line));say(line);return {arena:st.querySelector(".arena"),bar:st.querySelector(".timer i"),score:st.querySelector(".score span")}}
function timerLoop(ms,bar,onTick,onEnd){const t0=performance.now();let last=t0,alive=true,raf=0;
  function f(t){if(!alive)return;const el=t-t0;bar.style.width=Math.max(0,100-el/ms*100)+"%";onTick(Math.min(0.05,(t-last)/1000),el);last=t;if(el>=ms){alive=false;onEnd();return}raf=requestAnimationFrame(f)}
  raf=requestAnimationFrame(f);return ()=>{alive=false;cancelAnimationFrame(raf)}}
function knownItems(sid,fallback){const k=SKILLMAP[sid].items.filter(i=>{const x=ist(key(sid,i));return x.a>0||x.p});return k.length?k:fallback}
function gameBalloons(st,end){
  const num=Math.random()<0.4;const target=num?rnd(knownItems("numbers",["1","2","3","4","5"])):rnd(knownItems("letters",["s","a","t","p"]));
  const pool=num?range(0,20).map(String):LETTER_ORDER;
  const g=gameTop(st,`Pop every <span class="tgt">${esc(target)}</span>`,num?`Pop the balloons with the number ${target}!`:`Pop the balloons with the letter ${target.toUpperCase()}!`);
  const cols=["#ff7a59","#8f6ae8","#13a89e","#f4b400","#3b82f6","#e5487a","#45a94f"];const balls=[];let score=0,spawn=0;
  function add(){const W=g.arena.clientWidth,H=g.arena.clientHeight;const lab=Math.random()<0.45?target:rnd(pool.filter(x=>x!==target));const b=document.createElement("button");b.className="balloon";b.style.background=rnd(cols);b.textContent=lab;b.setAttribute("aria-label","balloon "+lab);
    const o={el:b,x:4+Math.random()*Math.max(10,W-84),y:H+10,v:55+Math.random()*40,wob:Math.random()*6};b.style.left=o.x+"px";b.style.top=o.y+"px";
    b.onpointerdown=e=>{e.preventDefault();if(o.dead)return;if(lab===target){o.dead=true;score++;g.score.textContent=score;tone([[880,0,.06],[1320,.04,.08]]);b.classList.add("popped");setTimeout(()=>b.remove(),260)}
      else{b.animate([{filter:"brightness(1)"},{filter:"brightness(.6)"},{filter:"brightness(1)"}],{duration:300});tone([[260,0,.12,"triangle"]])}};
    g.arena.appendChild(b);balls.push(o)}
  GAME.stop=timerLoop(25000,g.bar,dt=>{spawn-=dt;if(spawn<=0){add();spawn=0.6+Math.random()*0.35}
    balls.forEach(o=>{if(o.dead)return;o.y-=o.v*dt;o.wob+=dt*2;o.el.style.top=o.y+"px";o.el.style.transform=`translateX(${Math.sin(o.wob)*6}px)`;if(o.y<-110){o.dead=true;o.el.remove()}})},
    ()=>end(score,`You popped ${score}!`,score>=8?3:score>=4?2:1));
}
function gameMemory(st,end){const mode=rnd(["case","pics","dots"]);let pairs;
  if(mode==="case"){let l=shuffle(knownItems("letters",["s","a","t","p","i","n"]));if(l.length<3)l=shuffle(LETTER_ORDER.slice(0,6));pairs=l.slice(0,3).map(x=>[`<span class="L">${x.toUpperCase()}</span>`,`<span class="L">${x}</span>`])}
  else if(mode==="pics"){let w=knownItems("readword",[]);if(w.length<3)w=CVC.slice(0,8).map(c=>c[0]);pairs=shuffle(w).slice(0,3).map(x=>[`<span class="W">${x}</span>`,`<span class="E">${WORDPIC[x]}</span>`])}
  else{const em=rnd(OBJ);pairs=shuffle(range(2,9)).slice(0,3).map(n=>[`<span class="L">${n}</span>`,`<span class="dots">${em.repeat(n)}</span>`])}
  const line="Find the matching pairs! Flip two cards at a time.";
  st.innerHTML=promptRow("Find the matching pairs")+`<div class="gametop"><div class="score">Pairs: <span>0</span> of 3</div></div><div class="cards"></div>`;bindSay(st,()=>say(line));say(line);
  const box=st.querySelector(".cards");const cards=shuffle(pairs.flatMap((pr,i)=>[{i,h:pr[0]},{i,h:pr[1]}]));let open=[],found=0,miss=0,busy=false;
  cards.forEach(c=>{const b=document.createElement("button");b.className="mcard";b.setAttribute("aria-label","card");b.innerHTML=`<span class="back">?</span><span class="face">${c.h}</span>`;c.el=b;
    b.onclick=()=>{if(busy||c.done||open.includes(c))return;b.classList.add("up");tone([[600,0,.06]]);open.push(c);
      if(open.length===2){const [a,d]=open;if(a.i===d.i){a.done=d.done=true;a.el.classList.add("matched");d.el.classList.add("matched");open=[];found++;st.querySelector(".score span").textContent=found;sfxRight();
          if(found===3)setTimeout(()=>end(found,"You found them all!",miss<=2?3:miss<=5?2:1,"You found them all!"),600)}
        else{busy=true;miss++;setTimeout(()=>{a.el.classList.remove("up");d.el.classList.remove("up");open=[];busy=false},900)}}};box.appendChild(b)});
  const t=setTimeout(()=>{if(found<3)end(found,"Great try!",1)},75000);GAME.stop=()=>clearTimeout(t);
}
function gameCatcher(st,end){const g=gameTop(st,"Catch the stars","Catch the falling stars! Move the basket with your finger.");
  const c=document.createElement("canvas");c.className="catch";g.arena.appendChild(c);const dpr=devicePixelRatio||1;const W=g.arena.clientWidth,H=g.arena.clientHeight;c.width=W*dpr;c.height=H*dpr;const x=c.getContext("2d");x.scale(dpr,dpr);
  let bx=W/2,score=0,spawn=0;let items=[];
  const move=e=>{const r=c.getBoundingClientRect();bx=Math.max(46,Math.min(W-46,e.clientX-r.left))};
  c.addEventListener("pointerdown",e=>{try{c.setPointerCapture(e.pointerId)}catch(_){}move(e)});c.addEventListener("pointermove",move);
  const star=(cx,cy,r,col)=>{x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.45:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.fillStyle=col;x.fill()};
  GAME.stop=timerLoop(25000,g.bar,dt=>{spawn-=dt;if(spawn<=0){const big=Math.random()<0.12;items.push({x:22+Math.random()*(W-44),y:-20,v:110+Math.random()*90+(big?40:0),r:big?22:15,big});spawn=0.45+Math.random()*0.3}
    x.clearRect(0,0,W,H);const by=H-36;
    items.forEach(it=>{if(it.dead)return;it.y+=it.v*dt;if(it.y>by-12&&it.y<by+18&&Math.abs(it.x-bx)<52){it.dead=true;score+=it.big?3:1;g.score.textContent=score;tone(it.big?[[1046,0,.08],[1568,.06,.12]]:[[988,0,.07]])}else if(it.y>H+30)it.dead=true;if(!it.dead)star(it.x,it.y,it.r,it.big?"#ff7a59":"#f4b400")});
    if(items.length>50)items=items.filter(i=>!i.dead);
    x.fillStyle="#b07a3c";x.beginPath();x.moveTo(bx-46,by-6);x.lineTo(bx+46,by-6);x.lineTo(bx+36,by+26);x.lineTo(bx-36,by+26);x.closePath();x.fill();
    x.strokeStyle="#8a5a28";x.lineWidth=3;for(let i=-30;i<=30;i+=15){x.beginPath();x.moveTo(bx+i,by-4);x.lineTo(bx+i*0.8,by+24);x.stroke()}
    x.fillStyle="#d79a52";x.fillRect(bx-50,by-12,100,9)},
    ()=>end(score,`You caught ${score} stars!`,score>=20?3:score>=10?2:1));
}
function gamePeek(st,end){const g=gameTop(st,"Tap Pip!","Tap Pip when he pops up!");g.arena.classList.add("holes");
  g.arena.innerHTML=Array.from({length:9},(_,i)=>`<button class="hole" aria-label="hole ${i+1}"><span class="who"></span></button>`).join("");
  const holes=[...g.arena.querySelectorAll(".hole")];let score=0,next=0.5,cur=null,t=0,lastHole=-1;
  const hide=()=>{if(cur){holes[cur.i].classList.remove("up");cur=null}};
  holes.forEach((h,i)=>h.onpointerdown=e=>{e.preventDefault();if(!cur||cur.i!==i)return;if(cur.pip){score++;g.score.textContent=score;h.classList.add("bonk");tone([[523,0,.06],[784,.05,.1]]);setTimeout(()=>h.classList.remove("bonk"),250)}else tone([[220,0,.15,"triangle"]]);hide()});
  GAME.stop=timerLoop(22000,g.bar,(dt,el)=>{t+=dt;if(cur&&t>cur.until)hide();next-=dt;
    if(next<=0&&!cur){let i;do{i=Math.floor(Math.random()*9)}while(i===lastHole);lastHole=i;const pip=Math.random()>0.2;const h=holes[i];
      h.querySelector(".who").innerHTML=pip?`<svg viewBox="0 -18 100 118">${pipSVG("happy")}</svg>`:`<span style="font-size:46px">🦔</span>`;h.classList.add("up");cur={i,pip,until:t+Math.max(0.75,1.15-el/40000)};next=0.35+Math.random()*0.4}},
    ()=>end(score,`You found Pip ${score} times!`,score>=12?3:score>=6?2:1));
}

function confetti(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;const c=document.getElementById("confetti");c.hidden=false;const x=c.getContext("2d");const W=c.width=innerWidth*devicePixelRatio,H=c.height=innerHeight*devicePixelRatio;
  const cols=["#ff7a59","#f4b400","#45a94f","#3b82f6","#8f6ae8","#e5487a"];const ps=Array.from({length:120},()=>({x:Math.random()*W,y:-Math.random()*H*.5,vy:(2+Math.random()*4)*devicePixelRatio,vx:(Math.random()-.5)*3*devicePixelRatio,r:Math.random()*6.28,s:(6+Math.random()*8)*devicePixelRatio,c:rnd(cols)}));let f=0;
  (function tick(){x.clearRect(0,0,W,H);ps.forEach(p=>{p.y+=p.vy;p.x+=p.vx;p.r+=.1;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++f<150)requestAnimationFrame(tick);else{x.clearRect(0,0,W,H);c.hidden=true}})()}

