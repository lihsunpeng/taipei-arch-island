/* 真建模四島：積木 Block / 玩具 Toy / 可愛 Cute 各自重塑建築與人物本體（非濾鏡）。
   日式 Japanese = 原版 app 場景，本模組隱藏。四島 60 棟依原清單與原島位置。 */
import * as THREE from './three.module.js';

const ISLANDS=[
 {id:'history',zh:'時光島',en:'History Island',x:-11.6,z:8.2,rx:7.2,rz:6.2,accent:'#18A6F0',sites:['總統府','龍山寺','西門紅樓','國立臺灣博物館','中山橋','北門','臺北賓館','大龍峒保安宮','監察院','剝皮寮','霞海城隍廟','華山1914','青山宮','北門郵局','濟南教會']},
 {id:'dining',zh:'美食島',en:'Dining Island',x:11.6,z:8.2,rx:6.9,rz:5.9,accent:'#E8A04A',sites:['波麗路','明星咖啡','八斤所','AKA Café','4f劇場咖啡','保安捌肆','鼎泰豐信義本店','士林夜市','寧夏夜市','永康街','永樂市場','饒河街夜市','南門市場','建成圓環','慈聖宮廟口']},
 {id:'modern',zh:'現代建築島',en:'Modern Island',x:-11.6,z:-8.0,rx:7.4,rz:6.5,accent:'#F6C46E',sites:['中山堂','松山文創','故宮博物院','中山樓','士林官邸','王大閎自宅','國立歷史博物館','台大農業陳列館','圓山大飯店','國父紀念館','南機場公寓','景美女中圖書館','聖多福天主堂','科教館','臺大傅鐘']},
 {id:'contemporary',zh:'當代建築島',en:'Contemporary Island',x:11.6,z:-8.0,rx:7.1,rz:6.2,accent:'#5B9BD5',sites:['台北101','台大社科院圖書館','陶朱隱園','表演藝術中心','富邦美術館','元利信義聯勤','琢白','富邦人壽大樓','臺北市立美術館','北投圖書館','中正紀念堂','臺北車站','新光摩天大樓','北流','大巨蛋']}];
const EN={'總統府':'Presidential Office','龍山寺':'Longshan Temple','西門紅樓':'Red House','國立臺灣博物館':'National Taiwan Museum','中山橋':'Zhongshan Bridge','北門':'North Gate','臺北賓館':'Taipei Guest House','大龍峒保安宮':'Baoan Temple','監察院':'Control Yuan','剝皮寮':'Bopiliao','霞海城隍廟':'Xiahai City God Temple','華山1914':'Huashan 1914','青山宮':'Qingshan Temple','北門郵局':'North Gate Post Office','濟南教會':'Chinan Church','波麗路':'Bolero','明星咖啡':'Astoria Cafe','八斤所':'Bajinsuo','AKA Café':'AKA Café','4f劇場咖啡':'4f Theatre Cafe','保安捌肆':'Baoan 84','鼎泰豐信義本店':'Din Tai Fung','士林夜市':'Shilin Night Market','寧夏夜市':'Ningxia Night Market','永康街':'Yongkang Street','永樂市場':'Yongle Market','饒河街夜市':'Raohe Night Market','南門市場':'Nanmen Market','建成圓環':'Jiancheng Circle','慈聖宮廟口':'Cisheng Temple','中山堂':'Zhongshan Hall','松山文創':'Songshan Cultural Park','故宮博物院':'National Palace Museum','中山樓':'Chung-Shan Building','士林官邸':'Shilin Official Residence','王大閎自宅':'Wang Da-hong House','國立歷史博物館':'National Museum of History','台大農業陳列館':'NTU Agricultural Hall','圓山大飯店':'Grand Hotel','國父紀念館':'Sun Yat-sen Memorial Hall','南機場公寓':'Nanjichang Apartments','景美女中圖書館':'Jingmei Girls Library','聖多福天主堂':'St. Christopher Church','科教館':'Science Education Center','臺大傅鐘':'NTU Fu Bell','台北101':'Taipei 101','台大社科院圖書館':'NTU Social Sciences Library','陶朱隱園':'Agora Garden','表演藝術中心':'Taipei Performing Arts Center','富邦美術館':'Fubon Art Museum','元利信義聯勤':'One Park Taipei','琢白':'Zhuo Bai','富邦人壽大樓':'Fubon Life Tower','臺北市立美術館':'Taipei Fine Arts Museum','北投圖書館':'Beitou Library','中正紀念堂':'Chiang Kai-shek Memorial Hall','臺北車站':'Taipei Main Station','新光摩天大樓':'Shin Kong Life Tower','北流':'Taipei Music Center','大巨蛋':'Taipei Dome'};
/* 類型與主色：依建築特徵 */
function kindOf(n){
 if(/寺|宮|廟|保安|青山|霞海|慈聖/.test(n))return['temple','#C8553D','#7A3B2E'];
 if(/教會|天主堂/.test(n))return['church','#EFE6D8','#8A5A44'];
 if(/101|摩天|富邦人壽|元利|琢白/.test(n))return['tower','#7FB3D9','#3164A8'];
 if(/陶朱/.test(n))return['twist','#9BC48A','#4E7A3A'];
 if(/大巨蛋|表演藝術|北流/.test(n))return['dome','#C9D6E4','#5B7A9E'];
 if(/夜市|市場|圓環|永康街/.test(n))return['market','#E8A04A','#B85C38'];
 if(/咖啡|Café|波麗路|八斤|保安捌|鼎泰豐|剝皮寮|華山|松山文創|南機場|王大閎|士林官邸/.test(n))return['shop','#E4C98F','#9E6B3A'];
 if(/橋/.test(n))return['bridge','#B8C4CE','#5B7A9E'];
 if(/北門$|傅鐘/.test(n))return['gate','#A8B0A0','#5E6E52'];
 if(/圖書館|美術館|博物館|科教館|農業陳列/.test(n))return['museum','#EFE9DC','#3E7A6B'];
 return['palace','#D98E6A','#3E7A6B'];}
function heightOf(n){if(n==='台北101')return 7.2;if(/摩天|富邦人壽/.test(n))return 5.2;if(/元利|琢白|陶朱/.test(n))return 4.2;if(/圓山|總統府|中正|臺北車站/.test(n))return 3.0;if(/故宮|中山樓|國父|科教館/.test(n))return 2.7;return 1.7+((n.charCodeAt(0)+n.length*7)%10)/10;}

