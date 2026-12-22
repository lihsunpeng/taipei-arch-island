/* 按鈕群可往下縮小收合（2026-12-20 立勛實機批評：按鈕遮住全貌）：
   預設收合只留緊湊工具列（回主頁＋展開/收起），點展開往下展開全部按鈕群，
   點收起縮回，島嶼全貌完整可見。原 Coding 功能逐項保留，只控制顯示/隱藏。
   台北島：開頭說明（致敬原文）為展開區，進入地圖後自動收合；
   展開時工具列下方再顯示致敬原文一字不改。建築小卡/面板不收合，點建築照常開卡。 */
(function(){
 var css=document.createElement('style');
 css.textContent=[
 '#uiBar{position:fixed;top:calc(8px + env(safe-area-inset-top,0px));left:calc(8px + env(safe-area-inset-left,0px));z-index:9999;display:flex;gap:6px;align-items:center;font-family:inherit}',
 '#uiBar a,#uiToggle{display:inline-flex;align-items:center;min-height:44px;padding:6px 14px;border-radius:999px;font-weight:800;font-size:14px;text-decoration:none;cursor:pointer;box-shadow:0 2px 8px #0003;border:2px solid #26323822;background:#FFF9EE;color:#263238;font-family:inherit;line-height:1.15}',
 '#uiBar a{background:#17304A;color:#fff}',
 '#uiToggle{background:#E8A04A;color:#fff;border-color:#fff}',
 '#uiBar .en{font-size:12px;font-weight:700;margin-left:5px;opacity:.85}',
 '#uiTribute{display:none;position:fixed;top:calc(60px + env(safe-area-inset-top,0px));left:calc(8px + env(safe-area-inset-left,0px));right:calc(8px + env(safe-area-inset-right,0px));z-index:9997;background:#FFF9EE;border:1px solid #E07856;border-radius:14px;padding:10px 12px;font-size:13px;line-height:1.6;box-shadow:0 2px 8px #0002;color:#263238}',
 '#uiTribute a{color:#D95D39}',
 'body:not(.ui-collapsed):not(.ui-intro):not(.ui-own-tribute) #uiTribute{display:block}',
 'body:not(.ui-collapsed) #xdock{top:calc(262px + env(safe-area-inset-top,0px))}',
 /* 收合態：所有按鈕群隱藏，只留工具列（小卡/面板/標籤不收） */
 'body.ui-intro #styleTop,body.ui-intro #xdock,body.ui-intro #xtry,body.ui-intro .first-launch-badge{display:none!important}', /* v71: 開場隱藏徽章不壓島嶼選單 */
 'body.ui-collapsed #root :has(canvas)>*:not(canvas):not(:has(canvas)):not(:has(a[href])):not([aria-label]):not(.ui-keep){display:none!important}', /* v72: 對話框旗幟/編號標籤(.ui-keep)不收合，修 v70 誤藏 */
 'body.ui-collapsed #styleTop,body.ui-collapsed #xdock,body.ui-collapsed #xtry,body.ui-collapsed .first-launch-badge,body.ui-collapsed #top,body.ui-collapsed #dock,body.ui-collapsed #hint,body.ui-collapsed .ui-chrome{display:none!important}',
 /* 展開態：按鈕群往下展開，避開工具列與致敬框，不遮作品 */
 '@keyframes uiSlideDown{from{transform:translateY(-14px)}to{transform:translateY(0)}}',
 'body:not(.ui-collapsed) #styleTop{top:calc(150px + env(safe-area-inset-top,0px));animation:uiSlideDown .28s ease}',
 'body:not(.ui-collapsed) #top{top:calc(60px + env(safe-area-inset-top,0px));animation:uiSlideDown .28s ease}',
 'body:not(.ui-collapsed) #dock{animation:uiSlideDown .28s ease}',
 'body:not(.ui-collapsed) .ui-chrome{animation:uiSlideDown .28s ease}',
 'body:not(.ui-collapsed) #tribute{order:-1}',
 '@media(max-width:640px){#uiBar a,#uiToggle{min-height:44px;padding:6px 12px;font-size:13px}}'
 ].join('\n');
 document.head.appendChild(css);

 var bar=document.createElement('div');bar.id='uiBar';
 bar.innerHTML='<a href="https://lihsunpeng.github.io/lihsun-studio/?v=65">← 回主網頁<span class="en">Home</span></a>';
 var toggle=document.createElement('button');toggle.type='button';toggle.id='uiToggle';
 bar.appendChild(toggle);document.body.appendChild(bar);

 var trib=document.createElement('div');trib.id='uiTribute';
 trib.innerHTML='向 <a href="https://puma.taipei" target="_blank" rel="noopener noreferrer">Puma 的 HEART 政策島</a> 致敬。本頁為獨立建築導覽創作，靈感來源來自Puma的HEART政策島的二創，非官方、未獲授權或背書；互動語彙受其啟發，內容與觀點為本頁自製。';
 document.body.appendChild(trib);
 if(document.getElementById('tribute'))document.body.classList.add('ui-own-tribute');

 function introPresent(){return !!document.querySelector('[data-intro-scroll]');}
 function setCollapsed(c){
  document.body.classList.toggle('ui-collapsed',c);
  toggle.setAttribute('aria-expanded',c?'false':'true');
  toggle.innerHTML=c?'▼ 展開按鈕<span class="en">Expand</span>':'▲ 收起按鈕<span class="en">Collapse</span>';
 }
 var startExpanded=new URLSearchParams(location.search).get('ui')==='expanded';
 setCollapsed(!startExpanded);

 toggle.addEventListener('click',function(){
  if(introPresent()&&!document.body.classList.contains('ui-collapsed')){
   /* 開頭說明收合＝進入地圖並收合按鈕，看全貌 */
   var btns=document.querySelectorAll('#root button');
   for(var i=0;i<btns.length;i++){if(btns[i].textContent.indexOf('開始散步')>=0){btns[i].click();break;}}
   setCollapsed(true);return;
  }
  setCollapsed(!document.body.classList.contains('ui-collapsed'));
 });

 /* 台北 React 按鈕群標記：地圖模式下最外層含按鈕的覆蓋層（底部島列/編號/頂部列），
    排除含照片連結的建築小卡、aria-label 面板、開頭說明與標籤 */
 var prevIntro=null;
 function tagChrome(){
  var intro=introPresent();
  document.body.classList.toggle('ui-intro',intro);
  if(prevIntro===null&&intro)setCollapsed(false);
  else if(prevIntro===false&&intro)setCollapsed(false);
  else if(prevIntro===true&&!intro&&!startExpanded)setCollapsed(true);
  prevIntro=intro;
  var root=document.getElementById('root');if(!root)return;
  var els=root.querySelectorAll('div');
  for(var i=0;i<els.length;i++){
   var el=els[i];
   /* v72: 人物/船對話框旗幟與建築編號標籤是 pointer-events:none 的浮層，標記保留，收合不藏 */
   if(!el.classList.contains('ui-keep')&&el.style&&el.style.pointerEvents==='none'&&el.style.position==='absolute'&&!el.querySelector('button')&&!el.querySelector('canvas')){
    var lt=(el.textContent||'').trim();
    if(lt.length>0&&lt.length<60)el.classList.add('ui-keep');
   }
   if(el.classList.contains('ui-chrome'))continue;
   var cs=getComputedStyle(el);
   if(cs.position!=='absolute'&&cs.position!=='fixed')continue;
   if(el.querySelector('canvas'))continue;
   if(el.querySelector('[data-intro-scroll]'))continue;
   if(el.querySelector('a[href]'))continue;
   if(el.getAttribute('aria-label'))continue;
   if(!el.querySelector('button'))continue;
   var r=el.getBoundingClientRect();
   if(r.width<120||r.height<36)continue;
   var p=el.parentElement,covered=false;
   while(p&&p!==root){if(p.classList&&p.classList.contains('ui-chrome')){covered=true;break;}p=p.parentElement;}
   if(!covered)el.classList.add('ui-chrome');
  }
 }
 tagChrome();
 setInterval(tagChrome,300);
 if(window.MutationObserver){
  var deb=null;
  /* 節流而非防抖：標籤浮層持續重繪，防抖會永遠等不到，旗幟就一直被藏 */
  new MutationObserver(function(){if(deb)return;deb=setTimeout(function(){deb=null;tagChrome();},60);})
   .observe(document.body,{childList:true,subtree:true});
 }
})();
