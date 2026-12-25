"use strict";
/* ================= QUESTIONS ================= */
function distract(target,pool,n,prefer){const out=[];(prefer||[]).forEach(p=>{if(p!==target&&!out.includes(p)&&pool.includes(p)&&out.length<n)out.push(p)});shuffle(pool).forEach(p=>{if(p!==target&&!out.includes(p)&&out.length<n)out.push(p)});return out}
function confusables(l){return (CONFUSE[l]||"").split("").slice(0,1)}
const GEN={
 letters(item){const upper=Math.random()<0.5;const seen=ist(key("letters",item)).a>0;const mode=seen&&Math.random()<0.45?"match":"hear";
   const ds=distract(item,LETTER_ORDER,3,confusables(item));const show=l=>upper&&mode==="hear"?l.toUpperCase():l;
   if(mode==="match")return {type:"mc",txt:"Find the little letter that matches",say:"Find the little letter that matches the big letter "+item.toUpperCase()+".",visual:`<div class="word-xl" style="font-size:110px">${item.toUpperCase()}</div>`,cols:4,
     opts:shuffle([item,...ds]).map(l=>({v:l,h:`<span class="L">${l}</span>`,lab:l})),ans:item,after:`${item.toUpperCase()} and ${item} are the same letter.`,afterSay:`That's the letter ${item.toUpperCase()}.`};
   return {type:"mc",txt:"Tap the letter you hear",say:"Find the letter "+item.toUpperCase()+".",fallback:"Find the letter "+show(item),cols:4,
     opts:shuffle([item,...ds]).map(l=>({v:l,h:`<span class="L">${show(l)}</span>`,lab:l})),ans:item,after:"That's "+item.toUpperCase()+".",afterSay:`That's the letter ${item.toUpperCase()}.`}},
 sounds(item){const [w,e]=rnd(PICS[item].slice(0,ist(key("sounds",item)).m>0.6?3:2));const ds=distract(item,SOUND_LETTERS,2,confusables(item));
   return {type:"mc",txt:"What letter does it start with?",say:`${w}. What letter does ${w} start with?`,visual:`<div class="emoji-xl">${e}</div>`,cols:3,
     opts:shuffle([item,...ds]).map(l=>({v:l,h:`<span class="L">${l}</span>`,lab:l})),ans:item,after:`<b>${w[0]}</b>${w.slice(1)} starts with ${w[0]}.`,afterSay:`${w} starts with ${item.toUpperCase()}.`}},
 build(item){return {type:"build",word:item,emoji:WORDPIC[item]}},
 sightfind(item,sid){const sk=SKILLMAP[sid||"sightfind"];const fill=ist(key(sk.id,item)).a>=2&&Math.random()<0.5;
   const pool=SIGHT_WORDS.filter(w=>w.toLowerCase()!==item.toLowerCase());const ds=distract(item,pool,fill?2:3,sk.items);
   if(fill){const s=SIGHTMAP[item];const html=esc(s).replace("___",'<span class="blank"></span>');const full=s.replace("___",item);
     return {type:"mc",txt:"Which word fits?",say:full+" Which word is missing?",visual:`<div class="sentence">${html}</div>`,cols:3,opts:shuffle([item,...ds]).map(w=>({v:w,h:`<span class="W">${esc(w)}</span>`,lab:w})),ans:item,after:esc(full),afterSay:full}}
   return {type:"mc",txt:"Tap the word you hear",say:"Find the word, "+item+".",fallback:"Find the word: "+item,cols:2,opts:shuffle([item,...ds]).map(w=>({v:w,h:`<span class="W">${esc(w)}</span>`,lab:w})),ans:item,afterSay:item}},
 readword(item){return readWordQ(item,CVC.map(c=>c[0]))},
 truesilly(item){const t=TSMAP[item];return {type:"mc",txt:"Read it. Is it true or silly?",say:"Read the sentence. Is it true, or silly?",hint:item,visual:`<div class="sentence">${esc(item)}</div>`,cols:2,
   opts:[{v:"t",h:`<span class="E">👍</span><span class="cap">True</span>`,lab:"true"},{v:"f",h:`<span class="E">🤪</span><span class="cap">Silly</span>`,lab:"silly"}],ans:t?"t":"f",after:t?"That's true!":"That's silly!",afterSay:item+" "+(t?"That's true!":"That's silly!")}},
 stories(item){return {type:"story",story:STORYMAP[item]}},
 numbers(item){const n=+item;const pool=range(0,20).filter(x=>x!==n);const pref=[n+1,n-1,n+10,n-10,n===6?9:n===9?6:null,n>=11&&n<=19?(n%10)*10+1:null].filter(x=>x!=null&&x>=0&&x<=20);
   const ds=distract(n,pool,3,shuffle(pref));return {type:"mc",txt:"Tap the number you hear",say:"Find the number "+n+".",fallback:"Find the number "+n,cols:4,opts:shuffle([n,...ds]).map(x=>({v:String(x),h:`<span class="L">${x}</span>`,lab:String(x)})),ans:item,afterSay:`That's ${n}.`}},
 count(item){const n=+item;const em=rnd(OBJ);const ch=new Set([n]);const c=shuffle([n-2,n-1,n+1,n+2].filter(x=>x>=1&&x<=20));while(ch.size<3&&c.length)ch.add(c.shift());
   return {type:"mc",txt:"How many?",say:"Count them. How many are there?",visual:frames(n,em),cols:3,opts:[...ch].sort((a,b)=>a-b).map(x=>({v:String(x),h:`<span class="L">${x}</span>`,lab:String(x)})),ans:item,after:`There are ${n}.`,afterSay:`There are ${n}.`}},
 compare(item){const max=item.endsWith("10")?10:5;const more=item.startsWith("more");let a=1+Math.floor(Math.random()*max),b;do{b=1+Math.floor(Math.random()*max)}while(b===a||Math.abs(a-b)>4);
   const em=rnd(OBJ),em2=rnd(OBJ.filter(x=>x!==em));const right=more?(a>b?"A":"B"):(a<b?"A":"B");const word=more?"more":"fewer";
   return {type:"mc",txt:`Which has ${word}?`,say:`Which group has ${word}?`,cols:2,opts:[{v:"A",h:frames(a,em),lab:String(a)},{v:"B",h:frames(b,em2),lab:String(b)}],ans:right,after:`${Math.max(a,b)} is more than ${Math.min(a,b)}.`,afterSay:`${more?Math.max(a,b):Math.min(a,b)} is ${word}.`}},
 add(item){const [a,b]=item.split("+").map(Number);const s=a+b;const em=rnd(OBJ);const ch=new Set([s]);shuffle([s-1,s+1,s+2,s-2].filter(x=>x>=0&&x<=12)).forEach(x=>{if(ch.size<3)ch.add(x)});
   return {type:"mc",txt:`${a} + ${b} = ?`,say:`${a} plus ${b}. How many in all?`,visual:`<div class="groups"><div class="grp">${em.repeat(a)}</div><div class="eq">+</div><div class="grp">${em.repeat(b)}</div></div><div class="eq">${a} + ${b} = ?</div>`,cols:3,
     opts:[...ch].sort((x,y)=>x-y).map(x=>({v:String(x),h:`<span class="L">${x}</span>`,lab:String(x)})),ans:String(s),after:`${a} + ${b} = ${s}`,afterSay:`${a} plus ${b} equals ${s}.`}},
 sub(item){const [a,b]=item.split("-").map(Number);const d=a-b;const em=rnd(OBJ);const ch=new Set([d]);shuffle([d-1,d+1,d+2,a].filter(x=>x>=0&&x<=10)).forEach(x=>{if(ch.size<3)ch.add(x)});
   return {type:"mc",txt:`${a} − ${b} = ?`,say:`${a} take away ${b}. How many are left?`,visual:frames(a,em,a-b)+`<div class="eq">${a} − ${b} = ?</div>`,cols:3,
     opts:[...ch].sort((x,y)=>x-y).map(x=>({v:String(x),h:`<span class="L">${x}</span>`,lab:String(x)})),ans:String(d),after:`${a} − ${b} = ${d}`,afterSay:`${a} take away ${b} is ${d}.`}},
 shapename(item){const ds=distract(item,SHAPES,2);return {type:"mc",txt:"Tap the "+SHAPE_NAME[item],say:"Find the "+SHAPE_NAME[item]+".",cols:3,opts:shuffle([item,...ds]).map(s=>({v:s,h:shapeSVG(s,96),lab:s})),ans:item,after:"That's a "+SHAPE_NAME[item]+".",afterSay:"That's a "+SHAPE_NAME[item]+"."}},
 shapelike(item){const [w,e,s]=SHAPE_LIKE.find(x=>x[0]===item);const ds=distract(s,SHAPES,2);return {type:"mc",txt:`A ${w} is shaped like a…`,say:`A ${w} is shaped like which shape?`,visual:`<div class="emoji-xl">${e}</div>`,cols:3,
   opts:shuffle([s,...ds]).map(x=>({v:x,h:shapeSVG(x,90),lab:x})),ans:s,after:`A ${w} is like a <b>${SHAPE_NAME[s]}</b>.`,afterSay:`A ${w} is like a ${SHAPE_NAME[s]}.`}},
 shapefacts(item){const f=SHAPE_FACTS[item];if(f.num)return {type:"mc",txt:f.q,say:f.say,visual:shapeSVG("cube",130),cols:3,opts:f.choices.map(n=>({v:String(n),h:`<span class="L">${n}</span>`,lab:String(n)})),ans:String(f.num),after:"A cube has 6 faces: top, bottom, front, back, and 2 sides.",afterSay:"A cube has 6 faces."};
   const ds=shuffle(f.wrong).slice(0,2);return {type:"mc",txt:f.q,say:f.say,cols:3,opts:shuffle([f.ans,...ds]).map(s=>({v:s,h:shapeSVG(s,90)+`<span class="cap">${SHAPE_NAME[s]}</span>`,lab:s})),ans:f.ans,after:`The <b>${SHAPE_NAME[f.ans]}</b>!`,afterSay:"The "+SHAPE_NAME[f.ans]+"."}},
 spacepick(item){const words=item.split(" ");const jam=words.join("");let broke;do{const w=words.map(x=>x);const ix=words.findIndex(x=>x.replace(/\W/g,"").length>=3);const j=ix<0?0:ix;const ww=w[j];const cut=1+Math.floor(Math.random()*(ww.length-2));w[j]=ww.slice(0,cut)+" "+ww.slice(cut);broke=w.join(" ")}while(broke===item);
   return {type:"mc",txt:"Which one has finger spaces between words?",say:"Which one has a finger space between each word?",cols:1,opts:shuffle([["ok",item],["jam",jam],["broke",broke]]).map(([v,s])=>({v,h:`<span class="S">${esc(s)}</span>`,lab:v})),ans:"ok",after:"Spaces go between words, not inside them.",afterSay:"Spaces go between words, not inside them."}},
 neat(item){const far=item.split("").join("  ");const split=item.length>2?item.slice(0,1)+"    "+item.slice(1):item[0]+"    "+item.slice(1);
   return {type:"mc",txt:"Which word is written neatly?",say:"Letters in a word stay close together. Which word is written neatly?",cols:1,opts:shuffle([["ok",item],["far",far],["split",split]]).map(([v,s])=>({v,h:`<span class="S" style="font-size:40px">${esc(s)}</span>`,lab:v})),ans:"ok",after:"Letters in one word hold hands. Spaces go between words.",afterSay:"Letters in one word stay close together."}},
 spacefix(item){return {type:"spacefix",sentence:item}},
 digraphs(item){const [w,e]=rnd(DIGRAPH_PICS[item]);const ds=shuffle(DIGRAPHS.filter(d=>d!==item)).slice(0,2);
   return {type:"mc",txt:"Which sound does it start with?",say:`${w}. What sound does ${w} start with?`,visual:`<div class="emoji-xl">${e}</div>`,cols:3,
     opts:shuffle([item,...ds]).map(l=>({v:l,h:`<span class="L">${l}</span>`,lab:l})),ans:item,after:`<b>${item}</b>${w.slice(2)} starts with ${item}.`,afterSay:`${w} starts with ${SPELL[item]}.`}},
 blends(item){return {type:"build",word:item,emoji:WORDPIC[item]}},
 magice(item){return {type:"build",word:item,emoji:WORDPIC[item]}},
 readword2(item){return readWordQ(item,LONGWORDS.map(c=>c[0]))},
 readq(item){const [id,t,qq,o]=READQMAP[item];return {type:"mc",txt:"Read it. Then answer.",say:qq,hint:t,visual:`<div class="passage">${esc(t)}</div><div class="askq">${esc(qq)}</div>`,cols:1,
   opts:shuffle(o.map((x,i)=>[i===0?"ok":"no"+i,x])).map(([v,x])=>({v,h:`<span class="W" style="font-size:28px">${esc(x)}</span>`,lab:x})),ans:"ok",after:esc(o[0]),afterSay:o[0]}},
 missing(item){const m=item.match(/^(\d+)\+\?=(\d+)$/);const a=+m[1],c=+m[2],b=c-a;const em=rnd(OBJ);const ch=new Set([b]);shuffle([b-1,b+1,b+2,c].filter(x=>x>=0&&x<=10)).forEach(x=>{if(ch.size<3)ch.add(x)});
   return {type:"mc",txt:`${a} + ? = ${c}`,say:`${a} plus what makes ${c}?`,visual:`<div class="groups"><div class="grp">${em.repeat(a)}</div><div class="eq">+</div><div class="qbox">?</div></div><div class="eq">${a} + <span class="qb">?</span> = ${c}</div>`,cols:3,
     opts:[...ch].sort((x,y)=>x-y).map(x=>({v:String(x),h:`<span class="L">${x}</span>`,lab:String(x)})),ans:String(b),after:`${a} + ${b} = ${c}`,afterSay:`${a} plus ${b} makes ${c}.`}},
 add20(item){const [a,b]=item.split("+").map(Number);const s2=a+b;const em=rnd(OBJ);const ch=new Set([s2]);shuffle([s2-1,s2+1,s2+2,s2-2,s2+10].filter(x=>x>=0&&x<=30)).forEach(x=>{if(ch.size<3)ch.add(x)});
   return {type:"mc",txt:`${a} + ${b} = ?`,say:`${a} plus ${b}. How many in all?`,visual:`<div class="groups">${frames(a,em,null,true)}<div class="eq">+</div>${frames(b,em,null,true)}</div><div class="eq">${a} + ${b} = ?</div>`,cols:3,
     opts:[...ch].sort((x,y)=>x-y).map(x=>({v:String(x),h:`<span class="L">${x}</span>`,lab:String(x)})),ans:String(s2),after:`${a} + ${b} = ${s2}`,afterSay:`${a} plus ${b} equals ${s2}.`}},
 sub20(item){const [a,b]=item.split("-").map(Number);const d=a-b;const em=rnd(OBJ);const ch=new Set([d]);shuffle([d-1,d+1,d+2,d+10].filter(x=>x>=0&&x<=20)).forEach(x=>{if(ch.size<3)ch.add(x)});
   return {type:"mc",txt:`${a} − ${b} = ?`,say:`${a} take away ${b}. How many are left?`,visual:frames(a,em,a-b,true)+`<div class="eq">${a} − ${b} = ?</div>`,cols:3,
     opts:[...ch].sort((x,y)=>x-y).map(x=>({v:String(x),h:`<span class="L">${x}</span>`,lab:String(x)})),ans:String(d),after:`${a} − ${b} = ${d}`,afterSay:`${a} take away ${b} is ${d}.`}},
 tensones(item){const n=+item,t=Math.floor(n/10),o=n%10;const ch=new Set([n]);[o>0&&o*10+t!==n?o*10+t:null,n+10,n-10,n+1].filter(x=>x!=null&&x>0&&x<100).forEach(x=>{if(ch.size<3)ch.add(x)});
   const tw=`${t} ${t===1?"ten":"tens"} and ${o} ${o===1?"one":"ones"}`;
   return {type:"mc",txt:"How many blocks?",say:"How many blocks in all? Count the tens, then the ones.",visual:tensOnes(n),cols:3,
     opts:[...ch].sort((x,y)=>x-y).map(x=>({v:String(x),h:`<span class="L">${x}</span>`,lab:String(x)})),ans:item,after:`${tw} = ${n}`,afterSay:`${tw} make ${n}.`}},
 shapeparts(item){const [sh,part,n,choices]=SHAPE_PARTS[item];const nm=SHAPE_NAME[sh];const one=part.replace(/s$/,"");
   return {type:"mc",txt:`How many ${part} does a ${nm} have?`,say:`How many ${part} does a ${nm} have?`,visual:shapeSVG(sh,130),cols:3,
     opts:choices.map(c=>({v:String(c),h:`<span class="L">${c}</span>`,lab:String(c)})),ans:String(n),after:`A ${nm} has ${n} ${n===1?one:part}.`,afterSay:n===0?`A ${nm} has no ${part}.`:`A ${nm} has ${n} ${n===1?one:part}.`}},
 shaperiddle(item){const ds=distract(item,SHAPES,2);return {type:"mc",txt:"Shape riddle",say:SHAPE_RIDDLES[item],visual:`<div class="passage">${esc(SHAPE_RIDDLES[item])}</div>`,cols:3,
   opts:shuffle([item,...ds]).map(x=>({v:x,h:shapeSVG(x,84)+`<span class="cap">${SHAPE_NAME[x]}</span>`,lab:x})),ans:item,after:`I am a <b>${SHAPE_NAME[item]}</b>!`,afterSay:`I am a ${SHAPE_NAME[item]}!`}},
 capitals(item){const lower=item[0].toLowerCase()+item.slice(1);const noP=item.slice(0,-1);const ws=item.split(" ");const lw=ws[ws.length-1];ws[ws.length-1]=lw[0].toUpperCase()+lw.slice(1);const mid=ws.join(" ");
   const wrong=shuffle([["low",lower],["nop",noP],["mid",mid]].filter(w=>w[1]!==item)).slice(0,2);
   return {type:"mc",txt:"Which one is written the right way?",say:"Which sentence starts with a capital letter and ends with a period?",cols:1,
     opts:shuffle([["ok",item],...wrong]).map(([v,x])=>({v,h:`<span class="S">${esc(x)}</span>`,lab:v})),ans:"ok",after:"Capital letter at the start, period at the end.",afterSay:"A sentence starts with a capital letter and ends with a period."}},
 buildsent(item){return {type:"wordbuild",sentence:item}}
};
function readWordQ(item,poolWords){const share=w=>[...new Set(w)].filter(c=>item.includes(c)).length;const pool=poolWords.filter(w=>w!==item);
  const near=shuffle(pool).sort((a,b)=>share(b)-share(a)).slice(0,2);
  return {type:"mc",txt:"Read the word. Tap its picture.",say:"Read the word. Then tap its picture.",noAutoWord:true,hint:item,visual:`<div class="word-xl">${item}</div>`,cols:3,
    opts:shuffle([item,...near]).map(w=>({v:w,h:`<span class="E">${WORDPIC[w]}</span>`,lab:w})),ans:item,after:`That says <b>${item}</b>.`,afterSay:item}}
