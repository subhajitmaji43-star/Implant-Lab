// Implant Lab engine: aiming, fluoro drawing, scoring. State/UI in js/main.js.
function aim(){const a=+$('angle').value*Math.PI/180,len=+$('length').value;const h=holes[Math.min(idx,holes.length-1)];
 const dir=level===1?1:-1,scale=level===1?2.25:3.1;
 return {h,a,len,tip:{x:h.x+Math.sin(a)*len*scale,y:h.y+dir*Math.cos(a)*len*scale}};}
function bonePath(){ctx.beginPath();ctx.moveTo(158,28);ctx.lineTo(262,28);ctx.bezierCurveTo(272,150,278,260,300,350);
 ctx.bezierCurveTo(322,405,332,445,326,488);ctx.lineTo(104,488);ctx.bezierCurveTo(102,440,112,398,132,345);
 ctx.bezierCurveTo(148,260,152,150,158,28);ctx.closePath();}
function draw(){ if(level===2)return drawL2();
 ctx.clearRect(0,0,420,560);
 const g=ctx.createRadialGradient(210,270,60,210,270,360);g.addColorStop(0,'#162635');g.addColorStop(1,'#050a10');
 ctx.fillStyle=g;ctx.fillRect(0,0,420,560);
 // fluoro grain / grid
 ctx.strokeStyle='rgba(120,180,220,.07)';for(let x=0;x<=420;x+=42){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,560);ctx.stroke()}
 for(let y=0;y<=560;y+=42){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(420,y);ctx.stroke()}
 // ulna hint
 ctx.fillStyle='rgba(190,205,215,.20)';ctx.beginPath();ctx.ellipse(352,300,24,210,0,0,7);ctx.fill();
 ctx.fillStyle='rgba(220,232,240,.55)';ctx.font='12px system-ui';ctx.fillText('ULNA',336,92);
 // radius bone
 bonePath();const bg=ctx.createLinearGradient(100,0,330,0);bg.addColorStop(0,'#8fa3ae');bg.addColorStop(.5,'#d7e2e7');bg.addColorStop(1,'#8297a3');
 ctx.fillStyle=bg;ctx.fill();ctx.strokeStyle='#eef7fb';ctx.lineWidth=2;ctx.stroke();
 // trabeculae
 ctx.save();bonePath();ctx.clip();ctx.strokeStyle='rgba(90,115,130,.28)';ctx.lineWidth=1;
 for(let i=0;i<46;i++){let x=112+((i*53)%205),y=45+((i*97)%425);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+18-(i%5)*7,y+34);ctx.stroke()}
 // subchondral support zone
 ctx.fillStyle='rgba(77,210,255,.20)';ctx.fillRect(104,452,222,30);
 ctx.fillStyle='rgba(255,209,102,.13)';ctx.fillRect(104,FRACTURE_Y,222,44);
 ctx.restore();
 // fracture
 ctx.strokeStyle='#263746';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(112,FRACTURE_Y+8);
 ctx.lineTo(160,FRACTURE_Y-5);ctx.lineTo(205,FRACTURE_Y+10);ctx.lineTo(258,FRACTURE_Y-4);ctx.lineTo(322,FRACTURE_Y+7);ctx.stroke();
 ctx.fillStyle='#20384c';ctx.font='bold 12px system-ui';ctx.fillText('FRACTURE',116,398);
 ctx.fillStyle='#075a78';ctx.fillText('SUBCHONDRAL SUPPORT ZONE',126,447);
 // joint danger
 ctx.fillStyle='rgba(255,70,70,.20)';ctx.fillRect(88,JOINT_Y,258,34);
 ctx.strokeStyle='#ff4d4d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(92,JOINT_Y);ctx.lineTo(338,JOINT_Y);ctx.stroke();
 ctx.fillStyle='#ff8585';ctx.font='bold 12px system-ui';ctx.fillText('⚠ JOINT — DO NOT CROSS',126,514);
 // carpus hint
 ctx.fillStyle='rgba(190,205,215,.35)';[145,205,268].forEach(x=>{ctx.beginPath();ctx.ellipse(x,536,34,18,0,0,7);ctx.fill()});
 // plate
 const pg=ctx.createLinearGradient(160,0,275,0);pg.addColorStop(0,'#6d7f8c');pg.addColorStop(.5,'#c8d6de');pg.addColorStop(1,'#627684');
 ctx.fillStyle=pg;ctx.strokeStyle='#e8f4fa';ctx.lineWidth=1.5;
 ctx.beginPath();ctx.roundRect(164,150,106,292,24);ctx.fill();ctx.stroke();
 ctx.fillStyle='#435766';[190,238,286,334].forEach(y=>{ctx.beginPath();ctx.arc(217,y,11,0,7);ctx.fill()});
 ctx.save();ctx.translate(150,300);ctx.rotate(-Math.PI/2);ctx.fillStyle='rgba(230,245,255,.75)';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('VOLAR PLATE',0,0);ctx.restore();
 // distal holes (flare wider than shaft plate, drawn as distal row)
 holes.forEach((h,i)=>{ctx.beginPath();ctx.arc(h.x,h.y,i===idx&&!done?13:10,0,7);
   ctx.fillStyle=i<idx?'#31485c':(i===idx?'#ffd166':'#435766');ctx.fill();ctx.strokeStyle='#fff';ctx.stroke();
   ctx.fillStyle=i===idx?'#201600':'#dbe9f2';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText(i+1,h.x,h.y+4);});
 ctx.textAlign='left';
 // placed screws
 placed.forEach(s=>drawScrew(s.h,s.tip,s.colour));
 // live aim
 if(!done){const s=aim();ctx.setLineDash([6,6]);ctx.strokeStyle=s.tip.y>=JOINT_Y?'#ff4d4d':'#ffd166';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(s.h.x,s.h.y);ctx.lineTo(s.tip.x,s.tip.y);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.arc(s.tip.x,s.tip.y,7,0,7);ctx.fillStyle=s.tip.y>=JOINT_Y?'#ff4d4d':'#ffd166';ctx.fill();ctx.strokeStyle='#fff';ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 12px system-ui';ctx.fillText(s.len+' mm',Math.min(370,s.tip.x+10),s.tip.y);}
 ctx.fillStyle='rgba(232,241,248,.85)';ctx.font='bold 13px system-ui';ctx.fillText('AP · DISTAL RADIUS',14,24);
 ctx.fillStyle='#ff8585';ctx.fillText('● LIVE FLUORO',316,24);
}