let renderer,scene,camera,root,people=[],pickables=[],curStyle='block',host,infoEl,built={};
let theta=.75,phi=.92,dist=55,target=new THREE.Vector3(0,0,0),tTarget=target.clone(),tDist=55,auto=true;

function mat(c,style,o={}){
 if(style==='toy')return new THREE.MeshPhysicalMaterial({color:c,roughness:.18,clearcoat:.9,clearcoatRoughness:.25,...o});
 if(style==='cute')return new THREE.MeshStandardMaterial({color:c,roughness:.55,...o});
 return new THREE.MeshStandardMaterial({color:c,roughness:.42,metalness:.02,...o});}
function mesh(geo,c,style,x=0,y=0,z=0){
 const m=new THREE.Mesh(geo,mat(c,style));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;
 if(style==='cute'&&geo.type!=='CircleGeometry'){const o=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:'#4A3428',side:THREE.BackSide}));
  o.scale.setScalar(1.045);m.add(o);}
 return m;}
const BOX=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const CYL=(rt,rb,h,s=20)=>new THREE.CylinderGeometry(rt,rb,h,s);
const SPH=(r,w=20,h=14)=>new THREE.SphereGeometry(r,w,h);
const CONE=(r,h,s=20)=>new THREE.ConeGeometry(r,h,s);
const CAP=(r,l)=>new THREE.CapsuleGeometry(r,l,6,14);

function studs(g,style,w,d,y,c){
 if(style!=='block')return;
 const nx=Math.max(2,Math.round(w/.42)),nz=Math.max(2,Math.round(d/.42));
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const s=mesh(CYL(.11,.11,.1,12),c,style,-w/2+.25+i*(w-.5)/Math.max(1,nx-1),y,-d/2+.25+j*(d-.5)/Math.max(1,nz-1));
  g.add(s);}}
function windows(g,style,w,h,d,y0=0.55){
 const rows=Math.max(1,Math.round(h/.55)),cols=Math.max(2,Math.round(w/.42));
 for(let r=0;r<rows;r++)for(let i=0;i<cols;i++){
  const x=-w/2+.28+i*(w-.56)/Math.max(1,cols-1),y=y0+r*.55;
  let win;
  if(style==='toy'){win=mesh(new THREE.CircleGeometry(.11,18),'#BFE8FF',style,x,y,d/2+.012);}
  else if(style==='cute'){win=mesh(new THREE.CircleGeometry(.14,18),'#FFF3B0',style,x,y,d/2+.012);
   const fr=mesh(new THREE.RingGeometry(.14,.175,18),'#4A3428',style,x,y,d/2+.01);g.add(fr);}
  else win=mesh(BOX(.2,.26,.03),'#2E4A66',style,x,y,d/2+.015);
  win.castShadow=false;g.add(win);}}
function hipRoof(g,style,w,d,y,c,h=.62){
 let roof;
 if(style==='block'){ /* 階梯積木屋頂 */
  for(let i=0;i<3;i++){const s=1-i*.26;const b=mesh(BOX(w*s,.22,d*s),c,style,0,y+.11+i*.21,0);g.add(b);}
  studs(g,style,w*.5,d*.5,y+.68,c);return;}
 if(style==='toy'){roof=mesh(CONE(Math.max(w,d)*.60,h*.95,24),c,style,0,y+h*.57,0);roof.scale.set(w/Math.max(w,d),1,d/Math.max(w,d));}
 else{roof=mesh(CONE(Math.max(w,d)*(style==='cute'?.66:.78),h*(style==='cute'?1.55:1),4),c,style,0,y+h*.6,0);
  roof.rotation.y=Math.PI/4;roof.scale.set(w/Math.max(w,d),1,d/Math.max(w,d));}
 g.add(roof);
 if(style==='cute'){for(const sx of[-1,1])for(const sz of[-1,1]){
  const tip=mesh(SPH(.13), '#F6C46E',style,sx*w*.52,y+.12,sz*d*.52);g.add(tip);}}}

function signBoard(g,style,text,bg,fg,y,z,w=1.5){
 const cv=document.createElement('canvas');cv.width=256;cv.height=64;const x=cv.getContext('2d');
 x.fillStyle=bg;x.fillRect(0,0,256,64);x.strokeStyle=fg;x.lineWidth=5;x.strokeRect(4,4,248,56);
 x.fillStyle=fg;x.font='bold 34px "Noto Sans TC",sans-serif';x.textAlign='center';x.textBaseline='middle';
 x.fillText(text,128,34,238);
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:tex}));
 m.position.set(0,y,z);g.add(m);return m;}
function lantern(g,style,x,y,z,c='#E86A4A',r=.13){
 const l=new THREE.Mesh(SPH(r),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.55,roughness:.4}));
 l.position.set(x,y,z);l.scale.y=1.25;g.add(l);
 g.add(mesh(CYL(.05,.05,.05,8),'#F6C46E',style,x,y+r*1.3,z));}
