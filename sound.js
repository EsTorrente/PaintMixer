/* Procedural sounds (Web Audio), no files needed */
var Sound=(function(){
  var AC=window.AudioContext||window.webkitAudioContext,ctx,noiseBuf,on=true,last=0;
  try{on=localStorage.getItem('sonido')!=='off';}catch(e){}
  function init(){
    if(!AC)return false;
    if(!ctx){
      ctx=new AC();
      noiseBuf=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate);
      var d=noiseBuf.getChannelData(0),i;for(i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }
    if(ctx.state==='suspended')ctx.resume();
    return true;
  }
  function env(t,dur,vol){
    var g=ctx.createGain();
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);
    g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(ctx.destination);return g;
  }
  function tone(t,f,f2,dur,vol,type){
    var o=ctx.createOscillator();o.type=type||'sine';
    o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    o.connect(env(t,dur,vol));o.start(t);o.stop(t+dur+.02);
  }
  function noise(t,f,f2,dur,vol,type){
    var s=ctx.createBufferSource(),b=ctx.createBiquadFilter();
    s.buffer=noiseBuf;b.type=type;
    b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+dur);
    s.connect(b);b.connect(env(t,dur,vol));s.start(t);s.stop(t+dur+.02);
  }
  var S={
    plop:function(t){var v=.9+Math.random()*.25;tone(t,430*v,130*v,.13,.16);tone(t+.05,190*v,330*v,.07,.06);noise(t,1400,400,.07,.05,'lowpass');},
    undo:function(t){noise(t,500,2200,.18,.06,'bandpass');tone(t,220,440,.14,.04);},
    reset:function(t){noise(t,900,500,.16,.08,'lowpass');noise(t+.17,600,1100,.18,.07,'lowpass');},
    hint:function(t){tone(t,1320,1318,.5,.06);tone(t+.09,1760,1757,.55,.045);},
    win:function(t){[523,659,784].forEach(function(f,i){tone(t+i*.13,f,f,.4,.09,'triangle');});},
    drop:function(t){var v=1.15+Math.random()*.2;tone(t,720*v,320*v,.08,.07);},
    click:function(t){tone(t,520,300,.04,.035,'triangle');}
  };
  function play(name,delay){
    if(!on||!init())return;
    var now=Date.now();
    if(!delay){if(now-last<60)return;last=now;}
    S[name](ctx.currentTime+(delay||0));
  }
  var btn=document.getElementById('mute');
  function show(){btn.className=on?'':'muted';btn.setAttribute('aria-pressed',on);}
  show();
  /* capture phase: runs on the user's tap, which unlocks audio */
  document.addEventListener('click',function(e){
    var b=e.target;
    while(b&&b.nodeName!=='BUTTON'&&b.nodeName!=='button')b=b.parentNode;
    if(!b||b.held)return;
    if(b===btn){
      on=!on;try{localStorage.setItem('sonido',on?'on':'off');}catch(x){}
      show();play('click');return;
    }
    play(b.className==='tile'?'plop':S[b.id]?b.id:'click');
  },true);
  return {play:play};
})();
