'use strict';
const classmates=[
 {name:'Imani Price',major:'Architecture',x:110,y:214,line:'The sign says accessible entrance. See the chain? The sign was printed before anyone tried the door.',task:'Mark the service ramp',end:'Imani inks the ramp on your map. “Buildings remember who was expected to enter.”',aid:'Shore up a structure'},
 {name:'Luis Rivera',major:'Nursing',x:318,y:268,line:'Take the light end. The lift quit again and these dressings need to be downstairs before clinic opens.',task:'Carry the clinic supplies',end:'Luis counts the boxes twice. He has written his little sister’s number inside his cuff.',aid:'Triage pulse'},
 {name:'Mina Park',major:'Student radio',x:492,y:205,line:'Hold still. In the headphones I hear a bell under the traffic. Out here there’s only the crossing signal.',task:'Listen to the recording',end:'Thirteen strikes. The clock in the recording says 8:13. Your phone still says 8:12.',aid:'Reveal false signals'}
];
function castAppearance(i){const a=freshAppearance();Object.assign(a,{Skin:[4,2,1][i],Top:[3,1,2][i],Bottom:[1,3,1][i],Shoes:1,Back:[0,0,1][i],Fringe:[3,3,2][i],Tie:[3,0,0][i],Dye:[2,0,1][i],Accessory:[2,0,1][i],Pigment:[0,1,0][i],Head:[1,3,2][i],Jaw:[2,4,1][i],Eyes:[3,1,2][i]});return a;}
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function cityArt(breach=false,tower=false){
 const c=surface(640,360),g=c.getContext('2d');
 const box=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
 const label=(text,x,y,color='#dccfb4',size=8)=>{g.fillStyle=color;g.font='bold '+size+'px monospace';g.fillText(text,x,y);};
 box('#c5aaa0',0,0,640,360);
 for(let i=0;i<28;i++){const x=i*24,h=20+i*37%75;box(i%2?'#7b7786':'#8f8290',x,92-h,23,h);for(let j=0;j<5;j++)box('#bfa39a',x+3+j*4,95-h,2,h-8);}
 box('#737978',0,150,640,210);
 for(let y=160;y<360;y+=12)for(let x=-(y%24);x<640;x+=28){box('#92918a',x,y,27,11);box('#a29d90',x,y,26,1);}
 function facade(x,y,w,h,title,brick){
   box('#49434b',x+5,y+6,w,h);box(brick,x,y,w,h);
   for(let j=2;j<h;j+=5)for(let i=(j%2)*5;i<w-10;i+=12)box('#836967',x+i,y+j,11,1);
   for(let j=15;j<h-28;j+=24)for(let i=9;i<w-13;i+=18){box('#e4cda9',x+i-2,y+j-2,14,18);box('#354555',x+i,y+j,10,14);box('#758791',x+i+1,y+j+1,4,10);box('#c0ac98',x+i+5,y+j,1,14);box('#423e47',x+i-2,y+j+15,15,2);}
   box('#b3a18e',x-3,y-2,w+6,5);box('#e1c7a7',x-4,y-4,w+8,2);
   box('#493e43',x+3,y+h-26,w-6,12);label(title,x+8,y+h-17);
   box('#383f48',x+w/2-10,y+h-14,20,14);box('#66747a',x+w/2-8,y+h-13,6,11);
 }
 facade(0,61,167,107,'SCHOOL OF DESIGN','#9e7567');facade(179,40,261,127,'BELLWETHER  /  UNIVERSITY LIBRARY','#aa8477');facade(456,69,184,99,'WBC  /  STUDENT RADIO','#996d61');
 if(tower){for(let i=0;i<7;i++){box(i%2?'#292834':'#494051',278+i*8,14-i*5,9,147+i*5);box('#bd7f7b',281+i*8,50-i*5,1,36);}label('XIII',285,42,'#f6bd88',13);}
 for(let i=0;i<7;i++){const x=i*97+12;box('#565655',x,174,38,6);box('#725448',x,170,38,5);box('#c2936e',x,169,38,2);}
 box('#51545c',0,302,640,58);box('#dac1a5',0,300,640,3);for(let x=0;x<640;x+=43)box('#c1a974',x,337,22,2);
 for(let i=0;i<9;i++)box('#cdc6af',436,306+i*6,48,3);
 for(const x of [24,163,448,612]){box('#59524c',x,161,4,32);for(let j=0;j<27;j++){const a=j*2.4,r=Math.sqrt(j)*2;box(['#475953','#657058','#a98a5d'][j%3],Math.round(x+Math.cos(a)*r)-4,Math.round(159+Math.sin(a)*r)-3,9,6);}}
 if(breach){for(let i=0;i<34;i++){const x=(i*131)%625,y=171+i*37%110;box('#56545b',x,y,4+i%8,3);box('#c1977b',x+1,y-1,4,1);}box('#363841',463,120,43,30);label('TRIAGE',278,183,'#843734');}
 return c;
}
function stage(background,update,follow){
 const display=$('city'),renderer=new THREE.WebGLRenderer({canvas:display,antialias:false});renderer.setSize(640,360,false);
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-320,320,180,-180,.1,10);camera.position.z=3;
 const dynamic=surface(640,360),ctx=dynamic.getContext('2d');ctx.imageSmoothingEnabled=false;
 const textures=[],meshes=[];
 for(const [i,image] of [background,dynamic].entries()){
  const t=new THREE.CanvasTexture(image);t.colorSpace=THREE.SRGBColorSpace;t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(image.width,image.height),new THREE.MeshBasicMaterial({map:t,transparent:!!i}));mesh.position.set((image.width-640)/2,(360-image.height)/2,i*.1);scene.add(mesh);textures.push(t);meshes.push(mesh);
 }
 const held=new Set();let last=0,raf;
 const keydown=e=>{if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft'].includes(e.code)){if(e.target.tagName!=='BUTTON')e.preventDefault();held.add(e.code);}};
 const up=e=>held.delete(e.code),clear=()=>{held.clear();last=0;};
 addEventListener('keydown',keydown);addEventListener('keyup',up);addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
 for(const b of document.querySelectorAll('[data-move]')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.move);};b.onlostpointercapture=()=>held.delete(b.dataset.move);}
 let live=true;
 function paint(now){if(!live)return;const dt=!document.hidden&&last?Math.min(.08,(now-last)/1000):0;last=now;
 const ox=follow?Math.round(Math.max(0,Math.min(background.width-640,follow.x-320))):0,oy=follow?Math.round(Math.max(0,Math.min(background.height-360,follow.y-180))):0;
 camera.position.set(ox,-oy,3);meshes[1].position.set(ox,-oy,.1);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,640,360);ctx.translate(-ox,-oy);
 update(ctx,dt,held,now/1000,ox,oy);if(!live)return;textures[1].needsUpdate=true;renderer.render(scene,camera);raf=requestAnimationFrame(paint);}

 raf=requestAnimationFrame(paint);
 dispose=()=>{live=false;cancelAnimationFrame(raf);removeEventListener('keydown',keydown);removeEventListener('keyup',up);removeEventListener('blur',clear);document.removeEventListener('visibilitychange',clear);meshes.forEach(m=>{m.geometry.dispose();m.material.dispose();});textures.forEach(t=>t.dispose());renderer.dispose();renderer.forceContextLoss();};
}
const padHTML='<div class="row pad"><button data-move="KeyA">←</button><button data-move="KeyW">↑</button><button data-move="KeyS">↓</button><button data-move="KeyD">→</button></div>';
function moveUnit(u,keys,dt,speed=90,free=null){const dx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),dy=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));if(dx||dy){const n=Math.hypot(dx,dy);const x=u.x+dx/n*dt*speed,y=u.y+dy/n*dt*speed;if(free){if(free(x,u.y))u.x=x;if(free(u.x,y))u.y=y;}else{u.x=Math.max(13,Math.min(627,x));u.y=Math.max(177,Math.min(346,y));}u.view=dx?'Side':dy<0?'Back':'Front';if(dx)u.flip=dx<0;return true;}return false;}
function actor(ctx,u,t,pose){if(!u.sprite)u.sprite=surface(96,128);const f=Math.floor(t*8);if(u.last!==f||u.pose!==pose||u.oldView!==u.view){drawStudent(u.sprite,u.a,u.view,pose,f*.76);Object.assign(u,{last:f,pose,oldView:u.view});}ctx.save();ctx.translate(Math.round(u.x),Math.round(u.y));if(u.view==='Side'&&u.flip)ctx.scale(-1,1);ctx.drawImage(u.sprite,-21,-55,42,56);ctx.restore();}
