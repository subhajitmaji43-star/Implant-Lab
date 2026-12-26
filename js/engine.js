// Implant Lab engine: aiming, fluoro drawing, scoring. State/UI in js/main.js.
// Visual model: stylised SVG-like anatomical paths drawn on canvas.
// Anatomy is educational/stylised and needs surgeon sign-off before publishing.
let _target=null;function C(){return _target||ctx;}
function aim(){const a=+$('angle').value*Math.PI/180,len=+$('length').value;const h=holes[Math.min(idx,holes.length-1)];
 const dir=level===1?1:-1,scale=level===1?2.25:3.1;
 return {h,a,len,tip:{x:h.x+Math.sin(a)*len*scale,y:h.y+dir*Math.cos(a)*len*scale}};}

/* ---------- deterministic texture helpers ---------- */
function rng(seed){let t=seed>>>0;return()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296;};}
let _grain=null;
function grainCanvas(){
 if(_grain)return _grain;
 const c=document.createElement('canvas');c.width=420;c.height=560;
 const x=c.getContext('2d'),r=rng(1234567);
 for(let i=0;i<5200;i++){const v=r();x.fillStyle=v>.5?'rgba(255,255,255,'+(.025+r()*.07)+')':'rgba(0,0,0,'+(.03+r()*.09)+')';
  x.fillRect(r()*420,r()*560,r()<.12?2:1,1);}
 for(let i=0;i<26;i++){x.fillStyle='rgba(180,220,245,'+(.012+r()*.02)+')';
  x.beginPath();x.ellipse(r()*420,r()*560,20+r()*70,8+r()*30,r()*3,0,7);x.fill();}
 _grain=c;return c;
}
const _static={};
function staticLayer(n,render){
 if(_static[n])return _static[n];
 const c=document.createElement('canvas');c.width=420;c.height=560;
 _target=c.getContext('2d');try{render();}finally{_target=null;}
 _static[n]=c;return c;
}
function fluoroBG(title){
 C().clearRect(0,0,420,560);
 const g=C().createRadialGradient(205,255,40,210,285,390);
 g.addColorStop(0,'#1a2d3d');g.addColorStop(.55,'#0d1a26');g.addColorStop(1,'#03080e');
 C().fillStyle=g;C().fillRect(0,0,420,560);
 // soft-tissue silhouette
 C().save();C().fillStyle='rgba(120,155,180,.075)';
 C().beginPath();C().ellipse(214,282,176,286,0,0,7);C().fill();
 C().fillStyle='rgba(160,195,220,.045)';
 C().beginPath();C().ellipse(190,270,132,270,-.04,0,7);C().fill();C().restore();
 // collimation grid
 C().strokeStyle='rgba(120,180,220,.055)';C().lineWidth=1;
 for(let x=0;x<=420;x+=42){C().beginPath();C().moveTo(x,0);C().lineTo(x,560);C().stroke();}
 for(let y=0;y<=560;y+=42){C().beginPath();C().moveTo(0,y);C().lineTo(420,y);C().stroke();}
 C().strokeStyle='rgba(150,205,240,.10)';C().strokeRect(10.5,10.5,399,539);
 C().fillStyle='rgba(232,241,248,.88)';C().font='bold 13px system-ui';C().fillText(title,16,27);
 C().fillStyle='#ff8585';C().font='bold 12px system-ui';C().fillText('● LIVE FLUORO',316,27);
}
function fluoroFinish(){
 C().save();C().globalAlpha=.85;C().drawImage(grainCanvas(),0,0);C().restore();
 const v=C().createRadialGradient(210,280,190,210,280,410);
 v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.72,'rgba(0,0,0,.08)');v.addColorStop(1,'rgba(0,0,0,.52)');
 C().fillStyle=v;C().fillRect(0,0,420,560);
}
function label(text,x,y,colour){
 C().save();C().font='bold 10px system-ui';const w=C().measureText(text).width+12;
 C().fillStyle='rgba(4,14,22,.58)';C().beginPath();C().roundRect(x-6,y-12,w,17,8);C().fill();
 C().fillStyle=colour||'rgba(220,236,246,.78)';C().fillText(text,x,y);C().restore();
}
/* Fill a bone path with cortical rim, cancellous shading and trabeculae.
   pathFn must only build the path (beginPath..closePath), not fill/stroke. */