function wordPick(item,poolWords){const share=w=>[...w].filter((c,i)=>item[i]===c).length;const near=shuffle(poolWords.filter(w=>w!==item)).sort((a,b)=>share(b)-share(a)).slice(0,2);
  return {type:"mc",txt:"Which word goes with the picture?",say:"Which word goes with the picture?",visual:`<div class="emoji-xl">${WORDPIC[item]}</div>`,cols:3,
    opts:shuffle([item,...near]).map(w=>({v:w,h:`<span class="W">${w}</span>`,lab:w})),ans:item,afterSay:item}}
const GEN_DIAG={build:i=>wordPick(i,CVC.map(c=>c[0])),blends:i=>wordPick(i,BLENDS.map(c=>c[0])),magice:i=>wordPick(i,MAGICE.map(c=>c[0]))};

["sightfind2","sightfind3","sightfind4","sightfind5"].forEach(s=>GEN[s]=i=>GEN.sightfind(i,s));
const numOpts=(list)=>[...list].sort((x,y)=>x-y).map(x=>({v:String(x),h:`<span class="L">${x}</span>`,lab:String(x)}));
Object.assign(GEN,{
 lsound(item){const same={c:"kq",k:"cq",x:"k",s:"z",i:"e",e:"i"};const ds=distract(item,LETTER_ORDER.filter(l=>l!=="q"&&!(same[item]||"").includes(l)),2,ist(key("lsound",item)).m>0.5?confusables(item):[]);
   return {type:"mc",txt:"Which letter makes this sound?",say:["Which letter makes this sound?",PH(item),300,PH(item)],again:[PH(item),350,PH(item)],visual:`<button class="ear" data-ear aria-label="Hear the sound"><svg viewBox="0 0 64 64" width="84"><path d="M10 24h12l16-13v42L22 40H10z" fill="#fff"/><path d="M45 22q8 10 0 20M52 15q14 17 0 34" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg></button>`,cols:3,
     opts:shuffle([item,...ds]).map(l=>({v:l,h:`<span class="L">${l}</span>`,lab:l})),ans:item,after:`<b>${item}</b> as in ${LETTER_WORD[item][0]} ${LETTER_WORD[item][1]}`,afterSay:[`The letter ${item.toUpperCase()} says`,PH(item),"Like in",LETTER_WORD[item][0]]}},
 rhyme(item){const fam=Object.keys(RHYMES).find(f=>RHYMES[f].includes(item));const ans=rnd(RHYMES[fam].filter(w=>w!==item));const others=shuffle(Object.keys(RHYMES).filter(f=>f!==fam&&f[0]!==fam[0])).slice(0,2).map(f=>rnd(RHYMES[f]));
   const opts=shuffle([ans,...others]).map(w=>({v:w,h:`<span class="E">${WORDPIC[w]}</span>`,lab:w}));
   return {type:"mc",txt:`What rhymes with <b>${item}</b>?`,rawTxt:true,say:[`What rhymes with ${item}?`],tour:true,visual:`<div class="emoji-xl">${WORDPIC[item]}</div>`,cols:3,opts,ans,
     after:`${item[0]}<b>${item.slice(1)}</b> · ${ans[0]}<b>${ans.slice(1)}</b>`,afterSay:[item,150,ans,"They end the same way."]}},
 order(item){const n=+item,a=n+3;const ch=new Set([a]);shuffle([a+1,a-3,a+2,a-1].filter(x=>x>=1&&x<=22)).forEach(x=>{if(ch.size<3)ch.add(x)});
   return {type:"mc",txt:"What number comes next?",say:[NUMW[n],NUMW[n+1],NUMW[n+2],200,"What number comes next?"],visual:`<div class="train">${[n,n+1,n+2].map(x=>`<span>${x}</span>`).join("")}<span class="q">?</span></div>`,cols:3,opts:numOpts(ch),ans:String(a),after:`${n}, ${n+1}, ${n+2}, <b>${a}</b>`,afterSay:[NUMW[n],NUMW[n+1],NUMW[n+2],NUMW[a]]}},
 pattern(item){const set=shuffle(["🔴","🔵","🟡","🟢","🟣"]).slice(0,3),map={A:set[0],B:set[1],C:set[2]};const u=item.split(""),len=u.length*2+Math.floor(Math.random()*u.length)+(u.length<4?1:0);const seq=Array.from({length:len},(_,i)=>map[u[i%u.length]]),ans=map[u[len%u.length]];const uniq=[...new Set(u)].map(c=>map[c]);if(uniq.length<3)uniq.push(set[2]);
   return {type:"mc",txt:"What comes next?",say:"What comes next in the pattern?",visual:`<div class="patt">${seq.map(e=>`<span>${e}</span>`).join("")}<span class="q">?</span></div>`,cols:3,opts:shuffle(uniq).map(e=>({v:e,h:`<span class="E">${e}</span>`,lab:e})),ans,after:seq.slice(-u.length).join(" ")+" <b>"+ans+"</b>"}},
 trace(item){return {type:"trace",ch:item,set:"trace"}},tracecap(item){return {type:"trace",ch:item,set:"tracecap"}},tracenum(item){return {type:"trace",ch:item,set:"tracenum"}},
 writewords(item){return {type:"writewords",text:item}}
});
/* sound dots under a word he is reading */
function soundWord(w,big){return `<div class="sndword ${big?"big":""}">${soundsOf(w).map(t=>`<button class="snd${t.s?"":" silent"}" data-s="${t.s||""}" aria-label="sound ${t.g}"><span>${t.g}</span><i></i></button>`).join("")}</div>`}
function bindSounds(root,after){root.querySelectorAll(".snd").forEach(b=>b.addEventListener("click",()=>{b.classList.add("lit");setTimeout(()=>b.classList.remove("lit"),500);b.dataset.done="1";const s=b.dataset.s;if(s)say(s).then(ok=>after&&after(b,ok));else{sfxTap();after&&after(b,true)}}))}
/* what to say when he picks a wrong answer: name the thing he picked, so the miss teaches something */
function pickedLine(q,o){const s=q.sid,v=o.v;
  if(["letters","lsound","sounds"].includes(s)&&/^[a-z]$/.test(v))return s==="letters"?["That one is",LN(v)]:[`The letter ${v.toUpperCase()} says`,PH(v)];
  if(s.startsWith("sightfind"))return ["That says",v];
  if(["readword","readword2","rhyme","build","blends","magice"].includes(s))return ["That one is",v];
  if(s==="digraphs")return [`${SPELL[v]} says`,PH(v)];
  if(/^\d+$/.test(v)&&+v<=20)return ["That one is",NUMW[+v]];
  if(SHAPE_NAME[v])return [`That's a ${SHAPE_NAME[v]}.`];
  return []}

