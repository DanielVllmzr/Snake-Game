const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

let COLS=24, ROWS=32, CELL=16;
function layout(){
  const headerH = document.querySelector('header').getBoundingClientRect().height;
  const controlsH = document.querySelector('.controls').getBoundingClientRect().height;
  const availW = window.innerWidth - 20;
  const availH = window.innerHeight - (headerH + controlsH + 24);
  const cellSize = Math.floor(Math.min(availW/24, availH/32));
  CELL = Math.max(12, Math.min(28, cellSize));
  COLS = Math.max(18, Math.min(40, Math.floor(availW / CELL)));
  ROWS = Math.max(22, Math.min(50, Math.floor(availH / CELL)));
  canvas.width = COLS * CELL; canvas.height = ROWS * CELL;
}
layout(); window.addEventListener('resize', ()=>{ layout(); draw(); });

// UI refs
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const finalScoreEl = document.getElementById('finalScore');
const recScoreEl = document.getElementById('recordScore');
const initialsInput = document.getElementById('initials');
const btnStart = document.getElementById('btnStart');
const btnRetry = document.getElementById('btnRetry');
const btnHome = document.getElementById('btnHome');
const btnPause = document.getElementById('btnPause');
const btnPauseTop = document.getElementById('pauseTop');
const btnUp = document.getElementById('btnUp');
const btnDown = document.getElementById('btnDown');
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');
const btnSaveRecord = document.getElementById('btnSaveRecord');
const btnSkipRecord = document.getElementById('btnSkipRecord');
const scoresRecentList = document.getElementById('scoresRecentList');
const scoresTopList = document.getElementById('scoresTopList');
const screenStart = document.getElementById('screenStart');
const modalOver = document.getElementById('modalOver');
const modalRecord = document.getElementById('modalRecord');

let best = Number(localStorage.getItem('snake_best')||0);
bestEl.textContent = best;

let state='menu', snake, dir, nextDir, food, score, tickMS, acc, lastTS, bananaLabel=null;
let rafId=null;

function startLoop(){ if(rafId==null){ rafId=requestAnimationFrame(loop); } }
function stopLoop(){ if(rafId!=null){ cancelAnimationFrame(rafId); rafId=null; } lastTS=0; }

function updatePauseButtons(){
  const label = (state==='play') ? '⏸' : '▶︎';
  if(btnPause) btnPause.textContent = label;
  if(btnPauseTop) btnPauseTop.textContent = label;
}

// Audio
const AudioCtx = window.AudioContext || window.webkitAudioContext; let actx=null;
function ensureAudio(){ if(!actx){ try{ actx=new AudioCtx(); }catch(e){} } }
function beep(freq=600,dur=0.05,type='square',gain=0.03){
  if(!actx) return; const o=actx.createOscillator(), g=actx.createGain();
  o.type=type; o.frequency.value=freq; g.gain.value=gain; o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime+dur);
}
function hapticEat(){ if('vibrate' in navigator) navigator.vibrate(10); else { ensureAudio(); beep(120,0.02,'square',0.03);} }
function eatAppleSfx(){ ensureAudio(); beep(700,0.07,'square',0.05); }
function eatBananaSfx(){ ensureAudio(); beep(520,0.09,'square',0.06); setTimeout(()=>beep(780,0.07,'square',0.05), 60); }

function newGame(){
  score=0; scoreEl.textContent='0'; tickMS=140; acc=0; lastTS=0; bananaLabel=null;
  const sx=Math.floor(COLS/2), sy=Math.floor(ROWS/2);
  snake=[{x:sx,y:sy},{x:sx-1,y:sy},{x:sx-2,y:sy}]; dir={x:1,y:0}; nextDir={x:1,y:0};
  spawnFood(); state='play'; updatePauseButtons();
  screenStart.classList.add('hidden'); modalOver.classList.add('hidden'); modalRecord.classList.add('hidden');
  stopLoop(); startLoop();
}

function spawnFood(){
  while(true){
    const fx=Math.floor(Math.random()*COLS), fy=Math.floor(Math.random()*ROWS);
    if(!snake.some(s=>s.x===fx&&s.y===fy)){
      const type=Math.random()<0.22? 'banana':'apple';
      food={x:fx,y:fy,type}; if(type==='banana'){ bananaLabel={x:fx,y:fy,t:0}; ensureAudio(); beep(1100,0.05,'triangle',0.03); }
      return;
    }
  }
}

function changeDir(nx,ny){ if(nx===-dir.x && ny===-dir.y) return; nextDir={x:nx,y:ny}; }
function togglePause(){
  if(state==='play'){ state='pause'; updatePauseButtons(); stopLoop(); draw(); }
  else if(state==='pause'){ state='play'; updatePauseButtons(); startLoop(); }
  else if(state==='menu' || state==='over'){ newGame(); }
}