function drawL2(){
 ctx.clearRect(0,0,420,560);
 const g=ctx.createRadialGradient(210,270,60,210,270,360);g.addColorStop(0,'#162635');g.addColorStop(1,'#050a10');
 ctx.fillStyle=g;ctx.fillRect(0,0,420,560);
 ctx.strokeStyle='rgba(120,180,220,.07)';for(let x=0;x<=420;x+=42){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,560);ctx.stroke()}
 for(let y=0;y<=560;y+=42){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(420,y);ctx.stroke()}
 // fibula / lateral malleolus hint
 ctx.fillStyle='rgba(190,205,215,.28)';ctx.beginPath();ctx.ellipse(338,300,26,215,0,0,7);ctx.fill();
 ctx.beginPath();ctx.ellipse(338,492,30,42,0,0,7);ctx.fill();
 ctx.fillStyle='rgba(220,232,240,.55)';ctx.font='12px system-ui';ctx.fillText('FIBULA',314,92);
 // tibia with medial malleolus (left)
 ctx.beginPath();ctx.moveTo(150,26);ctx.lineTo(292,26);ctx.bezierCurveTo(296,180,298,330,300,452);
 ctx.lineTo(300,470);ctx.lineTo(238,470);ctx.bezierCurveTo(225,492,205,508,178,508);
 ctx.bezierCurveTo(140,508,116,486,118,448);ctx.bezierCurveTo(120,410,132,380,140,330);
 ctx.bezierCurveTo(146,230,148,120,150,26);ctx.closePath();
 const bg=ctx.createLinearGradient(110,0,310,0);bg.addColorStop(0,'#8fa3ae');bg.addColorStop(.5,'#d7e2e7');bg.addColorStop(1,'#8297a3');
 ctx.fillStyle=bg;ctx.fill();ctx.strokeStyle='#eef7fb';ctx.lineWidth=2;ctx.stroke();
 // plafond / joint danger at bottom of tibia (right part)
 ctx.fillStyle='rgba(255,70,70,.20)';ctx.fillRect(232,470,76,26);
 ctx.strokeStyle='#ff4d4d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(238,470);ctx.lineTo(302,470);ctx.stroke();
 ctx.fillStyle='#ff8585';ctx.font='bold 11px system-ui';ctx.fillText('⚠ ANKLE JOINT',232,514);
 // talus hint
 ctx.fillStyle='rgba(190,205,215,.35)';ctx.beginPath();ctx.ellipse(238,522,72,26,0,0,7);ctx.fill();
 ctx.fillStyle='rgba(220,232,240,.6)';ctx.fillText('TALUS',216,526);
 // fracture line (oblique, medial malleolus)
 ctx.strokeStyle='#263746';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(118,402);ctx.lineTo(238,352);ctx.stroke();
 ctx.fillStyle='#20384c';ctx.font='bold 12px system-ui';ctx.fillText('FRACTURE',126,388);
 // perpendicular guide hint (dashed, faint)
 ctx.setLineDash([4,7]);ctx.strokeStyle='rgba(77,210,255,.45)';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(150,470);ctx.lineTo(205,340);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='#075a78';ctx.font='bold 11px system-ui';ctx.fillText('⊥ TO FRACTURE',196,330);
 // entry holes at malleolar tip
 holes.forEach((h,i)=>{ctx.beginPath();ctx.arc(h.x,h.y,i===idx&&!done?13:10,0,7);
   ctx.fillStyle=i<idx?'#31485c':(i===idx?'#ffd166':'#435766');ctx.fill();ctx.strokeStyle='#fff';ctx.stroke();
   ctx.fillStyle=i===idx?'#201600':'#dbe9f2';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText(i+1,h.x,h.y+4);});
 ctx.textAlign='left';
 placed.forEach(s=>drawScrew(s.h,s.tip,s.colour));
 if(!done){const s=aim();const bad=s.tip.x<118||s.tip.x>300||s.tip.y>470;
  ctx.setLineDash([6,6]);ctx.strokeStyle=bad?'#ff4d4d':'#ffd166';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(s.h.x,s.h.y);ctx.lineTo(s.tip.x,s.tip.y);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.arc(s.tip.x,s.tip.y,7,0,7);ctx.fillStyle=bad?'#ff4d4d':'#ffd166';ctx.fill();ctx.strokeStyle='#fff';ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 12px system-ui';ctx.fillText(s.len+' mm',Math.min(368,s.tip.x+10),s.tip.y);}
 ctx.fillStyle='rgba(232,241,248,.85)';ctx.font='bold 13px system-ui';ctx.fillText('AP · ANKLE / MEDIAL MALLEOLUS',14,24);
 ctx.fillStyle='#ff8585';ctx.fillText('● LIVE FLUORO',316,24);
}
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
function drawScrew(h,tip,colour){ctx.strokeStyle=colour;ctx.lineWidth=7;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(h.x,h.y);ctx.lineTo(tip.x,tip.y);ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1.4;
 for(let i=1;i<6;i++){let x=h.x+(tip.x-h.x)*i/6,y=h.y+(tip.y-h.y)*i/6;ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x+5,y+3);ctx.stroke()}
 ctx.beginPath();ctx.arc(h.x,h.y,8,0,7);ctx.fillStyle=colour;ctx.fill();}
function sync(){$('angleOut').textContent=$('angle').value+'°';$('lenOut').textContent=$('length').value+' mm';
 $('screwNo').textContent=Math.min(idx+1,holes.length)+' / '+holes.length;$('score').textContent=total+' / 100';$('shots').textContent=shots;draw();}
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
