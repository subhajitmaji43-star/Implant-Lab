// Implant Lab main: state, UI wiring, debriefs. Engine in js/engine.js, data in js/levels.js.
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let level=1;
let holes=LEVEL1.holes.map(h=>({...h}));
let ideals=LEVEL1.ideals.map(h=>({...h}));
let idx=0,total=0,shots=0,placed=[],done=false,bestRecorded=false;
const $=id=>document.getElementById(id);
// Personal best per level, saved on this device only.
let bestScores={};
try{bestScores=JSON.parse(localStorage.getItem('implant-lab-best')||'{}')||{};}catch(e){bestScores={};}
function updateBestPill(){const b=bestScores[level];const el=$('bestScore');if(el)el.textContent=b==null?'—':b+' / 100';}
function recordBest(){
 if(bestRecorded)return{best:bestScores[level],isNew:false};
 bestRecorded=true;
 const prev=bestScores[level],isNew=prev==null||total>prev;
 if(isNew){bestScores[level]=total;try{localStorage.setItem('implant-lab-best',JSON.stringify(bestScores));}catch(e){}}
 updateBestPill();
 return{best:bestScores[level],isNew};
}
function bestLine(){const r=recordBest();
 return r.isNew?`🏆 <b>New personal best</b> for Level ${level}!`:`Personal best for Level ${level}: <b>${r.best}/100</b> — beat it on the next run.`;}
$('insert').onclick=()=>{
 if(done)return;shots++;const s=aim(),r=level===2?scoreL2(s):scoreScrew(s);total+=r.pts;
 placed.push({h:s.h,tip:s.tip,colour:r.colour});
 $('feedback').innerHTML=`<b>Screw ${idx+1}: ${r.pts}/${r.max||25}.</b> ${r.notes.join(' ')}`;
 idx++;
 if(idx>=holes.length){done=true;$('insert').disabled=true;showDebrief();}
 else{ // sensible next aim defaults, player still adjusts
   const ideal=ideals[idx],h=holes[idx];
   $('angle').value=Math.round(Math.atan2(ideal.x-h.x,Math.abs(ideal.y-h.y))*180/Math.PI);
   $('length').value=level===2?36:18;
 }
 sync();
};
function showDebrief(){ if(level===2)return showDebriefL2();
 const stars=total>=85?3:total>=65?2:total>=45?1:0;
 $('debrief').style.display='block';
 $('debrief').innerHTML=`<h2>${total}/100</h2><div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div><p>${bestLine()}</p>
 <p><b>Debrief</b></p><ul>
 <li><b>Avoid joint penetration:</b> distal screws/pegs must stay extra-articular; check multiple fluoro views in real surgery.</li>
 <li><b>Subchondral support:</b> a distal row close to, but not through, the joint helps support the articular fragment.</li>
 <li><b>Not too long:</b> dorsal screw prominence can irritate extensor tendons, especially EPL — length and dorsal cortex matter.</li></ul>
 <div class="mcq"><p><b>MCQ:</b> After volar plating, a prominent dorsal screw most classically risks rupture/irritation of which tendon?</p>
 ${['Flexor pollicis longus','Extensor pollicis longus','Brachioradialis','Pronator quadratus'].map((o,i)=>`<button data-i="${i}">${'ABCD'[i]}. ${o}</button>`).join('')}
 <p id="mcqAns"></p></div>`;
 document.querySelectorAll('.mcq button').forEach(b=>b.onclick=()=>{
   const ok=b.dataset.i==='1';b.classList.add(ok?'correct':'wrong');
   document.querySelectorAll('.mcq button')[1].classList.add('correct');
   $('mcqAns').innerHTML=ok?'✅ Correct — EPL runs close to the dorsal distal radius/Lister tubercle region.':'Answer: <b>B. Extensor pollicis longus</b> — dorsal prominence can irritate/rupture EPL.';
 });
 $('debrief').scrollIntoView({behavior:'smooth',block:'nearest'});
}