function details(g,name,style,kind,c,rc,h,wide){
 /* 門、階梯、門燈：每棟都有入口細節 */
 const dz=(kind==='temple'||kind==='market'||kind==='palace'||kind==='museum'? .78:kind==='shop'?.7:.68)*wide;
 if(!/橋|傅鐘|北門$/.test(name)){
  const door=mesh(style==='toy'?CAP(.2,.34):BOX(.42,.72,.06),kind==='temple'?'#7A2418':'#4A3428',style,0,.42,dz+.03);g.add(door);
  g.add(mesh(SPH(.045),'#F6C46E',style,.13,.42,dz+.09));
  for(let i=0;i<3;i++)g.add(mesh(BOX(.85-i*.14,.09,.3-i*.05),'#D8CBB2',style,0,.05+i*.09,dz+.22-i*.06));
  lantern(g,style,-.62*wide,.95,dz+.12,kind==='temple'?'#E8452C':'#F6C46E',.11);
  lantern(g,style,.62*wide,.95,dz+.12,kind==='temple'?'#E8452C':'#F6C46E',.11);
  signBoard(g,style,name.slice(0,6),kind==='temple'?'#7A2418':kind==='market'?'#B85C38':'#FFF6E6',kind==='temple'||kind==='market'?'#FFE9A8':'#3A3352',Math.min(h*.86,1.55),dz+.06,Math.min(1.6,.55+name.length*.16));
 }
 /* 屋頂小物：煙囪、水塔、冷氣、旗 */
 if(kind==='shop'||kind==='market'||kind==='palace'){
  g.add(mesh(BOX(.3,.34,.3),'#B8C4CE',style,-.6*wide,h+.32,-.3));
  g.add(mesh(CYL(.16,.16,.42,12),'#8FB6C9',style,.62*wide,h+.38,-.35));
  g.add(mesh(BOX(.42,.3,.18),'#E8EEF2',style,.78*wide,h*.55,dz+.02));}
 const flagCols=['#E86A4A','#3164A8','#3DA764','#F6C46E'];
 if(/總統府|監察院|中山堂|國父|中正|車站|故宮|圓山|博物館|美術館|圖書館|科教館/.test(name)){
  g.add(mesh(CYL(.025,.025,1.15,8),'#E8EEF2',style,0,h+1.15,0));
  const fl=mesh(BOX(.52,.34,.03),flagCols[name.length%4],style,.28,h+1.5,0);fl.userData.flag=1;g.add(fl);}
 /* 逐棟招牌特徵 */
 if(name==='台北101'){for(let i=0;i<4;i++){const ring=mesh(new THREE.TorusGeometry(.58-i*.07,.045,8,24),'#F6C46E',style,0,h*(.3+i*.18),0);ring.rotation.x=Math.PI/2;g.add(ring);}
  const coin=mesh(CYL(.3,.3,.08,20),'#F6C46E',style,0,h*.52,.62);coin.rotation.x=Math.PI/2;g.add(coin);}
 if(/龍山寺|保安宮|青山宮|霞海|慈聖/.test(name)){ /* 廟宇龍脊、燕尾、香爐、石獅 */
  for(const sx of[-1,1]){const drag=mesh(CONE(.14,.85,8),'#3DA764',style,sx*.72*wide,h*.72+.95,0);drag.rotation.z=-sx*1.05;g.add(drag);
   g.add(mesh(SPH(.17),'#E86A4A',style,sx*.95*wide,h*.72+.78,0));
   const lion=mesh(SPH(.2),'#B8B0A0',style,sx*.85*wide,.3,dz+.55);lion.scale.y=1.25;g.add(lion);
   g.add(mesh(SPH(.13),'#9A9284',style,sx*.85*wide,.62,dz+.55));}
  g.add(mesh(CYL(.3,.22,.42,14),'#8A6A3A',style,0,.3,dz+.62));
  for(let i=-1;i<=1;i++)g.add(mesh(CYL(.015,.015,.5,6),'#C8553D',style,i*.12,.68,dz+.62));}
 if(/教會|天主堂/.test(name)){ /* 彩繪玻璃 */
  for(let i=0;i<3;i++){const pane=mesh(new THREE.CircleGeometry(.16,16),['#E86A4A','#5B9BD5','#F6C46E'][i],style,-.42+i*.42,h*.58,dz+.05);g.add(pane);}}
 if(kind==='market'){ /* 攤位、遮陽傘、貨箱、串燈 */
  for(let i=0;i<3;i++){const x=-.75+i*.75;
   g.add(mesh(BOX(.58,.42,.5),['#E8A04A','#3DA764','#E86A4A'][i],style,x,.3,dz+.72));
   const um=mesh(CONE(.52,.34,12),['#E8452C','#F6C46E','#3164A8'][i],style,x,1.02,dz+.72);g.add(um);
   g.add(mesh(CYL(.03,.03,.62,8),'#7A4A2A',style,x,.68,dz+.72));
   for(let k=0;k<4;k++)g.add(mesh(SPH(.09),['#F6C46E','#E86A4A','#8ED081','#FFF3B0'][k],style,x-.18+k*.12,.56,dz+.95));}
  for(let i=0;i<7;i++)lantern(g,style,-.95+i*.32,h*.78,dz+.35,i%2?'#F6C46E':'#E8452C',.1);}
 if(kind==='shop'){ /* 咖啡桌椅、盆栽、招牌燈 */
  for(const sx of[-1,1]){g.add(mesh(CYL(.24,.24,.05,14),'#FFF6E6',style,sx*.72*wide,.52,dz+.62));
   g.add(mesh(CYL(.04,.04,.5,8),'#8A5A34',style,sx*.72*wide,.26,dz+.62));
   g.add(mesh(CYL(.16,.12,.26,12),'#B85C38',style,sx*1.0*wide,.16,dz+.35));
   g.add(mesh(SPH(.24),'#3DA764',style,sx*1.0*wide,.52,dz+.35));}}
 if(/夜市/.test(name))for(let i=0;i<9;i++)lantern(g,style,-1.05+i*.26,1.65-Math.abs(i-4)*.06,dz+.9,i%3?'#E8452C':'#F6C46E',.12);
 if(/圓山大飯店/.test(name))for(let i=0;i<6;i++)lantern(g,style,-1.0+i*.4,h*.92,.85*wide,'#E8452C',.13);
 if(/大巨蛋/.test(name)){const ring=mesh(new THREE.TorusGeometry(1.02,.06,8,36),'#F6C46E',style,0,h*.5,0);ring.rotation.x=Math.PI/2;g.add(ring);}
 if(/表演藝術/.test(name)){const ball=mesh(SPH(.62),'#C9D6E4',style,.75,h*.62,.45);g.add(ball);}
 if(/北流/.test(name)){for(let i=0;i<5;i++)g.add(mesh(BOX(.16,.7+i*.14,.16),'#5B9BD5',style,-.8+i*.4,.45,dz+.45));}
 if(/圖書館/.test(name))for(let i=0;i<5;i++)g.add(mesh(BOX(.15,.52,.1),flagCols[i%4],style,-.55+i*.27,.62,dz+.1));
 if(/美術館|博物館/.test(name))for(const sx of[-1,1]){const ban=mesh(BOX(.34,1.0,.04),sx<0?'#3164A8':'#E86A4A',style,sx*.95*wide,h*.55,dz+.05);g.add(ban);}
 if(/公寓|南機場/.test(name))for(let r=0;r<3;r++)for(let i=0;i<4;i++)g.add(mesh(BOX(.3,.06,.34),'#B8C4CE',style,-.72+i*.48,.62+r*.55,dz+.18));
 if(/車站/.test(name)){const clock=mesh(CYL(.3,.3,.07,20),'#FFF6E6',style,0,h*.82,dz+.08);clock.rotation.x=Math.PI/2;g.add(clock);
  g.add(mesh(BOX(.04,.22,.03),'#2B2430',style,0,h*.82+.07,dz+.13));
  const hand=mesh(BOX(.18,.04,.03),'#2B2430',style,.06,h*.82,dz+.13);g.add(hand);}
 if(/傅鐘/.test(name))for(let i=0;i<4;i++)g.add(mesh(CYL(.07,.07,h*.92,10),'#EFE6D8',style,(i%2? .62:-.62),h*.46,(i<2?.62:-.62)));
 if(/北門$/.test(name)){const arch=mesh(new THREE.TorusGeometry(.42,.13,10,20,Math.PI),'#5E6E52',style,0,.72,dz+.05);g.add(arch);}
}

