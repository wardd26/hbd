/* ===== EDIT DITO ===== */
const NAME = 'seb!';
const CODE = '1211';   // <- PALITAN: 4-digit password
const WHO = 'seb';     // <- lalabas sa "Try again, ___."
const LETTER = `to my special seb,

Happy birthday, Seb! ang tanda mo na HAHAHAHAHA

Wala akong masabi, Seb, pero sana ngayong araw 
ng birthday mo, maging masaya ka. Minsan man
tayo nagcha-chat, hindi naman ibig sabihin no'n na
nakakalimutan na kita.

Wish ko lang para sa'yo ay good health, 
at sana matupad mo lahat ng mga pangarap mo sa
buhay. I hope life treats you kindly, and sana
lagi kang may reason para ngumiti. Kahit hindi 
man tayo madalas mag-usap, I'm still rooting for you.

At sana magka-BF ka na HAHAHAHAHA, 
djk lang! Enjoy your special day. 
Always take care of yourself! 

- (ward)`;
const TRACKS = [   // src = mp3 sa folder "music/" | id = YouTube video id
  {title:'Mean It', artist:'Lauv ft. LANY', src:'music/mean-it.mp3'},
  {title:'Cause You Have To', artist:'LANY', src:'music/cause-you-have-to.mp3'},
  {title:'13', artist:'LANY', src:'music/lany-13.mp3'},
  {title:'Pink Skies', artist:'LANY', src:'music/pink-skies.mp3'},
  {title:'Psycho', artist:'Post Malone ft. Ty Dolla $ign', src:'music/psycho.mp3'},   // BAGO
  {title:'Photograph', artist:'Ed Sheeran', src:'music/photograph.mp3'}                // BAGO
];

/* angle ng tonearm (degrees) */
const ARM_REST  = -14; // naka-angat, nasa gilid
const ARM_START = 6;   // simula ng kanta: labas na grooves
const ARM_END   = 15;  // dulo ng kanta: malapit sa red label (huwag lalampas)
/* ===================== */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
$('#nameTile').textContent = NAME;

/* TITLE -> ICONS */
function showTitle(){
  const title = $('#title'); title.classList.remove('gone');
  $$('.tile').forEach((t,i) => { t.classList.remove('in'); setTimeout(() => t.classList.add('in'), 500 + i*900); });
  if (!visited.size) setTimeout(() => { title.classList.add('gone'); $('#icons').classList.remove('hidden'); }, 5200);
}

/* WINDOWS */
const visited = new Set();
let settleTimer;
$$('.icon').forEach(ic => ic.onclick = () => openWin(ic.dataset.win, ic));
$$('.win .close').forEach(x => x.onclick = () => closeWin(x.closest('.win')));
function openWin(id, ic){
  $('#icons').classList.add('hidden');
  const w = document.getElementById(id); w.classList.remove('hidden');
  visited.add(id); ic.classList.add('done');
  if (id === 'w-photos'){
    setTimeout(() => $('.photos').classList.add('go'), 100);
    settleTimer = setTimeout(() => $('.photos').classList.add('settled'), 2300); // para sa hover zoom
  }
  if (id === 'w-about') setTimeout(() => $('.about').classList.add('go'), 600);
  if (id === 'w-letter') typeLetter();
}
function closeWin(w){
  w.classList.add('hidden');
  $('.photos').classList.remove('go', 'settled'); clearTimeout(settleTimer); closeLb();
  $('.about').classList.remove('go');
  clearInterval(typer);
  if (visited.size === 4 && !closeWin.final){ closeWin.final = true; $('#icons').classList.add('hidden'); showTitle(); }
  else $('#icons').classList.remove('hidden');
}
/* pag nakita na lahat, mag-replay ang title; click kahit saan para bumalik sa icons */
$('#title').addEventListener('click', () => { $('#title').classList.add('gone'); $('#icons').classList.remove('hidden'); });

