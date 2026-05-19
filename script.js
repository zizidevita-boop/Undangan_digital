// ==============================================
//  ULTRA LUXURY WEDDING INVITATION — script.js
// ==============================================

// --- FIREBASE ---
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// --- CUSTOM CURSOR ---
const cursor     = document.getElementById('cursor');
const cursorRing = document.getElementById('cursor-ring');
let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX; mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

function animateCursor() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('a,button,[onclick]').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.width = '18px';
    cursor.style.height = '18px';
    cursorRing.style.width = '54px';
    cursorRing.style.height = '54px';
    cursorRing.style.borderColor = 'rgba(212,168,67,0.8)';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.width = '12px';
    cursor.style.height = '12px';
    cursorRing.style.width = '38px';
    cursorRing.style.height = '38px';
    cursorRing.style.borderColor = 'rgba(212,168,67,0.5)';
  });
});

// --- LOADING ---
let loadProgress = 0;
const loadBar     = document.getElementById('loadingBar');
const loadPercent = document.getElementById('loadingPercent');
const loadScreen  = document.getElementById('loadingScreen');

const loadInterval = setInterval(() => {
  loadProgress += Math.random() * 3.5 + 1;
  if (loadProgress > 100) loadProgress = 100;
  loadBar.style.width   = loadProgress + '%';
  loadPercent.textContent = Math.floor(loadProgress) + '%';
  if (loadProgress >= 100) {
    clearInterval(loadInterval);
    setTimeout(() => {
      loadScreen.style.opacity = '0';
      loadScreen.style.transition = 'opacity 1s ease';
      setTimeout(() => {
        loadScreen.classList.add('hidden');
        triggerCoverAnim();
      }, 1000);
    }, 400);
  }
}, 55);

// --- COVER ANIMATIONS ---
function triggerCoverAnim() {
  setTimeout(() => document.getElementById('coverEyebrow').classList.add('visible'), 200);
  setTimeout(() => {
    document.getElementById('coverNames').classList.add('visible');
    document.getElementById('coverBg').classList.add('zoomed');
  }, 500);
  setTimeout(() => document.getElementById('coverDivider').classList.add('visible'), 900);
  setTimeout(() => document.getElementById('coverCta').classList.add('visible'), 1100);
  setTimeout(() => document.getElementById('scrollHint').classList.remove('hidden'), 2200);

  // Start petals after a delay
  setTimeout(startPetals, 1500);
  // Start sparkles
  setTimeout(startSparkles, 800);
}

// --- GUEST NAME FROM URL ---
const params  = new URLSearchParams(window.location.search);
const toName  = params.get('to') || 'Tamu Undangan';
document.getElementById('guestName').textContent = toName;

// --- OPEN INVITATION ---
function openInvitation() {
  // Cinematic transition
  const cover = document.getElementById('cover');
  cover.style.transition = 'opacity 1.2s ease, transform 1.2s ease';
  cover.style.opacity = '0';
  cover.style.transform = 'scale(1.04)';

  setTimeout(() => {
    cover.classList.add('hidden');
    document.getElementById('mainContent').classList.remove('hidden');
    document.getElementById('scrollHint').classList.add('hidden');
    window.scrollTo(0,0);
    initReveal();

    const music = document.getElementById('bgMusic');
    music.volume = 0;
    music.play().catch(()=>{});
    fadeInAudio(music, 0.45, 2500);
  }, 1200);
}

function fadeInAudio(audio, targetVol, duration) {
  const step = targetVol / (duration / 80);
  const iv = setInterval(() => {
    audio.volume = Math.min(audio.volume + step, targetVol);
    if (audio.volume >= targetVol) clearInterval(iv);
  }, 80);
}

// --- MUSIC TOGGLE ---
let musicPlaying = false;
function toggleMusic() {
  const music  = document.getElementById('bgMusic');
  const btn    = document.getElementById('musicBtn');
  if (music.paused) {
    music.play();
    musicPlaying = true;
    btn.textContent = '⏸  Pause Musik';
  } else {
    music.pause();
    musicPlaying = false;
    btn.textContent = '♪  Putar Musik';
  }
}

// --- COUNTDOWN ---
const targetDate = new Date('Oct 20, 2026 08:00:00').getTime();
function updateCountdown() {
  const dist = targetDate - Date.now();
  if (dist < 0) return;
  const pad = n => String(Math.floor(n)).padStart(2,'0');
  document.getElementById('days').textContent    = pad(dist / (1000*60*60*24));
  document.getElementById('hours').textContent   = pad((dist % (1000*60*60*24)) / (1000*60*60));
  document.getElementById('minutes').textContent = pad((dist % (1000*60*60)) / (1000*60));
  document.getElementById('seconds').textContent = pad((dist % (1000*60)) / 1000);
}
setInterval(updateCountdown, 1000);
updateCountdown();

