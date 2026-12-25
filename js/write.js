"use strict";
/* ================= LETTER STROKES =================
   Units: 0 = top line, 50 = dashed middle line, 100 = bottom line, 150 = below the line. Drawn in the order children are taught. */
const BOWL="M46 62C40 45 4 44 4 75C4 107 42 104 46 82",BELLY="M6 69C14 44 50 45 50 75C50 107 14 104 6 84";
const STROKES={
 a:[BOWL,"M46 50L46 100"],b:["M6 0L6 100",BELLY],c:["M46 60C38 43 4 44 4 75C4 107 38 106 46 90"],d:[BOWL,"M46 0L46 100"],e:["M5 75L47 75C47 43 4 41 4 75C4 109 38 105 46 90"],
 f:["M44 10C36 -5 20 -2 20 20L20 100","M4 50L38 50"],g:[BOWL,"M46 50L46 130C46 153 14 152 6 138"],h:["M6 0L6 100","M6 70C14 44 44 44 44 70L44 100"],i:["M20 50L20 100","M20 27L20 30"],
 j:["M28 50L28 130C28 151 8 151 4 140","M28 27L28 30"],k:["M6 0L6 100","M42 50L8 77","M19 70L44 100"],l:["M20 0L20 100"],m:["M4 50L4 100","M4 66C10 45 36 44 36 66L36 100","M36 66C42 45 68 44 68 66L68 100"],
 n:["M6 50L6 100","M6 68C14 44 44 44 44 68L44 100"],o:["M26 50C-4 50 -4 100 26 100C56 100 56 50 26 50"],p:["M6 50L6 150",BELLY],q:[BOWL,"M46 50L46 150"],r:["M8 50L8 100","M8 68C14 49 30 46 40 54"],
 s:["M42 58C34 44 6 46 8 62C10 77 44 72 44 87C44 106 10 106 4 92"],t:["M22 14L22 86C22 102 36 102 42 94","M6 50L40 50"],u:["M6 50L6 80C6 106 40 104 44 82","M44 50L44 100"],v:["M4 50L25 100L46 50"],
 w:["M2 50L19 100L36 56L53 100L70 50"],x:["M6 50L44 100","M44 50L6 100"],y:["M4 50L25 98","M46 50L12 148"],z:["M6 50L44 50L6 100L46 100"],
 A:["M30 0L2 100","M30 0L58 100","M13 64L47 64"],B:["M6 0L6 100","M6 0C52 -2 52 48 6 48C60 48 60 102 6 100"],C:["M56 16C40 -8 4 -4 4 50C4 104 40 108 56 84"],D:["M6 0L6 100","M6 0C72 0 72 100 6 100"],
 E:["M6 0L6 100","M6 0L50 0","M6 48L42 48","M6 100L50 100"],F:["M6 0L6 100","M6 0L50 0","M6 48L42 48"],G:["M56 16C40 -8 4 -4 4 50C4 106 56 108 56 60L36 60"],H:["M6 0L6 100","M54 0L54 100","M6 50L54 50"],
 I:["M30 0L30 100","M12 0L48 0","M12 100L48 100"],J:["M42 0L42 76C42 108 6 106 6 80"],K:["M6 0L6 100","M52 0L8 55","M20 43L54 100"],L:["M6 0L6 100L50 100"],M:["M6 0L6 100","M6 0L37 62L68 0","M68 0L68 100"],
 N:["M6 0L6 100","M6 0L54 100","M54 0L54 100"],O:["M32 0C-8 0 -8 100 32 100C72 100 72 0 32 0"],P:["M6 0L6 100","M6 0C60 -2 60 54 6 52"],Q:["M32 0C-8 0 -8 100 32 100C72 100 72 0 32 0","M40 74L62 102"],
 R:["M6 0L6 100","M6 0C60 -2 60 54 6 52","M26 52L54 100"],S:["M52 14C40 -6 6 -4 6 26C6 54 54 46 54 74C54 106 14 106 4 84"],T:["M30 0L30 100","M4 0L56 0"],U:["M6 0L6 66C6 112 54 112 54 66L54 0"],
 V:["M4 0L30 100L56 0"],W:["M2 0L20 100L38 20L56 100L74 0"],X:["M6 0L54 100","M54 0L6 100"],Y:["M6 0L30 48","M54 0L30 48L30 100"],Z:["M6 0L54 0L6 100L54 100"],
 0:["M30 0C-6 0 -6 100 30 100C66 100 66 0 30 0"],1:["M14 18L32 0L32 100"],2:["M8 24C10 -8 54 -8 50 28C48 54 10 78 6 100L54 100"],3:["M8 12C24 -8 54 0 48 26C46 42 32 47 24 47C44 47 56 58 52 78C46 106 14 106 6 88"],
 4:["M38 0L6 66L58 66","M42 30L42 100"],5:["M14 0L12 44C30 32 54 42 54 68C54 106 16 106 6 90","M14 0L50 0"],6:["M46 2C18 20 6 46 6 70C6 110 54 110 54 72C54 40 14 42 7 68"],7:["M6 0L54 0L22 100"],
 8:["M50 18C42 -8 8 -4 10 22C12 46 54 48 54 76C54 107 6 107 6 76C6 48 50 44 50 18"],9:["M52 28C52 -8 8 -8 8 28C8 60 50 58 52 28L48 100"]};
