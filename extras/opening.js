/* 台北建築島 1+3 真3D開場 v75（2026-12-22 立勛核准上傳）
   全螢幕 overlay：外太空地球→淡水河飛行（船/橋）→四島升起階梯小人→夜市燈火101→標題致敬。
   three.min.js lazy-load（開場才載）；開始旅程後 dispose renderer/場景、移除 overlay、停音樂，
   不影響島本體效能與點擊。四風格與島 styles.js 同步（localStorage taipei-style / ?style=）。
   音樂 WebAudio 全新合成、預設關、點按才出聲、無人聲。prefers-reduced-motion 直達標題。
   ?noopening=1 可略過開場；?ot=秒&ofreeze=1 供驗收定格。 */
(function(){
"use strict";
var params=new URLSearchParams(location.search);
if(params.has("noopening"))return;
var css=document.createElement("style");
css.textContent=[
'#tpOpening{position:fixed;inset:0;z-index:100000;background:#02040c;overflow:hidden;font-family:"PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif}',
'#tpOpening *{box-sizing:border-box}',
'#tpOpenCanvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
'#tpOpenFlash{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#fff8e0,#ffd34d 55%,#ff9d3c);opacity:0;pointer-events:none;z-index:5}',
'#tpOpenLoading{position:absolute;inset:0;z-index:50;background:#02040c;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;transition:opacity .6s;text-align:center;padding:20px}',
'#tpOpenLoading.done{opacity:0;pointer-events:none}',
'#tpOpenLoading .zh{font-size:26px;font-weight:900;letter-spacing:.3em;text-indent:.3em}',
'#tpOpenLoading .en{font-size:14px;letter-spacing:.28em;color:#bcd8ff}',
'#tpOpenLoading .bar{width:min(70vw,320px);height:8px;border-radius:99px;background:#ffffff2a;overflow:hidden}',
'#tpOpenLoading .bar i{display:block;height:100%;width:40%;border-radius:99px;background:#ffd34d;animation:tpLd 1.1s ease-in-out infinite alternate}',
'@keyframes tpLd{from{transform:translateX(-60%)}to{transform:translateX(220%)}}',
'#tpOpenEnterNow{margin-top:10px;background:#ffffff22;color:#fff;border:1.5px solid #ffffff88;border-radius:999px;padding:11px 22px;font-size:15px;font-weight:800;cursor:pointer;min-height:46px;line-height:1.25;font-family:inherit}',
'#tpOpenEnterNow .en{display:block;font-size:12px;color:#d6e7ff;font-weight:700}',
'#tpOpening .hudbtn{position:absolute;z-index:20;background:#0b1a2e99;color:#fff;border:1.5px solid #ffffff77;border-radius:999px;padding:9px 16px;font-size:15px;font-weight:800;cursor:pointer;min-height:46px;backdrop-filter:blur(4px);line-height:1.25;font-family:inherit}',
'#tpOpening .hudbtn .en{display:block;font-size:12px;color:#d6e7ff;font-weight:700;letter-spacing:.06em}',
'#tpOpening .hudbtn:active{transform:scale(.96)}',
'#tpOpenSkip{right:calc(12px + env(safe-area-inset-right));top:calc(12px + env(safe-area-inset-top))}',
'#tpOpenMusic{left:calc(12px + env(safe-area-inset-left));top:calc(12px + env(safe-area-inset-top))}',
'#tpOpenStyle{left:calc(12px + env(safe-area-inset-left));top:calc(72px + env(safe-area-inset-top))}',
'#tpOpenStage{position:absolute;left:0;right:0;bottom:calc(34px + env(safe-area-inset-bottom));z-index:15;text-align:center;pointer-events:none;color:#fff;padding:0 16px;transition:opacity .4s}',
'#tpOpenStageZh{font-size:clamp(26px,6.5vw,44px);font-weight:900;letter-spacing:.32em;text-indent:.32em;text-shadow:0 0 24px #1d5f9c,0 2px 10px #000}',
'#tpOpenStageEn{margin-top:6px;font-size:14px;font-weight:800;letter-spacing:.34em;text-indent:.34em;color:#ffe9a8;text-shadow:0 1px 6px #000}',
'#tpOpenProg{position:absolute;left:calc(14px + env(safe-area-inset-left));right:calc(14px + env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));height:6px;border-radius:99px;background:#ffffff33;z-index:15;overflow:hidden}',
'#tpOpenProgFill{display:block;height:100%;width:0;background:linear-gradient(90deg,#6db9ff,#ffd34d,#ff7a59);border-radius:99px}',
'#tpOpenTitle{position:absolute;inset:0;z-index:18;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px;opacity:0;pointer-events:none;transition:opacity .8s;background:radial-gradient(circle at 50% 52%,transparent 26%,rgba(2,4,16,.55) 92%)}',
'#tpOpenTitle.show{opacity:1;pointer-events:auto}',
'#tpOpenTitle .zh{font-size:clamp(40px,10vw,76px);font-weight:900;letter-spacing:.16em;text-indent:.16em;color:#fff;text-shadow:0 0 34px #ffd34d,0 3px 12px #000}',
'#tpOpenTitle .en{margin-top:10px;font-size:15px;font-weight:800;letter-spacing:.34em;text-indent:.34em;color:#ffe9a8;text-shadow:0 1px 6px #000}',
'#tpOpenTitle .tribute{margin-top:20px;max-width:560px;font-size:13px;line-height:1.9;color:#ffffffee;text-shadow:0 1px 6px #000;background:rgba(8,18,38,.45);border:1px solid #ffffff33;border-radius:16px;padding:12px 18px}',
'#tpOpenTitle .tribute a{color:#ffd34d}',
'#tpOpenTitle .row{margin-top:24px;display:flex;gap:14px;flex-wrap:wrap;justify-content:center}',
'#tpOpening .bigbtn{border:none;border-radius:999px;padding:15px 30px;font-size:19px;font-weight:900;cursor:pointer;min-height:58px;line-height:1.25;font-family:inherit}',
'#tpOpening .bigbtn .en{display:block;font-size:13px;letter-spacing:.12em;margin-top:2px}',
'#tpOpenStart{background:#ffd34d;color:#231a02;box-shadow:0 0 34px #ffd34d88}',
'#tpOpenReplay{background:#ffffff22;color:#fff;border:1.5px solid #ffffff88;backdrop-filter:blur(4px)}'
].join("\n");
document.head.appendChild(css);
var ov=document.createElement("div");
ov.id="tpOpening";
ov.setAttribute("role","dialog");
ov.setAttribute("aria-label","台北建築島開場 Taipei Architecture Island opening");
ov.innerHTML=
'<canvas id="tpOpenCanvas" aria-label="台北建築島開場真3D Taipei Architecture Island true 3D opening"></canvas>'+
'<div id="tpOpenFlash"></div>'+
'<div id="tpOpenLoading"><div class="zh">載入中</div><div class="bar"><i></i></div>'+
'<div class="en">LOADING TRUE 3D TAIPEI…</div>'+
'<button id="tpOpenEnterNow" type="button">直接進島<span class="en">Enter the Island</span></button></div>'+
'<button class="hudbtn" id="tpOpenMusic" type="button">🔇 開啟音樂<span class="en">Music On</span></button>'+
'<button class="hudbtn" id="tpOpenStyle" type="button">🎨 日式原版<span class="en">Style: Japanese</span></button>'+
'<button class="hudbtn" id="tpOpenSkip" type="button">跳過 ⏭<span class="en">Skip</span></button>'+
'<div id="tpOpenStage"><div id="tpOpenStageZh">外太空</div><div id="tpOpenStageEn">OUTER SPACE</div></div>'+
'<div id="tpOpenProg"><i id="tpOpenProgFill"></i></div>'+
'<div id="tpOpenTitle">'+
'<div class="zh">台北建築島</div>'+
'<div class="en">TAIPEI ARCHITECTURE ISLAND</div>'+
'<p class="tribute">向 Puma 的 HEART 政策島 致敬。本頁為獨立建築導覽創作，靈感來源來自Puma的HEART政策島的二創，非官方、未獲授權或背書；互動語彙受其啟發，內容與觀點為本頁自製。<br><a href="https://puma.taipei" target="_blank" rel="noopener">puma.taipei</a></p>'+
'<div class="row">'+
'<button class="bigbtn" id="tpOpenStart" type="button">開始旅程<span class="en">Start the Journey</span></button>'+
'<button class="bigbtn" id="tpOpenReplay" type="button">↻ 重播<span class="en">Replay</span></button>'+
'</div></div>';
document.body.appendChild(ov);
document.body.classList.add("tp-opening-on");
var dismissed=false;
function dismissBeforeInit(){
 if(dismissed)return;dismissed=true;
 if(ov.parentNode)ov.parentNode.removeChild(ov);
 document.body.classList.remove("tp-opening-on");
 window.__tpOpening={closed:true,loading:true};
 var tries=0;
 (function tryEnter(){
  var btns=document.querySelectorAll("#root button"),found=false;
  for(var i=0;i<btns.length;i++){if(btns[i].textContent.indexOf("開始散步")>=0){btns[i].click();found=true;break;}}
  if(!found&&tries++<20)setTimeout(tryEnter,400);
 })();
}
document.getElementById("tpOpenEnterNow").addEventListener("click",dismissBeforeInit);
window.__tpOpening={closed:false,loading:true,close:dismissBeforeInit};
var s=document.createElement("script");
s.src="extras/three.min.js?v=75";
s.onload=function(){if(!dismissed&&document.getElementById("tpOpening"))initOpening();};
s.onerror=function(){
 var ld=document.getElementById("tpOpenLoading");
 if(ld){ld.querySelector(".zh").textContent="開場載入失敗";
  ld.querySelector(".en").textContent="OPENING FAILED TO LOAD — ENTER THE ISLAND BELOW";}
};
document.head.appendChild(s);
function initOpening(){

(function(){
"use strict";
var DUR=20.5;
var params=new URLSearchParams(location.search);
var reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var freeze=params.has("ofreeze");
var T=params.has("ot")?parseFloat(params.get("ot")):0;
if(reduced&&!params.has("ot"))T=19.2;
var playing=!freeze&&!reduced;

var canvas=document.getElementById("tpOpenCanvas");
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
var scene=new THREE.Scene();
scene.background=new THREE.Color(0x02040c);
scene.fog=new THREE.FogExp2(0x02040c,0.0016);
var camera=new THREE.PerspectiveCamera(58,1,0.1,600);
function resize(){var w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?66:55;camera.updateProjectionMatrix();}
addEventListener("resize",resize);resize();
var _onResize=resize;

var hemi=new THREE.HemisphereLight(0xbfe0ff,0x3a5a3a,0.85);scene.add(hemi);
var sun=new THREE.DirectionalLight(0xffe3b3,2.2);sun.position.set(40,60,30);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-70;sun.shadow.camera.right=70;sun.shadow.camera.top=70;sun.shadow.camera.bottom=-90;sun.shadow.camera.far=220;
scene.add(sun);scene.add(sun.target);
var nightGlow=new THREE.PointLight(0xffa64d,0,90,1.4);nightGlow.position.set(0,9,-80);scene.add(nightGlow);

/* ---------- palette / styles ---------- */
var PALETTES=[
 {name:"日式原版",en:"Japanese",water:0x2e7fa8,ground:0x7fae6d,mount:0x4a7a5e,islandTop:0x8fbf74,islandSide:0x9a7a55,roof:0xb5523c,wall:0xf3e6cf,accent:0x2e6f8e,deck:0xd8d3c8},
 {name:"積木",en:"Blocks",water:0x1668dc,ground:0x37b24d,mount:0x2f9e44,islandTop:0x51cf66,islandSide:0xf08c00,roof:0xe03131,wall:0xffe066,accent:0x1971c2,deck:0xf1f3f5},
 {name:"玩具",en:"Toy",water:0x22b8cf,ground:0x94d82d,mount:0x66a80f,islandTop:0xb2f2bb,islandSide:0xff922b,roof:0xf76707,wall:0xfff3bf,accent:0xe8590c,deck:0xffe8cc},
 {name:"可愛",en:"Cute",water:0x8fd8f2,ground:0xb8e6c9,mount:0x9fd8b4,islandTop:0xd3f9d8,islandSide:0xf6c6a5,roof:0xffa8c5,wall:0xfff0f6,accent:0xff8fab,deck:0xffe3ec}
];
var STYLE_NAMES=["japanese","block","toy","cute"];
var styleIdx=(function(){var q=params.get("style");
 if(q&&STYLE_NAMES.indexOf(q)>=0)return STYLE_NAMES.indexOf(q);
 if(q&&/^[0-3]$/.test(q))return parseInt(q);
 try{var s=localStorage.getItem("taipei-style");if(s&&STYLE_NAMES.indexOf(s)>=0)return STYLE_NAMES.indexOf(s);}catch(e){}
 return 0;})();
var roleMats=[];
function mat(role,opts){var m=new THREE.MeshStandardMaterial(Object.assign({color:PALETTES[styleIdx][role],roughness:.75,metalness:.05},opts||{}));roleMats.push({m:m,role:role});return m;}
function std(color,opts){return new THREE.MeshStandardMaterial(Object.assign({color:color,roughness:.75,metalness:.05},opts||{}));}
function applyStyle(i){styleIdx=i;var p=PALETTES[i];roleMats.forEach(function(r){r.m.color.setHex(p[r.role]);});
 document.getElementById("tpOpenStyle").innerHTML="🎨 "+p.name+'<span class="en">Style: '+p.en+"</span>";
 /* sync island styles.js state (localStorage + buttons + body dataset) */
 var name=STYLE_NAMES[i];
 try{localStorage.setItem("taipei-style",name);}catch(e){}
 document.body.dataset.style=name;window.__taiStyle=name;
 var btn=document.querySelector('#styleBtns button[data-style="'+name+'"]');
 if(btn&&btn.getAttribute("aria-pressed")!=="true")btn.click();
 else if(!btn&&document.readyState==="loading"){
  document.addEventListener("DOMContentLoaded",function(){
   var b2=document.querySelector('#styleBtns button[data-style="'+STYLE_NAMES[styleIdx]+'"]');
   if(b2&&b2.getAttribute("aria-pressed")!=="true")b2.click();});}}

/* ---------- canvas textures ---------- */
function ctex(w,h,draw){var cv=document.createElement("canvas");cv.width=w;cv.height=h;draw(cv.getContext("2d"),w,h);
 var t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t;}
var windowTex=ctex(128,256,function(g,w,h){g.fillStyle="#000";g.fillRect(0,0,w,h);
 for(var y=10;y<h-14;y+=22)for(var x=10;x<w-14;x+=22){g.fillStyle=Math.random()<.72?"#ffd98a":"#33475e";g.fillRect(x,y,13,15);}});
function signTex(zh,en,bg){return ctex(512,160,function(g,w,h){g.fillStyle=bg;g.fillRect(0,0,w,h);
 g.strokeStyle="#ffd34d";g.lineWidth=8;g.strokeRect(8,8,w-16,h-16);g.textAlign="center";
 g.fillStyle="#fff";g.font="900 62px 'PingFang TC','Noto Sans TC',sans-serif";g.fillText(zh,w/2,78);
 g.fillStyle="#ffe9a8";g.font="800 34px sans-serif";g.fillText(en,w/2,130);});}
function bubbleSprite(text,en){var tex=ctex(512,256,function(g,w,h){g.fillStyle="rgba(255,255,255,.96)";
 g.beginPath();var r=54;g.moveTo(30+r,18);g.lineTo(w-30-r,18);g.quadraticCurveTo(w-30,18,w-30,18+r);
 g.lineTo(w-30,168-r);g.quadraticCurveTo(w-30,168,w-30-r,168);g.lineTo(300,168);g.lineTo(256,224);g.lineTo(216,168);
 g.lineTo(30+r,168);g.quadraticCurveTo(30,168,30,168-r);g.lineTo(30,18+r);g.quadraticCurveTo(30,18,30+r,18);g.fill();
 g.textAlign="center";g.fillStyle="#173a5e";g.font="900 56px 'PingFang TC','Noto Sans TC',sans-serif";g.fillText(text,w/2,92);
 g.fillStyle="#b5523c";g.font="800 36px sans-serif";g.fillText(en,w/2,146);});
 var s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));s.scale.set(7,3.5,1);return s;}
function numSprite(n,color){var tex=ctex(192,192,function(g){g.fillStyle=color;g.beginPath();g.arc(96,96,80,0,7);g.fill();
 g.lineWidth=10;g.strokeStyle="#fff";g.stroke();g.fillStyle="#fff";g.textAlign="center";g.font="900 96px sans-serif";g.fillText(n,96,132);});
 var s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));s.scale.set(2.6,2.6,1);return s;}

/* ---------- helpers ---------- */
var _geoCache={};
function _cachedGeo(key,make){if(!_geoCache[key])_geoCache[key]=make();return _geoCache[key];}
function box(w,h,d,m,x,y,z,parent){var o=new THREE.Mesh(_cachedGeo("b"+w+"_"+h+"_"+d,function(){return new THREE.BoxGeometry(w,h,d);}),m);o.position.set(x||0,y||0,z||0);
 o.castShadow=true;o.receiveShadow=true;(parent||scene).add(o);return o;}
function cyl(rt,rb,h,m,x,y,z,parent,seg){var o=new THREE.Mesh(_cachedGeo("c"+rt+"_"+rb+"_"+h+"_"+(seg||20),function(){return new THREE.CylinderGeometry(rt,rb,h,seg||20);}),m);
 o.position.set(x||0,y||0,z||0);o.castShadow=true;o.receiveShadow=true;(parent||scene).add(o);return o;}
function sph(r,m,x,y,z,parent){var o=new THREE.Mesh(_cachedGeo("s"+r,function(){return new THREE.SphereGeometry(r,16,12);}),m);o.position.set(x||0,y||0,z||0);
 o.castShadow=true;(parent||scene).add(o);return o;}
function clamp01(v){return Math.max(0,Math.min(1,v));}
function ss(a,b,t){var x=clamp01((t-a)/(b-a));return x*x*(3-2*x);}
function lerp(a,b,x){return a+(b-a)*x;}
var rngState=7;function rnd(){rngState=(rngState*16807)%2147483647;return rngState/2147483647;}
/* ---- perf: merge static parts (vertex colors) + InstancedMesh for repeats ---- */
var _vcMat=null;
function _mat4(x,y,z,rx,ry,rz,sx,sy,sz){var m=new THREE.Matrix4();
 m.compose(new THREE.Vector3(x||0,y||0,z||0),
  new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),
  new THREE.Vector3(sx==null?1:sx,sy==null?1:sy,sz==null?1:sz));return m;}