function building(name,style){
 const [kind,c,rc]=kindOf(name),H=heightOf(name),g=new THREE.Group();
 const squash=style==='cute'?.78:style==='toy'?.88:1, wide=style==='cute'?1.22:style==='toy'?1.12:1;
 const h=H*squash;
 if(kind==='tower'){
  const seg=name==='台北101'?8:5;
  for(let i=0;i<seg;i++){const t=i/seg,w=(1.05-t*.38)*wide;
   const b=style==='toy'?mesh(CYL(w*.62,w*.68,h/seg,18),i%2?'#9CC8E8':c,style,0,(i+.5)*h/seg,0)
    :mesh(BOX(w,h/seg-.04,w),i%2?'#A8CDE8':c,style,0,(i+.5)*h/seg,0);
   g.add(b);if(style==='block')studs(g,style,w*.8,w*.8,(i+1)*h/seg,c);}
  g.add(mesh(CYL(.05,.09,.9,10),'#F6C46E',style,0,h+.4,0));
  windows(g,style,.9,Math.min(h,3),.95,.5);
 }else if(kind==='twist'){
  for(let i=0;i<7;i++){const b=mesh(BOX(1.15*wide,h/7-.03,1.15*wide),i%2?'#B7D9A3':c,style,0,(i+.5)*h/7,0);
   b.rotation.y=i*.32;g.add(b);}
  g.add(mesh(SPH(.5),'#5E9E4A',style,0,h+.25,0));
 }else if(kind==='dome'){
  const base=style==='toy'?mesh(CYL(1.05*wide,1.15*wide,h*.45,24),c,style,0,h*.22,0)
   :mesh(BOX(2*wide,h*.45,1.7*wide),c,style,0,h*.22,0);g.add(base);
  const dome=mesh(SPH(1.02*wide,24,16),rc,style,0,h*.45,0);dome.scale.y=.72;g.add(dome);
  if(style==='block')studs(g,style,1.6,1.3,h*.45+.05,rc);
  windows(g,style,1.7,.8,1.72*wide,.35);
 }else if(kind==='bridge'){
  const deck=mesh(BOX(2.4,.22,.8),c,style,0,.85,0);g.add(deck);
  const arch=mesh(new THREE.TorusGeometry(1.0,.13,10,24,Math.PI),rc,style,0,.85,0);g.add(arch);
  for(const sx of[-1,1])g.add(mesh(BOX(.28,.9,.7),c,style,sx*1.05,.45,0));
  if(style==='block')studs(g,style,2.2,.6,1.0,c);
  if(style==='cute')for(let i=-2;i<=2;i++)g.add(mesh(SPH(.12),'#F6C46E',style,i*.5,1.25+Math.cos(i*.6)*.25,0));
 }else if(kind==='gate'){
  for(const sx of[-1,1])g.add(mesh(style==='toy'?CAP(.3,h*.7):BOX(.55*wide,h,.8),c,style,sx*.62,h/2,0));
  const top=mesh(BOX(1.9*wide,.5,.95),rc,style,0,h+.2,0);g.add(top);
  hipRoof(g,style,2.0*wide,1.1,h+.45,rc,.55);
  const bell=mesh(SPH(.3),'#F6C46E',style,0,h*.62,0);bell.scale.y=1.2;g.add(bell);
 }else if(kind==='church'){
  const body=style==='toy'?mesh(CYL(.85*wide,.95*wide,h,18),c,style,0,h/2,0):mesh(BOX(1.6*wide,h,1.3*wide),c,style,0,h/2,0);
  g.add(body);hipRoof(g,style,1.85*wide,1.55*wide,h,rc,.7);
  const sp=mesh(CONE(.34,1.25,style==='block'?4:16),rc,style,.55*wide,h+.95,0);g.add(sp);
  g.add(mesh(BOX(.07,.5,.07),'#F6C46E',style,.55*wide,h+1.75,0));
  g.add(mesh(BOX(.34,.07,.07),'#F6C46E',style,.55*wide,h+1.82,0));
  windows(g,style,1.3,h,1.32*wide,.55);
 }else if(kind==='temple'){
  const body=mesh(BOX(1.9*wide,h*.72,1.45*wide),c,style,0,h*.36,0);g.add(body);
  hipRoof(g,style,2.35*wide,1.85*wide,h*.72,rc,.72);
  hipRoof(g,style,1.5*wide,1.15*wide,h*.72+.62,'#B85C38',.55);
  for(const sx of[-1,1]){const col=mesh(CYL(.13,.13,h*.72,12),'#8A3324',style,sx*.8*wide,h*.36,.78*wide);g.add(col);
   const tip=mesh(CONE(.16,.5,8),'#F6C46E',style,sx*1.12*wide,h*.78,.85*wide);tip.rotation.z=-sx*.7;g.add(tip);}
  windows(g,style,1.5,h*.6,1.47*wide,.45);
 }else if(kind==='market'){
  const body=mesh(BOX(2.0*wide,h*.62,1.5*wide),c,style,0,h*.31,0);g.add(body);
  const canopy=style==='block'?mesh(BOX(2.4*wide,.2,1.9*wide),rc,style,0,h*.72,0)
   :mesh(CONE(1.65*wide,.75,style==='cute'?4:24),rc,style,0,h*.95,0);
  if(style==='cute')canopy.rotation.y=Math.PI/4;
  g.add(canopy);if(style==='block')studs(g,style,2.1,1.6,h*.85,rc);
  for(let i=0;i<5;i++){const lamp=mesh(SPH(style==='cute'?.15:.11),i%2?'#F6C46E':'#E86A4A',style,-.85+i*.42,h*.58,.85*wide);g.add(lamp);}
  windows(g,style,1.7,h*.5,1.52*wide,.4);
 }else if(kind==='shop'){
  const body=style==='toy'?mesh(CYL(.9*wide,1.0*wide,h,18),c,style,0,h/2,0):mesh(BOX(1.65*wide,h,1.35*wide),c,style,0,h/2,0);
  g.add(body);
  const awn=mesh(BOX(1.85*wide,.12,.75),rc,style,0,h*.62,.85*wide);awn.rotation.x=.42;g.add(awn);
  const sign=mesh(BOX(1.25*wide,.34,.1),'#FFF3D6',style,0,h+.18,.45);g.add(sign);
  if(style==='block')studs(g,style,1.4,1.1,h+.05,c);
  else hipRoof(g,style,1.8*wide,1.5*wide,h,rc,.5);
  windows(g,style,1.3,h*.8,1.37*wide,.45);
 }else{ /* palace / museum */
  const body=style==='toy'?mesh(CYL(1.05*wide,1.18*wide,h,20),c,style,0,h/2,0):mesh(BOX(2.05*wide,h,1.5*wide),c,style,0,h/2,0);
  if(style==='toy')body.scale.z=.78;
  g.add(body);
  for(let i=0;i<5;i++){const col=mesh(CYL(.09,.09,h*.86,10),'#FFF6E6',style,-.8*wide+i*.4*wide,h*.46,.8*wide);g.add(col);}
  hipRoof(g,style,2.4*wide,1.85*wide,h,rc,.68);
  if(/總統府|圓山|故宮|中正|科教館/.test(name)){
   const tw=mesh(BOX(.62*wide,1.15,.62*wide),c,style,0,h+.75,0);g.add(tw);
   hipRoof(g,style,.95*wide,.95*wide,h+1.32,'#3E7A6B',.6);}
  windows(g,style,1.8,h,1.52*wide,.55);
 }
 details(g,name,style,kind,c,rc,h,wide);
 g.traverse(o=>{o.userData.building=name;});
 return g;}