const strokeCache={};
function strokePts(ch){if(strokeCache[ch])return strokeCache[ch];const NS="http://www.w3.org/2000/svg";return strokeCache[ch]=(STROKES[ch]||[]).map(d=>{const p=document.createElementNS(NS,"path");p.setAttribute("d",d);const L=p.getTotalLength(),n=Math.max(2,Math.ceil(L/1.5)),a=[];for(let i=0;i<=n;i++){const q=p.getPointAtLength(L*i/n);a.push([q.x,q.y])}a.len=L;return a})}

/* ================= SHARED CANVAS SETUP ================= */
function padCanvas(st,h){const c=document.createElement("canvas");c.className="pad";c.style.height=h+"px";const w=document.createElement("div");w.className="padwrap";w.appendChild(c);st.appendChild(w);const r=c.getBoundingClientRect(),d=Math.min(2.5,devicePixelRatio||1);c.width=r.width*d;c.height=h*d;const x=c.getContext("2d");x.scale(d,d);x.lineCap=x.lineJoin="round";return {c,x,w:r.width,h}}
const evPt=(c,e)=>{const r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
function frameFor(ch,w,h){const pts=strokePts(ch).flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const lower=/[a-z]/.test(ch),y0=lower?(Math.min(...ys)<20?-4:34):-6,y1=Math.max(...ys)>110?156:106,x0=Math.min(...xs),x1=Math.max(...xs);
  const pad=16,s=Math.min((h-20)/(y1-y0),(w-40)/(x1-x0+pad*2));const ox=(w-(x1-x0)*s)/2-x0*s,oy=(h-(y1-y0)*s)/2-y0*s;return {s,ox,oy,X:u=>ox+u*s,Y:u=>oy+u*s,lower}}
function drawLines(x,F,w){const L=(u,c,d,t)=>{x.strokeStyle=c;x.lineWidth=t||2.5;x.setLineDash(d||[]);x.beginPath();x.moveTo(8,F.Y(u));x.lineTo(w-8,F.Y(u));x.stroke();x.setLineDash([])};L(0,"#9cc3f5");L(50,"#f2a6bd",[10,9]);L(100,"#3b82f6",null,3)}
function tracePath(x,F,a,to){x.beginPath();a.slice(0,to==null?a.length:to+1).forEach((p,i)=>i?x.lineTo(F.X(p[0]),F.Y(p[1])):x.moveTo(F.X(p[0]),F.Y(p[1])));if(a.length&&to===0)x.lineTo(F.X(a[0][0])+.1,F.Y(a[0][1]))}
function drawCar(x,px,py,ang,sz,col){x.save();x.translate(px,py);x.rotate(ang);const l=sz,w=sz*.6;x.fillStyle="rgba(31,42,74,.25)";rr(x,-l/2+2,-w/2+3,l,w,w*.3);x.fill();x.fillStyle="#222b44";[[-.3,-.56],[.3,-.56],[-.3,.56],[.3,.56]].forEach(([a,b])=>{rr(x,a*l-l*.1,b*w-w*.09,l*.2,w*.18,2);x.fill()});x.fillStyle=col;rr(x,-l/2,-w/2,l,w,w*.36);x.fill();x.fillStyle="rgba(255,255,255,.35)";rr(x,-l*.46,-w*.07,l*.92,w*.14,2);x.fill();x.fillStyle="#dff3ff";rr(x,l*.06,-w*.34,l*.16,w*.68,3);x.fill();rr(x,-l*.32,-w*.3,l*.1,w*.6,3);x.fill();x.fillStyle="#fff3a8";x.fillRect(l*.43,-w*.36,l*.06,w*.2);x.fillRect(l*.43,w*.16,l*.06,w*.2);x.restore()}
function rr(x,a,b,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)}