function mergeParts(parts,parent,material){
 var pos=[],nor=[],uv=[],col=[],useCol=!material;
 parts.forEach(function(p){var g=p.geo.index?p.geo.toNonIndexed():p.geo.clone();
  if(p.m)g.applyMatrix4(p.m);
  var pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv;
  var c=p.color!=null?new THREE.Color(p.color):null;
  for(var i=0;i<pa.count;i++){pos.push(pa.getX(i),pa.getY(i),pa.getZ(i));
   nor.push(na.getX(i),na.getY(i),na.getZ(i));
   uv.push(ua?ua.getX(i):0,ua?ua.getY(i):0);
   if(useCol)col.push(c?c.r:1,c?c.g:1,c?c.b:1);}});
 var geo=new THREE.BufferGeometry();
 geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));
 geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
 if(useCol)geo.setAttribute("color",new THREE.Float32BufferAttribute(col,3));
 if(!_vcMat)_vcMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:.05});
 var mesh=new THREE.Mesh(geo,material||_vcMat);
 mesh.castShadow=true;mesh.receiveShadow=true;(parent||scene).add(mesh);return mesh;}
function instanced(geo,material,mats,parent,colors){
 var im=new THREE.InstancedMesh(geo,material,mats.length);
 mats.forEach(function(m,i){im.setMatrixAt(i,m);if(colors)im.setColorAt(i,new THREE.Color(colors[i]));});
 im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;
 im.castShadow=true;im.receiveShadow=true;(parent||scene).add(im);return im;}