function person(style,i){
 const g=new THREE.Group();g.userData.limbs={};const cols=['#E86A4A','#3164A8','#3DA764','#F6C46E','#7A5AA8','#E8A04A'],c=cols[i%cols.length];
 if(style==='block'){ /* 積木小人 minifig */
  g.add(mesh(BOX(.34,.42,.24),c,style,0,.62,0));
  g.add(mesh(BOX(.3,.4,.24),'#2E4A66',style,0,.2,0));
  const head=mesh(CYL(.21,.21,.3,16),'#F6C46E',style,0,1.0,0);g.add(head);
  g.add(mesh(CYL(.09,.09,.08,10),'#F6C46E',style,0,1.19,0));
  for(const s of[-1,1]){const arm=mesh(BOX(.13,.4,.13),c,style,s*.28,.62,0);arm.rotation.z=s*.35;arm.userData.limb=s<0?'armL':'armR';g.add(arm);
   g.add(mesh(SPH(.055),'#2B2430',style,s*.08,1.03,.2));}
 }else if(style==='toy'){ /* 圓潤塑膠玩具人 */
  g.add(mesh(CAP(.3,.42),c,style,0,.62,0));
  g.add(mesh(SPH(.34),'#FAD3B8',style,0,1.28,0));
  const cap=mesh(SPH(.36),c,style,0,1.42,0);cap.scale.y=.55;g.add(cap);
  for(const s of[-1,1]){const arm=mesh(CAP(.1,.3),c,style,s*.4,.68,0);arm.rotation.z=s*.5;arm.userData.limb=s<0?'armL':'armR';g.add(arm);
   g.add(mesh(SPH(.05),'#2B2430',style,s*.12,1.3,.31));}
 }else{ /* 可愛 Q 版大頭 */
  g.add(mesh(CAP(.26,.2),c,style,0,.42,0));
  const head=mesh(SPH(.52),'#F2B98A',style,0,1.12,0);head.scale.y=.92;g.add(head);
  const hair=mesh(SPH(.55),'#5A4030',style,0,1.34,-.1);hair.scale.set(1.02,.66,1.02);g.add(hair);
  for(const s of[-1,1]){g.add(mesh(SPH(.075),'#2B2430',style,s*.19,1.1,.47));
   g.add(mesh(SPH(.025),'#FFFFFF',style,s*.19+.03,1.15,.53));
   const blush=mesh(SPH(.09),'#F0A868',style,s*.34,.98,.42);blush.scale.z=.4;g.add(blush);
   const arm=mesh(CAP(.09,.18),c,style,s*.36,.48,0);arm.rotation.z=s*.7;arm.userData.limb=s<0?'armL':'armR';g.add(arm);}
  const bow=mesh(CONE(.16,.3,4),'#E86A4A',style,.34,1.52,0);bow.rotation.z=-.6;g.add(bow);
 }
 /* 腿、鞋、包包、帽子、嘴巴：走路擺動用 */
 const legC=style==='block'?'#2E4A66':['#3A4A6B','#6B4A3A','#2E5E4E'][i%3];
 for(const s of[-1,1]){const leg=new THREE.Group();leg.position.set(s*.13,style==='cute'?.34:.42,0);
  const limb=mesh(style==='block'?BOX(.15,.42,.17):CAP(.09,.26),legC,style,0,-.2,0);leg.add(limb);
  const shoe=mesh(BOX(.17,.1,.3),'#FFF6E6',style,0,-.42,.06);leg.add(shoe);
  leg.userData.limb=s<0?'legL':'legR';g.add(leg);}
 const bag=mesh(BOX(.3,.36,.14),['#F6C46E','#E86A4A','#3164A8'][i%3],style,.42,style==='cute'?.55:.72,-.05);
 bag.rotation.z=-.15;g.add(bag);
 if(i%3===0){const hat=mesh(CYL(.34,.38,.07,16),'#F6E3B8',style,0,style==='cute'?1.56:style==='toy'?1.58:1.2,0);g.add(hat);
  g.add(mesh(CYL(.22,.24,.18,16),'#E8C98F',style,0,style==='cute'?1.66:style==='toy'?1.68:1.3,0));}
 if(style!=='block'){const mouth=mesh(new THREE.TorusGeometry(.07,.018,6,14,Math.PI),'#8A4A3A',style,0,style==='cute'?1.0:1.16,style==='cute'?.5:.33);
  mouth.rotation.z=Math.PI;g.add(mouth);}
 g.traverse(o=>{if(o.userData.limb)g.userData.limbs[o.userData.limb]=o;});
 return g;}