/* ================= LETTER ROADS ================= */
function renderTrace(q,st){
  const ch=q.ch,title=/[0-9]/.test(ch)?`the number ${ch}`:/[A-Z]/.test(ch)?`a capital ${ch}`:`the letter ${ch.toUpperCase()}`;
  st.innerHTML=promptRow(`Drive ${/[0-9]/.test(ch)?"the number":"the letter"} <b class="learn">${ch}</b>`);const intro=`Let's write ${title}.`;bindSay(st,()=>say(intro,"Drive the car along the road."));
  const H=Math.round(clamp(innerHeight*.46,240,430)),P=padCanvas(st,H),{c,x,w}=P,F=frameFor(ch,w,H),S0=strokePts(ch),road=15*F.s;
  const foot=document.createElement("div");foot.className="row padfoot";st.appendChild(foot);
  let k=0,p=0,drag=false,off=0,wasOff=false,done=false,hint=0;const at=(s,i)=>{const a=S0[s],j=Math.min(a.length-1,Math.max(0,Math.round(i))),n=a[Math.min(a.length-1,j+2)],b=a[Math.max(0,j-2)];return {x:F.X(a[j][0]),y:F.Y(a[j][1]),ang:Math.atan2(n[1]-b[1],n[0]-b[0])}};
  function draw(){x.clearRect(0,0,w,H);drawLines(x,F,w);
    S0.forEach((a,i)=>{tracePath(x,F,a);x.strokeStyle=i<=k?"#4b5468":"#c3cad8";x.lineWidth=road;x.stroke()});
    S0.forEach((a,i)=>{if(i<k||(i===k&&p>0)){tracePath(x,F,a,i<k?null:Math.round(p));x.strokeStyle=state.paint;x.lineWidth=road*.72;x.stroke()}tracePath(x,F,a);x.strokeStyle=i<=k?"#ffe27a":"#fff";x.lineWidth=Math.max(2,road*.09);x.setLineDash([road*.42,road*.42]);x.stroke();x.setLineDash([])});
    if(k<S0.length){const a=S0[k],e=at(k,a.length-1),r=road*.36;if(a.len>8){x.save();x.translate(e.x,e.y);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?"#fff":"#1f2a4a";x.fillRect(-r+i*r/2,-r+j*r/2,r/2,r/2)}x.restore()}
      const g=at(k,0);if(p<2){x.fillStyle="#22c55e";x.beginPath();x.arc(g.x,g.y,road*(.62+.08*Math.sin(hint/9)),0,7);x.fill();x.strokeStyle="#fff";x.lineWidth=3;x.stroke()}
      const q=at(k,p);drawCar(x,q.x,q.y,q.ang,road*1.450,state.paint);
      if(p<2&&S0.length>1){x.fillStyle="#fff";x.strokeStyle="#1f2a4a";x.lineWidth=2;x.font=`700 ${road*.6}px Fredoka`;x.textAlign="center";x.textBaseline="middle";const bx=clamp(g.x-road*1.150,road*.5,w-road*.5),by=clamp(g.y-road*.7,road*.4,H-road*.4);x.beginPath();x.arc(bx,by,road*.42,0,7);x.fill();x.stroke();x.fillStyle="#1f2a4a";x.fillText(k+1,bx,by+1)}}}
  let raf=0;const anim=()=>{if(!c.isConnected||done)return;hint++;if(!drag&&p<2)draw();raf=requestAnimationFrame(anim)};anim();
  say(q.lead,intro,"Start at the green light.","Drive the car along the road.");
  function finishStroke(){p=0;k++;drag=false;sfxPop();if(k>=S0.length){done=true;draw();sfxRight();burst(st,c);setTimeout(step2,650)}else{say("Lift your finger. Now do the next part.");draw()}}
  function mv(pt){const u=[(pt[0]-F.ox)/F.s,(pt[1]-F.oy)/F.s],a=S0[k];if(a.len<8)return;const from=Math.floor(p),to=Math.min(a.length-1,from+16);let bi=from,bd=1e9;for(let i=from;i<=to;i++){const d=Math.hypot(a[i][0]-u[0],a[i][1]-u[1]);if(d<bd){bd=d;bi=i}}
    if(bd<15){p=Math.max(p,bi);wasOff=false;if(Math.random()<.25)tone([[110+p*1.500,0,.05,"sawtooth"]],.025)}else if(bd>24&&!wasOff){wasOff=true;off++;sfxWrong();if(off===2||off===5)say("Stay on the road.")}
    draw();if(p>=a.length-3)finishStroke()}
  c.addEventListener("pointerdown",e=>{e.preventDefault();if(done||k>=S0.length)return;const pt=evPt(c,e),g=at(k,p),d=Math.hypot(pt[0]-g.x,pt[1]-g.y);if(d<road*1.900){if(S0[k].len<8){finishStroke();return}drag=true;try{c.setPointerCapture(e.pointerId)}catch(_){}mv(pt)}else say("Start at the green light.")});
  c.addEventListener("pointermove",e=>{if(drag&&!done)mv(evPt(c,e))});["pointerup","pointercancel"].forEach(v=>c.addEventListener(v,()=>drag=false));
  /* step two: on his own, with only the lines (and a faint letter while it is new) */
  function step2(){if(!c.isConnected)return;const m=ist(key(q.sid,q.item)).m,ghost=m<.5;let ink=[],cur=null,tries=0;st.querySelector(".txt").innerHTML=`Now you write <b class="learn">${ch}</b>`;bindSay(st,()=>say("Now write it on your own."));say("Now write it on your own.");
    const c2=c.cloneNode();c.replaceWith(c2);const d=c2.width/w,y=c2.getContext("2d");y.scale(d,d);y.lineCap=y.lineJoin="round";
    const paint=()=>{y.clearRect(0,0,w,H);drawLines(y,F,w);if(ghost||tries)S0.forEach(a=>{tracePath(y,F,a);y.strokeStyle="rgba(75,84,104,"+(tries?.2:.13)+")";y.lineWidth=road*.6;y.stroke()});if(!ink.length)S0.forEach((a,i)=>{if(i)return;y.fillStyle="#22c55e";y.beginPath();y.arc(F.X(a[0][0]),F.Y(a[0][1]),road*.3,0,7);y.fill()});y.strokeStyle=state.paint;y.lineWidth=road*.42;ink.forEach(s=>{y.beginPath();s.forEach((p,i)=>i?y.lineTo(p[0],p[1]):y.moveTo(p[0],p[1]));if(s.length===1)y.lineTo(s[0][0]+.1,s[0][1]);y.stroke()})};paint();
    c2.addEventListener("pointerdown",e=>{e.preventDefault();cur=[evPt(c2,e)];ink.push(cur);try{c2.setPointerCapture(e.pointerId)}catch(_){}paint()});c2.addEventListener("pointermove",e=>{if(cur){cur.push(evPt(c2,e));paint()}});["pointerup","pointercancel"].forEach(v=>c2.addEventListener(v,()=>cur=null));
    foot.innerHTML=`<button class="bigbtn ghost sm" data-c>Clear</button><button class="bigbtn" data-d>Done</button>`;foot.querySelector("[data-c]").onclick=()=>{ink=[];paint()};
    foot.querySelector("[data-d]").onclick=()=>{if(!ink.length){say("Now write it on your own.");return}const sc=scoreInk(ink,S0,F);const ok=sc>=.69;
      if(ok){foot.innerHTML="";sfxRight();burst(st,c2);toast(st,"Beautiful!");questDo("write");state.padCount++;say("Beautiful letter!");complete(q,tries===0&&off<8,1700)}
      else if(tries++<1){sfxWrong();ink=[];paint();q.firstPick="shape";say("Good try.","Let's try that one again.")}
      else{foot.innerHTML="";questDo("write");say("You kept trying!");complete(q,false,1700)}}}}