function paintBone(pathFn,bbox,seed,alpha){
 const {x0,x1,y0,y1}=bbox,r=rng(seed);
 C().save();C().globalAlpha=alpha==null?1:alpha;
 // soft shadow / glow under bone
 C().save();C().shadowColor='rgba(0,0,0,.55)';C().shadowBlur=18;C().shadowOffsetY=6;
 pathFn();const bg=C().createLinearGradient(x0,0,x1,0);
 bg.addColorStop(0,'#778d9b');bg.addColorStop(.18,'#aebfc8');bg.addColorStop(.48,'#e2ebef');
 bg.addColorStop(.76,'#b7c7cf');bg.addColorStop(1,'#718693');
 C().fillStyle=bg;C().fill();C().restore();
 // cancellous interior: mottling, speckles, trabecular struts
 C().save();pathFn();C().clip();
 const rg=C().createRadialGradient((x0+x1)/2,(y0+y1)/2,20,(x0+x1)/2,(y0+y1)/2,Math.max(x1-x0,y1-y0)*.72);
 rg.addColorStop(0,'rgba(255,255,255,.20)');rg.addColorStop(.65,'rgba(255,255,255,0)');rg.addColorStop(1,'rgba(35,55,70,.34)');
 C().fillStyle=rg;C().fillRect(x0-10,y0-10,x1-x0+20,y1-y0+20);
 for(let i=0;i<90;i++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0),rad=5+r()*26;
  const m=C().createRadialGradient(x,y,0,x,y,rad);
  m.addColorStop(0,r()>.5?'rgba(255,255,255,.10)':'rgba(70,95,112,.13)');m.addColorStop(1,'rgba(0,0,0,0)');
  C().fillStyle=m;C().beginPath();C().arc(x,y,rad,0,7);C().fill();}
 C().lineCap='round';
 for(let i=0;i<170;i++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0);
  const ang=(r()-.5)*1.15+(r()<.72?Math.PI/2:0),len=9+r()*34;
  C().strokeStyle=r()>.42?'rgba(82,108,126,'+(.13+r()*.22)+')':'rgba(246,251,253,'+(.12+r()*.20)+')';
  C().lineWidth=.7+r()*1.15;C().beginPath();C().moveTo(x,y);
  C().quadraticCurveTo(x+Math.cos(ang)*len*.5+(r()-.5)*7,y+Math.sin(ang)*len*.5,x+Math.cos(ang)*len,y+Math.sin(ang)*len);C().stroke();}
 for(let i=0;i<420;i++){C().fillStyle=r()>.5?'rgba(255,255,255,.13)':'rgba(55,80,98,.15)';
  C().fillRect(x0+r()*(x1-x0),y0+r()*(y1-y0),1.4,1.4);}
 // inner cortical shading (thick pale rim just inside outline)
 pathFn();C().strokeStyle='rgba(250,253,255,.34)';C().lineWidth=9;C().stroke();
 pathFn();C().strokeStyle='rgba(62,86,104,.28)';C().lineWidth=3;C().stroke();
 C().restore();
 // crisp cortical outline
 pathFn();C().strokeStyle='rgba(244,250,253,.96)';C().lineWidth=2.4;C().stroke();
 pathFn();C().strokeStyle='rgba(45,68,86,.55)';C().lineWidth=.8;C().stroke();
 C().restore();
}
function jaggedFracture(points,seed){
 // dark cleft with bright displaced cortical edges + small comminution flakes
 C().save();C().lineJoin='round';C().lineCap='round';
 C().strokeStyle='rgba(248,252,255,.75)';C().lineWidth=7;
 C().beginPath();points.forEach((p,i)=>i?C().lineTo(p[0],p[1]+3):C().moveTo(p[0],p[1]+3));C().stroke();
 C().strokeStyle='#1d2f3f';C().lineWidth=4.2;
 C().beginPath();points.forEach((p,i)=>i?C().lineTo(p[0],p[1]):C().moveTo(p[0],p[1]));C().stroke();
 C().strokeStyle='rgba(10,20,30,.85)';C().lineWidth=1.6;
 C().beginPath();points.forEach((p,i)=>i?C().lineTo(p[0],p[1]-2):C().moveTo(p[0],p[1]-2));C().stroke();
 const r=rng(seed);
 for(let i=0;i<9;i++){const t=r(),seg=Math.min(points.length-2,Math.floor(t*(points.length-1))),f=t*(points.length-1)-seg;
  const x=points[seg][0]+(points[seg+1][0]-points[seg][0])*f+(r()-.5)*16;
  const y=points[seg][1]+(points[seg+1][1]-points[seg][1])*f+(r()-.5)*18,s=3+r()*7;
  C().fillStyle='rgba(226,238,244,.92)';C().strokeStyle='rgba(70,95,112,.8)';C().lineWidth=.8;
  C().beginPath();C().moveTo(x-s,y+s*.4);C().lineTo(x-s*.2,y-s);C().lineTo(x+s,y-s*.3);C().lineTo(x+s*.5,y+s);C().closePath();C().fill();C().stroke();}
 C().restore();
}
function cartilageBand(points){
 C().save();C().lineCap='round';C().lineJoin='round';
 C().strokeStyle='rgba(110,225,255,.30)';C().lineWidth=9;
 C().beginPath();points.forEach((p,i)=>i?C().lineTo(p[0],p[1]):C().moveTo(p[0],p[1]));C().stroke();
 C().strokeStyle='rgba(205,248,255,.55)';C().lineWidth=2.4;
 C().beginPath();points.forEach((p,i)=>i?C().lineTo(p[0],p[1]-3):C().moveTo(p[0],p[1]-3));C().stroke();
 C().restore();
}
function drawAim(bad){
 if(done)return;const s=aim();
 C().save();C().shadowColor=bad?'#ff4d4d':'#ffd166';C().shadowBlur=9;
 C().setLineDash([7,6]);C().strokeStyle=bad?'#ff4d4d':'#ffd166';C().lineWidth=3;C().lineCap='round';
 C().beginPath();C().moveTo(s.h.x,s.h.y);C().lineTo(s.tip.x,s.tip.y);C().stroke();C().setLineDash([]);
 C().beginPath();C().arc(s.tip.x,s.tip.y,7.5,0,7);C().fillStyle=bad?'#ff4d4d':'#ffd166';C().fill();
 C().strokeStyle='#fff';C().lineWidth=1.6;C().stroke();C().restore();
 C().save();C().font='bold 12px system-ui';const tx=Math.min(366,s.tip.x+11),ty=Math.max(42,s.tip.y);
 C().fillStyle='rgba(4,14,22,.68)';C().beginPath();C().roundRect(tx-5,ty-14,52,19,8);C().fill();
 C().fillStyle='#fff';C().fillText(s.len+' mm',tx,ty);C().restore();
}
function drawHoles(){
 holes.forEach((h,i)=>{
  const active=i===idx&&!done,rad=active?13:10.5;
  C().save();if(active){C().shadowColor='#ffd166';C().shadowBlur=15;}
  const g=C().createRadialGradient(h.x-3,h.y-4,1,h.x,h.y,rad);
  g.addColorStop(0,i<idx?'#5d7488':(active?'#ffe9a8':'#8299aa'));
  g.addColorStop(.62,i<idx?'#31485c':(active?'#ffd166':'#435766'));
  g.addColorStop(1,'#1d2f3f');
  C().beginPath();C().arc(h.x,h.y,rad,0,7);C().fillStyle=g;C().fill();
  C().strokeStyle='rgba(255,255,255,.95)';C().lineWidth=1.5;C().stroke();
  C().beginPath();C().arc(h.x,h.y,rad*.58,0,7);C().strokeStyle='rgba(20,35,48,.55)';C().lineWidth=1.2;C().stroke();
  C().fillStyle=active?'#201600':'#e7f2f8';C().font='bold 11px system-ui';C().textAlign='center';
  C().fillText(i+1,h.x,h.y+4);C().restore();});
 C().textAlign='left';
}