/* ================= TEACHING ================= */
/* Each lesson shows first, then lets him do it, and calls done(). */
function lesson(st,title,html){st.innerHTML=`<div class="lesson"><div class="ribbon">${title}</div><div class="lbody">${html}</div><button class="bigbtn lgo" disabled>I'm ready!</button></div>`;return {body:st.querySelector(".lbody"),go:st.querySelector(".lgo")}}
function openGo(L,done){let used=false;const f=()=>{if(L.go.disabled){L.go.disabled=false;L.go.classList.add("pulse")}L.go.onclick=()=>{if(used)return;used=true;stopVoice();sfxPop();done()}};return f}
function teachLetter(st,l,done,names){const [w,e]=LETTER_WORD[l]||PICS[l][0];const L=lesson(st,"New letter",`<div class="aa"><span>${l.toUpperCase()}</span><span>${l}</span></div><button class="lpic" data-w><span class="E">${e}</span><b>${hlFirst(w,l)}</b></button>`);const open=openGo(L,done);
  const run=()=>say(names?`That's the letter ${l.toUpperCase()}.`:"Here's a new sound.",()=>bump(L.body.querySelector(".aa")),`The letter ${l.toUpperCase()} says`,PH(l),350,PH(l),"Like in",()=>bump(L.body.querySelector(".lpic")),w,"Say it with me.",PH(l)).then(open);
  L.body.querySelector(".aa").onclick=()=>say(PH(l));L.body.querySelector("[data-w]").onclick=()=>say(w);run();setTimeout(open,9000)}