/* 0..1: how much of the letter he covered and how little ink strayed. Position and size are forgiven. */
function scoreInk(ink,S0,F){const T=S0.flat(),I=[];ink.forEach(s=>{for(let i=0;i<s.length;i++){const a=s[i],b=s[i+1]||a,n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4));for(let j=0;j<n;j++)I.push([(a[0]+(b[0]-a[0])*j/n-F.ox)/F.s,(a[1]+(b[1]-a[1])*j/n-F.oy)/F.s])}});
  const box=P=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;P.forEach(p=>{a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])});return [a,b,c,d]};
  const test=P=>{const near=(p,Q,r)=>Q.some(q=>Math.abs(q[0]-p[0])<r&&Math.abs(q[1]-p[1])<r&&Math.hypot(q[0]-p[0],q[1]-p[1])<r);const cov=Math.min(...S0.map(a=>a.len<8?1:a.filter(p=>near(p,P,12)).length/a.length)),all=T.filter(p=>near(p,P,11)).length/T.length,pre=P.filter(p=>near(p,T,13)).length/P.length;return Math.min(all,pre,cov)};
  const t=box(T),b=box(I),tw=Math.max(12,t[2]-t[0]),th=Math.max(12,t[3]-t[1]),bw=Math.max(6,b[2]-b[0]),bh=Math.max(6,b[3]-b[1]);let best=test(I);
  if(bh>th*.4&&bh<th*1.700){const sx=clamp(tw/bw,.6,1.700),sy=th/bh;best=Math.max(best,test(I.map(p=>[t[0]+(p[0]-b[0])*sx+(tw-bw*sx)/2*(t[2]-t[0]<12?1:0),t[1]+(p[1]-b[1])*sy])))}return best}