/* ---------- Level 1 anatomy: distal radius / ulna / carpus ---------- */
function radiusPath(){
 C().beginPath();
 C().moveTo(166,26);
 C().bezierCurveTo(190,20,238,20,262,27);              // shaft cut at top of field
 C().bezierCurveTo(270,120,276,225,288,315);           // ulnar border of shaft
 C().bezierCurveTo(297,368,310,405,324,438);           // metaphysis flare
 C().bezierCurveTo(330,454,330,470,326,484);           // sigmoid-notch corner
 C().bezierCurveTo(292,493,250,488,214,490);           // lunate fossa (articular)
 C().bezierCurveTo(178,492,146,488,122,480);           // scaphoid fossa
 C().bezierCurveTo(108,475,101,466,105,452);           // radial styloid tip
 C().bezierCurveTo(112,425,126,390,136,340);           // radial border
 C().bezierCurveTo(148,245,155,125,166,26);
 C().closePath();
}
function ulnaPath(){
 C().beginPath();
 C().moveTo(338,28);C().bezierCurveTo(356,24,370,26,376,34);
 C().bezierCurveTo(380,150,380,300,378,402);
 C().bezierCurveTo(390,420,392,448,382,468);           // ulnar head
 C().bezierCurveTo(374,484,356,490,344,482);
 C().bezierCurveTo(336,492,330,502,326,500);           // styloid process
 C().bezierCurveTo(322,488,326,472,332,458);
 C().bezierCurveTo(326,430,330,408,336,390);
 C().bezierCurveTo(334,260,335,130,338,28);C().closePath();
}
function carpalPath(cx,cy,w,h,tilt){
 return()=>{C().beginPath();
  C().moveTo(cx-w,cy-h*.25);
  C().bezierCurveTo(cx-w*.85,cy-h,cx-w*.2,cy-h*1.05,cx+w*.35,cy-h*.82);
  C().bezierCurveTo(cx+w,cy-h*.55,cx+w*1.02,cy+h*.25,cx+w*.55,cy+h*.78);
  C().bezierCurveTo(cx+w*.1,cy+h*1.05,cx-w*.55,cy+h,cx-w*.88,cy+h*.45);
  C().bezierCurveTo(cx-w*1.05,cy+h*.05,cx-w*1.02,cy-h*.05,cx-w,cy-h*.25);
  C().closePath();};
}
function draw(){
 if(level===2)return drawL2();
 C().drawImage(staticLayer(1,drawStaticL1),0,0);
 drawHoles();
 placed.forEach(s=>drawScrew(s.h,s.tip,s.colour));
 drawAim(aim().tip.y>=JOINT_Y);
}
function drawStaticL1(){
 fluoroBG('AP · DISTAL RADIUS');
 paintBone(ulnaPath,{x0:322,x1:394,y0:22,y1:504},7101,.82);
 label('ULNA',340,92);
 // carpals first (behind joint band): scaphoid, lunate, triquetrum
 paintBone(carpalPath(150,528,38,24),{x0:108,x1:192,y0:500,y1:556},7202,.92);
 paintBone(carpalPath(222,532,40,25),{x0:180,x1:264,y0:503,y1:558},7203,.92);
 paintBone(carpalPath(296,526,34,23),{x0:260,x1:332,y0:500,y1:552},7204,.88);
 label('SCAPHOID',112,552);label('LUNATE',202,552);
 // radius
 paintBone(radiusPath,{x0:100,x1:332,y0:20,y1:494},7001,1);
 // zones clipped to radius (coordinates unchanged)
 C().save();radiusPath();C().clip();
 C().fillStyle='rgba(255,209,102,.14)';C().fillRect(100,FRACTURE_Y,232,44);
 const zg=C().createLinearGradient(0,448,0,488);
 zg.addColorStop(0,'rgba(77,210,255,.05)');zg.addColorStop(1,'rgba(77,210,255,.30)');
 C().fillStyle=zg;C().fillRect(100,448,232,40);
 C().strokeStyle='rgba(140,235,255,.55)';C().setLineDash([5,5]);C().lineWidth=1.4;
 C().beginPath();C().moveTo(104,452);C().lineTo(328,452);C().stroke();C().setLineDash([]);
 C().restore();
 jaggedFracture([[110,416],[142,403],[176,415],[208,404],[240,417],[276,405],[310,414],[326,410]],7305);
 label('FRACTURE',112,396,'#ffd166');
 label('SUBCHONDRAL SUPPORT ZONE',118,446,'#9be9ff');
 // cartilage + joint danger line at JOINT_Y (unchanged)
 cartilageBand([[118,494],[160,499],[214,500],[268,498],[322,492]]);
 C().save();C().fillStyle='rgba(255,70,70,.16)';C().fillRect(88,JOINT_Y,258,30);
 C().shadowColor='#ff4d4d';C().shadowBlur=7;C().strokeStyle='#ff4d4d';C().lineWidth=3;C().lineCap='round';
 C().beginPath();C().moveTo(92,JOINT_Y);C().lineTo(338,JOINT_Y);C().stroke();C().restore();
 label('⚠ JOINT — DO NOT CROSS',118,514,'#ff9a9a');
 drawPlate();
 fluoroFinish();
}
function platePath(){
 C().beginPath();
 // shaft
 C().moveTo(190,148);C().bezierCurveTo(205,140,232,140,246,150);
 C().bezierCurveTo(252,225,254,315,258,392);
 // distal flare (covers the 4 distal holes, unchanged positions)
 C().bezierCurveTo(282,398,302,408,308,424);
 C().bezierCurveTo(312,442,302,456,284,458);
 C().lineTo(150,458);
 C().bezierCurveTo(132,456,124,442,129,426);
 C().bezierCurveTo(134,409,154,399,178,393);
 C().bezierCurveTo(182,312,184,224,190,148);C().closePath();
}
function drawPlate(){
 C().save();C().shadowColor='rgba(0,0,0,.55)';C().shadowBlur=14;C().shadowOffsetY=5;
 platePath();
 const pg=C().createLinearGradient(126,140,310,460);
 pg.addColorStop(0,'#5d707e');pg.addColorStop(.28,'#aebfca');pg.addColorStop(.5,'#e6eef3');
 pg.addColorStop(.72,'#93a8b5');pg.addColorStop(1,'#526674');
 C().fillStyle=pg;C().fill();C().restore();
 platePath();C().strokeStyle='rgba(240,249,253,.95)';C().lineWidth=1.8;C().stroke();
 C().save();platePath();C().clip();
 C().strokeStyle='rgba(255,255,255,.20)';C().lineWidth=7;platePath();C().stroke();
 // brushed-metal lines
 const r=rng(7406);C().lineWidth=1;
 for(let i=0;i<70;i++){const x=132+r()*172;C().strokeStyle=r()>.5?'rgba(255,255,255,.07)':'rgba(35,55,70,.09)';
  C().beginPath();C().moveTo(x,146);C().lineTo(x+(r()-.5)*18,456);C().stroke();}
 // shaft screw holes (countersunk)
 [188,236,284,332].forEach(y=>{
  const g=C().createRadialGradient(214,y-3,1,218,y,12);
  g.addColorStop(0,'#d9e6ed');g.addColorStop(.55,'#5d7486');g.addColorStop(1,'#223544');
  C().beginPath();C().arc(218,y,11,0,7);C().fillStyle=g;C().fill();
  C().strokeStyle='rgba(255,255,255,.65)';C().lineWidth=1.2;C().stroke();
  C().beginPath();C().arc(218,y,5.5,0,7);C().fillStyle='#162635';C().fill();});
 C().restore();
 C().save();C().translate(166,292);C().rotate(-Math.PI/2);
 C().fillStyle='rgba(24,42,56,.62)';C().font='bold 10px system-ui';C().textAlign='center';
 C().fillText('VOLAR LOCKING PLATE · Ti',0,0);C().restore();
}