var _unitBox=null,_unitCyl=null,_unitSph=null;
function unitBox(){if(!_unitBox)_unitBox=new THREE.BoxGeometry(1,1,1);return _unitBox;}
function unitCyl(){if(!_unitCyl)_unitCyl=new THREE.CylinderGeometry(1,1,1,10);return _unitCyl;}
function unitSph(){if(!_unitSph)_unitSph=new THREE.SphereGeometry(1,14,10);return _unitSph;}

/* ================= EARTH (phase 1) ================= */
var earthG=new THREE.Group();earthG.position.set(0,120,0);scene.add(earthG);
var earthTex=ctex(1024,512,function(g,w,h){
 var grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,"#1b5fae");grad.addColorStop(.5,"#2a86c8");grad.addColorStop(1,"#174f92");
 g.fillStyle=grad;g.fillRect(0,0,w,h);
 function blob(cx,cy,r,col){g.fillStyle=col;for(var i=0;i<26;i++){var a=rnd()*6.28,d=rnd()*r;
   g.beginPath();g.ellipse(cx+Math.cos(a)*d*1.5,cy+Math.sin(a)*d*.72,r*(.28+rnd()*.4),r*(.2+rnd()*.3),rnd()*3,0,7);g.fill();}}
 blob(700,150,95,"#4d9a52");blob(760,210,55,"#c2a15c");blob(640,120,60,"#5da65e"); /* Asia-ish */
 blob(210,150,80,"#57a05a");blob(280,300,52,"#4d9a52");blob(470,190,62,"#c8a860");blob(520,110,55,"#6db06a");blob(850,360,48,"#c2a15c");
 g.fillStyle="rgba(255,255,255,.92)";g.fillRect(0,0,w,26);g.fillRect(0,h-34,w,34);});
var earth=new THREE.Mesh(new THREE.SphereGeometry(14,64,48),
 new THREE.MeshStandardMaterial({map:earthTex,roughness:.55,metalness:.08}));
earth.rotation.y=-2.15;earthG.add(earth);
var cloudTex=ctex(1024,512,function(g,w,h){g.clearRect(0,0,w,h);g.fillStyle="rgba(255,255,255,.75)";
 for(var i=0;i<260;i++){g.beginPath();g.ellipse(rnd()*w,rnd()*h,10+rnd()*30,4+rnd()*8,rnd()*.6-.3,0,7);g.fill();}});
var clouds=new THREE.Mesh(new THREE.SphereGeometry(14.35,48,36),
 new THREE.MeshStandardMaterial({map:cloudTex,transparent:true,opacity:.48,depthWrite:false,roughness:1}));
earthG.add(clouds);
var atmo=new THREE.Mesh(new THREE.SphereGeometry(15.6,48,36),new THREE.ShaderMaterial({
 vertexShader:"varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:"varying vec3 vN;void main(){float i=pow(0.72-dot(vN,vec3(0.,0.,1.)),2.6);gl_FragColor=vec4(0.35,0.65,1.0,1.0)*i*1.6;}",
 blending:THREE.AdditiveBlending,side:THREE.BackSide,transparent:true,depthWrite:false}));
earthG.add(atmo);
/* Taiwan marker on the side facing camera at end of phase 1 */
var twDir=new THREE.Vector3(0.34,0.22,0.91).normalize();
var twMark=sph(0.55,new THREE.MeshBasicMaterial({color:0xffd34d}),twDir.x*14.1,twDir.y*14.1,twDir.z*14.1,earthG);
var twRing=new THREE.Mesh(new THREE.RingGeometry(0.9,1.15,40),new THREE.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:.9,side:THREE.DoubleSide}));
twRing.position.copy(twDir.clone().multiplyScalar(14.25));twRing.lookAt(twDir.clone().multiplyScalar(30));earthG.add(twRing);
var twLabel=bubbleSprite("台灣・台北","TAIWAN · TAIPEI");twLabel.scale.set(7,3.5,1);
twLabel.position.copy(twDir.clone().multiplyScalar(17.5)).add(new THREE.Vector3(5.5,4.5,0));earthG.add(twLabel);
/* stars */
function makeStars(n,rMin,rMax,yBase){var pos=new Float32Array(n*3);
 for(var i=0;i<n;i++){var a=rnd()*6.283,e=Math.asin(rnd()*2-1),r=rMin+rnd()*(rMax-rMin);
  pos[i*3]=Math.cos(a)*Math.cos(e)*r;pos[i*3+1]=yBase+Math.abs(Math.sin(e))*r*.7;pos[i*3+2]=Math.sin(a)*Math.cos(e)*r;}
 var geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
 var m=new THREE.PointsMaterial({color:0xffffff,size:1.15,sizeAttenuation:false,transparent:true,opacity:.95});
 var p=new THREE.Points(geo,m);scene.add(p);return p;}
var starsSpace=makeStars(900,90,240,120);
var starsNight=makeStars(700,150,260,10);starsNight.material.opacity=0;