/* ================= WRITE WITH SPACES ================= */
function measureSpaces(ink,nWords,unit){const iv=ink.filter(s=>s.length).map(s=>{const xs=s.map(p=>p[0]);return [Math.min(...xs)-2,Math.max(...xs)+2]}).sort((a,b)=>a[0]-b[0]);const m=[];iv.forEach(v=>{const l=m[m.length-1];if(l&&v[0]<=l[1]+1)l[1]=Math.max(l[1],v[1]);else m.push(v.slice())});
  const gaps=m.slice(1).map((v,i)=>({a:m[i][1],b:v[0],w:v[0]-m[i][1]}));const need=nWords-1,sorted=gaps.slice().sort((a,b)=>b.w-a.w),sp=sorted.slice(0,need),rest=sorted.slice(need);
  const minSp=sp.length===need?Math.min(...sp.map(g=>g.w)):0,maxLt=rest.length?rest[0].w:0;const big=unit*.42;
  let verdict="good";if(m.length<nWords||minSp<big)verdict="tight";else if(maxLt>=minSp*.8&&maxLt>=big)verdict="loose";
  return {verdict,spaces:sp.sort((a,b)=>a.a-b.a),letters:rest,total:m.length?m[m.length-1][1]-m[0][0]:0}}
function renderWriteWords(q,st){const words=q.text.split(" ");
  st.innerHTML=promptRow("Write these words")+`<div class="copyme">${words.map((w,i)=>`<span class="w">${esc(w)}</span>`).join(`<span class="g on">${pipBox("mini")}</span>`)}</div>`;const speak=()=>say(q.text,"Write the words. Leave a finger space between them.");bindSay(st,speak);say(q.lead,"Write the words. Leave a finger space between them.",q.text);
  const L0=q.text.replace(/ /g,"").length,room=Math.min(st.clientWidth-40,790)*.92/(L0*1.050+(words.length-1)*.9),unit=clamp(room,36,Math.min(100,innerHeight*.12)),H=Math.round(unit*3.300),{c,x,w}=padCanvas(st,H);const top=unit*.4,mid=top+unit,base=mid+unit;const F={Y:u=>top+(base-top)*u/100};let ink=[],cur=null,marks=null,tries=0,over=false;
  const lab=document.createElement("div");lab.className="reveal";st.appendChild(lab);const foot=document.createElement("div");foot.className="row padfoot";foot.innerHTML=`<button class="bigbtn ghost sm" data-c>Clear</button><button class="bigbtn" data-d>Check my spaces</button>`;st.appendChild(foot);
  const draw=()=>{x.clearRect(0,0,w,H);if(marks)marks.spaces.forEach(g=>{const good=g.w>=unit*.42&&marks.verdict!=="loose";x.fillStyle=good?"rgba(46,158,91,.28)":"rgba(214,69,69,.3)";const a=g.w<14?(g.a+g.b)/2-7:g.a,b=g.w<14?14:g.w;rr(x,a,top,b,base-top,7);x.fill()});if(marks&&marks.verdict==="loose")marks.letters.filter(g=>g.w>=unit*.42).forEach(g=>{x.fillStyle="rgba(224,138,0,.3)";rr(x,g.a,top,g.w,base-top,7);x.fill()});
    drawLines(x,F,w);x.strokeStyle="#1f2a4a";x.lineWidth=Math.max(5,H*.028);ink.forEach(s=>{x.beginPath();s.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));if(s.length===1)x.lineTo(s[0][0]+.1,s[0][1]);x.stroke()})};draw();
  c.addEventListener("pointerdown",e=>{e.preventDefault();if(over)return;marks=null;cur=[evPt(c,e)];ink.push(cur);try{c.setPointerCapture(e.pointerId)}catch(_){}draw()});c.addEventListener("pointermove",e=>{if(cur){cur.push(evPt(c,e));draw()}});["pointerup","pointercancel"].forEach(v=>c.addEventListener(v,()=>cur=null));
  foot.querySelector("[data-c]").onclick=()=>{ink=[];marks=null;lab.textContent="";draw()};
  foot.querySelector("[data-d]").onclick=()=>{if(over)return;const letters=q.text.replace(/ /g,"").length;marks=measureSpaces(ink,words.length,unit);if(ink.length<words.length||marks.total<unit*letters*.3){marks=null;speak();return}draw();
    if(marks.verdict==="good"){over=true;foot.innerHTML="";sfxRight();burst(st,c);toast(st,"Perfect spaces!");lab.textContent="Green shows your finger spaces.";questDo("write");state.padCount++;say("Perfect finger spaces!");complete(q,tries===0,2500)}
    else{tries++;sfxWrong();q.firstPick=marks.verdict==="tight"?"words too close":"letters too far apart";lab.textContent=marks.verdict==="tight"?"Red means too close. Leave room for Pip!":"Keep the letters in each word close together.";
      if(tries>=3){over=true;foot.innerHTML="";questDo("write");say("You worked hard on that!");complete(q,false,2300)}
      else say(marks.verdict==="tight"?"Those words are too close together. Leave a bigger space.":"Too many gaps! Keep the letters in a word close together.").then(()=>{if(!over&&c.isConnected){ink=[];marks=null;draw()}})}}}

