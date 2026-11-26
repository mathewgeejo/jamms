'use strict';
function campus(){
 page('Bellwether College','<div class="world"><canvas id="district" aria-label="Bellwether campus"></canvas><div class="districtTag">Bellwether College <small>Lower Manhattan · 8:12 AM</small></div><div class="worldActions"><button id="studio">Appearance</button><button id="full">Fullscreen</button></div><div class="mission"><p id="prompt"></p><button id="talk">Speak · E</button>'+padHTML+'</div><section class="storyBox" id="dialog" hidden></section></div>');
 document.body.classList.add('exploring');
 const cv=$('district'),renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false});
 const scene=new THREE.Scene();scene.background=new THREE.Color('#979593');
 const camera=new THREE.OrthographicCamera(-12,12,8,-8,.1,180);
 const blocks=[],actors=[],sharedBox=new THREE.BoxGeometry(),materials=new Map();
 function mat(color){if(!materials.has(color))materials.set(color,new THREE.MeshLambertMaterial({color}));return materials.get(color);}
 function block(x,y,z,w,h,d,color){const m=new THREE.Mesh(sharedBox,mat(color));m.scale.set(w,h,d);m.position.set(x,y+h/2,z);scene.add(m);return m;}
 const hemi=new THREE.HemisphereLight(0xffead3,0xa7b5b8,2.3);scene.add(hemi);const sun=new THREE.DirectionalLight(0xffdbb6,1.7);sun.position.set(-25,38,17);scene.add(sun);
 block(0,-.31,0,82,.3,68,'#a69b86');
 function patch(x,z,w,d,col,y=.015){block(x,y,z,w,.025,d,col);}
 for(const x of [-24,24]){patch(x,0,6,67,'#5c6772');for(let z=-30;z<32;z+=4)patch(x,z,.14,1.6,'#d7c48f',.05);}
 for(const z of [-19,18]){patch(0,z,82,6,'#626976');for(let x=-38;x<40;x+=4)patch(x,z,1.6,.14,'#d7c48f',.06);}
 for(const x of [-24,24])for(const z of [-19,18])for(let i=-2;i<=2;i++){patch(x+i*.88,z+3.7,.46,1.8,'#e1d4b7',.09);patch(x+3.7,z+i*.88,1.8,.46,'#e1d4b7',.09);}
 for(let z=-14;z<=13;z+=1.1)for(let x=-19;x<20;x+=2.6){if(Math.abs(x)>15||Math.abs(z)>10)continue;patch(x+(Math.round(z)%2)*.55,z,2.55,1.06,['#b0a391','#bdaf99','#c1b29c'][Math.abs(Math.round(x+z))%3]);}
 function sign(text,x,y,z,width){
 const c=surface(160,20),g=c.getContext('2d');g.fillStyle='#344841';g.fillRect(0,0,160,20);g.fillStyle='#f6d9ab';g.font='bold 12px monospace';g.textAlign='center';g.fillText(text,80,15);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;const m=new THREE.Mesh(new THREE.PlaneGeometry(width,.9),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);scene.add(m);
 }
 function shop(x,z,w,d,h,color,text){
 const front=z+d/2;blocks.push([x,z,w,d]);block(x,0,z,w,h,d,color);block(x,h,z,w+.34,.3,d+.34,'#b99c87');block(x,h+.3,z,w-.42,.16,d-.42,'#6c686b');
 block(x+.8,h+.46,z,1.3,.64,.95,'#8f9792');
 for(let y=2.4;y<h-.8;y+=1.55)for(let xx=x-w/2+.8;xx<x+w/2-.4;xx+=1.4){block(xx,y,front+.04,.87,.98,.09,'#344a57');block(xx-.18,y+.15,front+.1,.35,.65,.025,'#88a0a1');block(xx,y-.10,front+.1,1.03,.14,.16,'#cbb7a0');}
 block(x,0,front+.07,1.23,2,.13,'#384c54');for(const s of [-1,1])block(x+s*w*.28,.36,front+.08,w*.27,1.48,.09,'#b7a57f');
 for(let i=0;i<12;i++)block(x-w*.45+(i+.5)*w*.075,1.95,front+.28,w*.077,.19,.79,i%2?'#647e70':'#cfbe99');sign(text,x,2.38,front+.15,w*.86);
 }
 shop(-12,-9,8,6,5,'#b18068','DESIGN ANNEX');shop(0,-11,12,7,6.5,'#a87d6c','BELLWETHER LIBRARY');shop(13,-9,8,6,4.8,'#9c7160','WBC STUDENT RADIO');
 shop(-13,8,7,4,3.4,'#a88e79','HOLLIS BOOKS');shop(13,8,7,4,3.4,'#977965','NIGHT OWL CAFE');
 for(let i=0;i<7;i++){shop(-33,-26+i*8,7,5,5+i%3,'#a48677',['DELI','RECORDS','FLOWERS'][i%3]);shop(33,-26+i*8,7,5,4+i%4,'#967a72',['BAGELS','HARDWARE','MARKET'][i%3]);}
 for(let i=0;i<5;i++){shop(-18+i*9,-28,7,5,6+i%2,'#af8a72','FRANKLIN ST');}
 const leafArt=surface(48,52),le=leafArt.getContext('2d');let leafSeed=53;
 const leafRand=()=>((leafSeed=Math.imul(leafSeed,1664525)+1013904223>>>0)/4294967296);
 le.fillStyle='#514445';le.fillRect(22,28,6,21);le.fillRect(18,47,13,3);le.fillStyle='#91684c';le.fillRect(23,32,2,15);
 const leafColors=['#384d4f','#475f52','#607959','#7f945f','#a6aa70'];
 for(let j=0;j<150;j++){const angle=leafRand()*6.28,dist=Math.sqrt(leafRand()),u=24+Math.cos(angle)*dist*17,v=21+Math.sin(angle)*dist*15;
 const shade=Math.max(0,Math.min(4,Math.floor(2+(20-v)/10+leafRand()*1.4)));
 le.fillStyle=leafColors[shade];le.fillRect(u|0,v|0,5,3);le.fillRect((u|0)+1,(v|0)-1,3,5);}
 const leafMap=new THREE.CanvasTexture(leafArt);leafMap.colorSpace=THREE.SRGBColorSpace;leafMap.magFilter=leafMap.minFilter=THREE.NearestFilter;
 for(const [x,z] of [[-19,-4],[18,-4],[-19,10],[18,12],[-7,3],[7,3],[-5,11],[5,11]]){
 patch(x,z,2.6,1.9,'#727b61',.07);blocks.push([x,z,.5,.5]);const tree=new THREE.Sprite(new THREE.SpriteMaterial({map:leafMap,alphaTest:.5}));tree.center.set(.5,0);tree.position.set(x,.12,z);tree.scale.set(3.5,4.2,1);scene.add(tree);
 for(let j=0;j<13;j++){const xx=x+Math.sin(j*4)*1.10,zz=z+Math.cos(j*2)*.7;block(xx,.12,zz,.12,.12,.11,j%3?'#d9bc85':'#b57572');}
 }
 for(const x of [-9,9]){for(const z of [-2,5]){block(x,.21,z,2.1,.21,.63,'#997354');block(x,.45,z-.27,2.1,.47,.14,'#ad845c');blocks.push([x,z,2.1,.63]);}}
 // Rooflines and street furniture give each block its own silhouette.
 for(const [x,z,y] of [[0,-11,7],[-12,-9,5.45],[33,6,5.45]]){
  for(const off of [-.7,.7])block(x+off,y,z,.17,1.1,.17,'#594a45');
  for(let i=0;i<7;i++){let w=2.3-Math.abs(i-3)*.18;block(x,y+1.05,z+(i-3)*.28,w,2.05,.28,i%2?'#886448':'#997554');}
  for(const band of [1.2,2.7])block(x,y+band,z,2.42,.10,1.83,'#514d50');
  block(x,y+3.1,z,2.5,.22,2.1,'#615d5b');block(x,y+3.32,z,1.8,.27,1.5,'#716965');
 }
 for(const [x,z] of [[-3,-6.6],[14,-5.2],[-16,-5.7],[10,10.7],[-21,14]]){
  block(x,0,z,.48,.75,.47,'#4c665d');block(x,.75,z,.53,.1,.52,'#324d49');
  block(x+.65,0,z,.15,2.05,.16,'#505456');block(x+.65,2.05,z,.46,.43,.4,'#e7cfa4');block(x+.65,2.48,z,.53,.1,.46,'#495657');
 }
 for(const [x,z] of [[-14,-5.62],[-12.7,-5.62],[11,-5.62],[11.85,-5.62],[12.7,-5.62]]){
  block(x,.6,z,.64,.86,.06,'#d5bc93');block(x,.75,z+.04,.50,.38,.05,'#8f5e5c');block(x,1.16,z+.05,.38,.07,.05,'#635961');
 }
 for(const [x,z] of [[11,11.8],[15,12.1]]){block(x,0,z,.14,.66,.14,'#4b5553');block(x,.66,z,1.04,.12,.87,'#b38462');
  for(const sx of [-.77,.77]){block(x+sx,.21,z,.38,.16,.46,'#6f7d6b');block(x+sx,.38,z-.2,.38,.35,.08,'#7e876e');}}
 for(const [x,z] of [[-24,3],[25,-12],[-9,18]]){
 block(x,.13,z,1.5,.46,3.12,'#bf9657');block(x,.59,z+.25,1.33,.53,1.65,'#6f8b91');block(x,1.12,z+.22,1.35,.15,1.25,'#d4ac65');block(x,1.27,z+.33,.63,.21,.35,'#b29c79');
 for(const side of [-1,1]){block(x+side*.74,.08,z-.84,.12,.42,.42,'#413f48');block(x+side*.74,.08,z+.85,.12,.42,.42,'#413f48');}
 blocks.push([x,z,1.5,3.1]);}
 // Batch cuboids by material; hundreds of windows still take just one draw per color.
 for(const material of materials.values()){const list=scene.children.filter(m=>m.material===material);const inst=new THREE.InstancedMesh(sharedBox,material,list.length);list.forEach((m,i)=>{m.updateMatrix();inst.setMatrixAt(i,m.matrix);scene.remove(m);});scene.add(inst);}
 function person(a,x,z){const canvas=surface(96,128),tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=tex.minFilter=THREE.NearestFilter;const mesh=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,alphaTest:.4}));mesh.center.set(.5,.02);mesh.scale.set(1.92,2.56,1);scene.add(mesh);const u={a,x,z,mesh,canvas,tex,view:'Front'};actors.push(u);return u;}
 const p=person(save.appearance,0,4),positions=[[-11,-3],[0,1],[13,-4]];
 classmates.forEach((s,i)=>person(castAppearance(i),...positions[i]));
 const outline=new THREE.Sprite(new THREE.SpriteMaterial({map:p.tex,transparent:true,opacity:.48,color:'#f0ce9b',depthFunc:THREE.GreaterDepth,depthWrite:false,alphaTest:.08}));
 outline.center.copy(p.mesh.center);outline.scale.copy(p.mesh.scale);outline.renderOrder=10;scene.add(outline);
 const keys=new Set();let near=-1,raf,last=0,facing=1;
 const dialog=$('dialog'),talk=$('talk');
 function panel(title,copy,label,next){dialog.hidden=false;dialog.replaceChildren();const h=document.createElement('h2');h.textContent=title;const body=document.createElement('p');body.textContent=copy;if(near>=0&&title===classmates[near].name){const portrait=surface(80,82);drawBust(portrait,actors[near+1].a);portrait.className='speaker';dialog.append(portrait);}dialog.append(h,body);button(label,next,dialog);}
 function meeting(){if(near<0||!dialog.hidden)return;const i=near,s=classmates[i];panel(s.name,s.line,s.task,()=>{if(!save.met.includes(i))save.met.push(i);persist();panel(s.name,s.end,'Continue',()=>{if(save.met.length<3)dialog.hidden=true;else panel('8:13 AM','The bell rings thirteen times. Through the library windows, a subway board displays one passenger: '+save.name+'. The departing train is beneath your feet.','Enter awakening hall',()=>{save.phase='exam';persist();exam();});});});}
 talk.onclick=meeting;$('studio').onclick=()=>{save.phase='creator';persist();creator();};$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
 function kd(e){if(e.code==='KeyE'&&!e.repeat)meeting();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD'].includes(e.code)){e.preventDefault();keys.add(e.code);}}
 const ku=e=>keys.delete(e.code),clear=()=>keys.clear();addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('blur',clear);
 for(const b of app.querySelectorAll('[data-move]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.move);};b.onlostpointercapture=()=>keys.delete(b.dataset.move);}
 const az=.42,elev=.67,look=new THREE.Vector3(p.x,0,p.z);
 function resize(){const w=cv.clientWidth,h=cv.clientHeight;renderer.setSize(Math.round(w/Math.max(1,h/480)),Math.round(h/Math.max(1,h/480)),false);const half=Math.max(10.8,11.5/(w/h));camera.left=-half*w/h;camera.right=-camera.left;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();}
 const ro=new ResizeObserver(resize);ro.observe(cv);resize();
 function free(x,z){return Math.abs(x)<39&&Math.abs(z)<31&&!blocks.some(([bx,bz,w,d])=>Math.abs(x-bx)<w/2+.26&&Math.abs(z-bz)<d/2+.26);}
 function loop(ms){const dt=last?Math.min(.075,(ms-last)/1000):0;last=ms;
 let dx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),dz=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
 if(!dialog.hidden)dx=dz=0;const n=Math.hypot(dx,dz)||1,step=5.4*dt/n,xx=p.x+(dx*Math.cos(az)+dz*Math.sin(az))*step,zz=p.z+(-dx*Math.sin(az)+dz*Math.cos(az))*step;
 if(free(xx,p.z))p.x=xx;if(free(p.x,zz))p.z=zz;if(dx)facing=Math.sign(dx);if(dx||dz)p.view=dx?'Side':dz<0?'Back':'Front';
 actors.forEach((u,i)=>{const pose=!i&&(dx||dz)?'Walk':'Idle',f=Math.floor(ms/120),id=[pose,u.view,f].join();if(u.frame!==id){drawStudent(u.canvas,u.a,u.view,pose,f*.8);u.tex.needsUpdate=true;u.frame=id;}u.mesh.position.set(u.x,.08,u.z);u.mesh.material.rotation=0;if(i===0){u.tex.repeat.x=u.view==='Side'?facing:1;u.tex.offset.x=u.tex.repeat.x<0?1:0;}});
 outline.position.copy(p.mesh.position);
 const blend=1-Math.exp(-dt*7);look.x+=(p.x-look.x)*blend;look.z+=(p.z-look.z)*blend;
 camera.position.set(look.x+40*Math.sin(az)*Math.cos(elev),40*Math.sin(elev),look.z+40*Math.cos(az)*Math.cos(elev));camera.lookAt(look);renderer.render(scene,camera);
 near=positions.findIndex(([x,z])=>Math.hypot(x-p.x,z-p.z)<3.5);
 const next=classmates.findIndex((_,i)=>!save.met.includes(i));$('prompt').textContent=near>=0?classmates[near].name+' · '+classmates[near].major:next>=0?'Meet '+classmates[next].name+' · '+['Design Annex','Library steps','Student Radio'][next]:'Return to a classmate';
 talk.disabled=near<0;raf=requestAnimationFrame(loop);}
 raf=requestAnimationFrame(loop);
 dispose=()=>{cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('blur',clear);document.body.classList.remove('exploring');scene.traverse(o=>{o.material?.map?.dispose();o.material?.dispose();o.geometry?.dispose();o.dispose?.();});renderer.dispose();renderer.forceContextLoss();};
}
