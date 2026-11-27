'use strict';
// A deterministic, fully connected street graph surrounds the permanent story landmarks.
function cityPlan(seed){
 const rand=rng32(seed^0x732bf2),xs=[-79,-54-Math.floor(rand()*7),-24,24,50+Math.floor(rand()*8),79],zs=[-62,-40-Math.floor(rand()*5),-19,18,36+Math.floor(rand()*9),62];
 const lots=[],stops=[];
 const stores=['Greenmarket','Record Exchange','Civic Tailors','Canal Grocer','Night Bakery','Key & Lock','Atlas Books','Dumpling House','Corner Florist','Mott Pharmacy'];
 for(let iz=0;iz<zs.length-1;iz++)for(let ix=0;ix<xs.length-1;ix++){
  if(ix===2&&iz===2)continue;
  const l=xs[ix]+4,r=xs[ix+1]-4,t=zs[iz]+4,b=zs[iz+1]-4,w=r-l,d=b-t;
  const count=w>22?2:1,park=rand()<.14;
  for(let k=0;k<count;k++){
   const width=Math.min(11,w/count-2)*(.74+rand()*.23),depth=Math.min(8,d-2)*(.66+rand()*.28);
   const x=l+(k+.5)*w/count,z=(t+b)/2+(rand()-.5)*Math.max(0,d-depth-2);
   lots.push({x,z,w:width,d:depth,h:3+Math.floor(rand()*5),color:['#9e7466','#897c79','#b1967e','#a97a69'][Math.floor(rand()*4)],name:stores[Math.floor(rand()*stores.length)],park});
   if(park)stops.push({x,z:z+1.5,name:'Pocket garden'});
  }
 }
 return {xs,zs,lots,stops};
}
function floorPlan(seed,index){
 const random=rng32(seed^Math.imul(index+1,0x7ee321)),cols=25+index*2,rows=17+index*2,unit=42;
 const open=new Uint8Array(cols*rows),start=cols+1,stack=[start];open[start]=1;
 const around=n=>[n-cols,n+1,n+cols,n-1].filter(q=>q>=0&&q<open.length&&Math.abs(q%cols-n%cols)+Math.abs((q/cols|0)-(n/cols|0))===1);
 while(stack.length){
  const n=stack[stack.length-1],candidates=[];
  for(const [dx,dy] of [[0,-2],[2,0],[0,2],[-2,0]]){
   const x=n%cols+dx,y=(n/cols|0)+dy;
   if(x>0&&y>0&&x<cols-1&&y<rows-1&&!open[y*cols+x])candidates.push(y*cols+x);
  }
  if(!candidates.length){stack.pop();continue;}const q=candidates[Math.floor(random()*candidates.length)];
  open[(n+q)/2]=open[q]=1;stack.push(q);
 }
 // Carve gathering rooms over the labyrinth, then add cross-routes for backtracking.
 for(let i=0;i<10+index*3;i++){const x=1+Math.floor(random()*(cols-5)),y=1+Math.floor(random()*(rows-5));for(let j=0;j<3;j++)for(let k=0;k<3;k++)open[(y+j)*cols+x+k]=1;}
 for(let i=0;i<cols*rows;i++)if(!open[i]&&i%cols>0&&i%cols<cols-1&&i>=cols&&i<(rows-1)*cols&&around(i).filter(q=>open[q]).length>=2&&random()<.22)open[i]=1;
 function carve(x,y,w,h){for(let j=Math.max(1,y);j<Math.min(rows-1,y+h);j++)for(let k=Math.max(1,x);k<Math.min(cols-1,x+w);k++)open[j*cols+k]=1;}
 if(index===0){
  // Two through platforms tie the service passages together.
  const y=5+Math.floor(random()*5);carve(1,y,cols-2,2);carve(2,y+4,cols-4,1);
  for(let x=3;x<cols-3;x+=5)carve(x,y+1,2,4);
 }else if(index===1){
  open.fill(0);const mid=rows>>1;carve(1,mid-1,cols-2,3);
  for(const upper of [true,false]){
   let x=1;
   while(x<cols-3){const w=Math.min(4+Math.floor(random()*4),cols-1-x),h=4+Math.floor(random()*3);
    const y=upper?1+Math.floor(random()*2):rows-h-2,door=x+Math.floor(w/2);
    carve(x,y,w,h);carve(door,Math.min(mid,y+h-1),1,Math.abs(mid-(y+h-1))+1);
    if(!upper)carve(door,mid,1,y-mid+1);
    if(w>4){open[(y+2)*cols+x+2]=0;open[(y+2)*cols+x+3]=0;}
    x+=w+1;
   }
  }
  carve(1,1,1,mid+1);
 }else{
  open.fill(0);const roofs=[];
  for(let row=0;row<3;row++)for(let col=0;col<4;col++){
   const x=1+col*7+Math.floor(random()*2),y=1+row*6+Math.floor(random()*2),w=4+Math.floor(random()*2),h=3+Math.floor(random()*2);
   carve(x,y,w,h);roofs.push([x+1,y+1]);
  }
  function bridge(a,b){const [x,y]=roofs[a],[u,v]=roofs[b];carve(Math.min(x,u),y,Math.abs(x-u)+1,1);carve(u,Math.min(y,v),1,Math.abs(y-v)+1);}
  for(let i=1;i<roofs.length;i++){
   if(i<4||i%4&&random()<.52)bridge(i,i-1);else bridge(i,i-4);
   if(i>=4&&i%4&&random()<.62)bridge(i,i-1);
  }
  carve(1,1,roofs[0][0],1);carve(roofs[0][0],1,1,roofs[0][1]);
 }
 function distances(from){const d=new Int16Array(open.length).fill(-1),todo=[from];d[from]=0;for(let k=0;k<todo.length;k++)for(const q of around(todo[k]))if(open[q]&&d[q]===-1){d[q]=d[todo[k]]+1;todo.push(q);}return d;}
 const walk=Array.from(open.keys()).filter(k=>open[k]),fromStart=distances(start);
 const exit=walk.reduce((best,q)=>fromStart[q]>fromStart[best]?q:best,start);
 const chosen=[start,exit];
 for(let i=0;i<3;i++){
  const ds=chosen.map(distances);let best=-1,next=start;for(const q of walk){const score=Math.min(...ds.map(d=>d[q]))+random()*1.8;if(score>best){best=score;next=q;}}chosen.push(next);
 }
 function cell(x,y){const col=Math.floor(x/unit),row=Math.floor(y/unit);return col>=0&&col<cols&&row>=0&&row<rows?row*cols+col:-1;}
 function center(n){return [((n%cols)+.5)*unit,((n/cols|0)+.5)*unit];}
 function free(x,y){return [[-5,-4],[5,-4],[-5,4],[5,4]].every(([dx,dy])=>open[cell(x+dx,y+dy)]===1);}
 return {index,seed,unit,cols,rows,width:cols*unit,height:rows*unit,open,start,exit,objectives:chosen.slice(2),walk,distances,around,center,free,cell};
}
function mapArt(map){
 const c=surface(map.width,map.height),g=c.getContext('2d'),i=map.index,u=map.unit,rand=rng32(map.seed+i+78);
 const base=['#565e66','#776856','#737988'][i],edge=['#414951','#5d5048','#595d70'][i],wall=['#33434c','#493e43','#414455'][i];
 function r(col,x,y,w,h){g.fillStyle=col;g.fillRect(x,y,w,h);}
 r(wall,0,0,c.width,c.height);
 for(let n=0;n<map.open.length;n++){const x=n%map.cols*u,y=(n/map.cols|0)*u;
 if(map.open[n]){r(base,x,y,u,u);for(let j=0;j<u;j+=7){r(edge,x,y+j,u,1);r(edge,x+((j%2)*12)+7,y+j,1,6);}
  if(rand()<.13)for(let j=0;j<3;j++){const a=x+4+rand()*27|0,b=y+4+rand()*27|0;r('#b7ab94',a,b,4+j,2);}
 }else if(map.open[n+map.cols]){
  r(['#4e6262','#72564c','#605c6b'][i],x,y+12,u,30);
  if(i===0){for(let j=0;j<3;j++)for(let k=0;k<4;k++)r('#7e9188',x+k*10+(j%2)*2,y+13+j*6,9,5);r('#c9ae74',x,y+38,u,3);}
  if(i===1){for(let j=0;j<2;j++){for(let k=0;k<8;k++){const h=6+rand()*5|0;r(['#a68a68','#997467','#79867b'][k%3],x+2+k*5,y+24+j*14-h,4,h);}r('#bc976c',x,y+25+j*14,u,2);}}
  if(i===2){r('#9a9293',x,y+12,u,3);r('#7f7982',x+3,y+15,2,25);r('#444755',x+8,y+25,22,6);}
 }else if(i===2){
  r('#404559',x,y,u,u);const w=15+(n*13)%20,h=12+(n*7)%28;
  r('#343b4b',x+2,y+u-h,w,h);r('#545869',x+2,y+u-h,w,3);
  for(let j=y+u-h+6;j<y+u-2;j+=5)for(let k=x+5;k<x+w;k+=5)r((j+k+n)%4?'#5c6170':'#b59d7c',k,j,2,2);
 }else if(i===0){
  r('#252f37',x,y,u,u);for(let k=0;k<u;k+=7)r('#544e4b',x+k,y+12,3,19);
  r('#727877',x,y+13,u,2);r('#727877',x,y+28,u,2);
 }else{
  r('#3c323b',x,y,u,u);for(let j=0;j<3;j++){for(let k=0;k<7;k++){const h=5+((n+k*j)*7)%6;r(['#80615b','#75626c','#6a756b'][(k+n)%3],x+2+k*5,y+11+j*13-h,4,h);}r('#826a59',x,y+11+j*13,u,2);}
 }
 }
 return c;
}