/* ================= WORLD (phases 2-5) ================= */
var world=new THREE.Group();scene.add(world);
function riverX(z){return Math.sin(z*0.045)*5.5;}
/* ground + water */
var ground=new THREE.Mesh(new THREE.PlaneGeometry(240,300),mat("ground",{roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.set(0,-0.25,-30);ground.receiveShadow=true;world.add(ground);
var waterTex=ctex(256,256,function(g,w,h){g.fillStyle="#ffffff";g.fillRect(0,0,w,h);g.strokeStyle="rgba(0,40,80,.35)";g.lineWidth=3;
 for(var i=0;i<40;i++){g.beginPath();var y=rnd()*h;g.moveTo(0,y);
  for(var x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.08+i)*4);g.stroke();}});
waterTex.wrapS=waterTex.wrapT=THREE.RepeatWrapping;waterTex.repeat.set(3,26);
var waterMat=mat("water",{roughness:.16,metalness:.55,map:waterTex});
var water=new THREE.Mesh(new THREE.PlaneGeometry(17,190,1,60),waterMat);
water.rotation.x=-Math.PI/2;water.position.set(0,0,-8);water.receiveShadow=true;world.add(water);
/* bend water plane to river curve */
(function(){var p=water.geometry.attributes.position;
 for(var i=0;i<p.count;i++){var y=p.getY(i);var z=-8-y;p.setX(i,p.getX(i)+riverX(z));}
 water.geometry.computeVertexNormals();})();
/* golden river line */
var riverPts=[];for(var z=66;z>=-64;z-=4)riverPts.push(new THREE.Vector3(riverX(z),0.22,z));
var goldLine=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(riverPts),120,0.17,8),
 new THREE.MeshStandardMaterial({color:0xffc93c,emissive:0xffa500,emissiveIntensity:0,roughness:.3}));
world.add(goldLine);
/* banks + mountains + trees */
var mountMat=mat("mount",{roughness:1,flatShading:true});
var _mountMats=[];
for(var i=0;i<26;i++){var side=i%2?1:-1,mz=64-i*6.4,mx=side*((mz<-34?42:24)+rnd()*24);
 var mh=9+rnd()*15,mr=9+rnd()*9;
 _mountMats.push(_mat4(mx,mh/2-0.4,mz,0,rnd()*3,0,mr,mh,mr));}
instanced(new THREE.ConeGeometry(1,1,7),mountMat,_mountMats,world);
var trunkM=std(0x7a5230),leafM=std(0x3e8e4f,{flatShading:true});
var _trunkMats=[],_leafMats=[];
for(var i=0;i<70;i++){var tz=62-rnd()*128,tx=riverX(tz)+(rnd()<.5?-1:1)*(10.5+rnd()*9);
 _trunkMats.push(_mat4(tx,0.55,tz,0,0,0,0.17,1.1,0.17));
 var lr=0.95+rnd()*0.7;
 _leafMats.push(_mat4(tx,1.9+rnd()*0.5,tz,rnd(),rnd()*3,0,lr,lr,lr));}
var _trunks=instanced(unitCyl(),trunkM,_trunkMats,world);_trunks.castShadow=false;
instanced(new THREE.IcosahedronGeometry(1,0),leafM,_leafMats,world);

/* ---------- bridges ---------- */
var bridgeLights=[];var _lampPts=[];
function bridgeLamp(x,y,z,parent,onAt){
 parent.updateMatrix();
 var v=new THREE.Vector3(x,y,z).applyMatrix4(parent.matrix);
 _lampPts.push({x:v.x,y:v.y,z:v.z,onAt:onAt});}
function finalizeBridgeLamps(){
 var buckets={};
 _lampPts.forEach(function(p){var k=Math.round(p.onAt*2)/2;(buckets[k]=buckets[k]||[]).push(p);});
 Object.keys(buckets).forEach(function(k){var pts=buckets[k];
  var m=new THREE.MeshStandardMaterial({color:0xfff2cc,emissive:0xffc93c,emissiveIntensity:0});
  var im=instanced(unitSph(),m,pts.map(function(p){return _mat4(p.x,p.y,p.z,0,0,0,0.22,0.22,0.22);}),world);
  im.castShadow=false;im.receiveShadow=false;
  bridgeLights.push({m:m,onAt:parseFloat(k)});});}
/* Danjiang Bridge: single pylon + cable stays, z=18 */
var danjiang=new THREE.Group();danjiang.position.set(riverX(18),0,18);world.add(danjiang);
(function(){var deckM=mat("deck"),pylonM=std(0xf2f0ea);
 box(46,0.9,4.4,deckM,0,7,0,danjiang);
 var pylon=cyl(0.55,1.15,26,pylonM,6.5,13,0,danjiang,10);pylon.rotation.z=0.06;
 var cableParts=[];
 for(var i=1;i<=7;i++){[-1,1].forEach(function(s){
   var top=new THREE.Vector3(5.1,25.4-i*1.5,0),bot=new THREE.Vector3(s*i*3.1,7.4,0);
   var len=top.distanceTo(bot);
   var q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),bot.clone().sub(top).normalize());
   var mm=new THREE.Matrix4().compose(top.clone().add(bot).multiplyScalar(0.5),q,new THREE.Vector3(0.05,len,0.05));
   cableParts.push({geo:unitCyl(),m:mm,color:0xffffff});});}
 var cables=mergeParts(cableParts,danjiang);cables.castShadow=false;
 for(var i=-7;i<=7;i++)bridgeLamp(i*3,7.9,2.0,danjiang,6.1+Math.abs(i)*0.09);
 bridgeLamp(6.5,26.6,0,danjiang,6.0);})();
/* Mingzhi (Meiji) Bridge: arch bridge, z=-28 */
var mingzhi=new THREE.Group();mingzhi.position.set(riverX(-28),0,-28);world.add(mingzhi);
(function(){var deckM=mat("deck"),archM=std(0xe8e2d4);
 box(40,0.9,4.2,deckM,0,6,0,mingzhi);
 var hangerParts=[];
 [-1.7,1.7].forEach(function(zo){
  var arch=new THREE.Mesh(new THREE.TorusGeometry(11,0.55,10,40,Math.PI),archM);
  arch.position.set(0,0.4,zo);arch.scale.y=0.52;arch.castShadow=true;mingzhi.add(arch);
  for(var i=-4;i<=4;i++){var ax=i*2.5,ay=0.4+Math.sqrt(Math.max(0,121-ax*ax))*0.52;
   if(ay<5.6)hangerParts.push({geo:unitCyl(),m:_mat4(ax,(6+ay)/2,zo,0,0,0,0.16,6-ay,0.16),color:0xe8e2d4});}});
 var hangers=mergeParts(hangerParts,mingzhi);hangers.castShadow=false;
 [-14,14].forEach(function(x){box(2.4,6,4.6,archM,x,3,0,mingzhi);});
 for(var i=-6;i<=6;i++)bridgeLamp(i*3,6.9,1.9,mingzhi,9.1+Math.abs(i)*0.09);})();
finalizeBridgeLamps();

/* ---------- ships (true hulls) ---------- */
function hull(len,wid,dep,color){var shape=new THREE.Shape();
 shape.moveTo(-len/2,0);shape.lineTo(len/2-1.6,0);shape.quadraticCurveTo(len/2,0.2,len/2,dep*0.75);
 shape.lineTo(len/2-0.9,dep);shape.lineTo(-len/2+0.7,dep);shape.quadraticCurveTo(-len/2,dep*0.5,-len/2,0);
 var geo=new THREE.ExtrudeGeometry(shape,{depth:wid,bevelEnabled:true,bevelThickness:.25,bevelSize:.25,bevelSegments:2});
 geo.translate(0,0,-wid/2);var m=new THREE.Mesh(geo,std(color,{roughness:.6}));
 m.castShadow=true;m.receiveShadow=true;return m;}
function sailShip(hullColor,sailColor,battenColor){var g=new THREE.Group();
 g.add(hull(11,3.2,1.7,hullColor));
 box(3.4,1.5,2.6,std(0x8a5a33),-3.4,2.3,0,g);            /* stern cabin */
 box(9.6,0.25,2.9,std(0xc9a06a),0,1.82,0,g);             /* deck */
 [[2.6,7.6],[-0.6,9.2]].forEach(function(ms){
  cyl(0.13,0.17,ms[1],std(0x6b4423),ms[0],1.8+ms[1]/2,0,g,8);
  var sShape=new THREE.Shape();var sw=ms[1]*0.54,sh=ms[1]*0.74;
  sShape.moveTo(-sw/2,-sh/2);sShape.lineTo(sw/2,-sh/2);sShape.lineTo(sw*0.3,sh/2);sShape.lineTo(-sw*0.42,sh/2);sShape.closePath();
  var sail=new THREE.Mesh(new THREE.ExtrudeGeometry(sShape,{depth:0.14,bevelEnabled:false}),std(sailColor,{roughness:.9}));
  sail.rotation.y=Math.PI/2;sail.position.set(ms[0]-ms[1]*0.2,2.2+ms[1]*0.4,0);sail.castShadow=true;g.add(sail);
  var batParts=[];
  for(var b=0;b<5;b++){batParts.push({geo:unitBox(),m:_mat4(ms[0]-ms[1]*0.2,2.2+ms[1]*0.4+(b-2)*ms[1]*0.16,0,0,0,0,0.2,0.09,ms[1]*(0.54-Math.abs(b-2)*0.035)),color:battenColor});}
  var bats=mergeParts(batParts,g);bats.castShadow=false;bats.receiveShadow=false;
 });
 return g;}