/* ================= WRITING STUDIO ================= */
let studioTab="trace";
function renderStudio(){const tabs=[["trace","abc"],["tracecap","ABC"],["tracenum","123"],["writewords","Words"]];$("studioTabs").innerHTML=tabs.map(([i,n])=>`<button class="tab ${i===studioTab?"on":""}" data-t="${i}">${n}</button>`).join("");$("studioTabs").querySelectorAll("button").forEach(b=>b.onclick=()=>{studioTab=b.dataset.t;sfxTap();renderStudio()});
  const sk=SKILLMAP[studioTab];const list=studioTab==="writewords"?sk.items:sk.items.slice().sort();$("studioGrid").className="studio "+(studioTab==="writewords"?"wide":"");
  $("studioGrid").innerHTML=list.map(i=>{const m=ist(key(sk.id,i)).m;return `<button class="ltr ${m>=.5?"got":""}" data-i="${esc(i)}"><span>${esc(i)}</span>${m>=.5?"<i>★</i>":m>0?"<i class='part'>★</i>":""}</button>`}).join("");
  $("studioGrid").querySelectorAll("button").forEach(b=>b.onclick=()=>{sfxTap();startSession([{sid:sk.id,item:b.dataset.i}],"skill:"+sk.id)})}
function openStudio(){renderStudio();show("studio");say("Let's write letters!")}
