(function(){
'use strict';
var P=[['Negro','#1f1f22',1],['Blanco titanio','#fbfaf6',1.3],['Bermellón','#e8452c',1],['Naranja','#f7861d',1],['Amarillo limón','#fbe12d',1],
['Azul ultramar','#2b48b4',1],['Azul cerúleo','#1f93d6',1],['Siena tostada','#94461f',1],['Verde viridiana','#22705a',1],['Verde savia','#6f8a1f',1]];
var KEY='recetas-mezcla';
function $(id){return document.getElementById(id);}
function rgb(h){return [1,3,5].map(function(i){return parseInt(h.substr(i,2),16);});}
function hex(c){return '#'+c.map(function(v){return (256+Math.round(v)).toString(16).slice(1);}).join('');}
function lin(v){v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);}
function srgb(v){return 255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055);}
P.forEach(function(p,i){p[1]=Pigments.swatch(i);});
function mix(q){return Pigments.mix(q);}
function lab(h){
  var c=rgb(h).map(lin),r=c[0],g=c[1],b=c[2];
  function f(t){return t>.008856?Math.pow(t,1/3):7.787*t+16/116;}
  var x=f((.4124*r+.3576*g+.1805*b)/.9505),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.089);
  return [116*y-16,500*(x-y),200*(y-z)];
}
function score(a,b){
  var x=lab(a),y=lab(b),d=Math.sqrt(Math.pow(x[0]-y[0],2)+Math.pow(x[1]-y[1],2)+Math.pow(x[2]-y[2],2));
  return d<1?100:Math.max(0,Math.min(99,Math.round(100-d*1.2)));
}
function colorName(h){
  var c=rgb(h),mx=Math.max.apply(0,c),mn=Math.min.apply(0,c),d=mx-mn,l=lab(h)[0],hu=0,n;
  if(d)hu=60*(mx===c[0]?((c[1]-c[2])/d+6)%6:mx===c[1]?(c[2]-c[0])/d+2:(c[0]-c[1])/d+4);
  if(!mx||d/mx<.15)n=l>80?'Blanco':l<25?'Negro':'Gris';
  else n=hu<18||hu>=345?'Rojo':hu<42?(l<50?'Marrón':'Naranja'):hu<68?(l<55?'Oliva':'Amarillo'):hu<160?'Verde':hu<200?'Turquesa':hu<250?'Azul':hu<295?'Violeta':'Rosa';
  return n+(l>70?' claro':l<35?' oscuro':' medio');
}