var junk=sailShip(0x7a4a26,0xd9b380,0x8a5a33);world.add(junk);
var junkBubble=bubbleSprite("戎克船來了！","JUNK BOAT");junkBubble.position.set(0,12.5,0);junk.add(junkBubble);
var redhead=sailShip(0x5e3a20,0xc93b2e,0x7a2a20);world.add(redhead);
var redBubble=bubbleSprite("紅頭船！","RED-HEAD BOAT");redBubble.position.set(0,12.5,0);redhead.add(redBubble);
/* Evergreen container ship */
var ever=new THREE.Group();world.add(ever);
(function(){ever.add(hull(26,6.4,3.4,0x14532d));
 box(24,0.4,6,std(0x1d6b3c),0,3.55,0,ever);
 var cols=[0x2e9e5b,0xe8e8e8,0x2e6f8e,0xd96c2c,0x2e9e5b,0xb5523c];
 var contMats=[],contCols=[];
 for(var r=0;r<3;r++)for(var i=0;i<6;i++){
   contMats.push(_mat4(-8.6+i*3.35,4.5+r*1.55,(r%2? -1.55:1.55),0,0,0,3.1,1.5,1.75));
   contCols.push(cols[(i+r)%cols.length]);}
 var conts=instanced(unitBox(),std(0xffffff,{roughness:.55}),contMats,ever,contCols);
 conts.castShadow=false;
 var tower=box(3.4,6.4,5.6,std(0xf4f4f0),-10.6,6.6,0,ever);
 var winM=new THREE.MeshStandardMaterial({color:0x22384e,emissive:0x9fd0ff,emissiveIntensity:.35});
 box(0.2,1.1,5.0,winM,-8.85,9.2,0,ever);
 var nameTex=ctex(1024,128,function(g,w,h){g.fillStyle="#14532d";g.fillRect(0,0,w,h);
  g.fillStyle="#fff";g.textAlign="center";g.font="900 92px sans-serif";g.fillText("EVERGREEN",w/2,96);});
 [-3.28,3.28].forEach(function(zo){var p=new THREE.Mesh(new THREE.PlaneGeometry(17,2.1),
  new THREE.MeshStandardMaterial({map:nameTex,roughness:.6}));
  p.position.set(1.5,1.9,zo);if(zo<0)p.rotation.y=Math.PI;ever.add(p);});
 var funnel=cyl(0.8,0.95,2.6,std(0x2e9e5b),-10.6,11.2,0,ever,12);})();
var everBubble=bubbleSprite("長榮貨櫃船","EVERGREEN");everBubble.position.set(0,16,0);ever.add(everBubble);

/* ---------- people ---------- */
var skinTones=[0xf2c49b,0xe0a878,0xc98a5a],clothes=[0xe03131,0x1971c2,0x2f9e44,0xf08c00,0x7048e8,0x0ca678,0xd6336c,0x1098ad];
var _legMat=null,_armMats={};
function _personParts(c,skin){
 return [
  {geo:new THREE.CapsuleGeometry(0.21,0.42,4,10),m:_mat4(0,0.72,0),color:c},
  {geo:new THREE.SphereGeometry(0.2,14,10),m:_mat4(0,1.32,0),color:skin},
  {geo:new THREE.SphereGeometry(0.205,14,10),m:_mat4(0,1.38,-0.03,0,0,0,1,0.72,1),color:0x2b2118}];}
function person(scale,castShadow){
 var g=new THREE.Group();var c=clothes[Math.floor(rnd()*clothes.length)];
 var skin=skinTones[Math.floor(rnd()*3)];
 var torso=mergeParts(_personParts(c,skin),g);
 if(castShadow===false)torso.castShadow=false;
 if(!_legMat)_legMat=std(0x33415c);
 if(!_armMats[c])_armMats[c]=std(c);
 var legL=box(0.15,0.5,0.17,_legMat,-0.11,0.25,0,g),legR=box(0.15,0.5,0.17,_legMat,0.11,0.25,0,g);
 legL.castShadow=legR.castShadow=false;
 var armL=box(0.12,0.48,0.13,_armMats[c],-0.32,0.78,0,g),armR=box(0.12,0.48,0.13,_armMats[c],0.32,0.78,0,g);
 armL.castShadow=armR.castShadow=false;
 g.scale.setScalar(scale||1);g.userData={legL:legL,legR:legR,armL:armL,armR:armR,body:torso};
 return g;}
function staticPerson(scale,pose){
 var c=clothes[Math.floor(rnd()*clothes.length)];
 var skin=skinTones[Math.floor(rnd()*3)];
 var parts=_personParts(c,skin);
 var legPose=pose==="sit"
  ?[{m:_mat4(-0.11,0.18,0.3,-1.35,0,0,0.15,0.5,0.17)},{m:_mat4(0.11,0.18,0.3,-1.35,0,0,0.15,0.5,0.17)}]
  :[{m:_mat4(-0.11,0.25,0,0,0,0,0.15,0.5,0.17)},{m:_mat4(0.11,0.25,0,0,0,0,0.15,0.5,0.17)}];
 legPose.forEach(function(l){parts.push({geo:unitBox(),m:l.m,color:0x33415c});});
 parts.push({geo:unitBox(),m:_mat4(-0.32,0.78,0,pose==="talk"?-0.5:0,0,0.08,0.12,0.48,0.13),color:c});
 parts.push({geo:unitBox(),m:_mat4(0.32,0.78,0,pose==="talk"?-0.5:0,0,-0.08,0.12,0.48,0.13),color:c});
 var g=new THREE.Group();var mesh=mergeParts(parts,g);mesh.castShadow=false;
 g.scale.setScalar(scale||1);return g;}
function walkPose(p,phase,amp){var u=p.userData,s=Math.sin(phase)*(amp||0.55);
 u.legL.rotation.x=s;u.legR.rotation.x=-s;u.armL.rotation.x=-s*0.8;u.armR.rotation.x=s*0.8;}

/* ---------- four islands ---------- */
var islandDefs=[
 {zh:"時光島",en:"Heritage",x:-14.2,z:-50,color:"#b5523c",roof:0xb5523c,wall:0xf3e6cf,tall:7},
 {zh:"現代島",en:"Modern",x:14.2,z:-50,color:"#2e6f8e",roof:0x2e6f8e,wall:0xdfe9f2,tall:12},
 {zh:"當代島",en:"Contemporary",x:-14.2,z:-66,color:"#7048e8",roof:0x7048e8,wall:0xe6e0f5,tall:9},
 {zh:"節慶島",en:"Festival",x:14.2,z:-66,color:"#e8590c",roof:0xe8590c,wall:0xfff0e0,tall:6}
];
var islands=[],stairWalkers=[],islandBubbles=[];
islandDefs.forEach(function(def,idx){
 var g=new THREE.Group();g.position.set(def.x,-7,def.z);world.add(g);
 var side=cyl(11.5,8.6,4.6,mat("islandSide",{flatShading:true}),0,0.4,0,g,9);
 var top=cyl(11.8,11.5,0.9,mat("islandTop"),0,3.05,0,g,9);
 var rim=new THREE.Mesh(new THREE.TorusGeometry(11.7,0.22,8,42),mat("accent"));
 rim.rotation.x=Math.PI/2;rim.position.y=3.5;g.add(rim);
 var buildings=[];
 var sharedWallM=new THREE.MeshStandardMaterial({color:def.wall,roughness:.7,emissive:0xffc93c,emissiveMap:windowTex,emissiveIntensity:0});
 for(var i=0;i<9;i++){var a=i/9*Math.PI*2+rnd()*.5,rr=i===0?0:4.6+rnd()*4.6;
  var bx=Math.cos(a)*rr,bz=Math.sin(a)*rr,bh=(i===0?def.tall:3.2+rnd()*def.tall*0.66),bw=2.5+rnd()*1.9;
  var bg=new THREE.Group();bg.position.set(bx,3.5,bz);bg.rotation.y=rnd()*0.7-0.35;g.add(bg);
  var wallM=sharedWallM;
  var b=box(bw,bh,bw,wallM,0,bh/2,0,bg);
  var roof=new THREE.Mesh(new THREE.ConeGeometry(bw*0.82,1.15,4),std(def.roof,{flatShading:true}));
  roof.position.y=bh+0.57;roof.rotation.y=Math.PI/4;roof.castShadow=true;bg.add(roof);
  buildings.push({g:bg,delay:11.5+idx*0.65+i*0.13,wallM:wallM});}
 /* numbered label + name bubble */
 var num=numSprite(String(idx+1),def.color);num.position.set(0,def.tall+7.6,0);g.add(num);
 var bub=bubbleSprite(def.zh,def.en.toUpperCase());bub.scale.set(6.6,3.3,1);
 bub.position.set(0,def.tall+11.4,0);g.add(bub);islandBubbles.push(bub);
 /* shore stairs (4 tiers) facing river/camera */
 var stairParts=[];
 for(var s=0;s<4;s++)stairParts.push({geo:unitBox(),m:_mat4(0,1.15+s*0.72,10.6-s*1.05,0,0,0,5.4-s*0.5,0.55,1.15)});
 mergeParts(stairParts,g,mat("deck"));
 /* people: 2 stair walkers, 2 sitting, 1 talking pair */
 var w1=person(1.05),w2=person(1.05);g.add(w1);g.add(w2);
 stairWalkers.push({p:w1,isl:g,phase:rnd()*6,dir:1},{p:w2,isl:g,phase:rnd()*6,dir:-1});
 [-2.6,2.6].forEach(function(px){var sit=staticPerson(1.05,"sit");sit.position.set(px,3.28,9.2);sit.rotation.y=0.25;g.add(sit);});
 var pa=staticPerson(1.05,"talk"),pb=staticPerson(1.05,"talk");pa.position.set(-1.1,3.5,7.4);pb.position.set(0.15,3.5,7.4);
 pa.rotation.y=1.35;pb.rotation.y=-1.35;g.add(pa);g.add(pb);
 var chat=bubbleSprite(idx%2?"風景真美！":"一起看河！",idx%2?"SO BEAUTIFUL":"RIVER VIEW");
 chat.scale.set(4.6,2.3,1);chat.position.set(-0.5,6.6,7.4);g.add(chat);
 islands.push({g:g,def:def,buildings:buildings,num:num,riseAt:10.7+idx*0.65});
});

