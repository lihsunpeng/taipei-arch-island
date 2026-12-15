(function(){
 var grid=document.createElement('div');grid.id='pixelGrid';document.body.appendChild(grid);
 var btn=document.createElement('button');btn.id='pixelToggle';btn.type='button';
 function render(){var on=document.body.classList.contains('pixel');
  btn.textContent=on?'▦ 像素 Pixel ⇄ 原版':'▦ 原版 Original ⇄ 像素';
  btn.setAttribute('aria-pressed',on?'true':'false');grid.style.display=on?'block':'none';}
 btn.addEventListener('click',function(){document.body.classList.toggle('pixel');render();});
 document.body.classList.add('pixel');document.body.appendChild(btn);render();
})();