const hlFirst=(w,l)=>{const i=w.indexOf(l);return i<0?esc(w):esc(w.slice(0,i))+`<em>${l}</em>`+esc(w.slice(i+l.length))};
function bump(el){if(!el||calm())return;el.animate([{transform:"scale(1)"},{transform:"scale(1.14)"},{transform:"scale(1)"}],{duration:420,easing:"ease-out"})}
function teachSight(st,w,done,sid){const ls=w.split("");const L=lesson(st,"New word",`<div class="sightbig">${ls.map(c=>`<span>${esc(c)}</span>`).join("")}</div><div class="find" hidden></div>`);const spans=[...L.body.querySelectorAll(".sightbig span")];const box=L.body.querySelector(".find");
  L.go.hidden=true;let shown=false;const practice=()=>{if(shown)return;shown=true;const sk=SKILLMAP[sid];const ds=distract(w,sk.items.filter(x=>x.toLowerCase()!==w.toLowerCase()),2);box.hidden=false;let left=2;
    const deal=()=>{box.innerHTML=shuffle([w,...ds]).map(x=>`<button class="opt"><span class="W">${esc(x)}</span></button>`).join("");[...box.children].forEach(b=>b.onclick=()=>{if(b.textContent===w){b.classList.add("right");sfxRight();left--;if(left){say(w).then(()=>setTimeout(()=>{deal();say("Now you find it.",w)},150))}else say(rnd(PRAISE)).then(()=>setTimeout(done,250))}else{b.classList.add("wrong");sfxWrong();say("That says",b.textContent,"This word is",w)}})};deal();say("Now you find it.",w)};
  L.body.querySelector(".sightbig").onclick=()=>say(w);
  say("Here's a new word.","This word is",w,250,...ls.flatMap((c,i)=>[()=>{spans.forEach((x,j)=>x.classList.toggle("lit",j===i));sfxTap()},/[a-z]/i.test(c)?LN(c):100]),()=>spans.forEach(x=>x.classList.add("lit")),w,"Say it with me.",400,w).then(ok=>{if(ok!==false)practice()});setTimeout(practice,14000)}