/* BAGO: LIGHTBOX para sa photos at sa picture sa about (click para lumaki) */
function openLb(img){
  const lb = img.closest('.wbody').querySelector('.lightbox');
  lb.querySelector('img').src = img.src; lb.classList.add('show');
}
function closeLb(){ $$('.lightbox').forEach(lb => lb.classList.remove('show')); }
$$('.snap, .avatar img').forEach(img => img.addEventListener('click', () => openLb(img)));
$$('.lightbox').forEach(lb => {
  lb.querySelector('.lb-close').addEventListener('click', e => { e.stopPropagation(); closeLb(); });
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); }); // click sa labas ng picture
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

/* LETTER typewriter */
let typer;
function typeLetter(){
  const el = $('#letterText'); el.textContent = ''; let i = 0; clearInterval(typer);
  typer = setInterval(() => { el.textContent += LETTER[i++] ?? ''; el.scrollTop = el.scrollHeight; if (i >= LETTER.length) { clearInterval(typer); el.scrollTop = 0; } }, 55);
}

/* MUSIC (mp3 + YouTube) */
const audio = $('#audio'), vinyl = $('#vinyl'), playBtn = $('#playBtn'), ytWrap = $('#ytWrap');
const deck = $('#deck');
let cur = 0, yt = null, ready = false, playing = false;
$('#tracks').innerHTML = TRACKS.map((t,i) => `<li data-i="${i}"><span>${t.title}</span><span>${t.artist}</span></li>`).join('');
function mark(i){
  cur = i; $('#tTitle').textContent = TRACKS[i].title; $('#tArtist').textContent = TRACKS[i].artist;
  $$('#tracks li').forEach((li,k) => li.classList.toggle('on', k === i));
}

/* TONEARM, sumusunod sa progress ng kanta */
let armTimer, armDown = false, armDrop;
function setArm(deg){ deck.style.setProperty('--arm', deg + 'deg'); }
function progress(){
  const t = TRACKS[cur];
  if (t.src) return audio.duration ? audio.currentTime / audio.duration : 0;
  if (ready && yt.getDuration && yt.getDuration()) return yt.getCurrentTime() / yt.getDuration();
  return 0;
}
function updateArm(){ setArm(ARM_START + (ARM_END - ARM_START) * Math.min(1, progress())); }
function liftArm(){                       // babalik sa gilid (pagpalit ng kanta / pagsara)
  armDown = false; clearInterval(armTimer); clearTimeout(armDrop);
  deck.classList.remove('tracking'); setArm(ARM_REST);
}
setArm(ARM_REST);

function setPlaying(p){
  playing = p; vinyl.classList.toggle('spin', p);
  playBtn.innerHTML = p ? '&#10074;&#10074;' : '&#9654;';
  clearInterval(armTimer);                 // kapag pause, nananatili lang sa pwesto
  if (p){
    if (!armDown){                         // unang baba: may konting bounce
      armDown = true; deck.classList.remove('tracking'); updateArm();
      armDrop = setTimeout(() => deck.classList.add('tracking'), 700);
    }
    armTimer = setInterval(updateArm, 500); // dahan-dahang papasok habang tumutugtog
  }
}
function stopAll(){ audio.pause(); if (ready) yt.pauseVideo(); setPlaying(false); }

/* pag-load at pag-play ng mp3, may error message */
let loaded = '';
function showErr(msg){ $('#tArtist').textContent = msg; setPlaying(false); }
function loadMp3(t){
  const s = encodeURI(decodeURI(t.src));   // ayos lang kahit may space ang file name
  if (loaded !== s){ audio.src = s; loaded = s; audio.load(); }
}
function playMp3(t){
  loadMp3(t);
  const p = audio.play();
  if (p) p.catch(err => {
    if (err.name === 'AbortError') return;               // normal pag mabilis nagpalit ng kanta
    if (err.name === 'NotAllowedError') showErr('pindutin ulit ang play');
    else showErr('hindi ma-play: ' + t.src);
  });
}
audio.onerror = () => { if (TRACKS[cur].src) showErr('walang file: ' + TRACKS[cur].src); };

