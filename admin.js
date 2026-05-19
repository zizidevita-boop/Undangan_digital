// ==============================================
//  ULTRA LUXURY ADMIN DASHBOARD — admin.js
// ==============================================

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const DEFAULT_USER = 'admin';
const DEFAULT_PASS = '12345';

let rsvpData = [];

// ---- LOGIN ----
function loginAdmin() {
  const user = document.getElementById('adminUser').value.trim();
  const pass = document.getElementById('adminPass').value;

  if (user === DEFAULT_USER && pass === DEFAULT_PASS) {
    localStorage.setItem('adminLogin', 'true');
    showDashboard();
  } else {
    showAdminToast('Username atau password salah.', 'error');
  }
}

function logoutAdmin() {
  localStorage.removeItem('adminLogin');
  document.getElementById('dashboardPage').classList.add('hidden');
  document.getElementById('loginPage').style.display = '';
  document.getElementById('loginPage').style.opacity = '1';
}

function showDashboard() {
  const loginPage = document.getElementById('loginPage');
  loginPage.style.transition = 'opacity .8s ease';
  loginPage.style.opacity = '0';
  setTimeout(() => {
    loginPage.style.display = 'none';
    document.getElementById('dashboardPage').classList.remove('hidden');
    loadTable();
  }, 800);
}

// ---- LOAD TABLE ----
function loadTable() {
  db.collection('rsvp').orderBy('time', 'desc').onSnapshot(snapshot => {
    const table = document.getElementById('tableData');
    table.innerHTML = '';
    rsvpData = [];

    if (snapshot.empty) {
      table.innerHTML = '<tr><td colspan="5" class="empty-state">Belum ada data RSVP.</td></tr>';
      updateStats(0,0,0,0);
      return;
    }

    let no = 1;
    let cHadir = 0, cTidak = 0, cRagu = 0;

    snapshot.forEach(doc => {
      const data = doc.data();
      rsvpData.push({ id: doc.id, ...data });

      if (data.status === 'Hadir') cHadir++;
      else if (data.status === 'Tidak Hadir') cTidak++;
      else cRagu++;

      const badgeClass = data.status === 'Hadir' ? 'badge-hadir'
        : data.status === 'Tidak Hadir' ? 'badge-tidak' : 'badge-ragu';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="color:rgba(255,255,255,.3);font-family:'Cinzel',serif;font-size:.65rem;">${no++}</td>
        <td style="font-family:'Cormorant Garamond',serif;font-style:italic;font-size:1.05rem;color:rgba(247,224,138,.85);">${escHtml(data.name)}</td>
        <td><span class="badge ${badgeClass}">${escHtml(data.status)}</span></td>
        <td style="max-width:280px;line-height:1.7;">${escHtml(data.message)}</td>
        <td>
          <button onclick="deleteData('${doc.id}')" class="btn-del">Hapus</button>
        </td>
      `;
      table.appendChild(tr);
    });

    updateStats(snapshot.size, cHadir, cTidak, cRagu);
  });
}

function updateStats(total, hadir, tidak, ragu) {
  animateNum('statTotal', total);
  animateNum('statHadir', hadir);
  animateNum('statTidak', tidak);
  animateNum('statRagu',  ragu);
}

function animateNum(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let start = 0;
  const step = Math.ceil(target / 30);
  const iv = setInterval(() => {
    start = Math.min(start + step, target);
    el.textContent = start;
    if (start >= target) clearInterval(iv);
  }, 35);
}

// ---- DELETE ----
async function deleteData(id) {
  if (!confirm('Hapus data tamu ini?')) return;
  try {
    await db.collection('rsvp').doc(id).delete();
    showAdminToast('Data berhasil dihapus.');
  } catch(e) {
    showAdminToast('Gagal menghapus.', 'error');
  }
}

// ---- EXPORT CSV ----
function exportCSV() {
  if (rsvpData.length === 0) {
    showAdminToast('Tidak ada data untuk diexport.');
    return;
  }
  let csv = '\uFEFF' + 'No,Nama,Status,Ucapan\n';
  rsvpData.forEach((item, i) => {
    csv += `${i+1},"${item.name}","${item.status}","${(item.message||'').replace(/"/g,'""')}"\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = 'rsvp-rizky-aisyah.csv'; a.click();
  URL.revokeObjectURL(url);
  showAdminToast('CSV berhasil diexport!');
}

// ---- TOAST ----
function showAdminToast(msg, type = 'success') {
  const color  = type === 'error' ? 'rgba(200,80,80,.9)' : 'rgba(212,168,67,.9)';
  const border = type === 'error' ? 'rgba(200,80,80,.35)' : 'rgba(212,168,67,.35)';
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.cssText = `
    position:fixed;bottom:40px;left:50%;transform:translateX(-50%);
    background:rgba(3,3,10,.93);
    border:1px solid ${border};
    color:${color};
    font-family:'Cinzel',serif;
    font-size:.68rem;
    letter-spacing:.15em;
    padding:14px 28px;
    z-index:9999;
    backdrop-filter:blur(18px);
    opacity:0;
    transition:opacity .4s ease;
    pointer-events:none;
  `;
  document.body.appendChild(t);
  setTimeout(() => t.style.opacity = '1', 50);
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 500); }, 3000);
}

// ---- ESCAPE HTML ----
function escHtml(str) {
  return String(str||'')
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

// ---- AUTO-LOGIN ----
if (localStorage.getItem('adminLogin') === 'true') {
  showDashboard();
}