var q,history,goal,current,free=false,snap=null;
function fmt(n){var w=Math.floor(n),f=Math.round((n-w)*4);return (w||!f?w:'')+['','¼','½','¾'][f];}
function zeros(){return [0,0,0,0,0,0,0,0,0,0];}
function setFree(on){
  free=on;$('stage').className=on?'stage free':'stage';
  $('tsub').textContent=on?'Tu mezcla de ahora':'¡Intenta mezclarlo!';
}
function newGoal(color,recipe){
  setFree(false);snap=null;
  goal={c:color,q:recipe,n:colorName(color)};
  $('tsw').style.background=color;$('tname').textContent=goal.n;reset();
}
function randomGoal(){
  var r,n,i,k,c;
  do{
    r=zeros();n=2+Math.floor(Math.random()*3);
    for(k=0;k<n;k++){i=Math.floor(Math.random()*10);if(i===0&&Math.random()<.7)i=1;r[i]+=r[i]<2?1:0;}
    c=mix(r);
  }while(r.filter(Boolean).length<2||(goal&&score(c,goal.c)>75));
  newGoal(c,r);
}
function reset(){q=zeros();history=[];update();}
function update(){
  current=mix(q);
  var s=free?0:(current?score(current,goal.c):0);
  if(free){$('tsw').style.background=current||'#fffaf0';$('tname').textContent=current?colorName(current):'Plato vacío';}
  $('paint').style.background=current||'#fffaf0';
  $('score').innerHTML=!current?'Toca una pintura':'<b>'+s+'%</b> parecido'+(s>=80&&s<100?'<small>Guardar</small>':'!');
  $('score').className=s===100?'perfect':'';
  if(s===100&&$('win').hidden)Sound.play('win',.22);
  tiles.forEach(function(t,i){var e=t.lastChild;e.textContent=fmt(q[i]);e.className=q[i]?'':'zero';});
  $('win').hidden=s<100;
  if(s<100&&$('save').disabled){$('save').disabled=false;$('save').textContent='Guardar receta';}
  try{localStorage.setItem('estado',JSON.stringify({g:goal,q:q,h:history,f:free}));}catch(e){}
}
var timer;
function toast(msg){var t=$('toast');t.style.transform='';t.style.opacity='';t.textContent=msg;t.hidden=false;clearTimeout(timer);timer=setTimeout(function(){t.hidden=true;},3500);}
(function(){
  var t=$('toast'),x0,y0,dx=0,dy=0;
  function back(){t.style.transform='';t.style.opacity='';}
  t.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=dy=0;});
  t.addEventListener('touchmove',function(e){
    dx=e.touches[0].clientX-x0;dy=e.touches[0].clientY-y0;
    t.style.transform='translate('+dx+'px,'+Math.min(0,dy)+'px)';t.style.opacity=1-Math.min(1,Math.abs(dx)/220);
  });
  t.addEventListener('touchend',function(){if(Math.abs(dx)>45||dy<-20){t.hidden=true;clearTimeout(timer);}back();});
  t.onclick=function(){t.hidden=true;clearTimeout(timer);};
})();

function add(i,a){snap=null;q[i]+=a;history.push([i,a]);update();}
function tip(){try{if(!localStorage.getItem('gota')){localStorage.setItem('gota','1');toast('Consejo: mantén pulsada una pintura para añadir solo una gotita 💧');}}catch(e){}}
var tiles=P.map(function(p,i){
  var b=document.createElement('button');
  b.className='tile';b.style.left=(2.5+i%5*19.2)+'%';b.style.top=i<5?'2%':'52%';
  b.innerHTML='<i style="background:'+p[1]+'"></i>'+p[0].replace(' ','<br>')+'<em></em>';
  var t,T='ontouchstart' in window;
  function stop(){clearTimeout(t);}
  function start(){b.held=false;stop();t=setTimeout(function(){b.held=true;add(i,.25);Sound.play('drop');if(navigator.vibrate)navigator.vibrate(12);},450);}
  b.addEventListener(T?'touchstart':'mousedown',start);
  (T?['touchend','touchmove','touchcancel']:['mouseup','mouseleave']).forEach(function(n){b.addEventListener(n,stop);});
  b.oncontextmenu=function(){return false;};
  b.onclick=function(){if(b.held){b.held=false;return;}add(i,1);tip();};
  $('paints').appendChild(b);return b;
});
function hint(){
  var sum=function(a){return a.reduce(function(x,y){return x+y;},0);},best=-1,val=0,i,t,v,d;
  if(current&&score(current,goal.c)===100)return toast('¡Ya lo tienes!');
  if(goal.q){
    for(i=0;i<10;i++)if(q[i]&&!goal.q[i])return toast('El '+P[i][0]+' no hace falta. Prueba con Deshacer.');
    t=sum(goal.q);v=sum(q)||1;
    for(i=0;i<10;i++){d=goal.q[i]/t-q[i]/v;if(d>val){val=d;best=i;}}
  }else{
    val=current?score(current,goal.c):-1;
    for(i=0;i<10;i++){t=q.slice();t[i]++;v=score(mix(t),goal.c);if(v>val){val=v;best=i;}}
  }
  if(best<0)return toast('Ya estás muy cerca. Prueba deshacer un paso.');
  var extra=current&&lab(goal.c)[0]-lab(current)[0]>5&&best===1?' para aclarar':'';
  toast('Prueba añadir un poco de '+P[best][0]+extra+'.');
}