/* ---------- Level 2 anatomy: ankle mortise ---------- */
function tibiaPath(){
 C().beginPath();
 C().moveTo(150,26);C().bezierCurveTo(195,19,255,19,292,27);
 C().bezierCurveTo(297,150,299,300,300,430);
 C().lineTo(300,468);                                   // plafond corner
 C().bezierCurveTo(276,474,252,474,236,468);            // plafond (joint surface)
 C().bezierCurveTo(228,486,214,500,196,506);            // medial malleolus, lateral wall
 C().bezierCurveTo(176,512,152,510,138,498);            // malleolar tip
 C().bezierCurveTo(122,486,116,464,121,440);            // anterior colliculus
 C().bezierCurveTo(126,414,134,386,140,338);
 C().bezierCurveTo(146,235,147,120,150,26);C().closePath();
}
function fibulaPath(){
 C().beginPath();
 C().moveTo(332,28);C().bezierCurveTo(350,23,364,26,370,36);
 C().bezierCurveTo(374,170,374,320,372,424);
 C().bezierCurveTo(386,448,388,482,376,506);            // lateral malleolus (lower)
 C().bezierCurveTo(366,524,346,528,336,514);
 C().bezierCurveTo(326,498,326,472,331,448);
 C().bezierCurveTo(328,300,329,150,332,28);C().closePath();
}
function talusPath(){
 C().beginPath();
 C().moveTo(168,512);
 C().bezierCurveTo(190,492,238,486,276,494);            // trochlear dome
 C().bezierCurveTo(306,500,322,516,318,534);
 C().bezierCurveTo(300,550,258,556,222,554);
 C().bezierCurveTo(188,552,164,536,168,512);C().closePath();
}
function drawL2(){
 C().drawImage(staticLayer(2,drawStaticL2),0,0);
 drawHoles();
 placed.forEach(s=>drawScrew(s.h,s.tip,s.colour));
 const s=aim();
 drawAim(s.tip.x<118||s.tip.x>300||s.tip.y>470);
}
function drawStaticL2(){
 fluoroBG('AP · ANKLE / MEDIAL MALLEOLUS');
 paintBone(fibulaPath,{x0:324,x1:390,y0:22,y1:530},8101,.86);
 label('FIBULA',330,92);
 paintBone(talusPath,{x0:162,x1:324,y0:484,y1:558},8202,.94);
 paintBone(tibiaPath,{x0:114,x1:302,y0:18,y1:514},8001,1);
 // fracture (same line as before: 118,402 -> 238,352), now jagged
 jaggedFracture([[118,402],[148,390],[178,379],[206,366],[238,352]],8305);
 label('FRACTURE',120,386,'#ffd166');
 // cartilage / mortise + joint danger (plafond at y=470, unchanged)
 cartilageBand([[236,478],[268,480],[300,476]]);
 cartilageBand([[140,506],[170,514],[202,508]]);
 C().save();C().fillStyle='rgba(255,70,70,.16)';C().fillRect(232,470,76,26);
 C().shadowColor='#ff4d4d';C().shadowBlur=7;C().strokeStyle='#ff4d4d';C().lineWidth=3;C().lineCap='round';
 C().beginPath();C().moveTo(238,470);C().lineTo(302,470);C().stroke();C().restore();
 label('⚠ ANKLE JOINT',232,514,'#ff9a9a');
 label('TALUS',222,540);
 label('MEDIAL MALLEOLUS',104,532,'#9be9ff');
 // perpendicular guide (unchanged geometry)
 C().save();C().setLineDash([4,7]);C().strokeStyle='rgba(77,210,255,.5)';C().lineWidth=2;
 C().beginPath();C().moveTo(150,470);C().lineTo(205,340);C().stroke();C().setLineDash([]);C().restore();
 label('⊥ TO FRACTURE',198,330,'#9be9ff');
 fluoroFinish();
}