function showDebriefL2(){
 const stars=total>=85?3:total>=65?2:total>=45?1:0;
 $('debrief').style.display='block';
 $('debrief').innerHTML=`<h2>${total}/100</h2><div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div><p>${bestLine()}</p>
 <p><b>Debrief — medial malleolar lag screws</b></p><ul>
 <li><b>Perpendicular rule:</b> a lag screw compresses best perpendicular to the fracture plane — not simply vertical.</li>
 <li><b>Threads must cross:</b> partially-threaded lag screw threads should lie beyond the fracture line, or there is no lag effect.</li>
 <li><b>Two screws</b> (when fragment size allows) resist rotation better than one.</li>
 <li><b>Protect the joint:</b> check the screw does not enter the ankle joint or split a small fragment.</li></ul>
 <div class="mcq"><p><b>MCQ:</b> For interfragmentary compression, a lag screw should be placed:</p>
 ${['Parallel to the fracture line','Perpendicular to the fracture plane','Along the long axis of the tibia','Through both malleoli'].map((o,i)=>`<button data-i="${i}">${'ABCD'[i]}. ${o}</button>`).join('')}
 <p id="mcqAns"></p></div>`;
 document.querySelectorAll('.mcq button').forEach(b=>b.onclick=()=>{
   const ok=b.dataset.i==='1';b.classList.add(ok?'correct':'wrong');
   document.querySelectorAll('.mcq button')[1].classList.add('correct');
   $('mcqAns').innerHTML=ok?'✅ Correct — perpendicular to the fracture plane maximises compression and minimises shear.':'Answer: <b>B. Perpendicular to the fracture plane</b>.';
 });
 $('debrief').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function setLevel(n){level=n;idx=0;total=0;shots=0;placed=[];done=false;bestRecorded=false;$('insert').disabled=false;
 $('debrief').style.display='none';
 $('lvl1').classList.toggle('active',n===1);$('lvl2').classList.toggle('active',n===2);
 if(n===1){holes=LEVEL1.holes.map(h=>({...h}));
  ideals=LEVEL1.ideals.map(h=>({...h}));
  $('sub').innerHTML='Level 1 · Distal radius volar plate · <b>Don’t penetrate the joint.</b>';
  $('case').innerHTML='<b>Case:</b> 58-year-old, displaced distal radius fracture, volar plate on. Place <b>4 distal screws</b> into the distal fragment for subchondral support — extra-articular, not too long dorsally.';
  $('length').min=12;$('length').max=26;$('length').value=18;$('angle').value=-20;
  $('feedback').textContent='Drag on the fluoro image to aim from the glowing plate hole, or use the sliders. Aim for the pale subchondral zone just above the red joint line.';}
 else{holes=L2.holes;ideals=L2.ideals;
  $('sub').innerHTML='Level 2 · Medial malleolar lag screws · <b>Perpendicular to the fracture.</b>';
  $('case').innerHTML='<b>Case:</b> 34-year-old, displaced medial malleolus fracture, reduced. Place <b>2 lag screws</b> from the malleolar tip, <b>perpendicular to the fracture line</b>, threads across the fracture, clear of the ankle joint.';
  $('length').min=24;$('length').max=48;$('length').value=36;$('angle').value=10;
  $('feedback').textContent='Drag upward on the fluoro image to aim, or use sliders. Faint dashed line = perpendicular to fracture. Ideal length about 32–42 mm.';}
 updateBestPill();sync();}
$('lvl1').onclick=()=>setLevel(1);
$('lvl2').onclick=()=>setLevel(2);
$('restart').onclick=()=>setLevel(level);
['angle','length'].forEach(id=>$(id).addEventListener('input',sync));
function pointerAim(e){if(done)return;const r=cv.getBoundingClientRect();
 const x=(e.clientX-r.left)*420/r.width,y=(e.clientY-r.top)*560/r.height,h=holes[idx];
 const dy=level===1?(y-h.y):(h.y-y);
 let deg=Math.atan2(x-h.x,Math.max(12,dy))*180/Math.PI;
 $('angle').value=Math.max(-42,Math.min(42,Math.round(deg)));
 const px=Math.hypot(x-h.x,y-h.y),sc=level===1?2.25:3.1;
 $('length').value=Math.max(+$('length').min,Math.min(+$('length').max,Math.round(px/sc)));sync();}
let dragging=false;
cv.addEventListener('pointerdown',e=>{dragging=true;cv.setPointerCapture(e.pointerId);pointerAim(e)});
cv.addEventListener('pointermove',e=>{if(dragging)pointerAim(e)});
cv.addEventListener('pointerup',()=>dragging=false);
$('angle').value=-20;updateBestPill();sync();
