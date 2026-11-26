'use strict';

const player = {x:98,y:403,facing:1,scale:1,stride:0,shot:-1};
const keys = new Set(), arrows = [];
const touchDirections = new Map();
function directionHeld(code){
  if(keys.has(code))return true;
  for(const direction of touchDirections.values())if(direction===code)return true;
  return false;
}
function clearMovement(){
  keys.clear();
  touchDirections.clear();
}
const stream = [[217,12],[241,12],[228,35],[231,49],[215,65],[243,94],[239,123],[178,123],[172,82],[197,59],[215,46]];
const obstacles = [[428,365,28,12],[35,120,17,10],[99,120,17,10],[348,112,66,32],
  [403,141,31,19],[13,215,21,13],[3,306,28,12],[441,302,32,13],[-111,170,22,17]];
const clamp = (n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function nearWater(x,y,polygon){
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const [a,b]=polygon[j],[u,v]=polygon[i], dx=u-a,dy=v-b;
    const t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy),0,1);
    if((x-a-t*dx)**2+(y-b-t*dy)**2<=25)return true;
    if((b>y)!==(v>y) && x<a+dx*(y-b)/dy)inside=!inside;
  }
  return inside;
}
function walkable(x,y){
  return x>=-182 && x<=662 && y>=91 && y<=454 && !nearWater(x,y,shore) && !nearWater(x,y,stream)
    && !obstacles.some(([a,b,w,h])=>(x-clamp(x,a,a+w))**2+(y-clamp(y,b,b+h))**2<=25);
}

