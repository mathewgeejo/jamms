'use strict';
const screenCanvas=document.querySelector('canvas[data-diorama]'), screen=screenCanvas?.getContext('2d');
const layer=document.createElement('canvas');layer.width=layer.height=480;
let g=layer.getContext('2d'),seed=0x24ac2;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const pick=a=>a[Math.floor(random()*a.length)], between=(lo,hi)=>lo+random()*(hi-lo);
const rect=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
function line(c,x,y,u,v,width=1){
  x=Math.round(x);y=Math.round(y);u=Math.round(u);v=Math.round(v);
  const dx=Math.abs(u-x),dy=-Math.abs(v-y),sx=x<u?1:-1,sy=y<v?1:-1;
  let err=dx+dy;
  while(true){rect(c,x,y,width,width);if(x===u&&y===v)break;const e=2*err;if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}}
}
// Scan-convert polygons one row at a time to keep every edge on the pixel lattice.
function poly(c,points){
  const ys=points.map(p=>p[1]);
  for(let y=Math.ceil(Math.min(...ys));y<Math.max(...ys);y++){
    const hits=[];
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[j],[u,v]=points[i];
      if((b<=y&&v>y)||(v<=y&&b>y))hits.push(a+(y-b)*(u-a)/(v-b));
    }
    hits.sort((a,b)=>a-b);
    for(let i=0;i+1<hits.length;i+=2){const x=Math.ceil(hits[i]);rect(c,x,y,Math.ceil(hits[i+1])-x);}
  }
}
function oval(c,x,y,rx,ry){
  for(let j=-Math.floor(ry);j<=ry;j++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));rect(c,x-w,y+j,2*w+1);}
}
function local(x,y,scale=1,flip=1){
  return {
    p:(c,...pts)=>poly(c,pts.map(([a,b])=>[x+a*scale*flip,y+b*scale])),
    l:(c,a,b,u,v,w=1)=>line(c,x+a*scale*flip,y+b*scale,x+u*scale*flip,y+v*scale,Math.max(1,Math.round(w*scale))),
    o:(c,a,b,rx,ry)=>oval(c,x+a*scale*flip,y+b*scale,rx*scale,ry*scale)
  };
}
const sin=Math.sin,cos=Math.cos;
const shore=[[17,197],[43,177],[72,177],[87,157],[135,152],[146,134],[175,130],[194,106],[229,101],[251,117],[291,120],[305,135],[343,136],[350,153],[388,159],[406,180],[445,192],[449,216],[429,231],[430,252],[409,266],[402,288],[365,295],[349,319],[312,315],[291,335],[257,338],[225,321],[195,329],[181,309],[140,306],[124,290],[91,291],[82,267],[53,260],[57,241],[29,231],[38,217]];
const distance=new Float32Array(480*480);
function terrain(){
  const pixels=g.createImageData(480,480), cols={};
  function rgb(color){return cols[color]??=(color.match(/../g).map(s=>parseInt(s,16)));}
  const greens=['264746','33574a','406348','52734c','648451','79935b','8a9e61'];
  for(let y=0;y<480;y++)for(let x=0;x<480;x++){
    let d=1000,inside=false;
    for(let i=0,j=shore.length-1;i<shore.length;j=i++){
      const [a,b]=shore[i],[u,v]=shore[j],dx=u-a,dy=v-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
      d=Math.min(d,(x-a-t*dx)**2+(y-b-t*dy)**2);
      if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)inside=!inside;
    }
    d=Math.sqrt(d)*(inside?-1:1)+sin(x*.41+y*.19)*.9+sin(y*.51)*.55;distance[y*480+x]=d;
    const noise=sin(x*.043+sin(y*.06)*2)+cos(y*.078+x*.021)+.5*sin(x*.16+sin(y*.13))+.2*sin(x*.67+y*.48);
    const path=Math.abs(y-(391+13*sin(x*.016+1)+9*cos(x*.031)))-18-3*sin(x*.057);
    let c;
    if(d<0) {
      const depth=-d+noise*3+sin(y*.065)*3;
      c=depth<2?'a1c99b':depth<5?'71ae91':depth<10?'48988a':depth<19?'307f7f':depth<33?'216e77':depth<53?'1a5f70':'184f66';
    } else if(d<1.5)c='e2c591';
    else if(d<4)c='6c6456';
    else if(path<2)c=path>0?'ab996d':noise>1?'d8bd87':noise<-.88?'af906a':'c6a777';
    else{
      const n=2.8+noise*.86+(y>298?.84:0)-(y<118?1.1:0)+.65*sin(x*.022-y*.019);
      c=greens[Math.min(6,Math.max(0,Math.floor(n)))];
    }
    const k=(y*480+x)*4,col=rgb(c);pixels.data.set([...col,255],k);
  }
  g.putImageData(pixels,0,0);
}
function rock(x,y,s,moss=true){
  const {p,l}=local(x,y,s);
  p('#354b4c',[-18,0],[-14,-13],[-5,-21],[9,-19],[17,-10],[20,-1],[13,3],[-9,4]);
  p('#686e6e',[-17,-1],[-12,-12],[-3,-19],[7,-18],[8,-10],[0,-5]);
  p('#91918a',[-12,-12],[-4,-20],[7,-18],[13,-13],[2,-11],[-4,-6]);
  p('#536067',[1,-5],[8,-11],[14,-12],[18,-4],[12,0],[4,1]);
  l('#b9aa94',-10,-13,-4,-18);l('#444e57',5,-10,1,-7);
  if(moss){p('#728853',[-15,-11],[-7,-20],[2,-22],[9,-19],[7,-16],[0,-16],[-3,-12],[-8,-13],[-11,-9]);l('#abba70',-7,-19,0,-20,2);}
  for(let i=0;i<s*6;i++)rect(pick(['#798078','#a49e8d','#5c6866']),x+between(-8,9)*s,y+between(-9,-4)*s,2);
}
function tuft(x,y,s=1,bright=false){
  const {l}=local(x,y,s),a=bright?'#849656':'#426847',b=bright?'#c4bd78':'#8aa365';
  l(a,0,0,-4,-5);l(a,0,0,1,-8);l(b,1,-1,4,-6);l(b,-2,-2,-3,-5);
}
function fern(x,y,s=1){
  const {l}=local(x,y,s);
  for(const [dx,dy] of [[-15,-6],[-13,-15],[-6,-20],[3,-24],[11,-18],[16,-9]]){
    l('#41694c',0,0,dx,dy,2);
    for(let k=2;k<=8;k++){
      const t=k/9,a=dx*t,b=dy*t,len=(1-t)*4+1;
      l('#77a068',a,b,a-len,b-3);l('#99b272',a,b,a+len,b-4);
    }
  }
}
function bloom(x,y,s=1){
  const {l,o}=local(x,y,s);
  l('#456e52',0,0,-1,-7);l('#71935e',-1,-3,2,-5);
  o('#d27b76',-2,-8,2,1);o('#f4c6a6',1,-9,2,1);o('#ffdda3',0,-8,1,1);
}
function reeds(x,y,s){
  for(let i=0;i<11;i++){
    const a=x+between(-10,10)*s,b=y+between(-2,3)*s,h=between(9,25)*s,v=between(-5,5)*s;
    line('#466f53',a,b,a+v,b-h);line('#a2ab69',a+1,b-1,a+v+1,b-h*.65);
    if(i%3===0){line('#654f42',a+v,b-h,a+v-1,b-h-4*s,2);rect('#c28e58',a+v-1,b-h-4*s);}
  }
}
function lily(x,y,s,flower){
  oval('#295f65',x+1,y+2,7*s,3*s);oval('#659568',x,y,7*s,3*s);
  line('#a3c480',x-4*s,y-2*s,x+3*s,y-2*s);line('#307879',x,y,x+6*s,y+2*s);
  if(flower){const {p,o}=local(x,y,s);p('#db8492',[-5,-2],[-5,-6],[-1,-4],[0,-9],[3,-4],[6,-6],[5,-2],[1,0]);o('#ffd9c0',0,-3,2,1);}
}
function stoneArch(){
  const {p,l}=local(76,128);
  p('#192f38',[-38,7],[-35,-31],[-25,-53],[-9,-65],[12,-66],[30,-53],[40,-32],[40,6],[26,7],[24,-28],[17,-41],[6,-49],[-5,-49],[-17,-40],[-22,-27],[-23,8]);
  for(const side of [-1,1]){
    for(let j=0;j<4;j++){
      const x=76+side*32+(j%2),y=128-j*10;
      rect('#687779',x-6,y-9,13,9);rect('#9b9e8a',x-7,y-9,15,2);rect('#455c60',x+3,y-7,4,7);
      line('#84916f',x-6,y-8,x-3,y-6);
    }
  }
  for(let i=0;i<9;i++){
    const a=Math.PI+i*Math.PI/9+.015,b=a+Math.PI/9-.035;
    const point=(t,r)=>[76+cos(t)*r,96+sin(t)*r];
    poly(i%2?'#85928b':'#73807e',[point(a,38),point(b,38),point(b,23),point(a,23)]);
    line('#bbc5a3',...point(a,38),...point(b,38),2);
    if(i%2===0)line('#577468',...point(a+.04,36),...point(b,35),2);
  }
  oval('#303e47',76,62,7,7);oval('#a7cec0',76,62,4,4);oval('#53676a',78,60,3,3);
  for(let i=0;i<4;i++){l('#5a7c5a',-33+i*3,-37,-30+i*2,-19+i*2);rect('#92ab70',44+i*3,92+i*3,3,2);}
}
function tree(x,y,s){
  const {p,l}=local(x,y,s);
  p('#35383a',[-27,5],[-13,-6],[-5,-38],[-9,-72],[-30,-101],[-26,-105],[-9,-89],[-16,-134],[-9,-145],[0,-101],[10,-121],[23,-141],[26,-137],[12,-108],[7,-79],[19,-93],[35,-100],[36,-96],[17,-80],[7,-60],[6,-21],[15,-4],[31,4],[13,3],[2,-2],[-6,4],[-18,8]);
  p('#675343',[-18,2],[-9,-10],[-1,-41],[-4,-74],[-15,-88],[-8,-88],[1,-76],[3,-98],[5,-93],[3,-66],[0,-42],[1,-12],[-5,-4]);
  l('#957451',-10,-6,-3,-29,2);l('#7c684a',3,-27,7,-9,2);l('#454f42',-4,-55,1,-70,2);
  for(let i=0;i<16;i++){const a=between(-5,4),b=between(-67,-12);l('#4d4941',a,b,a+between(-2,2),b-4);}
}
function leaves(x,y,rx,ry,autumn=false){
  const palette=autumn?['#493d46','#76484a','#a9564b','#cc7154','#e69864']:['#19373b','#264c46','#34634e','#477951','#71975f'];
  oval(palette[0],x,y,rx,ry);
  for(let i=0;i<rx*2.5;i++){
    const a=random()*6.283,r=Math.sqrt(random());
    const u=x+cos(a)*r*rx,v=y+sin(a)*r*ry;
    const n=Math.min(4,Math.max(1,Math.floor(2.3+(y-v)/ry+between(-1,1))));
    const w=between(3,8);
    poly(palette[n],[[u-w,v],[u-2,v-3],[u+3,v-3],[u+w,v-1],[u+2,v+2],[u-4,v+2]]);
    if(random()<.32)rect(palette[Math.min(4,n+1)],u-2,v-3,3,1);
  }
}
// The muzzle is the anchor: each animal meets the water at a known shoreline pixel.
function deer(x,y,s,t,fawn=false){
  const {p,l,o}=local(x,y,s),fur=fawn?'#bf7950':'#b88a64',light=fawn?'#df9d67':'#d2a277';
  const dark='#584949',shade='#93694f',cream='#ead1a4';
  // Hind legs tuck forwards at the hock, forelegs stay straight.
  p(dark,[47,-30],[52,-30],[50,-18],[53,-12],[49,-2],[45,-2],[49,-13],[45,-18]);
  p(shade,[24,-29],[29,-29],[26,-18],[24,-5],[21,-4],[22,-17]);
  p(shade,[21,-35],[32,-40],[46,-41],[54,-38],[58,-32],[55,-22],[43,-19],[31,-22],[21,-24]);
  p(fur,[18,-32],[25,-38],[40,-39],[51,-38],[55,-33],[53,-26],[45,-22],[33,-23],[27,-26],[18,-20]);
  p(light,[23,-35],[30,-38],[45,-39],[51,-37],[40,-36],[31,-36],[22,-31]);
  p('#d5af84',[29,-26],[39,-24],[48,-24],[51,-28],[49,-22],[40,-20],[31,-22]);
  p(fur,[52,-31],[57,-29],[55,-21],[51,-15],[56,-8],[57,-4],[54,-4],[49,-12],[47,-16]);
  l(dark,54,-4,57,-4,2);
  p(fur,[25,-29],[28,-25],[25,-16],[21,-3],[18,-3],[21,-17],[21,-24]);
  l(dark,18,-2,21,-2);
  p(cream,[54,-36],[60,-39],[59,-33],[55,-31]);
  const bob=sin(t*1.8)*1.1;
  const h=local(x,y+bob*s,s);
  h.p(shade,[20,-35],[26,-30],[20,-21],[12,-13],[9,-8],[5,-11],[10,-22]);
  h.p(fur,[21,-34],[18,-26],[11,-17],[7,-10],[3,-12],[9,-23],[15,-32]);
  h.p(light,[15,-28],[11,-20],[6,-15],[8,-20]);
  h.p(fur,[7,-17],[12,-15],[10,-9],[5,-4],[2,0],[-2,-1],[-2,-5],[0,-12]);
  h.p(shade,[8,-15],[15,-18],[18,-18],[15,-13],[10,-12]);
  h.p(light,[5,-15],[0,-22],[-4,-24],[-2,-17],[2,-13]);h.l('#825c54',-2,-21,3,-16);
  h.p(cream,[0,-6],[3,-4],[2,-1],[-2,0]);h.l('#303b40',-2,-1,1,0,2);
  h.o('#302e33',4,-11,1.1,1.1);h.l('#f0c995',2,-13,4,-14);
  if(fawn)for(const [a,b] of [[30,-33],[34,-35],[38,-33],[42,-35],[46,-33],[49,-35],[34,-30],[40,-30],[45,-29]])o('#f3d89d',a,b,1.3,1);
}
function rabbit(x,y,t){
  const {p,l,o}=local(x,y);
  o('#736950',-9,-1,12,3);o('#d6bf98',-19,-9,3,3);
  o('#a1836c',-11,-8,10,7);o('#b69a7c',-12,-9,7,6);
  p('#a1836c',[-6,-9],[-1,-10],[6,-7],[8,-3],[6,-1],[1,-1],[-4,-5]);
  p('#aa866d',[-1,-10],[-6,-22],[-5,-24],[-2,-21],[2,-10]);l('#ddac90',-4,-21,0,-13);
  p('#967761',[2,-10],[1,-22],[3,-25],[5,-23],[5,-12]);
  o('#373d3e',4,-6,1,1);l('#dec4a1',2,-2,6,-2);rect('#675050',x+7,y-2+(sin(t)>0?1:0));
}
function archer(t,x=98,y=403,stride=null,projectile=true){
  const {p,l,o}=local(x,y);
  const skin='#bd805d',sun='#e4a474',outline='#363841',hair='#3f3035',shirt='#326660';
  if(projectile)oval('#8b8160',x-1,y+1,28,4);
  if(stride !== null){
    for(const side of [-1,1]){
      const foot=side*(6+stride*11), lift=Math.max(0,side*stride)*3;
      const knee=side*5+stride*side*7+2;
      p(side<0?'#3a3e49':'#484954',[side*7-5,-43],[side*7+5,-43],[knee+5,-23],[foot+3,-9-lift],[foot-4,-9-lift],[knee-4,-24]);
      l('#62616a',side*7-2,-40,knee-2,-25,2);
      p('#79523f',[foot-5,-16-lift],[foot+4,-16-lift],[foot+3,-5-lift],[foot+10,-3-lift],[foot+10,-lift],[foot-6,-lift]);
      l('#b7895c',foot-5,-15-lift,foot+3,-15-lift,2);l('#423b3d',foot-6,-lift,foot+10,-lift);
    }
  }else{
  // Far leg, near leg and separate welt/heel pixels.
  p('#3a3e49',[-5,-46],[7,-46],[12,-31],[16,-21],[21,-8],[15,-7],[8,-20],[0,-29],[-6,-35]);
  p('#575561',[3,-42],[8,-41],[13,-27],[17,-20],[13,-21],[7,-29]);
  p('#704c40',[12,-18],[18,-20],[23,-8],[27,-5],[30,-4],[29,-1],[18,-1],[16,-6]);
  l('#ad7754',14,-16,19,-17);l(outline,18,-1,30,-1,2);
  p('#464755',[-13,-47],[1,-47],[0,-37],[-5,-27],[-12,-19],[-15,-7],[-23,-6],[-20,-22],[-15,-34]);
  p('#64616a',[-10,-42],[-3,-41],[-10,-28],[-17,-22],[-15,-30]);
  p('#785240',[-21,-18],[-13,-17],[-17,-6],[-16,-4],[-13,-2],[-13,1],[-29,1],[-29,-3],[-23,-6]);
  l('#bd8b5b',-21,-16,-14,-15,2);l(outline,-29,1,-13,1);l('#a57651',-27,-3,-21,-5,2);
  }
  p('#254e50',[-12,-75],[-1,-78],[10,-74],[14,-68],[8,-58],[6,-51],[10,-42],[-1,-40],[-8,-42],[-17,-40],[-16,-49],[-13,-56],[-17,-65]);
  p(shirt,[-12,-73],[-5,-75],[6,-73],[10,-67],[4,-58],[2,-51],[6,-45],[-5,-44],[-14,-46],[-12,-58],[-16,-66]);
  p('#538779',[-10,-73],[-4,-75],[2,-72],[-5,-68],[-7,-60],[-10,-60]);l('#89a38a',-11,-70,-6,-72);
  p('#695042',[6,-73],[9,-72],[-11,-47],[-14,-47]);p('#ac8157',[-16,-51],[-7,-49],[-8,-38],[-20,-40],[-20,-47]);
  p('#8a5e43',[-20,-49],[-8,-47],[-10,-43],[-20,-44]);rect('#ebbc73',x-15,y-45,2,2);
  p(skin,[-5,-87],[2,-89],[4,-77],[-3,-74],[-9,-79]);
  // Profile: visible brow, nose bridge, cheek, a single ear and swept hair.
  p(hair,[-15,-90],[-15,-100],[-10,-106],[1,-108],[8,-105],[11,-99],[9,-94],[5,-87],[-3,-84],[-10,-85]);
  p(skin,[-8,-98],[1,-102],[8,-99],[8,-95],[10,-91],[13,-89],[9,-88],[9,-84],[6,-80],[1,-80],[-5,-84],[-9,-90]);
  p(sun,[-2,-97],[6,-98],[7,-93],[7,-90],[10,-89],[7,-88],[7,-85],[3,-84],[-1,-87]);
  l('#534044',4,-94,8,-94);rect('#342e34',x+7,y-92);rect('#a46455',x+6,y-85,3);
  p(hair,[-15,-97],[-9,-104],[2,-105],[9,-100],[10,-97],[4,-99],[-3,-97],[-6,-91],[-8,-94],[-10,-88],[-13,-88]);
  o(hair,-15,-104,7,7);o('#68443c',-17,-106,4,3);l('#92614b',-18,-107,-15,-109);
  l('#79513f',-10,-101,-4,-104,2);l('#d49a62',-13,-101,-11,-104);
  o(skin,-7,-92,2.5,3);rect('#f6c877',x-8,y-89,2);
  const flutter=Math.round(sin(t*4)*2);
  p('#993f44',[-7,-76],[-16,-76],[-24,-81+flutter],[-30,-81+flutter],[-37,-78+flutter],[-32,-85+flutter],[-25,-87+flutter],[-16,-82]);
  p('#d6654d',[-12,-79],[-21,-84+flutter],[-29,-86+flutter],[-37,-82+flutter],[-32,-88+flutter],[-24,-89+flutter],[-14,-84]);
  p('#bb4e43',[-9,-82],[-3,-79],[5,-80],[8,-77],[2,-73],[-7,-75],[-12,-79]);l('#ef8660',-9,-80,-3,-77,2);
  if(stride !== null){
    const swing=stride*4;
    p(shirt,[-12,-73],[-5,-71],[-7+swing,-59],[-13+swing,-58],[-16,-64]);
    l('#87a18b',-13+swing,-60,-7+swing,-61,2);
    p(skin,[-13+swing,-58],[-7+swing,-59],[-5+swing,-46],[-8+swing,-43],[-12+swing,-46]);
    p(shirt,[5,-73],[12,-71],[16,-60],[10,-58],[6,-63]);l('#91a18a',10,-59,16,-61,2);
    p(sun,[11,-58],[16,-60],[23-swing,-51],[21-swing,-47],[16,-50]);
    const bow=[[11,-71],[20,-63],[25,-52],[25,-42],[20,-30],[13,-24]];
    for(let i=1;i<bow.length;i++)l('#b68a5b',bow[i-1][0]-swing,bow[i-1][1],bow[i][0]-swing,bow[i][1],2);
    l('#d5c7a4',11-swing,-71,13-swing,-24);
    return;
  }
  // The bow hand is fixed. The drawing hand follows the arrow on the draw and recoils on release.
  p(shirt,[5,-73],[12,-75],[22,-73],[22,-67],[12,-66],[6,-67]);
  p('#8d9e86',[19,-74],[24,-73],[24,-66],[19,-66]);
  p(skin,[24,-73],[39,-73],[46,-74],[46,-68],[36,-68],[24,-67]);
  l(sun,25,-72,38,-72,2);rect('#77513e',x+39,y-74,4,7);
  const phase=t%2.8;
  const draw=phase<.64?phase/.64:phase<1.45?1:phase<1.65?1-(phase-1.45)*5:0;
  const hand=28-26*draw, elbow=-16-7*draw, elbowY=-60-10*draw;
  p('#244e50',[-11,-74],[-16,-73],[elbow-4,elbowY-2],[elbow,elbowY+4],[-11,-62],[-5,-69]);
  p('#619083',[-14,-73],[-18,-71],[elbow-3,elbowY],[elbow,elbowY+2],[-13,-68]);
  p(skin,[elbow-1,elbowY],[elbow+1,elbowY+5],[hand,-70],[hand+3,-73],[hand,-75],[elbow+3,elbowY-1]);
  l(sun,elbow+3,elbowY,hand-1,-73,2);
  const ends=[[41,-99],[47,-92],[51,-82],[52,-73],[51,-62],[46,-50],[40,-44]];
  for(let i=1;i<ends.length;i++){l('#583f37',...ends[i-1],...ends[i],2);l('#d1a36b',...ends[i-1],...ends[i]);}
  const nock=phase<1.45?hand+1:42;
  l('#d2c6a3',41,-99,nock,-73);l('#d2c6a3',nock,-73,40,-44);
  rect('#71513f',x+50,y-77,4,9);o(sun,49,-72,4,3);
  if(!projectile && phase>=1.45)return;
  const travel=phase<1.45?hand:Math.min(299,2+(phase-1.45)*660);
  const ax=x+travel,ay=y-73;
  if(phase>1.45 && travel<299){
    line('#dbc58f',ax-14,ay,ax-5,ay);rect('#f4dd9c',ax-4,ay,3);
  }
  line('#483b37',ax,ay+1,ax+35,ay+1);line('#ffe1a1',ax+3,ay,ax+34,ay);
  poly('#dde7d4',[[ax+34,ay-3],[ax+41,ay],[ax+34,ay+2]]);
  for(let i=0;i<2;i++){line('#ce6953',ax+i*3,ay-3,ax+4+i*3,ay);line('#e7a47b',ax+i*3,ay+2,ax+4+i*3,ay);}
}
function ripple(x,y,rx,t,c='#99c6b1'){
  const radius=rx*(.5+.5*((t%1+1)%1));
  for(const [a,b] of [[.12,1.3],[1.7,2.75],[3.2,4.0],[4.5,5.65]]){
    let px=x+radius*cos(a),py=y+radius*.23*sin(a);
    for(let k=a+.12;k<=b;k+=.12){let u=x+radius*cos(k),v=y+radius*.23*sin(k);line(c,px,py,u,v);px=u;py=v;}
  }
}
function bird(x,y,s,t){
  const {p,l,o}=local(x,y,s),flap=sin(t*7);
  const wing=(side,height)=>{
    const tip=height*flap*side;
    p(side<0?'#466e87':'#275c80',[-3,-1],[-9,-4+tip*.45],[-16,-5+tip],[-13,-3+tip],[-14,-2+tip],[-8,tip*.5],[1,3]);
    for(let i=0;i<3;i++)l('#a4d9d1',-6-i*2,-2+tip*.35,-13-i,-3+tip-i*.4);
  };
  wing(-1,9);p('#31627b',[-4,0],[-12,3],[-14,2],[-10,6],[-3,4],[2,3]);
  o('#e7a15b',0,1,6,3);wing(1,16);o('#397d92',5,-2,4,3);
  l('#82c8c6',2,-4,6,-4);rect('#172f41',x+6*s,y-2*s,2);p('#473b40',[8,-2],[16,-1],[8,0]);l('#e9c193',4,1,7,0);
}
function koi(x,y,s,t,flip){
  const {p,l,o}=local(x,y,s,flip),wave=sin(2*t)*2;
  p('#599c97',[-12,1],[-18,-4+wave],[-18,3+wave],[-12,4],[0,5],[9,3],[11,1],[7,-1]);
  p('#cab988',[-12,0],[-18,-5+wave],[-16,1+wave],[-18,3+wave],[-10,2],[-4,4],[4,4],[11,1],[8,-2],[1,-3],[-7,-1]);
  p('#c88758',[-5,-1],[-1,-3],[2,-2],[0,2],[-4,3]);p('#ce9561',[5,-2],[8,-1],[9,1],[6,2]);
  l('#e0ce97',-8,0,-5,-1);o('#466268',8,0,1,1);
}
const glints=[];
function compose(drawForeground=underbrush){
  terrain();
  for(let i=0;i<16000;i++){
    const x=random()*480|0,y=random()*480|0,d=distance[y*480+x];
    if(d<0){
      if(d> -23){rect(pick(['#509486','#80ac93','#3c827c']),x,y,between(1,4));if(i%13===0)oval('#719b87',x,y,2,1);}
      else if(i%4===0)rect(pick(['#286e79','#347e83','#2a7680']),x,y,between(2,7));
      if(i%43===0)glints.push([x,y,random()*6]);
    }else{
      const path=Math.abs(y-(391+13*sin(x*.016+1)+9*cos(x*.031)))<20;
      if(path)rect(pick(['#ad916c','#e0c58e','#c4a17a']),x,y,between(1,4));
      else if(i%7===0)tuft(x,y,between(.32,.78),y>300);
      else rect(pick(['#738754','#658256','#527352']),x,y,between(1,3));
    }
  }
  for(let i=0;i<140;i++){const x=between(0,480),y=between(0,110);tuft(x,y,between(.8,2));}
  // Submerged stones and eelgrass appear through the shallows.
  for(let i=0;i<900;i++){
    const x=between(10,460)|0,y=between(108,339)|0,d=distance[y*480+x];
    if(d> -6 || d< -26)continue;
    const r=between(2,6);
    oval('#347b79',x,y+1,r,Math.max(1,r*.45));
    oval('#60988b',x-1,y,r*.77,Math.max(1,r*.3));
    rect('#8cb39a',x-2,y-1,2);
    if(i%5===0)for(let j=0;j<3;j++)line('#447e70',x+j,y,x+j*2-2,y-4-j);
  }
  // A winding high stream feeds the cascade through the trees.
  poly('#345c60',[[223,12],[241,12],[228,33],[231,48],[212,62],[216,74],[211,81],[186,84],[195,75],[197,60],[215,47],[214,32]]);
  poly('#609c95',[[226,12],[237,12],[223,34],[226,48],[208,61],[208,73],[202,80],[190,82],[200,71],[200,59],[219,46],[218,33]]);
  for(const [a,b,w] of [[222,30,6],[220,37,5],[218,46,6],[209,54,7],[201,64,6],[200,72,5]])rect('#9fc1a4',a,b,w);
  // Upper grove, a broken moon gate, and the stream's projecting slate shelves.
  for(const [x,y,s] of [[18,142,1.06],[122,92,.82],[317,99,.92],[445,132,1.12]])tree(x,y,s);
  stoneArch();
  for(const [x,y,s] of [[28,153,.66],[54,143,.42],[111,139,.53],[143,119,.75],[164,116,.91],
    [187,110,1.06],[236,114,.9],[259,124,.75],[281,124,.5],[294,130,.32],[450,205,.59],
    [14,237,.75],[34,247,.54],[412,292,.64],[393,305,.4],[158,314,.54],[189,326,.40]])rock(x,y,s);
  poly('#455e63',[[173,82],[193,65],[217,64],[234,73],[243,94],[239,117],[228,127],[188,124],[178,113]]);
  poly('#707e7a',[[175,83],[192,68],[217,66],[229,72],[213,82],[194,85]]);
  poly('#869b72',[[176,80],[192,67],[207,65],[221,67],[214,71],[199,73],[189,79]]);
  poly('#244e59',[[182,83],[211,79],[225,76],[226,84],[213,91],[190,93]]);
  poly('#6eb2ad',[[187,82],[207,80],[224,76],[225,81],[219,86],[218,105],[224,121],[213,128],[185,124],[189,116],[188,99]]);
  poly('#428c91',[[193,85],[198,84],[197,113],[199,122],[191,124],[194,111]]);
  poly('#92c9b9',[[204,83],[212,81],[210,99],[211,115],[215,123],[204,123],[205,108]]);
  for(let i=0;i<65;i++){const x=between(184,229),y=between(120,129);oval(pick(['#69abaa','#9fcebb','#c1dfc6']),x,y,between(1,4),1);}
  for(const [x,y,s] of [[14,180,.9],[48,170,.6],[103,153,.45],[127,147,.6],[151,132,.5],
    [257,116,.6],[289,121,.6],[457,179,.9],[425,258,.55],[412,285,.52],[424,288,.6],
    [84,276,.6],[64,267,.45],[142,310,.8],[179,323,.6],[290,340,.55]])fern(x,y,s);
  for(const [x,y,s] of [[24,202,.9],[83,173,.62],[121,157,.53],[251,119,.54],[435,192,.62],[407,275,.73],[340,320,.64],[198,323,.6],[90,289,.56]])reeds(x,y,s);
  for(const [x,y,s,f] of [[76,224,1,1],[91,221,.56,0],[69,231,.71,0],[107,233,.55,0],[316,281,1.2,1],[332,277,.82,0],[309,291,.9,0],[294,287,.7,1],[339,286,.56,0],[354,204,.56,0],[361,207,.77,1],[369,204,.48,0]])lily(x,y,s,f);
  for(const [cx,cy,count] of [[44,160,13],[116,144,8],[300,129,10],[440,276,15],[357,322,13],[155,350,18],[35,355,12],[296,383,10],[417,405,22],[144,428,17]]){
    for(let i=0;i<count;i++)bloom(cx+between(-17,17),cy+between(-6,6),between(.48,.94));
  }
  // Tiny blue milkcaps clustered under the moon gate.
  for(const [x,y,s] of [[64,132,1],[72,136,.6],[53,138,.76],[113,117,.64],[118,119,.42]]){
    rect('#c6dccc',x,y-6*s,2,7*s);oval('#489293',x,y-6*s,4*s,2*s);rect('#b0f2db',x-2*s,y-8*s,3*s);
  }
  for(const [x,y,w,h,a] of [[2,55,63,37,0],[36,25,65,29,0],[100,4,58,35,1],[154,2,43,24,1],
    [195,0,36,18,0],[258,2,50,33,0],[307,8,57,33,0],[371,4,58,29,1],[427,17,60,42,1],[471,46,51,38,1],
    [-9,93,38,32,0],[479,92,31,36,0]])leaves(x,y,w,h,a);
  // Pendant leaves break the straight canopy edge.
  for(let i=0;i<46;i++){
    const x=between(0,480),y=between(5,20)+10*cos(x*.016),len=between(10,33);
    line('#475c49',x,y,x-3,y+len);
    for(let j=3;j<len;j+=4)poly(x>355?'#c57b59':'#759360',[[x-2,y+j],[x-6,y+j+2],[x-5,y+j+5]]);
  }
  for(const [x,y,s] of [[13,321,1.1],[38,312,.6],[458,316,1.15],[481,307,.8],[202,352,.44]])rock(x,y,s);
  // Archery butt set below the far bank, in its own strip of dry ground.
  const tx=443,ty=330;
  line('#695342',tx-3,ty+12,tx-12,ty+48,3);line('#735b47',tx+2,ty+13,tx+12,ty+47,3);
  oval('#66503e',tx+3,ty+2,14,23);oval('#c6a167',tx,ty,14,23);oval('#ad7754',tx,ty,11,18);
  oval('#dec493',tx,ty,9,15);oval('#ac6255',tx,ty,6,10);oval('#e0bd88',tx,ty,3,5);
  for(let i=0;i<45;i++){let a=between(0,6.28);rect('#d4b67a',tx+cos(a)*13,ty+sin(a)*21,1,2);}
  drawForeground();
}
function underbrush(){
  for(const [x,y,s] of [[8,453,1.4],[34,452,.95],[72,465,1.1],[141,471,.8],[315,473,1.1],[423,450,.95],[456,437,1.1],[479,421,1.1]])fern(x,y,s);
  for(const [x,y,w,h,a] of [[-4,465,47,28,0],[46,478,49,22,0],[108,487,49,19,0],[196,481,36,12,0],[324,486,53,19,0],[423,483,60,27,0],[480,459,50,34,1]])leaves(x,y,w,h,a);
}
if(screen){compose();g=screen;}
function frame(t,actors=true){
  if(actors)g.drawImage(layer,0,0);
  for(const [x,y,phase] of glints)if(sin(t*1.4+phase)>.20)rect('#65a8a0',x+sin(t+phase)*2,y,2+2*cos(t+phase));
  for(let i=0;i<16;i++){
    const x=189+(i*7%29),y=84+((i*11+t*(16+i%4))%33);
    line(i%3?'#a6d6bf':'#dcf0d2',x,y,x,y+3+i%4);
  }
  // Broken reflections widen and darken downstream of the falling water.
  for(let i=0;i<29;i++){
    const y=132+i*1.65, x=204+sin(i*.83+t*.7)*5+sin(i*1.93)*6;
    const width=3+Math.round((1+sin(i*.64+t))*4);
    rect(i<7?'#91c1ad':i<18?'#5a9e99':'#39838a',x,y,width);
    if(i%3===0)rect('#52998f',x-8,y+1,4);
  }
  ripple(207,127,29,t*.55);ripple(200,132,21,t*.58+.35);
  if(actors)koi(179+sin(t*.24)*12,249+cos(t*.42)*4,1,t,1);
  if(actors)koi(223+cos(t*.23)*13,260+sin(t*.38)*5,.76,t+.9,-1);
  ripple(342,153,12,t*.42);if(actors)deer(342,152,1.30,t);
  ripple(388,170,8,t*.45+.3);if(actors)deer(388,169,.78,t+.75,true);
  ripple(42,229,7,t*.43+.12);if(actors)rabbit(36,229,t);
  if(actors)bird(138+sin(t*.66)*27,184+sin(t*1.15)*6,1.25,t+.25);
  if(actors)bird(294+sin(t*.54+1.5)*25,218+cos(t)*7,.72,t+.33);
  for(let i=0;i<4;i++){
    const x=120+i*65+sin(t*1.6+i)*7,y=215+i%2*69+cos(t*1.4+i)*4;
    line('#825659',x-3,y+2,x+3,y-2);line('#bfe0ce',x,y,x-3,y-2-(Math.floor(t*12)%2));line('#e2dfbb',x,y,x+4,y+1);
  }
  if(actors)archer(t);
  for(let i=0;i<22;i++){
    const x=28+(i*67%420)+sin(t+i)*2,y=65+(i*79%242)+cos(t*.7+i)*3;
    if(sin(t*1.6+i*2)>.56){rect('#e7d28c',x,y);if(i%4===0)rect('#e7d28c',x-1,y,3);}
  }
  if(showGrid)for(let i=48;i<480;i+=48){rect('#e7f0d252',i,0,1,480);rect('#e7f0d252',0,i,480,1);}
}
let showGrid=false,time=1.73,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0,raf=0;
const motion=document.querySelector('#motion'),grid=document.querySelector('#grid');
function tick(now){
  if(last && now-last<65){raf=requestAnimationFrame(tick);return;}
  if(last)time+=Math.min(.12,(now-last)/1000);
  last=now;frame(time);if(playing)raf=requestAnimationFrame(tick);
}
function update(){cancelAnimationFrame(raf);last=0;frame(time);motion.textContent=playing?'Pause motion':'Play motion';if(playing)raf=requestAnimationFrame(tick);}
if(screen){
motion.onclick=()=>{playing=!playing;update();};
grid.onclick=()=>{showGrid=!showGrid;grid.setAttribute('aria-pressed',String(showGrid));frame(time);};
update();
}