function load(){
  var a,fix=false;
  try{a=JSON.parse(localStorage.getItem(KEY))||[];}catch(e){a=[];}
  a.forEach(function(r,i){if(!r.id){r.id=Date.now()-i-1;fix=true;}});
  if(fix)try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){}
  return a;
}
function lastId(){try{return +localStorage.getItem('ultima')||0;}catch(e){return 0;}}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var TAG='<span class="tag">¡Nuevo!</span>';
function store(a){try{localStorage.setItem(KEY,JSON.stringify(a));return true;}catch(e){toast('No se pudo guardar en este teléfono.');return false;}}
/* Best recipe using only the paints she chose: highest score, then fewest steps, then closest colour */
function best(used,mine,target,loose){
  var t=lab(target),total=mine.reduce(function(a,b){return a+b;},0),k=used.length,max=1,combos=k+1,win=null,c=zeros();
  while(max<30&&combos*(max+1+k)/(max+1)<=30000){max++;combos=combos*(max+k)/max;}
  function check(q,n){
    var m=mix(q),l=lab(m),d=Math.sqrt(Math.pow(l[0]-t[0],2)+Math.pow(l[1]-t[1],2)+Math.pow(l[2]-t[2],2)),
      p=d<(loose?2.5:1)?100:Math.max(0,Math.min(99,Math.round(100-d*1.2)));
    if(!win||p>win.p||(p===win.p&&(n<win.n||(n===win.n&&d<win.d))))win={q:q.slice(),m:m,p:p,n:n,d:d};
  }
  check(mine,total);
  (function walk(j,n){
    if(j===k){if(n)check(c,n);return;}
    for(var v=0;n+v<=max;v++){c[used[j]]=v;walk(j+1,n+v);}
    c[used[j]]=0;
  })(0,0);
  return win;
}
var saving=false;
function save(){
  if(saving)return;
  if(free&&!current)return toast('Primero añade algo de pintura.');
  saving=true;
  var g=free?{c:current,n:colorName(current)}:goal,mine=q.slice(),used=[];
  mine.forEach(function(n,i){if(n)used.push(i);});
  toast('Buscando la mejor receta…');
  setTimeout(function(){
    var b=best(used,mine,g.c,free),a=load();
    saving=false;
    if(a.some(function(r){return r.t===g.c&&r.q.join()===b.q.join();}))return toast('Esta receta ya está guardada.');
    a.unshift({id:Date.now(),n:g.n,t:g.c,m:b.m,q:b.q,p:b.p,f:free?1:0});
    if(store(a)){
      try{localStorage.setItem('ultima',a[0].id);}catch(e){}
      toast('✓ Guardada en «'+folderName(g.c)+'» · '+fmt(b.n)+' pasos, '+b.p+'%');
      $('save').textContent='✓ Guardada';$('save').disabled=true;
    }
  },60);
}
function checkMore(){var l=$('list');$('more').hidden=$('recModal').hidden||l.scrollHeight-l.scrollTop-l.clientHeight<10;}
$('list').addEventListener('scroll',checkMore);
function el(tag,cls,html,parent){var e=document.createElement(tag);e.className=cls;e.innerHTML=html;parent.appendChild(e);if(parent.id==='list')setTimeout(checkMore,30);return e;}
function steps(r){return r.q.reduce(function(x,y){return x+y;},0);}
var FOLDERS=[['Rojo','Rojos','#d9453a'],['Naranja','Naranjas','#f28a2e'],['Amarillo','Amarillos','#f6d443'],['Verde','Verdes','#5c9a4f'],
['Turquesa','Turquesas','#2fa6a0'],['Azul','Azules','#3567b8'],['Violeta','Violetas','#8a62b5'],['Rosa','Rosas','#e486a8'],['Marrón','Marrones','#8c5a35'],
['Blanco','Blancos','#f7f4ea'],['Gris','Grises','#9a9a98'],['Negro','Negros','#2a2a2c']];
function folderName(h){var f=family(h),i;for(i=0;i<FOLDERS.length;i++)if(FOLDERS[i][0]===f)return FOLDERS[i][1];return f;}
function family(h){var n=colorName(h).split(' ')[0];return n==='Oliva'?'Verde':n;}
var sortMode='tonos',curOpen,ORD=[['tonos','Por tonos'],['nuevas','Más recientes'],['viejas','Más antiguas'],['az','Orden alfabético']];
try{sortMode=localStorage.getItem('orden')||'tonos';}catch(e){}
function sortRecipes(arr){
  arr.sort(function(x,y){
    var c=sortMode==='az'?x.n.localeCompare(y.n,'es'):sortMode==='nuevas'?y.id-x.id:sortMode==='viejas'?x.id-y.id:lab(y.t)[0]-lab(x.t)[0];
    return c||y.id-x.id;
  });
}
$('sort').onclick=function(){
  var m=$('sortMenu');
  if(!m.hidden){m.hidden=true;return;}
  m.innerHTML='';
  ORD.forEach(function(o){
    el('button','opt'+(o[0]===sortMode?' on':''),(o[0]===sortMode?'✓ ':'')+o[1],m).onclick=function(){
      sortMode=o[0];try{localStorage.setItem('orden',sortMode);}catch(e){}
      showList(curOpen);
    };
  });
  m.hidden=false;
};
function showList(open){
  var NEW=lastId();
  var list=$('list'),a=load(),inside=a.filter(function(r){return family(r.t)===open;});list.innerHTML='';list.scrollTop=0;
  sortRecipes(inside);curOpen=open;$('sort').hidden=!a.length;$('sortMenu').hidden=true;
  if(!a.length)el('p','row','Todavía no hay recetas. ¡Mezcla un color y guárdalo aquí! 🎨',list);
  if(!inside.length){
    FOLDERS.map(function(f,k){
      var inF=a.filter(function(r){return family(r.t)===f[0];}),ids=inF.map(function(r){return r.id;});
      return {f:f,i:k,n:inF.length,fresh:ids.indexOf(NEW)>=0,hi:Math.max.apply(0,ids),lo:Math.min.apply(0,ids)};
    }).filter(function(o){return o.n;}).sort(function(x,y){
      var c=sortMode==='az'?x.f[1].localeCompare(y.f[1],'es'):sortMode==='nuevas'?y.hi-x.hi:sortMode==='viejas'?x.lo-y.lo:0;
      return c||x.i-y.i;
    }).forEach(function(o){
      el('button','rec folder','<i style="background:'+o.f[2]+'"></i><b>'+o.f[1]+(o.fresh?TAG:'')+'</b><span>'+o.n+' ›</span>',list).onclick=function(){showList(o.f[0]);};
    });
    return;
  }
  el('button','btn cream full','‹ Todas las carpetas',list).onclick=function(){showList();};
  el('p','hint','✏ Toca una receta para verla o cambiarle el nombre',list);
  inside.forEach(function(r){
    var card=el('div','rec','<span class="sw" style="background:'+(mix(r.q)||r.m)+'"></span><div class="info"><b>'+esc(r.n)+' <span class="pen">✏</span>'+(r.id===NEW?TAG:'')+'</b>'+(r.f?'Mezcla libre':r.p+'% parecido')+' · '+fmt(steps(r))+' pasos<br>'+
      r.q.map(function(n,i){return '<span class="dot'+(n?'':' z')+'"><i style="background:'+P[i][1]+'"></i>'+fmt(n)+'</span>';}).join('')+'</div>',list);
    card.onclick=function(){detail(r);};
    el('button','del','<svg class="ic" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>',card).onclick=function(e){
      e.stopPropagation();
      if(confirm('¿Borrar la receta "'+r.n+'"?')){a.splice(a.indexOf(r),1);if(store(a))showList(open);}
    };
  });
}
function detail(r){
  var list=$('list');list.innerHTML='';list.scrollTop=0;$('sort').hidden=true;$('sortMenu').hidden=true;
  el('button','btn cream full','‹ Volver a la carpeta',list).onclick=function(){showList(family(r.t));};
  if(r.id===lastId()){try{localStorage.removeItem('ultima');}catch(e){}}
  var c=el('div','rec','<span class="sw" style="background:'+(mix(r.q)||r.m)+'"></span><div class="info"><span class="lbl">✏ Toca el nombre para cambiarlo</span><input class="nm" maxlength="24" aria-label="Nombre de la receta"><br>'+(r.f?'Mezcla libre':r.p+'% parecido')+'</div>',list),
      inp=c.getElementsByTagName('input')[0];
  inp.value=r.n;
  inp.onkeydown=function(e){if(e.keyCode===13)inp.blur();};
  inp.onchange=function(){
    var v=inp.value.replace(/^\s+|\s+$/g,'')||r.n,a=load();
    a.forEach(function(x){if(x.id===r.id)x.n=v;});
    inp.value=r.n=v;if(store(a))toast('✓ Nombre guardado');
  };
  r.q.forEach(function(n,i){el('div','row','<i style="background:'+P[i][1]+'"></i>'+P[i][0]+'<b>'+fmt(n)+'</b>',list);});
  el('button','btn teal full','Practicar este color',list).onclick=function(){
    newGoal(r.t,score(mix(r.q),r.t)===100?r.q.slice():null);closeM('recModal');
  };
}