function teachWord(st,w,done,kind){const L=lesson(st,kind==="magice"?"Magic E":"Sound it out",`${soundWord(w,true)}<button class="blend" disabled>Blend it!</button><div class="lpic ghost"><span class="E">${WORDPIC[w]}</span></div>`);const open=openGo(L,done),blend=L.body.querySelector(".blend"),snds=[...L.body.querySelectorAll(".snd")],row=L.body.querySelector(".sndword"),pic=L.body.querySelector(".lpic");
  const ready=()=>{if(snds.every(b=>b.dataset.done||b.classList.contains("silent"))){blend.disabled=false;blend.classList.add("pulse")}};bindSounds(L.body,ready);
  blend.onclick=()=>{row.classList.add("close");pic.classList.remove("ghost");const f=soundsOf(w).filter(t=>t.s).map(t=>t.s);say(...f,200,w).then(open);setTimeout(open,5000)};
  const v={cake:"A",game:"A",bike:"I",kite:"I",five:"I",nine:"I",rose:"O",bone:"O",home:"O",nose:"O"}[w];
  say(kind==="magice"&&v?`Magic E! It makes the ${v} say its name.`:kind==="blends"?"Two sounds, side by side.":"Listen to the sounds.",...snds.flatMap(b=>[()=>{snds.forEach(x=>x.classList.remove("lit"));b.classList.add("lit")},b.dataset.s||200]),()=>snds.forEach(x=>x.classList.remove("lit")),"Tap each sound. Then blend it!").then(ready);
  setTimeout(()=>{blend.disabled=false},12000)}
