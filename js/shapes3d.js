"use strict";
/* ================= 3D BASICS ================= */
let webgl=null;function webglOK(){if(webgl!==null)return webgl;try{const c=document.createElement("canvas");webgl=!!(window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl")))}catch(e){webgl=false}return webgl}
let threeP=null;function loadThree(){if(window.THREE)return Promise.resolve();if(!threeP)threeP=new Promise((res,rej)=>{const s=document.createElement("script");s.src="vendor/three.min.js";s.onload=res;s.onerror=()=>{threeP=null;rej()};document.head.appendChild(s)});return threeP}
const partMode=p=>/face/.test(p)?"faces":/corner/.test(p)?"corners":"edges";
let labR=null; /* one renderer for every spinning shape, moved to wherever it's needed */
function labRenderer(){if(!labR){labR=new THREE.WebGLRenderer({antialias:true,alpha:true});labR.setPixelRatio(Math.min(2,devicePixelRatio||1));labR.outputEncoding=THREE.sRGBEncoding}return labR}

/* ================= SHAPES AS SEPARATE FACES ================= */
const SHAPE_COL={sphere:0xff7a59,cube:0x3b82f6,cylinder:0xf4b400,cone:0x8f6ae8,pyramid:0xff9a3c,prism:0x45a94f};
function buildShape(name){const g=new THREE.Group(),faces=[],corners=[],edges=[],col=SHAPE_COL[name];const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=c=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:.42,metalness:.02,side:THREE.DoubleSide});
  const add=(geo,flat)=>{const m=new THREE.Mesh(geo,mat(col));m.userData={flat,base:col};g.add(m);if(flat)faces.push(m);return m};
  const poly=pts=>{const geo=new THREE.BufferGeometry(),a=[];for(let i=1;i<pts.length-1;i++)a.push(...pts[0].toArray(),...pts[i].toArray(),...pts[i+1].toArray());geo.setAttribute("position",new THREE.Float32BufferAttribute(a,3));geo.computeVertexNormals();return add(geo,true)};
  const wire=(P,E)=>{P.forEach(p=>corners.push(p));E.forEach(([a,b])=>edges.push([P[a],P[b]]))};
  const box=(a,b,c)=>{const P=[V(-a,-b,-c),V(a,-b,-c),V(a,b,-c),V(-a,b,-c),V(-a,-b,c),V(a,-b,c),V(a,b,c),V(-a,b,c)];[[4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3],[0,1,5,4]].forEach(f=>poly(f.map(i=>P[i])));wire(P,[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])};
  if(name==="cube")box(1,1,1);
  if(name==="prism")box(1.450,.8,.8);
  if(name==="pyramid"){const P=[V(-1.150,-.85,-1.150),V(1.150,-.85,-1.150),V(1.150,-.85,1.150),V(-1.150,-.85,1.150),V(0,1.150,0)];[[3,2,4],[2,1,4],[1,0,4],[0,3,4],[0,1,2,3]].forEach(f=>poly(f.map(i=>P[i])));wire(P,[[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]])}
  const disc=(y,r,up)=>{const d=new THREE.CircleGeometry(r,48);d.rotateX(up?-Math.PI/2:Math.PI/2);d.translate(0,y,0);return add(d,true)},ring=(y,r)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(r,.022,8,64),new THREE.MeshBasicMaterial({color:0x1f2a4a,transparent:true,opacity:.45}));t.rotation.x=Math.PI/2;t.position.y=y;g.add(t)};
  if(name==="cylinder"){add(new THREE.CylinderGeometry(.95,.95,2,56,1,true),false);disc(1,.95,true);disc(-1,.95,false);ring(1,.95);ring(-1,.95)}
  if(name==="cone"){add(new THREE.ConeGeometry(1.100,2.200,56,1,true),false);disc(-1.100,1.100,false);ring(-1.100,1.100)}
  if(name==="sphere")add(new THREE.SphereGeometry(1.250,48,32),false);
  edges.forEach(([a,b])=>{const d=b.clone().sub(a),m=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,d.length(),8),new THREE.MeshBasicMaterial({color:0x1f2a4a,transparent:true,opacity:.45}));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());g.add(m)});
  return {g,faces,corners,edges}}