/* Colour wheel */
var cv=$('wheel'),cx=cv.getContext('2d'),ring=document.createElement('canvas'),H=20,S=.7,V=.8,drag=null,picked;
ring.width=ring.height=280;
(function(){var g=ring.getContext('2d'),a;g.lineWidth=30;for(a=0;a<360;a+=2){g.strokeStyle='hsl('+a+',100%,50%)';g.beginPath();g.arc(140,140,122,a*Math.PI/180,(a+3)*Math.PI/180);g.stroke();}})();
function hsv(h,s,v){return hex([5,3,1].map(function(n){var k=(n+h/60)%6;return 255*v*(1-s*Math.max(0,Math.min(k,4-k,1)));}));}
function mark(x,y){cx.lineWidth=5;cx.strokeStyle='#222';cx.beginPath();cx.arc(x,y,9,0,7);cx.stroke();cx.lineWidth=2;cx.strokeStyle='#fff';cx.stroke();}
function draw(){
  cx.clearRect(0,0,280,280);cx.drawImage(ring,0,0);
  cx.fillStyle=hsv(H,1,1);cx.fillRect(68,68,144,144);
  [['#fff','rgba(255,255,255,0)',212,68],['rgba(0,0,0,0)','#000',68,212]].forEach(function(a){
    var g=cx.createLinearGradient(68,68,a[2],a[3]);g.addColorStop(0,a[0]);g.addColorStop(1,a[1]);cx.fillStyle=g;cx.fillRect(68,68,144,144);
  });
  mark(140+122*Math.cos(H*Math.PI/180),140+122*Math.sin(H*Math.PI/180));mark(68+S*144,212-V*144);
  picked=hsv(H,S,V);$('preview').style.background=picked;
}
function point(e,start){
  var t=e.touches?e.touches[0]:e,b=cv.getBoundingClientRect(),x=(t.clientX-b.left)*280/b.width,y=(t.clientY-b.top)*280/b.height;
  if(start){var d=Math.sqrt((x-140)*(x-140)+(y-140)*(y-140));drag=d>103?'h':'sv';}
  if(!drag)return;
  e.preventDefault();
  if(drag==='h')H=(Math.atan2(y-140,x-140)*180/Math.PI+360)%360;
  else{S=Math.max(0,Math.min(1,(x-68)/144));V=Math.max(0,Math.min(1,(212-y)/144));}
  draw();
}
['touchstart','mousedown'].forEach(function(n){cv.addEventListener(n,function(e){point(e,true);},{passive:false});});
['touchmove','mousemove'].forEach(function(n){cv.addEventListener(n,function(e){point(e);},{passive:false});});
['touchend','touchcancel','mouseup'].forEach(function(n){window.addEventListener(n,function(){drag=null;});});