/* ---------- night market + Taipei 101 ---------- */
var market=new THREE.Group();world.add(market);
box(15,0.35,30,std(0x4a4038,{roughness:1}),0,0.18,-81,market); /* street slab */
var stallSigns=[["珍珠奶茶","Bubble Tea","#7a3b12"],["臭豆腐","Stinky Tofu","#3f5a1e"],["雞排","Fried Chicken","#8e2f1c"],
 ["胡椒餅","Pepper Bun","#6b4423"],["蚵仔煎","Oyster Omelette","#14532d"],["芒果冰","Mango Ice","#b26a00"],
 ["滷肉飯","Braised Pork Rice","#5e2a4a"],["鹽酥雞","Popcorn Chicken","#8e5a1c"]];
var signMats=[],lanterns=[];var _postMats=[],_foodMats=[],_foodCols=[];
stallSigns.forEach(function(s,i){var side=i%2?1:-1,sz=-70.5-Math.floor(i/2)*6.4;
 var g=new THREE.Group();g.position.set(side*6.4,0,sz);g.rotation.y=side>0?-Math.PI/2:Math.PI/2;market.add(g);
 box(4.6,1.5,2.2,std(0x8a5a33),0,0.95,0,g);                       /* counter */
 box(4.8,0.18,2.5,std(0xc9a06a),0,1.78,0,g);
 g.updateMatrix();
 [[-2.2,1.05],[2.2,1.05],[-2.2,-1.05],[2.2,-1.05]].forEach(function(p){
  _postMats.push(new THREE.Matrix4().multiplyMatrices(g.matrix,_mat4(p[0],1.8,p[1],0,0,0,0.09,3.6,0.09)));});
 var awn=box(5.3,0.16,3.3,std(i%2?0xc93b2e:0xe8a13c,{roughness:.85}),0,3.85,0.25,g);awn.rotation.x=0.22;
 var st=signTex(s[0],s[1],s[2]);var signM=new THREE.MeshStandardMaterial({map:st,emissive:0xffffff,emissiveMap:st,emissiveIntensity:0,roughness:.6});
 var sign=box(4.4,1.35,0.18,signM,0,3.0,1.32,g);signMats.push({m:signM,onAt:15.1+i*0.22});
 for(var f=0;f<5;f++){_foodMats.push(new THREE.Matrix4().multiplyMatrices(g.matrix,_mat4(-1.7+f*0.85,2.05,0.5,0,0,0,0.3,0.3,0.3)));
  _foodCols.push([0xffd34d,0xff7a59,0x8fd14f,0xffa8c5,0xffe9a8][f]);} /* food bowls */
 var vendor=staticPerson(1.05,"stand");market.add(vendor);
 vendor.position.set(side*8.1,0.35,sz+0.9);vendor.rotation.y=side>0?-Math.PI/2:Math.PI/2;});
var _posts=instanced(unitCyl(),std(0x5e3a20),_postMats,market);_posts.castShadow=false;
var _food=instanced(unitSph(),std(0xffffff),_foodMats,market,_foodCols);_food.castShadow=false;_food.receiveShadow=false;
/* lantern strings across street (instanced per row) */
var _wireParts=[];
for(var li=0;li<6;li++){var lz=-70.5-li*4.6;
 var pts=[];for(var k=0;k<=12;k++){var x=-7.4+k*(14.8/12);pts.push(new THREE.Vector3(x,6.6-Math.sin(k/12*Math.PI)*1.15,lz));}
 _wireParts.push({geo:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.035,5),color:0x2b2118});
 var lm=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xff7a2e,emissiveIntensity:0,roughness:.5});
 var mats=[],cols=[];
 for(var k=1;k<12;k+=1){var x=-7.4+k*(14.8/12),y=6.6-Math.sin(k/12*Math.PI)*1.15-0.42;
  mats.push(_mat4(x,y,lz,0,0,0,0.36,0.36*0.82,0.36));
  cols.push(k%2?0xff5a3c:0xffb03a);}
 var rowMesh=instanced(unitSph(),lm,mats,market,cols);
 rowMesh.castShadow=false;rowMesh.receiveShadow=false;
 lanterns.push({m:lm,onAt:15.0+li*0.3,mesh:rowMesh,baseY:0,ph:rnd()*6});}
var _wires=mergeParts(_wireParts,market);_wires.castShadow=false;_wires.receiveShadow=false;
/* crowd */
var crowd=[];
for(var i=0;i<26;i++){var p=person(1.02+rnd()*0.12,false);
 crowd.push({p:p,lane:(rnd()*6.4-3.2),speed:1.5+rnd()*1.4,off:rnd()*22,dir:rnd()<.5?1:-1,ph:rnd()*6});
 market.add(p);}
/* steam particles */
var steamN=260,steamPos=new Float32Array(steamN*3),steamSeed=[];
for(var i=0;i<steamN;i++){var si=i%8,side=si%2?1:-1;
 steamSeed.push({x:side*5.6+(rnd()-.5)*2.4,z:-70.5-Math.floor(si/2)*6.4+(rnd()-.5)*2.4,ph:rnd()});}
var steamGeo=new THREE.BufferGeometry();steamGeo.setAttribute("position",new THREE.BufferAttribute(steamPos,3));
var steamTex=ctex(64,64,function(g){var gr=g.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,"rgba(255,255,255,.9)");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(0,0,64,64);});
var steam=new THREE.Points(steamGeo,new THREE.PointsMaterial({color:0xffffff,size:0.9,map:steamTex,transparent:true,opacity:0,depthWrite:false}));
market.add(steam);
/* Taipei 101 true volume */
var t101=new THREE.Group();t101.position.set(30,0,-112);world.add(t101);
var winTexBig=new THREE.CanvasTexture(windowTex.image);winTexBig.wrapS=winTexBig.wrapT=THREE.RepeatWrapping;winTexBig.repeat.set(3,7);
var t101Mats=[];
(function(){var m=new THREE.MeshStandardMaterial({color:0x2e7f86,roughness:.35,metalness:.45,
   emissive:0xffd98a,emissiveMap:winTexBig,emissiveIntensity:0});t101Mats.push(m);
 box(13,3,13,std(0x3a4a52),0,1.5,0,t101);
 var segParts=[];
 for(var i=0;i<8;i++){var wdt=8.6-i*0.55;
  segParts.push({geo:new THREE.CylinderGeometry(wdt*0.62,wdt*0.74,4.6,4),
   m:_mat4(0,5.3+i*4.6,0,0,Math.PI/4,0)});}
 mergeParts(segParts,t101,m);
 cyl(0.16,0.5,7,std(0xd8d3c8,{metalness:.6,roughness:.3}),0,45.5,0,t101,8);
 var beacon=sph(0.55,new THREE.MeshBasicMaterial({color:0xff3c3c}),0,49.3,0,t101);beacon.castShadow=false;
 t101.userData.beacon=beacon;})();
