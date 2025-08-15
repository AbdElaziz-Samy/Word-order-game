const WORDS = [
  "حاسوب", "مدرسة", "برمجة", "مستقبل", "ذكاء", "انترنت",
  "تطبيق", "معلومة", "مهندس", "مكتبة", "جامعة", "محرك",
  "هاتف", "سيارة", "موسيقى", "كوكب", "مدينة", "مطار",
  "فضاء", "نجمة", "طائرة", "دراسة", "رياضة", "مشروع",
  "لوحة", "سحابة", "شبكة", "بيانات", "مجوهرات"
];

let level = 1;
let score = 0;
let word = "";
let usedHint = false;
let timerId = null;
let timeLeft = 60;

const el = (sel) => document.querySelector(sel);
const slotsEl = el('#slots');
const poolEl = el('#pool');
const msgEl = el('#message');

function randInt(n){ return Math.floor(Math.random()*n); }
function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pickWord(){ return WORDS[randInt(WORDS.length)]; }

function createSlot(index){
  const s = document.createElement('div');
  s.className = 'slot';
  s.dataset.index = index;
  s.addEventListener('click', ()=>{
    if(!s.firstChild) return;
    poolEl.appendChild(s.firstChild);
    s.classList.remove('filled');
  });
  return s;
}

function createTile(ch, id){
  const t = document.createElement('div');
  t.className = 'tile';
  t.textContent = ch;
  t.dataset.char = ch;
  t.dataset.id = id;
  t.addEventListener('click', ()=> placeInNextSlot(t));
  return t;
}

function placeInNextSlot(tile){
  const slot = [...slotsEl.children].find(x=>!x.firstChild);
  if(!slot) return;
  slot.appendChild(tile);
  slot.classList.add('filled');
  autoCheckIfFilled();
}

function assembled(){
  return [...slotsEl.children].map(s=> s.firstChild? s.firstChild.dataset.char : '').join('');
}

function resetTiles(){
  [...slotsEl.children].forEach(s=>{
    if(s.firstChild){ poolEl.appendChild(s.firstChild); }
    s.classList.remove('filled');
  });
  usedHint = false;
  msgEl.textContent = '';
}

function hint(){
  for(let i=0;i<word.length;i++){
    const s = slotsEl.children[i];
    const expected = word[i];
    const chHere = s.firstChild ? s.firstChild.dataset.char : null;
    if(chHere !== expected){
      const tile = [...poolEl.children].find(t=>t.dataset.char===expected);
      if(tile){
        s.appendChild(tile);
        s.classList.add('filled');
        usedHint = true;
      }
      break;
    }
  }
  autoCheckIfFilled();
}

function check(){
  const got = assembled();
  if(got.length !== word.length) return false;
  if(got === word){
    score += usedHint ? 7 : 10;
    el('#score').textContent = score;
    stopTimer();
    msgEl.textContent = 'ممتاز! الكلمة صحيحة ✅';
    return true;
  } else {
    msgEl.textContent = 'خطأ، جرّب مرة أخرى ❌';
    return false;
  }
}

function autoCheckIfFilled(){
  const full = [...slotsEl.children].every(s=>!!s.firstChild);
  if(full) check();
}

function startTimer(){
  stopTimer();
  timeLeft = 60; el('#time').textContent = timeLeft;
  timerId = setInterval(()=>{
    timeLeft--; el('#time').textContent = timeLeft;
    if(timeLeft<=0){
      stopTimer();
      reveal();
      msgEl.textContent = 'انتهى الوقت!';
    }
  }, 1000);
}
function stopTimer(){ if(timerId){ clearInterval(timerId); timerId = null; } }

function reveal(){
  resetTiles();
  for(let i=0;i<word.length;i++){
    const tile = [...poolEl.children].find(t=>t.dataset.char===word[i]);
    if(tile){
      slotsEl.children[i].appendChild(tile);
      slotsEl.children[i].classList.add('filled');
    }
  }
}

function nextRound(){
  word = pickWord();
  usedHint = false;
  el('#level').textContent = level;
  msgEl.textContent = '';
  slotsEl.innerHTML = '';
  Array.from(word).forEach((_,i)=> slotsEl.appendChild(createSlot(i)));
  poolEl.innerHTML = '';
  shuffle(Array.from(word)).forEach((ch,idx)=> poolEl.appendChild(createTile(ch, idx)) );
  startTimer();
}

el('#btnReset').addEventListener('click', resetTiles);
el('#btnHint').addEventListener('click', hint);
el('#btnCheck').addEventListener('click', check);
el('#btnReveal').addEventListener('click', reveal);
el('#btnNext').addEventListener('click', ()=>{ level++; nextRound(); });

nextRound();