function teachDigraph(st,d,done){const [w,e]=DIGRAPH_PICS[d][0];const L=lesson(st,"Two letters, one sound",`<div class="digra"><span>${d[0]}</span><span>${d[1]}</span></div><button class="lpic"><span class="E">${e}</span><b><em>${d}</em>${w.slice(2)}</b></button>`);const open=openGo(L,done);L.body.querySelector(".lpic").onclick=()=>say(w);L.body.querySelector(".digra").onclick=()=>say(PH(d));
  say("Two letters, one sound.",()=>L.body.querySelector(".digra").classList.add("join"),300,`${SPELL[d]} says`,PH(d),350,PH(d),"Like in",w,"Say it with me.",PH(d)).then(open);setTimeout(open,11000)}
function teachCount(st,item,done,sid){let a=0,b=0,op="";if(/\+\?=/.test(item)){const m=item.match(/^(\d+)\+\?=(\d+)$/);a=+m[1];b=+m[2]-a;op="miss"}else if(item.includes("+")){[a,b]=item.split("+").map(Number);op="+"}else if(item.includes("-")){[a,b]=item.split("-").map(Number);op="-"}else a=+item;
  const em=rnd(OBJ),tot=op==="-"?a:a+b,need=op==="-"?a-b:tot;const eq=op==="+"?`${a} + ${b} = `:op==="-"?`${a} − ${b} = `:op==="miss"?`${a} + ? = ${a+b}`:"";
  const L=lesson(st,"Count it",`<div class="cnt ${tot>10?"many":""}">${Array.from({length:tot},(_,i)=>`<button class="cobj ${op==="-"&&i>=need?"gone":""} ${(op==="+"||op==="miss")&&i>=a?"grpb":""}"><span>${em}</span><i></i></button>`).join("")}</div><div class="eq">${eq}<b class="ceq">${op==="miss"||!op?"":"?"}</b></div>`);const open=openGo(L,done);let n=0;const start=op==="miss"?a:0,ceq=L.body.querySelector(".ceq");
  if(need===0)setTimeout(open,2500);
  L.body.querySelectorAll(".cobj").forEach((o,i)=>{if(op==="miss"&&i<a){o.classList.add("on");o.querySelector("i").textContent=i+1;return}o.onclick=()=>{if(o.classList.contains("on")||o.classList.contains("gone"))return;n++;const c=op==="miss"?start+n:n;o.classList.add("on");o.querySelector("i").textContent=c;if(op!=="miss")ceq.textContent=n;sfxPop();
      const last=op==="miss"?c===a+b:n===need;say(NUMW[c]||String(c)).then(ok=>{if(last){const q=GEN[sid](item);say(q.afterSay).then(open)}});if(last){if(op==="miss")ceq.innerHTML=`&nbsp; so ? = ${b}`;setTimeout(open,4500)}}});
  say("Tap each one to count it.");setTimeout(open,30000)}