/* Puts a spinnable shape in `box`. mode: spin | faces | corners | edges. Tapping counts out loud. */
function mountShape(box,name,mode,o){o=o||{};if(!webglOK())return false;
  box.classList.add("on3d");box.innerHTML=`<div class="cnt3"><b>0</b></div>`;const cnt=box.querySelector(".cnt3");cnt.hidden=mode==="spin";
  loadThree().then(()=>{if(!box.isConnected)return;const R=labRenderer(),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,1,.1,50);cam.position.set(0,0,7.200);
    scene.add(new THREE.HemisphereLight(0xffffff,0xb9c7e8,.85));const sun=new THREE.DirectionalLight(0xffffff,.75);sun.position.set(3,5,6);scene.add(sun);
    const B=buildShape(name),piv=new THREE.Group();piv.add(B.g);piv.rotation.set(.42,-.55,0);scene.add(piv);const targets=[];let n=0;const HOT=[0xff5a3c,0xffc933,0x22b573,0x8f6ae8,0x00a6d6,0xe5487a,0xff9a3c,0x2563c9,0x9acd32,0xd64545,0x13a89e,0xf28ab2];
    if(mode==="corners")B.corners.forEach(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.17,20,14),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.3}));m.position.copy(p);B.g.add(m);targets.push(m)});
    if(mode==="edges")B.edges.forEach(([a,b])=>{const d=b.clone().sub(a),m=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,d.length(),12),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.3}));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());B.g.add(m);targets.push(m)});
    if(mode==="faces")targets.push(...B.faces);
    const el=R.domElement;box.insertBefore(el,cnt);const size=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;R.setSize(w,h,false);el.style.width="100%";el.style.height="100%";cam.aspect=w/h;cam.position.z=w<h?9:7.200;cam.updateProjectionMatrix()};size();
    let dragging=false,moved=0,lx=0,ly=0,vx=.006,vy=0,idle=0,raf=0;const q=new THREE.Quaternion(),X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0);
    const spin=(dx,dy)=>{q.setFromAxisAngle(Y,dx);piv.quaternion.premultiply(q);q.setFromAxisAngle(X,dy);piv.quaternion.premultiply(q)};
    const loop=()=>{if(!el.isConnected||el.parentNode!==box){scene.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()});return}raf=requestAnimationFrame(loop);if(!dragging){vx*=.95;vy*=.95;idle++;const auto=idle>40&&mode==="spin"&&!calm()?.008:0;if(Math.abs(vx)+Math.abs(vy)+auto<.0004&&idle%30)return;spin(vx+auto,vy)}R.render(scene,cam)};
    box.__render=()=>R.render(scene,cam);loop();
    const ray=new THREE.Raycaster();const down=e=>{e.preventDefault();dragging=true;moved=0;lx=e.clientX;ly=e.clientY;try{el.setPointerCapture(e.pointerId)}catch(_){}},mv=e=>{if(!dragging)return;const dx=e.clientX-lx,dy=e.clientY-ly;moved+=Math.abs(dx)+Math.abs(dy);lx=e.clientX;ly=e.clientY;vx=dx*.0085;vy=dy*.0085;spin(vx,vy);idle=0;R.render(scene,cam)};
    const up=e=>{if(!dragging)return;dragging=false;idle=0;if(moved>10)return;vx=vy=0;const r=el.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-((e.clientY-r.top)/r.height*2-1)},cam);const solid=ray.intersectObjects(B.g.children.filter(m=>m.geometry&&(m.userData.flat!==undefined||targets.includes(m))));let h=solid[0];if(!h)return;
      if(mode!=="faces"){h=solid.slice(0,2).find(x=>targets.includes(x.object))}if(!h)return;const m=h.object;if(mode==="spin"){sfxTap();return}
      if(!targets.includes(m)){sfxWrong();return}if(m.userData.hit){say("You already counted that one.");return}m.userData.hit=true;n++;m.material.color.set(HOT[(n-1)%HOT.length]).convertSRGBToLinear();if(mode!=="faces")m.scale.setScalar(mode==="corners"?1.350:1);cnt.querySelector("b").textContent=n;bump(cnt);sfxPop();R.render(scene,cam);
      say(NUMW[n],n===targets.length?[150,"That's all of them!"]:[]).then(()=>{if(n===targets.length&&o.onDone)o.onDone()})};
    el.onpointerdown=down;el.onpointermove=mv;el.onpointerup=up;el.onpointercancel=()=>dragging=false;
    if(mode==="faces"&&!targets.length)cnt.querySelector("b").textContent="0"}).catch(()=>{box.innerHTML=shapeSVG(name,170)});
  return true}