window.addEventListener('keydown', (e)=>{
  const k=e.key;
  if(k==='ArrowUp'||k==='w') changeDir(0,-1);
  else if(k==='ArrowDown'||k==='s') changeDir(0,1);
  else if(k==='ArrowLeft'||k==='a') changeDir(-1,0);
  else if(k==='ArrowRight'||k==='d') changeDir(1,0);
  else if(k===' '||k==='Enter') togglePause();
  ensureAudio();
}, {passive:true});

function bindTap(el, fn){
  if(!el) return;
  const handler = (e)=>{ e.preventDefault(); e.stopPropagation(); fn(); ensureAudio(); };
  if(window.PointerEvent){ el.addEventListener('pointerdown', handler, {passive:false}); }
  else if('ontouchstart' in window){ el.addEventListener('touchstart', handler, {passive:false}); }
  else { el.addEventListener('mousedown', handler, {passive:false}); }
}
bindTap(btnUp, ()=>changeDir(0,-1));
bindTap(btnDown, ()=>changeDir(0,1));
bindTap(btnLeft, ()=>changeDir(-1,0));
bindTap(btnRight, ()=>changeDir(1,0));
bindTap(btnPause, ()=>togglePause());
bindTap(btnPauseTop, ()=>togglePause());
if(btnStart) btnStart.addEventListener('click', ()=>{ ensureAudio(); newGame(); });
if(btnRetry) btnRetry.addEventListener('click', newGame);
if(btnHome) btnHome.addEventListener('click', ()=>{ state='menu'; updatePauseButtons(); stopLoop(); screenStart.classList.remove('hidden'); modalOver.classList.add('hidden'); draw(); });
if(btnSaveRecord) btnSaveRecord.addEventListener('click', saveRecord);
if(btnSkipRecord) btnSkipRecord.addEventListener('click', ()=>{ modalRecord.classList.add('hidden'); showGameOver(); });
if(initialsInput) initialsInput.addEventListener('input', ()=>{ initialsInput.value = initialsInput.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,3); });

function loop(ts){
  if(state!=='play'){ rafId=null; draw(); return; }
  if(!lastTS) lastTS=ts; acc += ts - lastTS; lastTS = ts;
  while(acc >= tickMS){ step(); acc -= tickMS; }
  draw();
  rafId = requestAnimationFrame(loop);
}

function step(){
  dir=nextDir;
  const head={x:(snake[0].x+dir.x+COLS)%COLS, y:(snake[0].y+dir.y+ROWS)%ROWS};
  if(snake.some(s=>s.x===head.x&&s.y===head.y)){ gameOver(); return; }
  snake.unshift(head);
  if(head.x===food.x && head.y===food.y){
    score += (food.type==='banana'?2:1); scoreEl.textContent=String(score);
    tickMS = Math.max(60, 140 - score*2);
    if(food.type==='banana') eatBananaSfx(); else eatAppleSfx();
    hapticEat(); spawnFood();
  } else { snake.pop(); }
  if(bananaLabel){ bananaLabel.t+=1; if(bananaLabel.t>90) bananaLabel=null; }
}

function gameOver(){
  state='over'; updatePauseButtons(); stopLoop();
  if(finalScoreEl) finalScoreEl.textContent=String(score);
  if(score>best){ best=score; bestEl.textContent=best; localStorage.setItem('snake_best', String(best));
    if(recScoreEl) recScoreEl.textContent=String(score); if(initialsInput) initialsInput.value='';
    modalRecord && modalRecord.classList.remove('hidden');
  } else { showGameOver(); }
}
function showGameOver(){ modalOver && modalOver.classList.remove('hidden'); updateScoresPanel(); }

// Scores
function loadScores(){ try{return JSON.parse(localStorage.getItem('snake_scores')||'[]')}catch(e){return []} }
function saveScores(a){ localStorage.setItem('snake_scores', JSON.stringify(a)); }
function saveRecord(){
  const name=(initialsInput.value||'AAA').toUpperCase().replace(/[^A-Z]/g,'').slice(0,3);
  const list=loadScores(); list.unshift({name, score, at: Date.now()}); saveScores(list.slice(0,50));
  modalRecord && modalRecord.classList.add('hidden'); showGameOver();
}
function updateScoresPanel(){
  const list=loadScores(), recent=list.slice(0,5), top=list.slice().sort((a,b)=>b.score-a.score).slice(0,10);
  function render(target, arr, empty){ if(!target) return; target.innerHTML=arr.length?'':`<li>${empty}</li>`; arr.forEach(it=>{
    const li=document.createElement('li'); const d=new Date(it.at); const date=d.toLocaleDateString(undefined,{month:'short', day:'2-digit'});
    li.innerHTML=`<span><b>${it.name}</b></span><span>${it.score} · ${date}</span>`; target.appendChild(li);
  }); }
  render(scoresRecentList, recent, 'No hay recientes.'); render(scoresTopList, top, 'No hay registros.');
}
updateScoresPanel();