/* distant city skyline silhouettes with lit windows (instanced) */
var skylineMats=[];
(function(){var sm=new THREE.MeshStandardMaterial({color:0x8299ad,roughness:.8,
  emissive:0xffc93c,emissiveMap:winTexBig,emissiveIntensity:0});skylineMats.push(sm);
 var mats=[];
 for(var i=0;i<22;i++){var sx=-58+i*5.6+(rnd()-.5)*2;if(Math.abs(sx-30)<9)continue;
  var sh=7+rnd()*17;
  mats.push(_mat4(sx,sh/2,-118-rnd()*10,0,0,0,4.2,sh,4.2));}
 var sky=instanced(unitBox(),sm,mats,world);sky.castShadow=false;})();

applyStyle(styleIdx);

/* ================= camera path & timeline ================= */
var KEYS=[
 [0,   34,137,45,  0,120,0],
 [2.0, 17,130,33,  2,121.5,6],
 [3.6,  7.5,125.5,21.5, 4.4,123,12.4],
 [4.5,  0,3.6,60,  0,2.4,18],
 [6.5, -2.2,2.8,34, 1.5,3,-6],
 [8.6,  2.0,3.2,2,  -1,3.4,-34],
 [10.4, 1.5,6.5,-16, 0,3,-52],
 [12.6, 0,31,-6,  0,1,-58],
 [14.4,-17,15,-34, 2,3,-62],
 [15.8, 0,3.4,-59, 0,3.4,-80],
 [17.4, 0.8,4.0,-67, 10,8,-100],
 [19.0, 0,6.5,-59, 5,6,-94],
 [20.5, 0,7.5,-57, 4,6,-94]
];
var _p=new THREE.Vector3(),_l=new THREE.Vector3();
function camAt(t){
 if(t<=KEYS[0][0]){var k=KEYS[0];_p.set(k[1],k[2],k[3]);_l.set(k[4],k[5],k[6]);return;}
 for(var i=1;i<KEYS.length;i++){if(t<=KEYS[i][0]){var a=KEYS[i-1],b=KEYS[i];
  var x=ss(a[0],b[0],t);
  _p.set(lerp(a[1],b[1],x),lerp(a[2],b[2],x),lerp(a[3],b[3],x));
  _l.set(lerp(a[4],b[4],x),lerp(a[5],b[5],x),lerp(a[6],b[6],x));return;}}
 var k=KEYS[KEYS.length-1];_p.set(k[1],k[2],k[3]);_l.set(k[4],k[5],k[6]);}

var STAGES=[[0,"外太空","OUTER SPACE"],[1.6,"台灣・台北","TAIWAN · TAIPEI"],
 [4.5,"清晨的台北盆地","TAIPEI BASIN AT DAWN"],[5.2,"淡水河時光飛行","FLYING THE TAMSUI RIVER"],
 [6.2,"淡江大橋亮燈","DANJIANG BRIDGE LIGHTS UP"],[9.2,"明治橋亮燈","MEIJI BRIDGE LIGHTS UP"],
 [10.7,"四座建築島升起","FOUR ISLANDS RISE"],[14.4,"天色轉夜","DUSK FALLS"],
 [15.2,"夜市燈火","NIGHT MARKET LIGHTS"],[18.3,"台北建築島","TAIPEI ARCHITECTURE ISLAND"]];
var stageZh=document.getElementById("tpOpenStageZh"),stageEn=document.getElementById("tpOpenStageEn"),curStage=-1;
var titleEl=document.getElementById("tpOpenTitle"),flashEl=document.getElementById("tpOpenFlash");
var skyDay=new THREE.Color(0x9fd4f2),skyDusk=new THREE.Color(0xf2a65e),skyNight=new THREE.Color(0x0a1230),skyTmp=new THREE.Color();

function bubblePop(sprite,t,t0,t1){var s=ss(t0,t0+0.45,t)*(1-ss(t1-0.4,t1,t));
 sprite.visible=s>0.01;var base=sprite.userData.base||(sprite.userData.base=sprite.scale.x);
 sprite.scale.set(base*Math.max(s,0.001),base*0.5*Math.max(s,0.001),1);}

function applyTime(t){
 /* earth phase */
 var earthOn=t<4.55;earthG.visible=earthOn;starsSpace.visible=earthOn;
 world.visible=t>4.15;
 earth.rotation.y=-2.15+t*0.055;clouds.rotation.y=t*0.02;
 var twPulse=1+Math.sin(t*5)*0.35;twRing.scale.setScalar(twPulse);
 bubblePop(twLabel,t,1.5,3.45);
 flashEl.style.opacity=String(Math.sin(clamp01((t-4.15)/0.75)*Math.PI)*0.95);
 /* sky / light: dawn -> day -> night */
 var dawn=ss(4.4,6.0,t),night=ss(14.2,16.3,t);
 if(t<4.4){scene.background.setHex(0x02040c);scene.fog.color.setHex(0x02040c);scene.fog.density=0.0016;}
 else{skyTmp.copy(skyDusk).lerp(skyDay,dawn).lerp(skyNight,night);
  scene.background.copy(skyTmp);scene.fog.color.copy(skyTmp);scene.fog.density=lerp(0.0045,0.0028,night);}
 sun.intensity=lerp(lerp(1.5,2.3,dawn),0.22,night);
 sun.color.setHex(0xffe3b3).lerp(new THREE.Color(0x8fb4ff),night);
 hemi.intensity=lerp(0.9,0.42,night);
 nightGlow.intensity=night*260;
 starsNight.material.opacity=night*0.95;
 goldLine.material.emissiveIntensity=ss(4.6,6.2,t)*1.6;
 waterTex.offset.y=-t*0.05;
 /* ships sail toward camera (+z), bobbing */
 function sail(ship,x,z0,z1,t0,t1,bubble){var k=ss(t0,t1,t);var z=lerp(z0,z1,k);
  ship.position.set(riverX(z)+x,Math.sin(t*1.7+z)*0.14,z);
  ship.rotation.y=Math.PI/2+0.16+Math.atan2(riverX(z+3)-riverX(z-3),6)*0.6;
  ship.rotation.z=Math.sin(t*1.3+z)*0.02;
  bubblePop(bubble,t,t0+0.7,t1-0.2);}
 sail(junk,-6.2,14,50,4.9,8.6,junkBubble);
 sail(redhead,6.2,-22,16,7.0,10.6,redBubble);
 sail(ever,-4.9,-46,-10,8.4,11.8,everBubble);
 /* bridge lamps */
 bridgeLights.forEach(function(L){L.m.emissiveIntensity=ss(L.onAt,L.onAt+0.5,t)*2.4;});
 /* islands rise + buildings pop */
 islands.forEach(function(isl){
  var rise=ss(isl.riseAt,isl.riseAt+1.7,t);
  isl.g.position.y=lerp(-7.5,0,rise*rise*(3-2*rise)/1);
  isl.g.rotation.y=(1-rise)*0.25;
  isl.buildings.forEach(function(b){var s=ss(b.delay,b.delay+0.55,t);
   var pop=s<=0?0.001:(s<1?1+Math.sin(s*Math.PI)*0.16:1);
   b.g.scale.set(1,Math.max(0.001,s*pop),1);
   b.wallM.emissiveIntensity=night*0.85;});
  var ns=ss(isl.riseAt+1.2,isl.riseAt+1.8,t);
  isl.num.visible=ns>0.01;isl.num.scale.set(2.6*ns,2.6*ns,1);
  isl.num.material.opacity=1-ss(15.6,16.6,t);});
 islandBubbles.forEach(function(b,i){bubblePop(b,t,11.9+i*0.65,15.4);});
 /* stair walkers */
 stairWalkers.forEach(function(w){var cyc=((t*0.16+w.phase)%2);var k=cyc<1?cyc:2-cyc;
  var up=w.dir>0?k:1-k;
  w.p.position.set(w.dir>0?-1.4:1.4,1.45+up*2.15,10.9-up*3.3);
  w.p.rotation.y=(cyc<1)===(w.dir>0)?Math.PI:-0;
  w.p.position.y+=Math.abs(Math.sin(t*6+w.phase))*0.07;
  walkPose(w.p,t*6+w.phase,0.5);});
 /* night market */
 signMats.forEach(function(s){s.m.emissiveIntensity=ss(s.onAt,s.onAt+0.5,t)*0.95;});
 lanterns.forEach(function(L){L.m.emissiveIntensity=ss(L.onAt,L.onAt+0.45,t)*2.6;
  L.mesh.position.y=L.baseY+Math.sin(t*1.6+L.ph)*0.05;});
 steam.material.opacity=ss(15.0,16.2,t)*0.4;
 for(var i=0;i<steamN;i++){var sd=steamSeed[i];var cyc=(t*0.22+sd.ph)%1;
  steamPos[i*3]=sd.x+Math.sin((cyc*5)+sd.ph*9)*0.5;
  steamPos[i*3+1]=2.3+cyc*4.4;steamPos[i*3+2]=sd.z+Math.cos(cyc*4+sd.ph*7)*0.4;}
 steamGeo.attributes.position.needsUpdate=true;
 crowd.forEach(function(c){var span=21;var zz=((t*c.speed+c.off)%(span*2));
  var k=zz<span?zz:span*2-zz;var dirSign=(zz<span?1:-1)*c.dir;
  c.p.position.set(c.lane,0.35+Math.abs(Math.sin(t*5.2+c.ph))*0.06,-70.5-k);
  c.p.rotation.y=dirSign>0?Math.PI:0;
  walkPose(c.p,t*5.2+c.ph,0.5);});
 t101Mats.forEach(function(m){m.emissiveIntensity=night*1.05;});
 skylineMats.forEach(function(m){m.emissiveIntensity=night*0.5;});
 t101.userData.beacon.visible=(t%1.4)<0.85;
 /* stage label + title */
 var si=0;for(var i=0;i<STAGES.length;i++)if(t>=STAGES[i][0])si=i;
 if(si!==curStage){curStage=si;stageZh.textContent=STAGES[si][1];stageEn.textContent=STAGES[si][2];}
 var titleOn=t>=18.3;
 titleEl.classList.toggle("show",titleOn);
 document.getElementById("tpOpenSkip").style.display=titleOn?"none":"block";
 document.getElementById("tpOpenStage").style.opacity=titleOn?"0":"1";
 document.getElementById("tpOpenProgFill").style.width=(clamp01(t/DUR)*100)+"%";
 camAt(t);
 if(t>4.4&&t<10.6){var bend=ss(4.4,5.2,t)*(1-ss(9.8,10.6,t));
  _p.x+=riverX(_p.z)*0.85*bend;_l.x+=riverX(_l.z)*0.6*bend;}
 camera.position.copy(_p);camera.lookAt(_l);
}