/* ---------- screws: metallic shaft, threads, tip, hex head ---------- */
function drawScrew(h,tip,colour){
 const dx=tip.x-h.x,dy=tip.y-h.y,len=Math.hypot(dx,dy)||1;
 const ux=dx/len,uy=dy/len,nx=-uy,ny=ux,w=3.6;
 C().save();C().lineCap='round';
 // shadow
 C().strokeStyle='rgba(0,0,0,.42)';C().lineWidth=8.5;
 C().beginPath();C().moveTo(h.x+2,h.y+3);C().lineTo(tip.x+2,tip.y+3);C().stroke();
 // shaft with cross-shaft metal gradient, tinted by score colour
 const g=C().createLinearGradient(h.x+nx*w,h.y+ny*w,h.x-nx*w,h.y-ny*w);
 g.addColorStop(0,'#43586a');g.addColorStop(.32,'#c9d8e1');g.addColorStop(.55,'#f4f9fc');g.addColorStop(1,'#526b7d');
 C().strokeStyle=g;C().lineWidth=w*2;
 C().beginPath();C().moveTo(h.x,h.y);C().lineTo(tip.x-ux*7,tip.y-uy*7);C().stroke();
 C().globalAlpha=.42;C().strokeStyle=colour;C().lineWidth=w*2;
 C().beginPath();C().moveTo(h.x,h.y);C().lineTo(tip.x-ux*7,tip.y-uy*7);C().stroke();C().globalAlpha=1;
 // threads (denser toward tip)
 C().strokeStyle='rgba(240,248,252,.88)';C().lineWidth=1.5;
 for(let t=.16;t<.94;t+=.075){const x=h.x+dx*t,y=h.y+dy*t,off=(t-.5)*4;
  C().beginPath();C().moveTo(x+nx*(w+1.1)-ux*off,y+ny*(w+1.1)-uy*off);
  C().lineTo(x-nx*(w+1.1)+ux*off,y-ny*(w+1.1)+uy*off);C().stroke();}
 C().strokeStyle='rgba(35,55,72,.55)';C().lineWidth=1;
 for(let t=.20;t<.94;t+=.075){const x=h.x+dx*t,y=h.y+dy*t;
  C().beginPath();C().moveTo(x+nx*w,y+ny*w);C().lineTo(x-nx*w,y-ny*w);C().stroke();}
 // pointed tip
 C().fillStyle='#e8f2f7';C().strokeStyle='rgba(45,68,86,.8)';C().lineWidth=1;
 C().beginPath();C().moveTo(tip.x,tip.y);
 C().lineTo(tip.x-ux*10+nx*w,tip.y-uy*10+ny*w);
 C().lineTo(tip.x-ux*10-nx*w,tip.y-uy*10-ny*w);C().closePath();C().fill();C().stroke();
 // head: domed, score-coloured rim, hex socket
 const hg=C().createRadialGradient(h.x-3,h.y-4,1,h.x,h.y,9.5);
 hg.addColorStop(0,'#ffffff');hg.addColorStop(.45,colour);hg.addColorStop(1,'#2b4256');
 C().beginPath();C().arc(h.x,h.y,9,0,7);C().fillStyle=hg;C().fill();
 C().strokeStyle='rgba(255,255,255,.9)';C().lineWidth=1.4;C().stroke();
 C().beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+.4,x=h.x+Math.cos(a)*3.6,y=h.y+Math.sin(a)*3.6;
  i?C().lineTo(x,y):C().moveTo(x,y);}C().closePath();
 C().fillStyle='rgba(18,32,44,.88)';C().fill();
 C().restore();
}
function sync(){$('angleOut').textContent=$('angle').value+'°';$('lenOut').textContent=$('length').value+' mm';
 $('screwNo').textContent=Math.min(idx+1,holes.length)+' / '+holes.length;$('score').textContent=total+' / 100';$('shots').textContent=shots;draw();}