/* YouTube API, ilo-load lang kung may track na may id */
if (TRACKS.some(t => t.id)){
  const tag = document.createElement('script'); tag.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(tag);
  window.onYouTubeIframeAPIReady = () => {
    const first = TRACKS.find(t => t.id);
    yt = new YT.Player('yt', {
      height: '135', width: '240', videoId: first.id, playerVars: {playsinline: 1},
      events: {
        onReady: () => { ready = true; },
        onStateChange: e => {
          if (!TRACKS[cur].id) return;
          if (e.data === YT.PlayerState.PLAYING) setPlaying(true);
          if (e.data === YT.PlayerState.PAUSED) setPlaying(false);
          if (e.data === YT.PlayerState.ENDED) go((cur + 1) % TRACKS.length);
        },
        onError: e => { showErr('YouTube error ' + e.data); }
      }
    });
  };
}
audio.onplay = () => setPlaying(true);
audio.onpause = () => { if (TRACKS[cur].src) setPlaying(false); };
audio.onended = () => go((cur + 1) % TRACKS.length);

function go(i){
  stopAll(); liftArm(); mark(i); const t = TRACKS[i];
  ytWrap.classList.toggle('show', !!t.id);
  if (t.src){ loaded = ''; playMp3(t); }   // laging sa umpisa ang piniling kanta
  else if (ready){ yt.loadVideoById(t.id); }
}
playBtn.onclick = () => {
  const t = TRACKS[cur];
  if (playing) return stopAll();
  if (t.src) playMp3(t);                   // tuloy lang kung saan huminto
  else if (ready){ ytWrap.classList.add('show'); yt.playVideo(); }
  else showErr('naglo-load pa ang YouTube...');
};
$$('#tracks li').forEach(li => li.onclick = () => go(+li.dataset.i));
$('#w-music .close').addEventListener('click', () => { stopAll(); liftArm(); });
mark(0); if (TRACKS[0].src) loadMp3(TRACKS[0]);


/* GATE: calendar -> code -> happy birthday */
let entered = '';
const dots = $$('.dots i');
function show(id){ ['#mail','#lock','#wrong'].forEach(s => $(s).classList.toggle('hidden', s !== id)); }
function render(){ dots.forEach((d,k) => d.classList.toggle('on', k < entered.length)); }
/* calendar: Dec 2026 nagsisimula sa Tuesday; Dec 11 lang ang clickable */
const grid = $('#calGrid');
grid.innerHTML = '<span></span><span></span>' + Array.from({length:31}, (_,k) => k+1 === 11
  ? '<button class="go" id="dec11">11</button>' : `<span>${k+1}</span>`).join('');
$('#dec11').onclick = () => show('#lock');
function press(d){
  if (entered.length >= 4 || $('#lock').classList.contains('hidden')) return;
  entered += d; render();
  if (entered.length === 4) setTimeout(check, 250);
}
function check(){
  if (entered === CODE){
    $('#gate').classList.add('out');
    $('#scene').classList.remove('hidden'); showTitle();
    setTimeout(() => $('#gate').remove(), 800);
  } else {
    $('#wrongText').textContent = `Really? You forgot already? Try again, ${WHO}.`;
    show('#wrong');
  }
}
$$('.pad button').forEach(b => { if (b.id !== 'padBack') b.onclick = () => press(b.textContent); });
$('#padBack').onclick = () => { entered = entered.slice(0,-1); render(); };
$('#tryAgain').onclick = () => { entered = ''; render(); show('#lock'); };
document.addEventListener('keydown', e => {
  if ($('#gate') && !$('#lock').classList.contains('hidden')){
    if (/^\d$/.test(e.key)) press(e.key);
    if (e.key === 'Backspace') $('#padBack').click();
  }
});