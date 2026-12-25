"use strict";
$("quitBtn").onclick=()=>{sfxTap();goHome()};$("shelfBtn").onclick=()=>{sfxTap();stopVoice();openLibrary()};$("toGarage").onclick=()=>{sfxTap();openGarage()};
if(!webglOK())$("toGarage").hidden=true;
document.addEventListener("dblclick",e=>e.preventDefault(),{passive:false});document.addEventListener("visibilitychange",()=>{if(document.hidden){stopVoice();if(RACE&&current!=="play")RACE.quit(false)}});
renderHome();updateSyncNote();initRemote();prefetchSkill(null);