function scoreL2(s){
 // 50 pts per screw x2 = 100. Perpendicular to fracture ~= +25deg from vertical.
 const ideal=ideals[idx],dist=Math.hypot(s.tip.x-ideal.x,s.tip.y-ideal.y);
 const ang=+$('angle').value;let pts=0,notes=[];
 let traj=Math.max(0,20-dist/4);pts+=traj;
 notes.push(dist<20?'Excellent lag position across the fracture.':dist<45?'Crosses the fracture, position could be better.':'Tip is away from the ideal lag spot.');
 const angErr=Math.abs(ang-25);
 if(angErr<=7){pts+=15;notes.push('✅ Perpendicular to fracture — good compression.');}
 else if(angErr<=15){pts+=9;notes.push('⚠ Not quite perpendicular — less compression, shear risk.');}
 else{pts+=Math.max(0,15-angErr*.6);notes.push('❌ Far from perpendicular — lag screw will shear, not compress.');}
 if(s.len>=32&&s.len<=42){pts+=15;notes.push('✅ Length crosses fracture with good purchase.');}
 else if(s.len>42){pts+=Math.max(0,15-(s.len-42)*1.5);notes.push('⚠ Long screw — check far cortex / joint.');}
 else{pts+=Math.max(0,15-(32-s.len)*1.8);notes.push('⚠ Short — threads may not cross fracture, no lag effect.');}
 if(s.tip.x<118||s.tip.x>300){pts=Math.min(pts,18);notes.push('❌ Tip outside bone!');}
 pts=Math.round(Math.min(50,pts));
 const colour=pts>=40?'#35d07f':pts>=28?'#ffb020':'#ff7a45';
 return{pts,notes,colour,max:50};
}
function scoreScrew(s){
 const ideal=ideals[idx],dist=Math.hypot(s.tip.x-ideal.x,s.tip.y-ideal.y);
 let pts=0,notes=[];
 // trajectory / tip position: 10
 let traj=Math.max(0,10-dist/5);pts+=traj;
 notes.push(dist<18?'Excellent subchondral position.':dist<38?'Reasonable position in distal fragment.':'Tip is away from the ideal subchondral spot.');
 // joint safety: 8
 if(s.tip.y>=JOINT_Y){notes.push('❌ Articular breach — screw crosses the joint line.');}
 else if(s.tip.y>JOINT_Y-10){pts+=4;notes.push('⚠ Very close to joint — risky.');}
 else{pts+=8;notes.push('✅ Extra-articular.');}
 // length / dorsal proxy: 7
 if(s.len>=16&&s.len<=22){pts+=7;notes.push('✅ Length in safe range.');}
 else if(s.len>22){pts+=Math.max(0,7-(s.len-22)*2);notes.push('⚠ Long screw — dorsal prominence / EPL irritation risk.');}
 else{pts+=Math.max(0,7-(16-s.len)*1.6);notes.push('⚠ Short screw — less distal purchase/support.');}
 pts=Math.round(Math.min(25,pts));
 const colour=s.tip.y>=JOINT_Y?'#ff4d4d':(pts>=20?'#35d07f':pts>=14?'#ffb020':'#ff7a45');
 return{pts,notes,colour};
}