function play(){
  const canvas=document.querySelector('#game');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false});
  const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(-432,432,240,-240,.1,20);
  camera.position.z=5;
  const art=createPondArt();
  function texture(image){
    const tex=new THREE.CanvasTexture(image);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.magFilter=tex.minFilter=THREE.NearestFilter;
    tex.generateMipmaps=false;
    return tex;
  }
  function sprite(tex,w,h,anchorX,anchorY,order){
    const geometry=new THREE.PlaneGeometry(w,h);
    geometry.translate(w/2-anchorX,anchorY-h/2,0);
    const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geometry,mat);
    mesh.renderOrder=order;scene.add(mesh);return mesh;
  }
  function setFrame(mesh,col,row,cols,rows){
    const tex=mesh.material.map;
    tex.repeat.set(1/cols,1/rows);
    tex.offset.set(col/cols,1-(row+1)/rows);
  }
  sprite(texture(art.land),864,480,0,0,-2).position.x=-192;
  sprite(texture(art.foreground),864,480,0,0,490).position.x=-192;
  const scout=sprite(texture(art.scout),128,128,44,116,403);
  const species=[[342,152,0,1.8],[388,169,1,1.8],[36,229,2,1],[138,184,3,7],
    [294,218,3,7],[179,249,4,2],[223,260,5,2]];
  const atlas=texture(art.wildlife);
  const animals=species.map(([x,y],i)=>{
    const mesh=sprite(atlas.clone(),112,80,28,64,y);
    mesh.position.set(x,-y,0);
    if(i===4)mesh.scale.setScalar(.58);
    return mesh;
  });
  const effects=document.createElement('canvas');
  effects.width=effects.height=480;
  const effectContext=effects.getContext('2d'),effectMap=texture(effects);
  sprite(effectMap,480,480,0,0,-1);
  function ambient(t){
    g=effectContext;g.clearRect(0,0,480,480);frame(t,false);
    effectMap.needsUpdate=true;
    animals.forEach((mesh,i)=>{
      const [x,y,row,speed]=species[i], phase=i===1||i===4?.75:0;
      setFrame(mesh,Math.floor((t+phase)*speed*12/(2*Math.PI))%12,row,12,6);
      let dx=0,dy=0;
      if(i===3){dx=sin(t*.66)*27;dy=sin(t*1.15)*6;}
      if(i===4){dx=sin(t*.54+1.5)*25;dy=cos(t)*7;}
      if(i===5){dx=sin(t*.24)*12;dy=cos(t*.42)*4;}
      if(i===6){dx=cos(t*.23)*13;dy=sin(t*.38)*5;}
      mesh.position.set(Math.round(x+dx),-Math.round(y+dy),0);
    });
  }
  const shaft=document.createElement('canvas');shaft.width=42;shaft.height=7;
  g=shaft.getContext('2d');rect('#695142',2,3,36,2);rect('#ffe1a1',3,3,34);
  poly('#dce6d6',[[35,0],[42,3],[35,6]]);
  for(let i=0;i<2;i++){line('#ca7059',i*3,0,5+i*3,3);line('#edac81',i*3,5,5+i*3,3);}
  const arrowMap=texture(shaft);
  function release(){
    const {x,y,scale,facing}=player;
    const mesh=sprite(arrowMap,42,7,42,3,y+1);
    mesh.position.set(x+facing*40*scale,-(y-73*scale),0);
    mesh.scale.set(facing*scale,scale,1);
    arrows.push({mesh,facing,age:0,lodged:false});
  }
  function step(dt,t){
    const p=player;
    let col=Math.floor(t*6)%8,row=0;
    if(p.shot>=0){
      const prev=p.shot;p.shot+=dt;
      if(prev<.37 && p.shot>=.37)release();
      row=2;col=p.shot<.37?Math.min(5,Math.floor(p.shot/.37*6)):p.shot<.48?6:7;
      if(p.shot>=.6)p.shot=-1;
    }else{
      const dx=Number(keys.has('KeyD')||directionHeld('ArrowRight'))-Number(keys.has('KeyA')||directionHeld('ArrowLeft'));
      const dy=Number(keys.has('KeyS')||directionHeld('ArrowDown'))-Number(keys.has('KeyW')||directionHeld('ArrowUp'));
      if(dx)p.facing=dx;
      const distance=106*p.scale*dt/(Math.hypot(dx,dy)||1);
      const oldX=p.x,oldY=p.y;
      if(walkable(p.x+dx*distance,p.y))p.x+=dx*distance;
      if(walkable(p.x,p.y+dy*distance))p.y+=dy*distance;
      const moved=Math.hypot(p.x-oldX,p.y-oldY);
      if(moved){p.stride+=moved/(34*p.scale);row=1;col=Math.floor(p.stride*8)%8;}
    }
    p.scale=.54+.48*clamp((p.y-90)/320,0,1);
    scout.position.set(Math.round(p.x),-Math.round(p.y),0);
    scout.scale.set(p.scale*p.facing,p.scale,1);scout.renderOrder=Math.round(p.y);
    setFrame(scout,col,row,8,3);
    for(let i=arrows.length-1;i>=0;i--){
      const a=arrows[i],pos=a.mesh.position;
      a.age+=dt;
      if(!a.lodged){
        const from=pos.x;pos.x+=a.facing*520*dt;
        if(Math.abs(-pos.y-330)<17 && (from-443)*(pos.x-443)<=0){pos.x=443;a.lodged=true;}
      }
      if(a.age>2 || pos.x< -192 || pos.x>672){
        scene.remove(a.mesh);a.mesh.geometry.dispose();a.mesh.material.dispose();arrows.splice(i,1);
      }
    }
  }
  let halfW=432,halfH=240;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight,zoom=Math.max(w/864,h/480);
    halfW=w/zoom/2;halfH=h/zoom/2;
    renderer.setSize(Math.round(2*halfW),Math.round(2*halfH),false);
    Object.assign(camera,{left:-halfW,right:halfW,top:halfH,bottom:-halfH});camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);resize();
  const movement=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
  function shoot(){if(!document.hidden && player.shot<0)player.shot=0;}

  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(movement.includes(e.code)){e.preventDefault();keys.add(e.code);canvas.focus();}
    else if(e.code==='Space' && e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)shoot();}
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',clearMovement);
  for(const el of document.querySelectorAll('[data-key]')){
    el.onpointerdown=e=>{
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      touchDirections.set(e.pointerId,el.dataset.key);
    };
    el.onlostpointercapture=e=>touchDirections.delete(e.pointerId);
  }
  document.querySelector('#shoot').onclick=shoot;
  const toggle=document.querySelector('#fullscreen');
  toggle.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      canvas.focus();
    }catch{showNotice('Fullscreen is unavailable in this browser window.');}
  };
  document.addEventListener('fullscreenchange',()=>{toggle.textContent=document.fullscreenElement?'Exit fullscreen':'Fullscreen';});
  let previous=0,t=0,lastAmbient=-1;
  document.addEventListener('visibilitychange',()=>{previous=0;clearMovement();});
  renderer.setAnimationLoop(now=>{
    if(document.hidden)return;
    const dt=previous?Math.min((now-previous)/1000,.075):0;
    previous=now;t+=dt;
    const steps=Math.max(1,Math.ceil(dt*90));
    for(let i=0;i<steps;i++)step(dt/steps,t);
    const tick=Math.floor(t*15);
    if(tick!==lastAmbient){lastAmbient=tick;ambient(t);}
    camera.position.x=clamp(player.x,-192+halfW,672-halfW);
    camera.position.y=-clamp(player.y,halfH,480-halfH);
    renderer.render(scene,camera);
  });
  canvas.focus();
}
function showNotice(message){
  const el=document.querySelector('#notice');el.hidden=false;el.textContent=message;
}
try{play();}catch(error){showNotice('The Three.js scene needs WebGL. Enable browser hardware acceleration and reload.');console.error(error);}