function draw(){
  ctx.fillStyle='#071019'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.globalAlpha=.2; ctx.strokeStyle='#0d1a26';
  for(let x=0;x<=COLS;x++){ ctx.beginPath(); ctx.moveTo(x*CELL+.5,0); ctx.lineTo(x*CELL+.5,canvas.height); ctx.stroke(); }
  for(let y=0;y<=ROWS;y++){ ctx.beginPath(); ctx.moveTo(0,y*CELL+.5); ctx.lineTo(canvas.width,y*CELL+.5); ctx.stroke(); }
  ctx.globalAlpha=1;
  if(food) drawFood(food.x,food.y,food.type);
  if(Array.isArray(snake)) for(let i=snake.length-1;i>=0;i--){ const s=snake[i]; const hue=140+(i*2%30); const isHead=i===0, isTail=i===snake.length-1;
    if(isHead){ ctx.fillStyle=`hsl(${hue} 95% 62%)`; pixelRect(s.x,s.y,1,1); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(s.x*CELL+Math.max(1,Math.floor(CELL*.15)), s.y*CELL+Math.max(1,Math.floor(CELL*.2)),1,1); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.strokeRect(s.x*CELL+.5, s.y*CELL+.5, CELL-1, CELL-1); }
    else if(isTail){ const prev=snake[i-1]||s, dx=s.x-prev.x, dy=s.y-prev.y, nx=(dx!==0)?Math.sign(dx):0, ny=(dy!==0)?Math.sign(dy):0;
      ctx.fillStyle=`hsl(${hue} 85% 50%)`; ctx.beginPath(); const cx=s.x*CELL, cy=s.y*CELL;
      if(nx===1){ ctx.moveTo(cx,cy); ctx.lineTo(cx,cy+CELL); ctx.lineTo(cx+CELL, cy+CELL/2); }
      else if(nx===-1){ ctx.moveTo(cx+CELL,cy); ctx.lineTo(cx+CELL,cy+CELL); ctx.lineTo(cx, cy+CELL/2); }
      else if(ny===1){ ctx.moveTo(cx,cy); ctx.lineTo(cx+CELL,cy); ctx.lineTo(cx+CELL/2, cy+CELL); }
      else { ctx.moveTo(cx,cy+CELL); ctx.lineTo(cx+CELL,cy+CELL); ctx.lineTo(cx+CELL/2, cy); }
      ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.stroke();
    } else { ctx.fillStyle=`hsl(${hue} 90% 55%)`; pixelRect(s.x,s.y,1,1); ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.strokeRect(s.x*CELL+.5, s.y*CELL+.5, CELL-1, CELL-1); }
  }
  if(bananaLabel){ const {x,y,t}=bananaLabel; const px=x*CELL+CELL/2, py=y*CELL-Math.min(CELL,t*.25); const alpha=Math.max(0,1 - t/90);
    ctx.save(); ctx.globalAlpha=alpha; ctx.fillStyle='#fff'; ctx.font=`bold ${Math.max(12, Math.floor(CELL*.9))}px system-ui`; ctx.textAlign='center'; ctx.textBaseline='bottom'; ctx.fillText('x2!', px, py); ctx.restore(); }
  if(state==='pause'){ ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(0,0,canvas.width,canvas.height); bannerText('PAUSA'); }
  else if(state==='menu'){ bannerText('TOCÁ INICIAR'); }
}
function pixelRect(x,y,w,h){ ctx.fillRect(x*CELL,y*CELL,w*CELL,h*CELL); }
function drawFood(x,y,type='apple'){
  if(type==='banana'){ ctx.fillStyle='#ffd84d'; pixelRect(x,y,1,1);
    ctx.fillStyle='rgba(0,0,0,.25)'; ctx.fillRect(x*CELL+Math.floor(CELL*.65), y*CELL+Math.floor(CELL*.15),1,1);
    ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(x*CELL+Math.floor(CELL*.2), y*CELL+Math.floor(CELL*.25),1,1);
  } else { ctx.fillStyle='#ff4664'; pixelRect(x,y,1,1);
    ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(x*CELL+Math.floor(CELL*.15), y*CELL+Math.floor(CELL*.15), Math.max(1,Math.floor(CELL*.18)), Math.max(1,Math.floor(CELL*.18)));
    ctx.fillStyle='#7affb6'; ctx.fillRect(x*CELL+Math.floor(CELL*.45), y*CELL-Math.floor(CELL*.2), Math.max(1,Math.floor(CELL*.15)), Math.max(1,Math.floor(CELL*.25)));
  }
}
function bannerText(text){
  ctx.save(); const w=Math.min(canvas.width*.8,320), h=56;
  ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect((canvas.width-w)/2,(canvas.height-h)/2,w,h);
  ctx.strokeStyle='rgba(255,255,255,.15)'; ctx.strokeRect((canvas.width-w)/2+.5,(canvas.height-h)/2+.5,w-1,h-1);
  ctx.fillStyle='#c7fbe6'; ctx.font='bold 24px system-ui,-apple-system'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(text, canvas.width/2, canvas.height/2);
  ctx.restore();
}