/* ================= SHAPE LAB ================= */
let labShape="cube",labMode="spin";
function openLab(){show("lab");renderLab();say("Welcome to the shape lab!","Spin the shape with your finger.")}
function renderLab(){$("labPick").innerHTML=SHAPES.map(s=>`<button class="${s===labShape?"on":""}" data-s="${s}" aria-label="${SHAPE_NAME[s]}">${shapeSVG(s,58)}</button>`).join("");$("labPick").querySelectorAll("button").forEach(b=>b.onclick=()=>{labShape=b.dataset.s;sfxTap();renderLab();say(`That's a ${SHAPE_NAME[labShape]}.`)});
  const has={faces:!["sphere"].includes(labShape),corners:["cube","prism","pyramid"].includes(labShape),edges:["cube","prism","pyramid"].includes(labShape)};if(labMode!=="spin"&&labMode!=="roll"&&!has[labMode])labMode="spin";
  $("labName").textContent=SHAPE_NAME[labShape];const M=[["spin","Spin"],["faces","Flat faces"],["corners","Corners"],["edges","Edges"],["roll","Roll or slide?"]];
  $("labModes").innerHTML=M.map(([i,n])=>`<button class="tab ${i===labMode?"on":""}" data-m="${i}" ${has[i]===false?"disabled":""}>${n}</button>`).join("");$("labModes").querySelectorAll("button").forEach(b=>b.onclick=()=>{labMode=b.dataset.m;sfxTap();renderLab();if(labMode==="roll")return;say({spin:"Spin the shape with your finger.",faces:"Tap each flat face to count it.",corners:"Tap each corner to count it.",edges:"Tap each edge to count it."}[labMode])});
  const old=$("labStage"),d=document.createElement("div");d.className="m3d big";d.id="labStage";old.replaceWith(d);if(labMode==="roll")rollDemo(d,labShape);else if(!mountShape(d,labShape,labMode))d.innerHTML=shapeSVG(labShape,220)}
function rollDemo(box,name){if(!webglOK()){box.innerHTML=shapeSVG(name,200);return}box.classList.add("on3d");box.innerHTML=`<div class="rollq"><button class="bigbtn sm" data-r="roll">It rolls</button><button class="bigbtn alt sm" data-r="slide">It slides</button></div>`;say("Will it roll, or will it slide?");
  loadThree().then(()=>{if(!box.isConnected)return;const R=labRenderer(),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,60);cam.position.set(0,2.600,13);cam.lookAt(0,.1,0);scene.add(new THREE.HemisphereLight(0xffffff,0xc9d4ee,.9));const sun=new THREE.DirectionalLight(0xffffff,.7);sun.position.set(3,8,6);scene.add(sun);
    const A=.36,ramp=new THREE.Mesh(new THREE.BoxGeometry(9.500,.3,3.400),new THREE.MeshStandardMaterial({color:new THREE.Color(0xe0b96a).convertSRGBToLinear(),roughness:.8}));ramp.rotation.z=-A;ramp.position.set(-.6,-.9,0);scene.add(ramp);const floor=new THREE.Mesh(new THREE.BoxGeometry(16,.3,5),new THREE.MeshStandardMaterial({color:new THREE.Color(0x7cc45c).convertSRGBToLinear(),roughness:.9}));floor.position.set(0,-2.900,0);scene.add(floor);
    const B=buildShape(name),holder=new THREE.Group(),spin=new THREE.Group();spin.add(B.g);holder.add(spin);scene.add(holder);const rolls=["sphere","cylinder","cone"].includes(name),r={sphere:1.250,cylinder:.95,cone:.72,cube:1,prism:.8,pyramid:.85}[name];if(name==="cylinder"||name==="cone")B.g.rotation.x=Math.PI/2;
    const place=d=>{const L=4.100,on=d<L*2,t=Math.min(d,L*2);let x=-.6-Math.cos(A)*L+Math.cos(A)*t+Math.sin(A)*(r+.15),y=-.9+Math.sin(A)*L-Math.sin(A)*t+Math.cos(A)*(r+.15);if(!on){x+=d-L*2;y=Math.max(-2.750+r,y-(d-L*2)*.6)}holder.position.set(x,Math.max(y,-2.750+r),0);holder.rotation.z=rolls?0:on?-A:-A*Math.max(0,1-(d-L*2)*1.500);if(rolls)spin.rotation.z=-d/r};place(.2);
    const el=R.domElement;box.insertBefore(el,box.firstChild);const w=box.clientWidth,h=box.clientHeight;R.setSize(w,h,false);el.style.width=el.style.height="100%";cam.aspect=w/h;cam.position.z=w<h*1.100?18:13;cam.updateProjectionMatrix();el.onpointerdown=el.onpointermove=el.onpointerup=null;R.render(scene,cam);box.__render=()=>R.render(scene,cam);
    box.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{const right=(b.dataset.r==="roll")===rolls;b.classList.add(right?"right":"wrong");right?sfxRight():sfxWrong();let d=.2,v=0,last=performance.now();const go=t=>{if(el.parentNode!==box)return;const dt=Math.min(.04,(t-last)/1000);last=t;v+=dt*(rolls?4.200:2);if(d>8.200)v*=rolls?.985:.9;d+=v*dt;place(d);R.render(scene,cam);if(d<13&&v>.08)requestAnimationFrame(go);else say(name==="cylinder"||name==="cone"?"It rolls and it slides!":rolls?"It rolls!":"It slides!")};requestAnimationFrame(go)})}).catch(()=>{})}
