// Optional art export. Requires Node, playwright-core and Chrome. The game runs entirely in Godot.
const {chromium}=require('playwright-core');
const fs=require('fs'),path=require('path');
const {pathToFileURL}=require('node:url');
const projectRoot=path.resolve(__dirname,'..');
(async()=>{
const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({reducedMotion:'reduce'});await p.goto(pathToFileURL(path.join(projectRoot,'index.html')).href);
const assets=await p.evaluate(()=>{
  const files={};
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  // Capture the foreground separately so the player can pass behind the ferns.
  const ground=canvas(864,480),front=canvas(864,480),original=canvas(480,480);
  let paintForeground=underbrush;
  underbrush=()=>{const old=g;g=front.getContext('2d');g.save();g.translate(192,0);paintForeground();g.restore();g=old;};
  seed=0x24ac2;g=original.getContext('2d');compose();underbrush=paintForeground;
  g=ground.getContext('2d');g.translate(192,0);
  const grass=['#264746','#33574a','#406348','#52734c','#648451','#79935b','#8a9e61'];
  for(const side of [-1,1]){
    const left=side===-1?-192:480;
    for(let y=0;y<480;y++)for(let x=left;x<left+192;x++){
      const n=sin(x*.043+sin(y*.06)*2)+cos(y*.078+x*.021)+.5*sin(x*.16+sin(y*.13))+.2*sin(x*.67+y*.48);
      const track=Math.abs(y-(391+13*sin(x*.016+1)+9*cos(x*.031)))-18-3*sin(x*.057);
      const shade=2.8+n*.86+(y>298?.84:0)-(y<118?1.1:0)+.65*sin(x*.022-y*.019);
      rect(track<2?(track>0?'#ab996d':n>1?'#d8bd87':n<-.88?'#af906a':'#c6a777'):grass[Math.max(0,Math.min(6,Math.floor(shade)))],x,y);
    }
    for(let i=0;i<7700;i++){
      const x=between(left,left+192),y=between(0,480);
      if(Math.abs(y-(391+13*sin(x*.016+1)+9*cos(x*.031)))<19)rect(pick(['#ad916c','#e0c58e','#c4a17a']),x,y,between(1,4));
      else if(i%7===0)tuft(x,y,between(.32,.85),y>300);
      else rect(pick(['#738754','#658256','#527352']),x,y,between(1,3));
    }
    for(let i=0;i<8;i++){const x=left+between(8,183),y=between(105,320);for(let j=0;j<20;j++)bloom(x+between(-16,16),y+between(-7,7),between(.52,.98));}
    for(let i=0;i<14;i++)fern(left+between(0,192),between(105,360),between(.48,1.1));
    for(let i=0;i<7;i++)rock(left+between(0,192),between(81,196),between(.4,1.0));
    for(let i=0;i<5;i++)tree(left+i*43+18,between(100,147),between(.7,1.25));
    for(let i=0;i<7;i++)leaves(left+i*32,between(15,46),between(37,53),between(20,41),i%3===0);
    g=front.getContext('2d');g.save();g.translate(192,0);
    for(let i=0;i<11;i++)fern(left+i*18,between(450,483),between(.6,1.35));
    for(let i=0;i<6;i++)leaves(left+i*38,between(478,487),between(30,49),between(15,28));
    g.restore();g=ground.getContext('2d');
  }
  g.drawImage(original,0,0);
  for(const x of [0,480]){leaves(x,35,31,22,x===480);fern(x,170,.7);fern(x,316,.72);}
  files.land=ground.toDataURL();files.foreground=front.toDataURL();
  const player=canvas(128*8,128*3);g=player.getContext('2d');
  for(let i=0;i<8;i++){
    archer(i*.16,44+i*128,116,0,false);
    archer(i*.21,44+i*128,244-Math.round(Math.abs(sin(i*Math.PI/4))*2),sin(i*Math.PI/4),false);
    archer([0,.14,.31,.49,.66,1.4,1.47,1.67][i],44+i*128,372,null,false);
  }
  files.scout=player.toDataURL();
  const wildlife=canvas(112*12,80*6);g=wildlife.getContext('2d');
  for(let i=0;i<12;i++){
    const x=i*112+28, theta=i*Math.PI/6;
    deer(x,64,1.3,theta/1.8);deer(x,144,.78,theta/1.8,true);
    rabbit(x,224,theta);bird(x,304,1.25,theta/7);
    koi(x,384,1,theta/2,1);koi(x,464,.76,theta/2,-1);
  }
  files.wildlife=wildlife.toDataURL();return files;
});
for(const [name,url] of Object.entries(assets))fs.writeFileSync(path.join(projectRoot,'godot','art',name+'.png'),Buffer.from(url.split(',')[1],'base64'));
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