/* ================= music (WebAudio, original) ================= */
var AC=null,master=null,musicOn=false,stepTimer=null,step=0,nextStepTime=0,riverGain=null;
var MEL=[0,-1,4,-1,7,-1,4,2, 0,-1,2,-1,4,-1,-1,-1, -3,-1,0,-1,4,-1,7,9, 7,-1,4,2,0,-1,-1,-1];
var BASS=[0,-1,-1,-1,-3,-1,-1,-1,5,-1,-1,-1,7,-1,4,-1];
function note(freq,time,dur,type,vol){var o=AC.createOscillator(),g=AC.createGain();
 o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(0,time);
 g.gain.linearRampToValueAtTime(vol,time+0.02);g.gain.exponentialRampToValueAtTime(0.0001,time+dur);
 o.connect(g);g.connect(master);o.start(time);o.stop(time+dur+0.05);}
function scheduleStep(s,time){var night=T>=14.2,bar=Math.floor(s/16)%2;
 var m=MEL[s%32];if(m>=0)note(523.25*Math.pow(2,m/12),time,night?0.34:0.7,night?"triangle":"sine",night?0.16:0.2);
 if(s%16===0)note(261.63*Math.pow(2,[0,-3,5,7][Math.floor(s/16)%4]/12),time,2.4,"sine",0.07);
 if(night){var b=BASS[s%16];if(b>=0)note(130.81*Math.pow(2,b/12),time,0.4,"triangle",0.2);
  if(s%2===1){var len=AC.sampleRate*0.05,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
   for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
   var src=AC.createBufferSource();src.buffer=buf;var f=AC.createBiquadFilter();f.type="highpass";f.frequency.value=6000;
   var g=AC.createGain();g.gain.value=0.05;src.connect(f);f.connect(g);g.connect(master);src.start(time);}}
 if(riverGain)riverGain.gain.value=T<4.4?0:(T<14.2?0.035:0.012);}
function musicStart(){if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();
  master=AC.createGain();master.gain.value=0.9;master.connect(AC.destination);
  var len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0),last=0;
  for(var i=0;i<len;i++){var w=Math.random()*2-1;last=(last+0.04*w)/1.04;d[i]=last*3;}
  var src=AC.createBufferSource();src.buffer=buf;src.loop=true;
  var f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=520;
  riverGain=AC.createGain();riverGain.gain.value=0;
  src.connect(f);f.connect(riverGain);riverGain.connect(master);src.start();}
 AC.resume();step=0;nextStepTime=AC.currentTime+0.08;
 stepTimer=setInterval(function(){while(nextStepTime<AC.currentTime+0.25){
  scheduleStep(step,nextStepTime);step++;nextStepTime+=60/112/2;}},90);}
function musicStop(){if(stepTimer)clearInterval(stepTimer);stepTimer=null;if(AC)AC.suspend();}
var btnMusic=document.getElementById("tpOpenMusic");
btnMusic.addEventListener("click",function(){musicOn=!musicOn;
 if(musicOn){musicStart();btnMusic.innerHTML='🔊 音樂開啟中<span class="en">Music On · Tap to Mute</span>';}
 else{musicStop();btnMusic.innerHTML='🔇 開啟音樂<span class="en">Music On</span>';}});

/* ================= controls ================= */
document.getElementById("tpOpenSkip").addEventListener("click",function(){T=18.4;playing=true;});
function replay(){T=0;playing=true;}
document.getElementById("tpOpenReplay").addEventListener("click",replay);
document.getElementById("tpOpenStart").addEventListener("click",function(){closeOpening(true);});
document.getElementById("tpOpenStyle").addEventListener("click",function(){applyStyle((styleIdx+1)%4);});

/* ================= loop ================= */
var last=performance.now(),frames=0,fpsT=performance.now(),fps=0,firstFrame=true,rafId=0,closed=false;
function loop(now){if(closed)return;rafId=requestAnimationFrame(loop);
 var dt=Math.max(0,Math.min(0.05,(now-last)/1000));last=now;
 if(playing){T+=dt;if(T>=DUR){T=DUR;playing=false;}}
 applyTime(T);renderer.render(scene,camera);
 if(firstFrame){firstFrame=false;var ld=document.getElementById("tpOpenLoading");if(ld){ld.classList.add("done");setTimeout(function(){if(ld.parentNode)ld.parentNode.removeChild(ld);},700);}}
 frames++;if(now-fpsT>1000){fps=frames;frames=0;fpsT=now;}
 window.__tpOpening={t:T,playing:playing,style:styleIdx,styleName:STYLE_NAMES[styleIdx],musicOn:musicOn,
  calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,fps:fps,closed:false,
  seek:function(v){T=v;applyTime(T);renderer.render(scene,camera);
   this.t=T;this.calls=renderer.info.render.calls;this.triangles=renderer.info.render.triangles;},
  replay:replay,close:function(){closeOpening(true);},
  titleShown:titleEl.classList.contains("show")};}
function closeOpening(enterIsland){
 if(closed)return;closed=true;playing=false;
 cancelAnimationFrame(rafId);
 removeEventListener("resize",_onResize);
 if(musicOn){musicOn=false;}
 musicStop();
 if(AC){try{AC.close();}catch(e){}AC=null;}
 /* enter island map: click island intro button if present (retry while app loads) */
 if(enterIsland){
  var tries=0;
  (function tryEnter(){
   var btns=document.querySelectorAll("#root button"),found=false;
   for(var i=0;i<btns.length;i++){if(btns[i].textContent.indexOf("開始散步")>=0){btns[i].click();found=true;break;}}
   if(!found&&!document.querySelector("[data-intro-scroll]")&&tries++<20)setTimeout(tryEnter,400);
   else if(!found&&tries++<20)setTimeout(tryEnter,400);
  })();
 }
 /* dispose GPU resources */
 scene.traverse(function(o){
  if(o.geometry)o.geometry.dispose();
  if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){
   for(var k in m){if(m[k]&&m[k].isTexture)m[k].dispose();}
   m.dispose();});}});
 renderer.dispose();
 if(renderer.forceContextLoss)try{renderer.forceContextLoss();}catch(e){}
 var ov=document.getElementById("tpOpening");
 if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);
 document.body.classList.remove("tp-opening-on");
 window.__tpOpening={closed:true,t:T,style:styleIdx,styleName:STYLE_NAMES[styleIdx]};
}
applyTime(T);
rafId=requestAnimationFrame(loop);
})();
}
})();