function teachSpaces(st,text,done){const ws=text.split(" ");const L=lesson(st,"Finger spaces",`<div class="spc">${ws.map((w,i)=>`<span class="w c${i%2}">${esc(w)}</span>`).join('<span class="g"></span>')}</div>`);const open=openGo(L,done),gs=[...L.body.querySelectorAll(".g")],wd=[...L.body.querySelectorAll(".w")];
  const pip=i=>()=>{gs[i].classList.add("on");gs[i].innerHTML=pipBox("mini");sfxPop()};
  say("Words need a finger space between them.",300,...ws.flatMap((w,i)=>[()=>bump(wd[i]),w.replace(/[^\w']/g,""),...(i<gs.length?[pip(i),350]:[])]),"Watch Pip. A space goes after each word.").then(open);setTimeout(open,12000)}
function teachShape(st,item,done,sid){const sh=sid==="shapeparts"?SHAPE_PARTS[item][0]:item,part=sid==="shapeparts"?SHAPE_PARTS[item][1]:null;const L=lesson(st,SHAPE_NAME[sh],`<div class="m3d"></div>`);const open=openGo(L,done);const ok=mountShape(L.body.querySelector(".m3d"),sh,part?partMode(part):"spin",{onDone:open});if(!ok)L.body.innerHTML=shapeSVG(sh,190);
  say(`That's a ${SHAPE_NAME[sh]}.`,"Spin the shape with your finger.").then(open);setTimeout(open,6000)}
function teachRhyme(st,w,done){const fam=Object.keys(RHYMES).find(f=>RHYMES[f].includes(w)),w2=RHYMES[fam].find(x=>x!==w);const L=lesson(st,"Rhyme time",`<div class="rhy">${[w,w2].map(x=>`<button class="lpic"><span class="E">${WORDPIC[x]}</span><b>${x.slice(0,x.length-fam.length)}<em>${fam}</em></b></button>`).join("")}</div>`);const open=openGo(L,done);const bs=[...L.body.querySelectorAll(".lpic")];bs[0].onclick=()=>say(w);bs[1].onclick=()=>say(w2);
  say(()=>bump(bs[0]),w,200,()=>bump(bs[1]),w2,"is a rhyme! They sound the same at the end.",w,w2).then(open);setTimeout(open,9000)}
const TEACH={letters:(s,i,d)=>teachLetter(s,i,d,true),lsound:(s,i,d)=>teachLetter(s,i,d),sounds:(s,i,d)=>teachLetter(s,i,d),digraphs:teachDigraph,rhyme:teachRhyme,
 build:(s,i,d)=>teachWord(s,i,d),readword:(s,i,d)=>teachWord(s,i,d),readword2:(s,i,d)=>teachWord(s,i,d,MAGICE.some(m=>m[0]===i)?"magice":BLENDS.some(m=>m[0]===i)?"blends":""),blends:(s,i,d)=>teachWord(s,i,d,"blends"),magice:(s,i,d)=>teachWord(s,i,d,"magice"),
 count:(s,i,d)=>teachCount(s,i,d,"count"),add:(s,i,d)=>teachCount(s,i,d,"add"),sub:(s,i,d)=>teachCount(s,i,d,"sub"),missing:(s,i,d)=>teachCount(s,i,d,"missing"),
 spacepick:teachSpaces,spacefix:teachSpaces,shapename:(s,i,d)=>teachShape(s,i,d,"shapename"),shapeparts:(s,i,d)=>teachShape(s,i,d,"shapeparts")};
["sightfind","sightfind2","sightfind3","sightfind4","sightfind5"].forEach(k=>TEACH[k]=(s,i,d)=>teachSight(s,i,d,k));
/* one lesson per kind for easy families, one per item for the rest */
const TEACH_ONCE=new Set(["count","add","sub","missing","spacepick","spacefix","rhyme","shapename"]);