function tree(style,i){
 const g=new THREE.Group(),greens=['#3DA764','#5EBB7A','#2E8A52'];
 if(style==='block'){
  g.add(mesh(BOX(.18,.55,.18),'#7A4A2A',style,0,.28,0));
  g.add(mesh(BOX(.78,.78,.78),greens[i%3],style,0,1.0,0));
  g.add(mesh(BOX(.52,.52,.52),greens[(i+1)%3],style,0,1.55,0));
  studs(g,style,.5,.5,1.84,greens[(i+1)%3]);
 }else if(style==='toy'){
  g.add(mesh(CYL(.14,.2,.6,14),'#A86A3A',style,0,.3,0));
  g.add(mesh(SPH(.58),greens[i%3],style,0,1.15,0));
  g.add(mesh(SPH(.4),greens[(i+1)%3],style,.35,1.5,.15));
 }else{
  g.add(mesh(CAP(.15,.35),'#7A4A2A',style,0,.35,0));
  const crown=mesh(SPH(.68),greens[i%3],style,0,1.25,0);crown.scale.y=.9;g.add(crown);
  for(let k=0;k<5;k++)g.add(mesh(SPH(.09),'#F6C46E',style,Math.sin(k*2.4)*.5,1.15+Math.cos(k*1.7)*.35,.45));
  for(const s of[-1,1])g.add(mesh(SPH(.06),'#2B2430',style,s*.18,1.25,.62));
 }
 for(let k=0;k<6;k++){const a=k*1.15+i;g.add(mesh(SPH(.075),k%2?'#F6C46E':'#E86A4A',style,Math.cos(a)*.5,1.05+((k*29)%10)/22,Math.sin(a)*.5));}
 g.add(mesh(CYL(.34,.4,.14,14),'#D8CBB2',style,0,.07,0));
 return g;}

function islandBase(isl,style){
 const g=new THREE.Group();
 if(style==='block'){ /* 方形凸點底板 */
  const plate=mesh(BOX(isl.rx*2,.85,isl.rz*2),'#3DA764',style,0,-.42,0);g.add(plate);
  const side=mesh(BOX(isl.rx*2+.5,.5,isl.rz*2+.5),'#2E8A52',style,0,-.95,0);g.add(side);
  const studGeo=CYL(.16,.16,.14,12),inst=new THREE.InstancedMesh(studGeo,mat('#46B96E',style),400);
  const m4=new THREE.Matrix4();let idx=0;
  for(let x=-isl.rx+.55;x<isl.rx-.3&&idx<400;x+=.72)for(let z=-isl.rz+.55;z<isl.rz-.3&&idx<400;z+=.72){
   if((x/isl.rx)**2+(z/isl.rz)**2<1.02){m4.setPosition(x,.07,z);inst.setMatrixAt(idx++,m4);}}
  inst.count=idx;inst.receiveShadow=true;g.add(inst);
 }else if(style==='toy'){ /* 光滑塑膠島＋圓潤邊 */
  const disc=mesh(CYL(1,1.12,1.15,40),'#8ED081',style,0,-.55,0);disc.scale.set(isl.rx,1,isl.rz);g.add(disc);
  const rim=mesh(new THREE.TorusGeometry(1,.16,12,48),'#F6E3B8',style,0,.02,0);
  rim.rotation.x=Math.PI/2;rim.scale.set(isl.rx,isl.rz,1);g.add(rim);
  const cliff=mesh(CYL(.82,.45,1.5,32),'#E2C48F',style,0,-1.7,0);cliff.scale.set(isl.rx,1,isl.rz);g.add(cliff);
 }else{ /* 可愛蓬蓬島 */
  const disc=mesh(CYL(1,1.08,1.0,36),'#A9D88A',style,0,-.5,0);disc.scale.set(isl.rx,1,isl.rz);g.add(disc);
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;
   const puff=mesh(SPH(.85),'#BFE8A8',style,Math.cos(a)*isl.rx*.96,-.18,Math.sin(a)*isl.rz*.96);
   puff.scale.y=.62;g.add(puff);}
  const cliff=mesh(CYL(.8,.4,1.6,28),'#EBCB9A',style,0,-1.75,0);cliff.scale.set(isl.rx,1,isl.rz);g.add(cliff);
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.4;
   const star=mesh(CONE(.2,.5,5),'#F6C46E',style,Math.cos(a)*isl.rx*.8,1.5+((i*37)%10)/8,Math.sin(a)*isl.rz*.8);
   star.rotation.z=.5;g.add(star);}
 }
 /* 島名牌 */
 const sign=mesh(BOX(2.6,.62,.16),'#FFF6E6',style,0,.75,isl.rz+.25);g.add(sign);
 const post=mesh(BOX(.16,.8,.16),'#7A4A2A',style,0,.3,isl.rz+.25);g.add(post);
 sign.userData.island=isl;pickables.push(sign);
 g.position.set(isl.x,0,isl.z);
 return g;}

function bridgeBetween(a,b,style){
 const g=new THREE.Group(),dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)-9.5;
 const deck=style==='toy'?mesh(CAP(.55,len), '#E8B87A',style,0,.15,0):mesh(BOX(len,.28,1.5),'#D9A868',style,0,.15,0);
 if(style==='toy'){deck.rotation.z=Math.PI/2;deck.scale.z=.5;}
 g.add(deck);
 for(const s of[-1,1]){
  const rail=mesh(BOX(len,.14,.14),style==='cute'?'#E86A4A':'#8A5A34',style,0,.72,s*.68);g.add(rail);
  for(let i=0;i<=6;i++){const p=mesh(style==='cute'?SPH(.17):BOX(.16,.6,.16),style==='cute'?'#F6C46E':'#8A5A34',style,-len/2+i*len/6,.45,s*.68);g.add(p);}}
 if(style==='block')studs(g,style,len*.92,1.2,.34,'#C98F4E');
 for(let i=0;i<=4;i++)for(const s of[-1,1])lantern(g,style,-len/2+i*len/4,1.12,s*.68,'#F6C46E',.1);
 g.position.set((a.x+b.x)/2,0,(a.z+b.z)/2);g.rotation.y=-Math.atan2(dz,dx);
 return g;}

