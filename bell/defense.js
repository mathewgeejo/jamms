'use strict';
// City combat uses the same power definitions as the tower. One street metre is sixteen combat pixels.
function cityDefense(scene,p,free,keys,prompt){
 const m=save.mission,i=save.floor-1,origin=[[-5,3],[2,-3],[10,2]][i];
 const group=new THREE.Group();scene.add(group);
 const proxy={x:p.x*16,y:p.z*16},foes=[],shots=[],aim=[1,0],kit=powerKit(proxy,foes,()=>aim,{free:(x,y)=>free(x/16,y/16)});
 let shotDelay=0,invul=0,assist=0,paused=false,checkpoint=0,active=true;
 const art=new Map();
 function foeIcon(elite){if(art.has(elite))return art.get(elite);
 const c=surface(70,80),g=c.getContext('2d');drawFoe(g,{x:35,y:70,boss:elite,phase:.3},i,0);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.minFilter=tex.magFilter=THREE.NearestFilter;art.set(elite,tex);return tex;}
 function add(e){const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:foeIcon(e.boss),alphaTest:.2}));sprite.center.set(.5,.12);sprite.scale.set(4.4,5,1);group.add(sprite);e.mesh=sprite;foes.push(e);}
 function spawn(){
 const boss=m.wave===3,number=boss?1:6+m.wave*3;for(let j=0;j<number;j++){
 const a=j*2.4+m.wave,r=5+j%3;let x=origin[0]+Math.cos(a)*r,z=origin[1]+Math.sin(a)*r;
 if(!free(x,z)){x=origin[0];z=origin[1];}
 add({x:x*16,y:z*16,hp:(boss?145:27)*(1+i*.3)*1.6,boss,phase:j*.32,flash:0});}}
 if(m.street?.foes?.length)m.street.foes.forEach(e=>add({...e}));else spawn();
 function store(){m.street={foes:foes.map(({mesh,...e})=>e)};save.cityPos={x:p.x,z:p.z};persist();}
 function shoot(){if(paused||shotDelay>0)return;shotDelay=.32;const target=[...foes].sort((a,b)=>Math.hypot(a.x-proxy.x,a.y-proxy.y)-Math.hypot(b.x-proxy.x,b.y-proxy.y))[0];
 if(target){const dx=target.x-proxy.x,dz=target.y-proxy.y,l=Math.hypot(dx,dz)||1;aim[0]=dx/l;aim[1]=dz/l;}
 const obj=new THREE.Mesh(new THREE.SphereGeometry(.115,5,3),new THREE.MeshBasicMaterial({color:0xf5ce84}));obj.position.set(p.x,1,p.z);group.add(obj);shots.push({obj,dx:aim[0],dz:aim[1],life:1.1});}
 function dodge(){if(invul>0||paused)return;const x=p.x+aim[0]*1.8,z=p.z+aim[1]*1.8;if(free(x,z)){p.x=x;p.z=z;}invul=1;kit.onDodge();}
 function use(slot){if(paused)return;proxy.x=p.x*16;proxy.y=p.z*16;kit.cast(slot);p.x=proxy.x/16;p.z=proxy.y/16;}
 function ally(){if(assist>0||paused)return;assist=9;if(save.assist===1)m.health=Math.min(100,m.health+30);else foes.forEach(e=>e.flash=2);}
 const controls=document.createElement('div');controls.className='row defenseActions';document.querySelector('.mission').append(controls);
 for(const [s,fn] of [['Attack',shoot],['Dodge',dodge],['Assist',ally],['Pause',()=>{paused=!paused;keys.clear();}]])button(s,fn,controls);
 [0,2,6,11].forEach((n,slot)=>{if(save.nodes.includes(n))button(jobs[save.job][slot+3],()=>use(slot),controls);});
 function key(e){if(e.repeat)return;if(e.code==='Space'){e.preventDefault();shoot();}if(e.code==='ShiftLeft')dodge();if(e.code==='KeyQ')ally();if(/^Digit[1-4]$/.test(e.code))use(Number(e.code.slice(-1))-1);}
 addEventListener('keydown',key);const castFx=surface(1,1).getContext('2d');
 function update(dt){
 if(!active)return;if(paused){prompt.textContent='Defense paused · press Pause to resume';return;}
 const ox=proxy.x,oy=proxy.y;proxy.x=p.x*16;proxy.y=p.z*16;kit.update(castFx,dt,Math.hypot(proxy.x-ox,proxy.y-oy));
 shotDelay-=dt;invul-=dt;assist-=dt;
 for(const e of foes){e.phase+=dt;e.flash-=dt;const dx=proxy.x-e.x,dy=proxy.y-e.y,len=Math.hypot(dx,dy)||1;
 const speed=(e.boss?21:28)*(i===0&&e.phase%3>2.3?2:1);
 if(e.flash<=0&&len>8){const x=e.x+dx/len*dt*speed,y=e.y+dy/len*dt*speed;if(free(x/16,e.y/16))e.x=x;if(free(e.x/16,y/16))e.y=y;}
 if(len<(i===1?32:14)&&invul<=0){m.health-=kit.block((e.boss?17:9)*(i===2?1.6:1.35));invul=.8;}
 e.mesh.position.set(e.x/16,.1,e.y/16);e.mesh.material.color.set(e.flash>0?0xffb5a5:0xffffff);}
 for(let j=shots.length-1;j>=0;j--){const s=shots[j];s.obj.position.x+=s.dx*dt*18;s.obj.position.z+=s.dz*dt*18;s.life-=dt;
 const e=foes.find(e=>Math.hypot(e.x/16-s.obj.position.x,e.y/16-s.obj.position.z)<.75);if(e){const n=10+save.level*(1+(save.job>>1)/8);e.hp-=n;e.flash=.12;kit.onHit(e,n);s.life=0;}
 if(s.life<=0){group.remove(s.obj);s.obj.geometry.dispose();s.obj.material.dispose();shots.splice(j,1);}}
 for(let j=foes.length-1;j>=0;j--)if(foes[j].hp<=0){group.remove(foes[j].mesh);foes[j].mesh.material.dispose();foes.splice(j,1);gainXP(10);}
 if(m.health<=0){m.health=100;foes.splice(0).forEach(e=>{group.remove(e.mesh);e.mesh.material.dispose();});p.x=0;p.z=4;spawn();store();}
 if(!foes.length){if(++m.wave===4){save.outcomes.push('defended');gainXP(145+95*i);save.floor++;delete save.mission;save.phase='hub';persist();active=false;queueMicrotask(missionHub);return;}spawn();store();}
 if((checkpoint+=dt)>=1){store();checkpoint=0;}
 prompt.textContent='District breach · '+floors[i][2]+' · wave '+(m.wave+1)+'/4 · '+foes.length+' hostiles · HP '+Math.ceil(m.health);}
 function rescue(n){if(n<0||n>2||m.rescued.includes(n)||paused)return false;m.rescued.push(n);save.rescues.push([i,n]);gainXP(15);store();return true;}
 return {update,rescue,get paused(){return paused;},close(){active=false;removeEventListener('keydown',key);controls.remove();art.forEach(t=>t.dispose());}};
}
