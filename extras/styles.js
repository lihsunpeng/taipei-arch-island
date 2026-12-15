(function(){
 /* 四種風格隨時切換＋音樂配合：積木/玩具/可愛=真建模四島60棟本體重塑（remodel.js），日式=原版 */
 var STYLES=[['block','積木','Block'],['toy','玩具','Toy'],['cute','可愛','Cute'],['japanese','日式','Japanese']];
 var grid=document.createElement('div');grid.id='styleGrid';document.body.appendChild(grid);
 var fx=document.createElement('div');fx.id='styleFx';document.body.appendChild(fx);
 var top=document.createElement('div');top.id='styleTop';
 top.innerHTML='<span class="ttl">台北建築島 <span class="en">TAIPEI ARCHITECTURE ISLAND · 風格 Style</span></span>';
 var wrap=document.createElement('div');wrap.id='styleBtns';top.appendChild(wrap);
 var musicBtn=document.createElement('button');musicBtn.type='button';musicBtn.id='styleMusic';
 musicBtn.innerHTML='♪ 音樂 <span class="en">Music</span>';musicBtn.setAttribute('aria-pressed','false');
 var btns={};
 STYLES.forEach(function(s){var b=document.createElement('button');b.type='button';
  b.innerHTML=s[1]+' <span class="en">'+s[2]+'</span>';b.dataset.style=s[0];
  b.addEventListener('click',function(){setStyle(s[0]);});wrap.appendChild(b);btns[s[0]]=b;});
 top.appendChild(musicBtn);document.body.appendChild(top);document.body.classList.add('styled');

 /* ---- 音樂：日式=原 ambient.mp3；積木=晶片音、玩具=音樂盒、可愛=彈跳旋律（WebAudio 即時合成） ---- */
 var AC=null,master=null,timer=null,step=0,musicOn=false,cur='japanese';
 var NOTES={C4:261.63,D4:293.66,E4:329.63,F4:349.23,G4:392,A4:440,B4:493.88,C5:523.25,D5:587.33,E5:659.25,G5:783.99,A5:880,C3:130.81,G3:196,A3:220,F3:174.61,E3:164.81};
 var SONGS={
  block:{bpm:150,wave:'square',vol:.05,mel:['C5','E5','G5','E5','A5','G5','E5','C5','D5','F4','A4','F4','G4','B4','D5','B4'],bass:['C3',null,'G3',null,'A3',null,'E3',null,'F3',null,'C3',null,'G3',null,'G3',null]},
  toy:{bpm:72,wave:'sine',vol:.14,mel:['C5',null,'E5',null,'G5',null,'E5',null,'A4',null,'C5',null,'D5',null,null,null],bass:['C3',null,null,null,'F3',null,null,null,'C3',null,null,null,'G3',null,null,null]},
  cute:{bpm:116,wave:'triangle',vol:.12,mel:['E5','G5','A5','G5','E5','D5','E5',null,'C5','D5','E5','G5','A5',null,'G5',null],bass:['C3',null,'G3',null,'A3',null,'E3',null,'F3',null,'G3',null,'C3',null,null,null]}};
 function tone(freq,wave,vol,dur){var o=AC.createOscillator(),g=AC.createGain();
  o.type=wave;o.frequency.value=freq;g.gain.setValueAtTime(vol,AC.currentTime);
  g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+dur);
  o.connect(g);g.connect(master);o.start();o.stop(AC.currentTime+dur+.05);}
 function startSynth(style){stopSynth();var s=SONGS[style];if(!s)return;
  if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.9;master.connect(AC.destination);}
  if(AC.state==='suspended')AC.resume();step=0;
  var spb=60/s.bpm/2;
  timer=setInterval(function(){var i=step%16;
   if(s.mel[i])tone(NOTES[s.mel[i]],s.wave,s.vol,spb*1.8);
   if(s.bass[i])tone(NOTES[s.bass[i]],'sine',s.vol*.9,spb*3);
   step++;},spb*1000);}
 function stopSynth(){if(timer){clearInterval(timer);timer=null;}}
 function origMusic(){return window.__music||null;}
 function applyMusic(){var m=origMusic();
  if(!musicOn){stopSynth();if(m&&!m.paused)m.pause();return;}
  if(cur==='japanese'){stopSynth();
   if(m){m.volume=.55;var p=m.play();if(p&&p.catch)p.catch(function(){});}
   else{var a=new Audio('ambient.mp3?v=50');a.loop=true;a.volume=.55;a.setAttribute('playsinline','');window.__music=a;a.play().catch(function(){});}}
  else{if(m&&!m.paused)m.pause();startSynth(cur);}}
 musicBtn.addEventListener('click',function(){musicOn=!musicOn;
  musicBtn.setAttribute('aria-pressed',musicOn?'true':'false');applyMusic();});
 /* 原頁音樂鈕若已在播，切風格時自動跟著換 */
 setInterval(function(){var m=origMusic();
  if(m&&!m.paused&&cur!=='japanese'&&!musicOn){musicOn=true;musicBtn.setAttribute('aria-pressed','true');applyMusic();}},800);

 var remodelApi=null,remodelLoading=false;
 function applyRemodel(name){
  if(remodelApi){remodelApi.setRemodelStyle(name);return;}
  if(name==='japanese'||remodelLoading)return;remodelLoading=true;
  import('./remodel.js?v=1').then(function(m){remodelApi=m;remodelApi.setRemodelStyle(cur);})
   .catch(function(e){remodelLoading=false;console.warn('remodel load failed',e);});}
 function setStyle(name){cur=name;document.body.dataset.style=name;applyRemodel(name);
  STYLES.forEach(function(s){btns[s[0]].setAttribute('aria-pressed',s[0]===name?'true':'false');});
  try{localStorage.setItem('taipei-style',name);}catch(e){}
  if(musicOn)applyMusic();}
 var saved='japanese';try{saved=localStorage.getItem('taipei-style')||'japanese';}catch(e){}
 var q=new URLSearchParams(location.search).get('style');if(q&&btns[q])saved=q;
 if(!btns[saved])saved='japanese';
 setStyle(saved);
})();