function buildScene(style){
 if(built[style])return built[style];
 const g=new THREE.Group();pickables=[];
 /* 水面 */
 const waterCol=style==='block'?'#2E9BD8':style==='toy'?'#7FD8E8':'#A7D3F2';
 const water=new THREE.Mesh(new THREE.CircleGeometry(34,48),mat(waterCol,style,{roughness:style==='toy'?.1:.35}));
 water.rotation.x=-Math.PI/2;water.position.y=-2.15;water.receiveShadow=true;g.add(water);
 if(style==='block'){for(let i=0;i<46;i++){const a=i*2.4,r=15+(i*7)%16;
   const w=mesh(BOX(.85,.16,.85),'#5FC3EE',style,Math.cos(a)*r,-2.0,Math.sin(a)*r*.72);g.add(w);}}
 if(style==='cute'){for(let i=0;i<22;i++){const a=i*1.7,r=14+(i*5)%15;
   const w=mesh(SPH(.42),'#FFFFFF',style,Math.cos(a)*r,-2.05,Math.sin(a)*r*.72);w.scale.set(1.7,.32,.8);g.add(w);}}
 const locals=[];
 for(const isl of ISLANDS){
  const ig=islandBase(isl,style);g.add(ig);
  isl.sites.forEach((name,i)=>{
   const col=i%5,row=Math.floor(i/5);
   const lx=(col-2)*2.55+((i*37)%10-5)*.05,lz=(row-1)*3.15+((i*53)%10-5)*.05;
   const b=building(name,style);
   b.position.set(isl.x+lx,.08,isl.z+lz);
   b.rotation.y=((i*29)%10-5)*.035;
   b.traverse(o=>{o.userData.island=isl;});
   g.add(b);locals.push(b);});
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.5;
   const t=tree(style,i+Math.round(Math.abs(isl.x)));t.position.set(isl.x+Math.cos(a)*isl.rx*.82,.05,isl.z+Math.sin(a)*isl.rz*.82);
   t.scale.setScalar(.9+((i*31)%10)/28);g.add(t);}
  for(let i=0;i<5;i++){const p=person(style,i+Math.round(Math.abs(isl.z)));
   p.userData.walk={cx:isl.x,cz:isl.z,rx:isl.rx*.68,rz:isl.rz*.68,ph:i*1.35,sp:.12+i*.025};
   p.scale.setScalar(style==='cute'?1.05:.95);g.add(p);locals.push(p);}
 }
 g.add(bridgeBetween(ISLANDS[0],ISLANDS[1],style));
 g.add(bridgeBetween(ISLANDS[2],ISLANDS[3],style));
 g.add(bridgeBetween(ISLANDS[0],ISLANDS[2],style));
 g.add(bridgeBetween(ISLANDS[1],ISLANDS[3],style));
 /* 船 */
 for(let i=0;i<3;i++){
  const boat=new THREE.Group(),bx=[-3,4,0][i],bz=[13.5,-13.8,0][i];
  const hull=style==='toy'?mesh(CAP(.55,1.7),'#E86A4A',style,0,0,0):mesh(BOX(2.5,.55,1.0),'#B85C38',style,0,0,0);
  if(style==='toy'){hull.rotation.z=Math.PI/2;hull.scale.z=.8;}
  boat.add(hull);
  boat.add(mesh(BOX(.12,1.5,.12),'#7A4A2A',style,0,.9,0));
  const sail=mesh(CONE(.75,1.5,style==='block'?4:18),'#FFF6E6',style,.35,1.0,0);sail.scale.z=.28;boat.add(sail);
  boat.add(mesh(BOX(.75,.5,.65),'#FFF6E6',style,-.55,.45,0));
  boat.add(mesh(BOX(.85,.12,.75),'#3164A8',style,-.55,.76,0));
  const bflag=mesh(BOX(.42,.28,.03),'#E86A4A',style,.22,1.78,0);bflag.userData.flag=1;boat.add(bflag);
  for(let wI=0;wI<3;wI++){const wake=mesh(SPH(.3),'#FFFFFF',style,-1.5-wI*.55,-.28,(wI-1)*.28);wake.scale.set(1.8,.25,.7);boat.add(wake);}
  lantern(boat,style,.95,.75,.3,'#F6C46E',.11);
  boat.position.set(bx,-1.85,bz);boat.rotation.y=i*1.2;boat.userData.boat=i;g.add(boat);locals.push(boat);}
 built[style]={group:g,locals,pickables:pickables.slice()};
 return built[style];}