// --- SPARKLES ---
const sparkleContainer = document.getElementById('sparkleContainer');
function startSparkles() {
  setInterval(() => {
    const s = document.createElement('div');
    s.classList.add('sparkle');
    const size = Math.random() * 5 + 2;
    s.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random() * 100}vw;
      top:${95 + Math.random()*5}vh;
      animation-duration:${Math.random()*4+3}s;
      animation-delay:0s;
    `;
    sparkleContainer.appendChild(s);
    setTimeout(() => s.remove(), 7000);
  }, 220);
}

// --- PETALS ---
function startPetals() {
  setInterval(() => {
    const p = document.createElement('div');
    p.classList.add('petal');
    p.style.cssText = `
      left:${Math.random()*100}vw;
      top:-20px;
      width:${Math.random()*7+5}px;
      height:${Math.random()*10+8}px;
      animation-duration:${Math.random()*6+5}s;
      animation-delay:0s;
      opacity:${Math.random()*0.5+0.2};
    `;
    sparkleContainer.appendChild(p);
    setTimeout(() => p.remove(), 12000);
  }, 500);
}

// --- SCROLL REVEAL ---
function initReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => io.observe(el));
}

// --- NAVBAR ACTIVE LINK ---
const navItems = document.querySelectorAll('.nav-item');
const sections = ['home','couple','event','gallery','rsvp'];
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 120) current = id;
  });
  navItems.forEach(item => {
    item.classList.toggle('active', item.getAttribute('href') === '#' + current);
  });
});

// --- RSVP FORM SUBMIT ---
const form = document.getElementById('rsvpForm');
form.addEventListener('submit', async function(e) {
  e.preventDefault();
  const btn = form.querySelector('button[type="submit"]');
  btn.textContent = 'Mengirim…';
  btn.disabled = true;

  try {
    await db.collection('rsvp').add({
      name:    document.getElementById('name').value.trim(),
      status:  document.getElementById('status').value,
      message: document.getElementById('message').value.trim(),
      time:    new Date()
    });
    showToast('RSVP berhasil dikirim! Terima kasih ✦');
    form.reset();
  } catch(err) {
    showToast('Gagal mengirim. Coba lagi.');
    console.error(err);
  } finally {
    btn.textContent = 'Kirim RSVP';
    btn.disabled = false;
  }
});

// --- REALTIME GUESTBOOK ---
const guestbook = document.getElementById('guestbook');
db.collection('rsvp').orderBy('time','desc').limit(30).onSnapshot(snapshot => {
  guestbook.innerHTML = '';
  if (snapshot.empty) {
    guestbook.innerHTML = '<p style="font-family:EB Garamond,serif;font-style:italic;color:rgba(255,255,255,0.25);text-align:center;padding:40px 0;">Jadilah yang pertama memberikan ucapan…</p>';
    return;
  }
  snapshot.forEach(doc => {
    const d = doc.data();
    renderGuest(d.name, d.status, d.message);
  });
});

function renderGuest(name, status, message) {
  const statusColors = {
    'Hadir':       'rgba(100,200,100,0.6)',
    'Tidak Hadir': 'rgba(200,80,80,0.6)',
    'Masih Ragu':  'rgba(212,168,67,0.6)'
  };
  const div = document.createElement('div');
  div.className = 'guestbook-entry';
  div.innerHTML = `
    <p class="guestbook-name">${escapeHtml(name)}</p>
    <span class="guestbook-status" style="border-color:${statusColors[status]||'rgba(212,168,67,0.25)'};color:${statusColors[status]||'var(--gold-mid)'}">
      ${escapeHtml(status)}
    </span>
    <p class="guestbook-msg">${escapeHtml(message)}</p>
  `;
  guestbook.appendChild(div);
}

// --- WHATSAPP ---
function sendWhatsapp() {
  const name    = document.getElementById('name').value.trim();
  const status  = document.getElementById('status').value;
  const message = document.getElementById('message').value.trim();
  if (!name || !status || !message) {
    showToast('Isi semua data terlebih dahulu.');
    return;
  }
  const no   = '6281234567890'; // GANTI
  const text = `Assalamualaikum, saya ${name}. Konfirmasi RSVP: ${status}. Ucapan: ${message}`;
  window.open(`https://wa.me/${no}?text=${encodeURIComponent(text)}`, '_blank');
}

// --- TOAST NOTIFICATION ---
function showToast(msg) {
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.cssText = `
    position:fixed; bottom:100px; left:50%; transform:translateX(-50%);
    background:rgba(3,3,10,0.92);
    border:1px solid rgba(212,168,67,0.35);
    color:var(--gold-light, #f7e08a);
    font-family:'Cinzel',serif;
    font-size:0.7rem;
    letter-spacing:.15em;
    padding:14px 28px;
    z-index:9999;
    backdrop-filter:blur(16px);
    opacity:0;
    transition:opacity 0.4s ease;
    pointer-events:none;
  `;
  document.body.appendChild(t);
  setTimeout(() => t.style.opacity = '1', 50);
  setTimeout(() => {
    t.style.opacity = '0';
    setTimeout(() => t.remove(), 500);
  }, 3200);
}

// --- HTML ESCAPE ---
function escapeHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}