$('random').onclick=$('next').onclick=randomGoal;
$('reset').onclick=function(){if(history.length)snap={q:q.slice(),h:history.slice()};reset();toast('Plato limpio. Deshacer lo recupera.');};
$('undo').onclick=function(){if(!history.length){if(snap){q=snap.q;history=snap.h;snap=null;update();return toast('Mezcla recuperada');}return toast('No hay nada que deshacer.');}var h=history.pop();q[h[0]]-=h[1];update();};
$('hint').onclick=hint;
$('save').onclick=save;
$('score').onclick=function(){if(current&&score(current,goal.c)>=80)save();};
$('pick').onclick=function(){openM('pickModal');draw();};
function openM(id){$(id).hidden=false;try{history.pushState({m:id},'');}catch(e){}}
function closeM(id){$(id).hidden=true;if(window.history.state&&window.history.state.m)window.history.back();}
window.addEventListener('popstate',function(){$('pickModal').hidden=true;$('recModal').hidden=true;});
$('cancel').onclick=function(){closeM('pickModal');};
/* nearest colour that real paint can make (up to 7 drops) */
function nearest(h){
  var t=lab(h),c=zeros(),win=null;
  (function walk(j,n){
    if(j===10){
      if(!n)return;
      var m=mix(c),l=lab(m),d=Math.pow(l[0]-t[0],2)+Math.pow(l[1]-t[1],2)+Math.pow(l[2]-t[2],2);
      if(!win||d<win.d)win={d:d,c:m,q:c.slice()};return;
    }
    for(var v=0;n+v<=7;v++){c[j]=v;walk(j+1,n+v);}
    c[j]=0;
  })(0,0);
  win.d=Math.sqrt(win.d);return win;
}
$('ok').onclick=function(){
  closeM('pickModal');toast('Buscando tu color…');
  var want=picked;
  setTimeout(function(){
    var b=nearest(want);newGoal(b.c,b.q);
    if(b.d>8)toast('Ajustado al color más parecido que se puede mezclar con pintura.');
  },60);
};
$('free').onclick=function(){if(free)randomGoal();else{setFree(true);reset();}};
$('fsave').onclick=save;
$('saved').onclick=function(){openM('recModal');showList();};
$('close').onclick=function(){closeM('recModal');};