function ensure(){
 if(renderer)return;
 host=document.createElement('div');host.id='remodelHost';
 host.style.cssText='position:fixed;inset:0;top:54px;z-index:40;display:none;background:linear-gradient(#BFE6FA,#EAF7FF 55%,#D8F0E8);touch-action:none;overflow:hidden';
 document.body.appendChild(host);
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 host.appendChild(renderer.domElement);
 scene=new THREE.Scene();scene.fog=new THREE.Fog(0xdff2fb,58,105);
 camera=new THREE.PerspectiveCamera(42,1,.1,220);
 scene.add(new THREE.HemisphereLight(0xffffff,0x9fc8a8,1.05));
 const sun=new THREE.DirectionalLight(0xffffff,2.0);sun.position.set(22,32,14);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 sun.shadow.camera.left=-30;sun.shadow.camera.right=30;sun.shadow.camera.top=24;sun.shadow.camera.bottom=-24;
 scene.add(sun);
 root=new THREE.Group();scene.add(root);
 /* 資訊卡＋島嶼聚焦列（下方，不遮作品） */
 infoEl=document.createElement('div');
 infoEl.style.cssText='position:absolute;left:12px;bottom:64px;z-index:5;max-width:min(340px,78vw);background:#FFF9EEF2;border:2px solid #3A3352;border-radius:16px;padding:10px 14px;font:700 15px -apple-system,"Noto Sans TC",sans-serif;color:#3A3352;box-shadow:0 6px 18px rgba(14,22,32,.22)';
 infoEl.innerHTML='點一棟建築看名稱 <span style="font-size:12.5px;opacity:.75">Tap a building</span>';
 host.appendChild(infoEl);
 const bar=document.createElement('div');bar.id='remodelBar';
 const st=document.createElement('style');st.textContent='@media(max-width:760px){#remodelBar button span{display:none}}';host.appendChild(st);
 bar.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:5;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;width:min(680px,96vw)';
 const mkBtn=(zh,en,fn)=>{const b=document.createElement('button');b.type='button';
  b.innerHTML=zh+' <span style="font-size:11.5px;opacity:.75">'+en+'</span>';
  b.style.cssText='min-height:40px;padding:6px 2px;overflow:hidden;border-radius:999px;border:2px solid #3A3352;background:#fff;color:#3A3352;font:700 13px -apple-system,"Noto Sans TC",sans-serif;cursor:pointer;white-space:nowrap';
  b.addEventListener('click',fn);bar.appendChild(b);return b;};
 mkBtn('全島','All',()=>{tTarget.set(0,0,0);tDist=55;});
 for(const isl of ISLANDS)mkBtn(isl.zh.replace('建築',''),isl.en.split(' ')[0],()=>{
  tTarget.set(isl.x,0,isl.z);tDist=24;
  infoEl.innerHTML=isl.zh+' <span style="font-size:12.5px;opacity:.75">'+isl.en+' · 15 棟</span>';});
 host.appendChild(bar);
 /* 拖曳旋轉／縮放／點選 */
 const pointers=new Map();let moved=0,lastPinch=0;
 const el=renderer.domElement;
 el.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,[e.clientX,e.clientY]);moved=0;el.setPointerCapture(e.pointerId);});
 el.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  const prev=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pointers.size===1){const dx=e.clientX-prev[0],dy=e.clientY-prev[1];moved+=Math.abs(dx)+Math.abs(dy);
   theta-=dx*.006;phi=Math.min(1.32,Math.max(.42,phi-dy*.005));auto=false;}
  else if(pointers.size===2){const pts=[...pointers.values()];
   const d=Math.hypot(pts[0][0]-pts[1][0],pts[0][1]-pts[1][1]);
   if(lastPinch)tDist=Math.min(70,Math.max(15,tDist*lastPinch/d));lastPinch=d;moved+=9;}});
 const up=e=>{pointers.delete(e.pointerId);lastPinch=0;
  if(moved<7&&e.type==='pointerup')pick(e);};
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 el.addEventListener('wheel',e=>{e.preventDefault();tDist=Math.min(70,Math.max(15,tDist*(e.deltaY>0?1.1:.9)));},{passive:false});
 function pick(e){
  const r=el.getBoundingClientRect();
  const nd=new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
  const ray=new THREE.Raycaster();ray.setFromCamera(nd,camera);
  const hits=ray.intersectObjects(root.children,true);
  for(const hit of hits){const n=hit.object.userData.building,isl=hit.object.userData.island;
   if(n){infoEl.innerHTML=n+' <span style="font-size:12.5px;opacity:.75">'+(EN[n]||'')+'</span><br><span style="font-size:12.5px;font-weight:600;opacity:.8">'+(isl?isl.zh+' '+isl.en:'')+'</span>';return;}
   if(isl&&hit.object.userData.island&&!n){tTarget.set(isl.x,0,isl.z);tDist=24;
    infoEl.innerHTML=isl.zh+' <span style="font-size:12.5px;opacity:.75">'+isl.en+' · 15 棟</span>';return;}}}
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
 new ResizeObserver(resize).observe(host);resize();
 const clock=new THREE.Clock();
 (function loop(){requestAnimationFrame(loop);
  if(host.style.display==='none')return;
  const t=clock.getElapsedTime();
  if(auto)theta+=.0007;
  target.lerp(tTarget,.06);dist+=(tDist-dist)*.08;
  camera.position.set(target.x+dist*Math.sin(phi)*Math.sin(theta),dist*Math.cos(phi),target.z+dist*Math.sin(phi)*Math.cos(theta));
  camera.lookAt(target.x,0,target.z);
  const cur=built[curStyle];
  if(cur)for(const o of cur.locals){
   if(o.userData.walk){const w=o.userData.walk,a=t*w.sp+w.ph;
    o.position.set(w.cx+Math.cos(a)*w.rx,.08+Math.abs(Math.sin(t*6+w.ph))*.06,w.cz+Math.sin(a)*w.rz);
    o.rotation.y=-a-Math.PI/2+Math.PI;
    const sw=Math.sin(t*6+w.ph),L=o.userData.limbs||{};
    if(L.legL)L.legL.rotation.x=sw*.75;if(L.legR)L.legR.rotation.x=-sw*.75;
    if(L.armL)L.armL.rotation.x=-sw*.6;if(L.armR)L.armR.rotation.x=sw*.6;
    o.rotation.z=Math.sin(t*6+w.ph)*.045;}
   if(o.userData.boat!==undefined){o.position.y=-1.85+Math.sin(t*1.3+o.userData.boat*2)*.09;
    o.rotation.z=Math.sin(t*1.1+o.userData.boat)*.045;}}
  root.traverse(o=>{if(o.userData.flag)o.rotation.y=Math.sin(t*3.2+o.position.x)*.35;});
  renderer.render(scene,camera);})();}

export function setRemodelStyle(style){
 ensure();curStyle=style;
 if(style==='japanese'){host.style.display='none';return;}
 const {group}=buildScene(style);
 root.clear();root.add(group);
 host.style.display='block';
 host.style.top=innerWidth<=760?'112px':'54px';
 if(innerWidth<=760&&tTarget.lengthSq()===0){tDist=82;dist=Math.max(dist,70);}
 const labels={block:'積木風 Block 真建模',toy:'玩具風 Toy 真建模',cute:'可愛風 Cute 真建模'};
 infoEl.innerHTML=(labels[style]||'')+'<br><span style="font-size:12.5px;font-weight:600;opacity:.8">四島 60 棟 · 點建築看名稱 Tap a building</span>';}
