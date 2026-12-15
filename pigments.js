/* Spectral pigment mixing: 31 bands (400-700nm), Kubelka-Munk / log-spectral blend */
var Pigments=(function(){
  var N=31,i,b,L=[];
  for(i=0;i<N;i++)L.push(400+i*10);
  function sg(l,c,w){return 1/(1+Math.exp(-(l-c)/w));}
  function g(l,c,w){var d=(l-c)/w;return Math.exp(-d*d/2);}
  /* reflectance curves of the 10 paints (masstone), strength = tinting power */
  var DEF=[
    [function(l){return .03;},1],
    [function(l){return .95;},4],
    [function(l){return .04+.78*sg(l,596,13);},1.4],
    [function(l){return .05+.74*sg(l,568,15);},1.3],
    [function(l){return .08+.76*sg(l,512,16);},1.1],
    [function(l){return .04+.34*g(l,452,36)+.1*sg(l,640,18);},2],
    [function(l){return .05+.58*g(l,470,38)+.04*sg(l,650,20);},.8],
    [function(l){return .03+.4*sg(l,612,36);},1],
    [function(l){return .04+.26*g(l,505,30);},1.2],
    [function(l){return .03+.3*g(l,555,42)+.09*sg(l,650,20);},1]
  ];
  var S=DEF.map(function(d){return d[1];}),R=DEF.map(function(d){return L.map(d[0]);}),
      LG=R.map(function(r){return r.map(Math.log);}),
      KS=R.map(function(r){return r.map(function(v){return (1-v)*(1-v)/(2*v);});});
  /* wavelength -> linear sRGB weights (Wyman et al. CIE fit), white-balanced so flat 1 = white */
  function lobe(l,m,s1,s2){var d=(l-m)/(l<m?s1:s2);return Math.exp(-d*d/2);}
  var X=[],sum=[0,0,0],M=[];
  L.forEach(function(l){
    var c=[1.056*lobe(l,599.8,37.9,31)+.362*lobe(l,442,16,26.7)-.065*lobe(l,501.1,20.4,26.2),
           .821*lobe(l,568.8,46.9,40.5)+.286*lobe(l,530.9,16.3,31.1),
           1.217*lobe(l,437,11.8,36)+.681*lobe(l,459,26,13.8)];
    X.push(c);for(b=0;b<3;b++)sum[b]+=c[b];
  });
  var wp=[.9505,1,1.089];
  X.forEach(function(c){
    var x=c[0]*wp[0]/sum[0],y=c[1]*wp[1]/sum[1],z=c[2]*wp[2]/sum[2];
    M.push([3.2406*x-1.5372*y-.4986*z,-.9689*x+1.8758*y+.0415*z,.0557*x-.204*y+1.057*z]);
  });
  function s8(v){v=Math.max(0,Math.min(1,v));v=v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055;return (256+Math.round(v*255)).toString(16).slice(1);}
  function toHex(r){var o=[0,0,0],k;for(k=0;k<N;k++)for(b=0;b<3;b++)o[b]+=r[k]*M[k][b];return '#'+s8(o[0])+s8(o[1])+s8(o[2]);}
  var KMW=.25;
  function mix(q){
    var w=0,k,j,t=0,ks,lg,r=[],km;
    for(j=0;j<10;j++)if(q[j])t+=q[j]*S[j];
    if(!t)return null;
    for(k=0;k<N;k++){
      ks=lg=0;
      for(j=0;j<10;j++)if(q[j]){w=q[j]*S[j]/t;ks+=w*KS[j][k];lg+=w*LG[j][k];}
      km=1+ks-Math.sqrt(ks*ks+2*ks);
      r.push(Math.pow(km,KMW)*Math.exp(lg*(1-KMW)));
    }
    return toHex(r);
  }
  function setKM(v){KMW=v;}
  return {mix:mix,swatch:function(j){return toHex(R[j]);},setKM:setKM};
})();
if(typeof module!=='undefined')module.exports=Pigments;