function size(){
  var W=window.innerWidth,H=window.innerHeight;
  function fit(id,w,h,font){var e=$(id);e.style.width=w+'px';e.style.height=h+'px';e.style.fontSize=font+'px';e.style.marginTop='';}
  var w=W<H?W:Math.floor(H*1080/2122);
  fit('stage',w,H,Math.min(w/24,H/47));
  var r=Math.floor(Math.min(W,H*.5625,520));
  fit('recStage',r,r*16/9,r/24);
}
window.addEventListener('resize',function(){if(!/INPUT/.test(document.activeElement.tagName))size();});
document.addEventListener('focusout',function(){setTimeout(size,300);});
size();
(function(){
  try{
    var st=JSON.parse(localStorage.getItem('estado'));
    if(st&&st.g&&st.q&&st.q.length===10){newGoal(st.g.c,st.g.q);q=st.q;history=st.h||[];if(st.f)setFree(true);update();return;}
  }catch(e){}
  randomGoal();
})();

if('serviceWorker' in navigator){
  var sw=navigator.serviceWorker,had=!!sw.controller,first=!sw.controller,waiting;
  var offer=function(w){waiting=w;$('update').hidden=false;};
  $('update').onclick=function(){waiting.postMessage('skip');};
  sw.addEventListener('controllerchange',function(){if(had)location.reload();had=true;});
  sw.register('service-worker.js').then(function(reg){
    if(reg.waiting&&sw.controller)offer(reg.waiting);
    reg.addEventListener('updatefound',function(){
      var w=reg.installing;
      w.addEventListener('statechange',function(){if(w.state==='installed'&&sw.controller)offer(w);});
    });
  });
  sw.ready.then(function(){if(first)toast('✓ ¡Lista! Ya puedes jugar sin internet.');});
}
})();
