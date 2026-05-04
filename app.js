// ========== STATE ==========
let currentRole = 'admin';
let currentPage = '';
let editingId = null;

const DATA = {
  institute: { name: 'Learn Easy Academy', address: '20/2, south banashree, khilgaon, Dhaka', phone: '+880 1943469303', email: 'learneasy.edu@gmail.com', logo: '🎓' },
  feeStructure: [
    { id: 'FS001', name: 'Monthly Tuition', amount: 3500, type: 'monthly' },
    { id: 'FS002', name: 'Exam Fee', amount: 1200, type: 'one-time' },
    { id: 'FS003', name: 'Library Fee', amount: 500, type: 'yearly' },
  ],
  students: [
    { id: 'STU001', name: 'Ayesha Rahman', class: 'Grade 10', batch: '2024', phone: '01711-111111', guardian: 'Mr. Karim Rahman', email: 'ayesha@example.com', joinDate: '2023-01-15', totalFee: 45000, paid: 38500 },
    { id: 'STU002', name: 'Farhan Islam', class: 'Grade 9', batch: '2025', phone: '01722-222222', guardian: 'Mr. Jalal Islam', email: 'farhan@example.com', joinDate: '2023-03-01', totalFee: 42000, paid: 21000 },
    { id: 'STU003', name: 'Nusrat Jahan', class: 'Grade 11', batch: '2023', phone: '01733-333333', guardian: 'Mrs. Selina Jahan', email: 'nusrat@example.com', joinDate: '2022-07-10', totalFee: 50000, paid: 50000 },
    { id: 'STU004', name: 'Rahim Uddin', class: 'Grade 8', batch: '2026', phone: '01744-444444', guardian: 'Mr. Hafiz Uddin', email: 'rahim@example.com', joinDate: '2024-01-05', totalFee: 38000, paid: 0 },
    { id: 'STU005', name: 'Tasnim Akter', class: 'Grade 10', batch: '2024', phone: '01755-555555', guardian: 'Mrs. Ruma Akter', email: 'tasnim@example.com', joinDate: '2023-01-20', totalFee: 45000, paid: 33750 },
  ],
  payments: [
    { id: 'PAY001', studentId: 'STU001', date: '2024-12-01', amount: 3500, method: 'Bank Transfer', note: 'Monthly tuition Dec', month: '2024-12' },
    { id: 'PAY002', studentId: 'STU001', date: '2024-11-03', amount: 3500, method: 'Cash', note: 'Monthly tuition Nov', month: '2024-11' },
    { id: 'PAY003', studentId: 'STU001', date: '2024-10-05', amount: 3500, method: 'bKash', note: 'Monthly tuition Oct', month: '2024-10' },
    { id: 'PAY004', studentId: 'STU002', date: '2024-12-02', amount: 3500, method: 'Cash', note: 'Monthly tuition Dec', month: '2024-12' },
    { id: 'PAY005', studentId: 'STU002', date: '2024-11-01', amount: 3500, method: 'bKash', note: 'Monthly tuition Nov', month: '2024-11' },
    { id: 'PAY006', studentId: 'STU003', date: '2024-12-10', amount: 4000, method: 'Bank Transfer', note: 'Full payment Dec', month: '2024-12' },
    { id: 'PAY007', studentId: 'STU005', date: '2024-12-08', amount: 3500, method: 'Cash', note: 'Monthly tuition Dec', month: '2024-12' },
    { id: 'PAY008', studentId: 'STU001', date: '2024-09-01', amount: 3500, method: 'Bank Transfer', note: 'Monthly tuition Sep', month: '2024-09' },
    { id: 'PAY009', studentId: 'STU001', date: '2024-08-02', amount: 3500, method: 'Cash', note: 'Monthly tuition Aug', month: '2024-08' },
  ]
};

const USERS = {
  admin: { pass: 'admin123', role: 'admin', name: 'Administrator logged out', email: 'admin@edupay.com' },
  STU001: { pass: 'stu123', role: 'student', studentId: 'STU001' },
  STU002: { pass: 'stu123', role: 'student', studentId: 'STU002' },
};

let loggedInUser = null;

// ========== HELPERS ==========
const $ = id => document.getElementById(id);
function fmt(n) { return 'BDT ' + Number(n).toLocaleString(); }
function pct(a,b) { return b>0 ? Math.round((a/b)*100) : 0; }
function statusOf(s) {
  if(s.paid >= s.totalFee) return 'paid';
  if(s.paid > 0) return 'partial';
  return 'unpaid';
}
function statusBadge(st) {
  if(st==='paid') return '<span class="badge badge-paid">✓ Paid</span>';
  if(st==='partial') return '<span class="badge badge-partial">◑ Partial</span>';
  return '<span class="badge badge-unpaid">✗ Unpaid</span>';
}
function genId(prefix, arr) {
  const nums = arr.map(x=>parseInt(x.id.replace(prefix,''))).filter(n=>!isNaN(n));
  return prefix + String(Math.max(0,...nums)+1).padStart(3,'0');
}
function avatarColor(name) {
  const cols = ['#2563eb','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#d97706'];
  return cols[name.charCodeAt(0)%cols.length];
}
function initials(name) { return name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase(); }

// ========== TOAST ==========
function showToast(msg, type='success') {
  const c = $('toastContainer');
  const t = document.createElement('div');
  t.className='toast-item';
  t.innerHTML = (type==='success'?'✓':type==='error'?'✗':'ℹ') + ' ' + msg;
  if(type==='error') t.style.background='#ef4444';
  if(type==='info') t.style.background='#2563eb';
  c.appendChild(t);
  requestAnimationFrame(()=>t.classList.add('show'));
  setTimeout(()=>{t.classList.remove('show');setTimeout(()=>t.remove(),350)},3000);
}

// ========== AUTH ==========
function switchRole(role, el) {
  currentRole = role;
  document.querySelectorAll('.role-tab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  if(role==='admin') { $('loginUser').value='admin'; $('loginPass').value='admin123'; }
  else { $('loginUser').value='STU001'; $('loginPass').value='stu123'; }
}

function doLogin() {
  const u=$('loginUser').value.trim(), p=$('loginPass').value.trim();
  const user = USERS[u];
  if(!user || user.pass!==p) { showToast('Invalid credentials','error'); return; }
  loggedInUser = { ...user, username: u };
  $('loginPage').style.display='none';
  $('appPage').style.display='flex';
  setupSidebar();
  navigateTo(user.role==='admin' ? 'dashboard' : 'stu-dashboard');
}

function doLogout() {
  loggedInUser=null;
  $('loginPage').style.display='';
  $('appPage').style.display='none';
}

// ========== SIDEBAR SETUP ==========
function setupSidebar() {
  const role = loggedInUser.role;
  $('sideRoleLabel').textContent = role==='admin' ? 'Admin Panel' : 'Student Portal';
  const stu = role==='student' ? DATA.students.find(s=>s.id===loggedInUser.studentId) : null;
  $('sideAvatar').textContent = role==='admin' ? 'A' : initials(stu?.name||'S');
  $('sideAvatar').style.background = role==='admin' ? '#2563eb' : avatarColor(stu?.name||'S');
  $('sideUserName').textContent = role==='admin' ? 'Administrator' : stu?.name||'Student';
  $('sideUserEmail').textContent = role==='admin' ? 'admin@edupay.io' : stu?.email||'';

  const adminNavs = [
    { section:'Main', items:[
      { id:'dashboard', ico:'⊞', label:'Dashboard' },
      { id:'students', ico:'👤', label:'Students' },
      { id:'payments', ico:'💳', label:'Payments' },
    ]},
    { section:'Reports', items:[
      { id:'reports', ico:'📊', label:'Analytics' },
      { id:'due-list', ico:'⚠', label:'Due List' },
    ]},
    { section:'System', items:[
      { id:'settings', ico:'⚙', label:'Settings' },
    ]},
  ];
  const stuNavs = [
    { section:'Portal', items:[
      { id:'stu-dashboard', ico:'⊞', label:'Dashboard' },
      { id:'stu-history', ico:'📋', label:'Payment History' },
      { id:'stu-profile', ico:'👤', label:'My Profile' },
    ]},
  ];
  const navs = role==='admin' ? adminNavs : stuNavs;
  $('sideNav').innerHTML = navs.map(sec=>`
    <div class="nav-section">
      <div class="nav-label">${sec.section}</div>
      ${sec.items.map(it=>`<button class="nav-item" id="nav-${it.id}" onclick="navigateTo('${it.id}')"><span class="ico">${it.ico}</span><span>${it.label}</span></button>`).join('')}
    </div>
  `).join('');
}

function navigateTo(page) {
  currentPage = page;
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  const navEl = $(`nav-${page}`);
  if(navEl) navEl.classList.add('active');
  const titles = {
    dashboard:'Dashboard', students:'Student Management', payments:'Payment Management',
    reports:'Analytics & Reports', 'due-list':'Due List', settings:'Settings',
    'stu-dashboard':'My Dashboard', 'stu-history':'Payment History', 'stu-profile':'My Profile'
  };
  $('topbarTitle').textContent = titles[page]||page;
  $('topbarActions').innerHTML = '';
  const renders = {
    dashboard: renderAdminDashboard, students: renderStudents, payments: renderPayments,
    reports: renderReports, 'due-list': renderDueList, settings: renderSettings,
    'stu-dashboard': renderStudentDashboard, 'stu-history': renderStudentHistory, 'stu-profile': renderStudentProfile
  };
  if(renders[page]) renders[page]();
}

// ========== ADMIN DASHBOARD ==========
function renderAdminDashboard() {
  const totalStudents = DATA.students.length;
  const totalCollected = DATA.students.reduce((a,s)=>a+s.paid,0);
  const totalFee = DATA.students.reduce((a,s)=>a+s.totalFee,0);
  const totalDue = totalFee - totalCollected;
  const paidCount = DATA.students.filter(s=>statusOf(s)==='paid').length;
  const unpaidCount = DATA.students.filter(s=>statusOf(s)==='unpaid').length;
  const partialCount = DATA.students.filter(s=>statusOf(s)==='partial').length;

  // monthly data
  const months = ['Aug','Sep','Oct','Nov','Dec'];
  const monthlyData = ['2024-08','2024-09','2024-10','2024-11','2024-12'].map(m=>
    DATA.payments.filter(p=>p.month===m).reduce((a,p)=>a+p.amount,0)
  );
  const maxM = Math.max(...monthlyData);

  const recent = [...DATA.payments].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);

  $('topbarActions').innerHTML = `<button class="btn btn-primary btn-sm" onclick="openAddStudentModal()">+ Add Student</button>`;
  $('mainContent').innerHTML = `
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background:#dbeafe">👥</div>
        <div class="stat-label">Total Students</div>
        <div class="stat-val" style="color:#2563eb">${totalStudents}</div>
        <div class="stat-sub">${paidCount} fully paid · ${partialCount} partial</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#d1fae5">💰</div>
        <div class="stat-label">Total Collected</div>
        <div class="stat-val" style="color:#10b981">${fmt(totalCollected)}</div>
        <div class="stat-sub">${pct(totalCollected,totalFee)}% of total fees</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#fee2e2">⚠️</div>
        <div class="stat-label">Total Due</div>
        <div class="stat-val" style="color:#ef4444">${fmt(totalDue)}</div>
        <div class="stat-sub">${unpaidCount} unpaid students</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#fef3c7">📊</div>
        <div class="stat-label">Collection Rate</div>
        <div class="stat-val" style="color:#f59e0b">${pct(totalCollected,totalFee)}%</div>
        <div class="stat-sub">${DATA.payments.length} total transactions</div>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:24px">
      <div class="card">
        <div class="card-header"><span class="card-title">Monthly Income</span></div>
        <div class="card-body">
          <div class="mini-chart" style="height:80px">
            ${monthlyData.map((v,i)=>`<div style="display:flex;flex-direction:column;align-items:center;gap:4px;flex:1">
              <div class="bar" style="height:${maxM>0?Math.round((v/maxM)*70):4}px;background:${v===maxM?'var(--accent)':'var(--accent2)'}"></div>
              <div style="font-size:10px;color:var(--text3)">${months[i]}</div>
            </div>`).join('')}
          </div>
          <div style="margin-top:12px;font-size:12px;color:var(--text2)">Highest: <b style="color:var(--text)">${fmt(maxM)}</b> in ${months[monthlyData.indexOf(maxM)]}</div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">Payment Status Overview</span></div>
        <div class="card-body">
          ${[['Fully Paid','paid',paidCount,'#10b981'],['Partial','partial',partialCount,'#f59e0b'],['Unpaid','unpaid',unpaidCount,'#ef4444']].map(([l,s,c,col])=>`
          <div style="margin-bottom:14px">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
              <span style="color:var(--text2)">${l}</span><span style="font-weight:600">${c} students (${Math.round(c/totalStudents*100)}%)</span>
            </div>
            <div class="progress"><div class="progress-fill" style="width:${Math.round(c/totalStudents*100)}%;background:${col}"></div></div>
          </div>`).join('')}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Recent Transactions</span>
        <button class="btn btn-outline btn-sm" onclick="navigateTo('payments')">View All</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Student</th><th>Date</th><th>Amount</th><th>Method</th><th>Action</th></tr></thead>
          <tbody>${recent.map(p=>{
            const stu = DATA.students.find(s=>s.id===p.studentId);
            return `<tr>
              <td><div class="avatar-cell"><div class="ava" style="background:${avatarColor(stu?.name||'')}">${initials(stu?.name||'?')}</div><div><div style="font-weight:600">${stu?.name||'Unknown'}</div><div style="font-size:11px;color:var(--text3)">${p.studentId}</div></div></div></td>
              <td>${p.date}</td>
              <td style="font-weight:700;color:var(--accent2)">${fmt(p.amount)}</td>
              <td><span class="badge badge-blue">${p.method}</span></td>
              <td><button class="btn btn-outline btn-sm" onclick="viewSlip('${p.id}')">Slip</button></td>
            </tr>`;
          }).join('')}</tbody>
        </table>
      </div>
    </div>
  `;
}

// ========== STUDENTS PAGE ==========
let stuSearch = '', stuFilter = 'all';

function renderStudents() {
  $('topbarActions').innerHTML = `<button class="btn btn-primary btn-sm" onclick="openAddStudentModal()">+ Add Student</button>`;
  let students = DATA.students.filter(s => {
    const q = stuSearch.toLowerCase();
    const match = !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.phone.includes(q);
    const st = statusOf(s);
    const fmatch = stuFilter==='all' || st===stuFilter;
    return match && fmatch;
  });

  $('mainContent').innerHTML = `
    <div class="toolbar">
      <div class="search-input">
        <span class="si">🔍</span>
        <input type="text" placeholder="Search by name, ID, or phone..." value="${stuSearch}" oninput="stuSearch=this.value;renderStudents()">
      </div>
      <select onchange="stuFilter=this.value;renderStudents()" style="width:auto;min-width:130px">
        <option value="all" ${stuFilter==='all'?'selected':''}>All Status</option>
        <option value="paid" ${stuFilter==='paid'?'selected':''}>Paid</option>
        <option value="partial" ${stuFilter==='partial'?'selected':''}>Partial</option>
        <option value="unpaid" ${stuFilter==='unpaid'?'selected':''}>Unpaid</option>
      </select>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Student</th><th>Class</th><th>Phone</th><th>Total Fee</th><th>Paid</th><th>Due</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>${students.length===0?`<tr><td colspan="8"><div class="empty"><div class="empty-ico">👤</div><div class="empty-text">No students found</div></div></td></tr>`:students.map(s=>`
            <tr>
              <td><div class="avatar-cell"><div class="ava" style="background:${avatarColor(s.name)}">${initials(s.name)}</div><div><div style="font-weight:600">${s.name}</div><div style="font-size:11px;color:var(--text3)">${s.id}</div></div></div></td>
              <td>${s.class} <span class="tag" style="background:#f1f5f9;color:var(--text2)">${s.batch}</span></td>
              <td>${s.phone}</td>
              <td>${fmt(s.totalFee)}</td>
              <td style="color:var(--accent2);font-weight:600">${fmt(s.paid)}</td>
              <td style="color:${s.totalFee-s.paid>0?'var(--danger)':'var(--accent2)'};font-weight:600">${fmt(s.totalFee-s.paid)}</td>
              <td>${statusBadge(statusOf(s))}</td>
              <td>
                <div style="display:flex;gap:6px">
                  <button class="btn btn-outline btn-sm" onclick="viewStudent('${s.id}')">View</button>
                  <button class="btn btn-outline btn-sm" onclick="openAddPaymentModal('${s.id}')">+Pay</button>
                  <button class="btn btn-outline btn-sm" onclick="openEditStudentModal('${s.id}')">✏️</button>
                  <button class="btn btn-sm" style="background:#fee2e2;color:#991b1b;border:none;border-radius:6px;cursor:pointer;padding:5px 8px" onclick="deleteStudent('${s.id}')">🗑</button>
                </div>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function viewStudent(id) {
  const s = DATA.students.find(x=>x.id===id);
  if(!s) return;
  const payments = DATA.payments.filter(p=>p.studentId===id).sort((a,b)=>b.date.localeCompare(a.date));
  const due = s.totalFee - s.paid;
  const st = statusOf(s);
  openModal('Student Details — ' + s.name, `
    <div class="grid-2" style="gap:16px;margin-bottom:16px">
      <div>
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
          <div class="ava" style="background:${avatarColor(s.name)};width:56px;height:56px;font-size:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700">${initials(s.name)}</div>
          <div><div style="font-size:16px;font-weight:700">${s.name}</div><div style="color:var(--text2);font-size:13px">${s.id}</div></div>
        </div>
        <div class="info-list">
          <div class="info-row"><span class="info-key">Class</span><span class="info-val">${s.class}</span></div>
          <div class="info-row"><span class="info-key">Batch</span><span class="info-val">${s.batch}</span></div>
          <div class="info-row"><span class="info-key">Phone</span><span class="info-val">${s.phone}</span></div>
          <div class="info-row"><span class="info-key">Guardian</span><span class="info-val">${s.guardian}</span></div>
          <div class="info-row"><span class="info-key">Email</span><span class="info-val">${s.email}</span></div>
          <div class="info-row"><span class="info-key">Join Date</span><span class="info-val">${s.joinDate}</span></div>
        </div>
      </div>
      <div>
        <div style="background:var(--surface2);border-radius:10px;padding:14px;margin-bottom:12px">
          <div style="font-size:11px;color:var(--text2);font-weight:600;margin-bottom:6px">PAYMENT SUMMARY</div>
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:13px"><span>Total Fee</span><span style="font-weight:600">${fmt(s.totalFee)}</span></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:13px"><span>Paid</span><span style="font-weight:600;color:var(--accent2)">${fmt(s.paid)}</span></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:13px"><span>Due</span><span style="font-weight:700;color:var(--danger)">${fmt(due)}</span></div>
          <div class="progress"><div class="progress-fill ${st==='paid'?'green':st==='partial'?'amber':'red'}" style="width:${pct(s.paid,s.totalFee)}%"></div></div>
          <div style="text-align:right;font-size:11px;color:var(--text3);margin-top:4px">${pct(s.paid,s.totalFee)}% paid</div>
        </div>
        ${statusBadge(st)}
      </div>
    </div>
    <div style="font-size:13px;font-weight:600;margin-bottom:10px">Payment History (${payments.length})</div>
    <div style="max-height:200px;overflow-y:auto;border:1px solid var(--border);border-radius:8px">
      <table style="font-size:12px">
        <thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Note</th><th></th></tr></thead>
        <tbody>${payments.length===0?`<tr><td colspan="5" style="text-align:center;color:var(--text3);padding:20px">No payments yet</td></tr>`:payments.map(p=>`
          <tr><td>${p.date}</td><td style="font-weight:600;color:var(--accent2)">${fmt(p.amount)}</td><td><span class="badge badge-blue">${p.method}</span></td><td style="color:var(--text2)">${p.note}</td><td><button class="btn btn-outline btn-sm" style="font-size:11px" onclick="viewSlip('${p.id}')">Slip</button></td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  `, `<button class="btn btn-primary" onclick="openAddPaymentModal('${id}');closeModal()">+ Add Payment</button><button class="btn btn-outline" onclick="closeModal()">Close</button>`);
}

function deleteStudent(id) {
  if(!confirm('Delete this student and all payment records?')) return;
  const idx = DATA.students.findIndex(s=>s.id===id);
  if(idx>-1) { DATA.students.splice(idx,1); DATA.payments.filter(p=>p.studentId===id).forEach(p=>DATA.payments.splice(DATA.payments.indexOf(p),1)); }
  showToast('Student deleted');
  renderStudents();
}

function openAddStudentModal(id) {
  editingId = id || null;
  const s = id ? DATA.students.find(x=>x.id===id) : null;
  openModal(s?'Edit Student':'Add New Student', `
    <div class="form-grid">
      <div class="form-group"><label>Full Name *</label><input id="fName" value="${s?.name||''}" placeholder="Student full name"></div>
      <div class="form-group"><label>Class *</label><input id="fClass" value="${s?.class||''}" placeholder="e.g. Grade 10"></div>
      <div class="form-group"><label>Batch</label><input id="fBatch" value="${s?.batch||new Date().getFullYear()}" placeholder="e.g. 2024"></div>
      <div class="form-group"><label>Phone *</label><input id="fPhone" value="${s?.phone||''}" placeholder="01X-XXXXXXXX"></div>
      <div class="form-group"><label>Guardian Name</label><input id="fGuardian" value="${s?.guardian||''}" placeholder="Parent/guardian name"></div>
      <div class="form-group"><label>Email</label><input id="fEmail" value="${s?.email||''}" placeholder="student@example.com"></div>
      <div class="form-group"><label>Join Date</label><input id="fJoinDate" type="date" value="${s?.joinDate||new Date().toISOString().split('T')[0]}"></div>
      <div class="form-group"><label>Total Fee (BDT)</label><input id="fFee" type="number" value="${s?.totalFee||45000}"></div>
    </div>
  `, `<button class="btn btn-primary" onclick="saveStudent()">Save Student</button><button class="btn btn-outline" onclick="closeModal()">Cancel</button>`);
}
function openEditStudentModal(id) { openAddStudentModal(id); }

function saveStudent() {
  const name = $('fName').value.trim(), cls = $('fClass').value.trim(), phone = $('fPhone').value.trim();
  if(!name||!cls||!phone) { showToast('Fill in all required fields','error'); return; }
  if(editingId) {
    const s = DATA.students.find(x=>x.id===editingId);
    Object.assign(s, { name, class:cls, batch:$('fBatch').value, phone, guardian:$('fGuardian').value, email:$('fEmail').value, joinDate:$('fJoinDate').value, totalFee:parseInt($('fFee').value)||0 });
    showToast('Student updated');
  } else {
    const newId = genId('STU', DATA.students);
    DATA.students.push({ id:newId, name, class:cls, batch:$('fBatch').value, phone, guardian:$('fGuardian').value, email:$('fEmail').value, joinDate:$('fJoinDate').value, totalFee:parseInt($('fFee').value)||0, paid:0 });
    showToast('Student added — ID: '+newId);
  }
  closeModal();
  renderStudents();
}

// ========== PAYMENTS PAGE ==========
let paySearch='', payFilter='all', payMonth='';

function renderPayments() {
  $('topbarActions').innerHTML = `<button class="btn btn-primary btn-sm" onclick="openAddPaymentModal('')">+ Add Payment</button>`;
  let pays = DATA.payments.filter(p=>{
    const stu = DATA.students.find(s=>s.id===p.studentId);
    const q = paySearch.toLowerCase();
    const match = !q || stu?.name.toLowerCase().includes(q) || p.studentId.toLowerCase().includes(q) || p.method.toLowerCase().includes(q);
    const mm = !payMonth || p.month===payMonth;
    return match && mm;
  }).sort((a,b)=>b.date.localeCompare(a.date));

  $('mainContent').innerHTML = `
    <div class="toolbar">
      <div class="search-input">
        <span class="si">🔍</span>
        <input type="text" placeholder="Search by student or method..." value="${paySearch}" oninput="paySearch=this.value;renderPayments()">
      </div>
      <input type="month" value="${payMonth}" onchange="payMonth=this.value;renderPayments()" style="width:auto;min-width:140px">
      <button class="btn btn-outline btn-sm" onclick="payMonth='';renderPayments()">Clear Filter</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Student</th><th>Date</th><th>Amount</th><th>Method</th><th>Note</th><th>Actions</th></tr></thead>
          <tbody>${pays.length===0?`<tr><td colspan="6"><div class="empty"><div class="empty-ico">💳</div><div class="empty-text">No payment records found</div></div></td></tr>`:pays.map(p=>{
            const stu = DATA.students.find(s=>s.id===p.studentId);
            return `<tr>
              <td><div class="avatar-cell"><div class="ava" style="background:${avatarColor(stu?.name||'')}">${initials(stu?.name||'?')}</div><div><div style="font-weight:600">${stu?.name||'Unknown'}</div><div style="font-size:11px;color:var(--text3)">${p.studentId}</div></div></div></td>
              <td>${p.date}</td>
              <td style="font-weight:700;color:var(--accent2)">${fmt(p.amount)}</td>
              <td><span class="badge badge-blue">${p.method}</span></td>
              <td style="color:var(--text2);font-size:12px">${p.note}</td>
              <td>
                <div style="display:flex;gap:6px">
                  <button class="btn btn-outline btn-sm" onclick="viewSlip('${p.id}')">Slip</button>
                  <button class="btn btn-outline btn-sm" onclick="openEditPaymentModal('${p.id}')">✏️</button>
                  <button class="btn btn-sm" style="background:#fee2e2;color:#991b1b;border:none;border-radius:6px;cursor:pointer;padding:5px 8px" onclick="deletePayment('${p.id}')">🗑</button>
                </div>
              </td>
            </tr>`;
          }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openAddPaymentModal(preStudentId) {
  editingId = null;
  const stuOptions = DATA.students.map(s=>`<option value="${s.id}" ${s.id===preStudentId?'selected':''}>${s.name} (${s.id})</option>`).join('');
  openModal('Add Payment', `
    <div class="form-grid">
      <div class="form-group full"><label>Student *</label>
        <select id="pStu">${stuOptions}</select>
      </div>
      <div class="form-group"><label>Date *</label><input id="pDate" type="date" value="${new Date().toISOString().split('T')[0]}"></div>
      <div class="form-group"><label>Amount (BDT) *</label><input id="pAmount" type="number" placeholder="0" value="3500"></div>
      <div class="form-group"><label>Payment Method</label>
        <select id="pMethod">
          <option>Cash</option><option>Bank Transfer</option><option>bKash</option><option>Nagad</option><option>Rocket</option><option>Cheque</option>
        </select>
      </div>
      <div class="form-group"><label>Month</label><input id="pMonth" type="month" value="${new Date().toISOString().slice(0,7)}"></div>
      <div class="form-group full"><label>Note</label><input id="pNote" placeholder="e.g. Monthly tuition January"></div>
    </div>
  `, `<button class="btn btn-primary" onclick="savePayment()">Record Payment</button><button class="btn btn-outline" onclick="closeModal()">Cancel</button>`);
}

function openEditPaymentModal(pid) {
  const p = DATA.payments.find(x=>x.id===pid);
  if(!p) return;
  editingId = pid;
  const stuOptions = DATA.students.map(s=>`<option value="${s.id}" ${s.id===p.studentId?'selected':''}>${s.name} (${s.id})</option>`).join('');
  openModal('Edit Payment', `
    <div class="form-grid">
      <div class="form-group full"><label>Student *</label><select id="pStu">${stuOptions}</select></div>
      <div class="form-group"><label>Date *</label><input id="pDate" type="date" value="${p.date}"></div>
      <div class="form-group"><label>Amount (BDT) *</label><input id="pAmount" type="number" value="${p.amount}"></div>
      <div class="form-group"><label>Payment Method</label>
        <select id="pMethod"><option ${p.method==='Cash'?'selected':''}>Cash</option><option ${p.method==='Bank Transfer'?'selected':''}>Bank Transfer</option><option ${p.method==='bKash'?'selected':''}>bKash</option><option ${p.method==='Nagad'?'selected':''}>Nagad</option><option ${p.method==='Rocket'?'selected':''}>Rocket</option><option ${p.method==='Cheque'?'selected':''}>Cheque</option></select>
      </div>
      <div class="form-group"><label>Month</label><input id="pMonth" type="month" value="${p.month}"></div>
      <div class="form-group full"><label>Note</label><input id="pNote" value="${p.note}"></div>
    </div>
  `, `<button class="btn btn-primary" onclick="savePayment()">Update Payment</button><button class="btn btn-outline" onclick="closeModal()">Cancel</button>`);
}

function savePayment() {
  const stuId = $('pStu').value, date = $('pDate').value, amount = parseInt($('pAmount').value)||0;
  if(!stuId||!date||!amount) { showToast('Fill required fields','error'); return; }
  const note = $('pNote').value||'Payment', method = $('pMethod').value, month = $('pMonth').value||date.slice(0,7);
  if(editingId) {
    const p = DATA.payments.find(x=>x.id===editingId);
    const oldAmount = p.amount;
    const stu = DATA.students.find(s=>s.id===p.studentId);
    if(stu) stu.paid = stu.paid - oldAmount;
    Object.assign(p, { studentId:stuId, date, amount, method, note, month });
    const stuNew = DATA.students.find(s=>s.id===stuId);
    if(stuNew) stuNew.paid = stuNew.paid + amount;
    showToast('Payment updated');
  } else {
    const newId = genId('PAY', DATA.payments);
    DATA.payments.push({ id:newId, studentId:stuId, date, amount, method, note, month });
    const stu = DATA.students.find(s=>s.id===stuId);
    if(stu) { stu.paid += amount; if(stu.paid > stu.totalFee) stu.paid = stu.totalFee; }
    showToast('Payment recorded — ' + fmt(amount));
  }
  closeModal();
  renderPayments();
}

function deletePayment(pid) {
  if(!confirm('Delete this payment record?')) return;
  const p = DATA.payments.find(x=>x.id===pid);
  if(p) {
    const stu = DATA.students.find(s=>s.id===p.studentId);
    if(stu) stu.paid = Math.max(0, stu.paid - p.amount);
    DATA.payments.splice(DATA.payments.indexOf(p),1);
  }
  showToast('Payment deleted');
  renderPayments();
}

// ========== SLIP ==========
function viewSlip(pid) {
  const p = DATA.payments.find(x=>x.id===pid);
  if(!p) return;
  const stu = DATA.students.find(s=>s.id===p.studentId);
  const inst = DATA.institute;
  openModal('Payment Slip', `
    <div class="slip">
      <div class="slip-header">
        <div style="font-size:28px;margin-bottom:4px">${inst.logo}</div>
        <div class="slip-title">${inst.name}</div>
        <div class="slip-sub">${inst.address} · ${inst.phone} · ${inst.email}</div>
        <div style="margin-top:8px;font-size:13px;font-weight:600;color:var(--text)">PAYMENT RECEIPT</div>
      </div>
      <div class="slip-row"><span>Receipt No.</span><span style="font-weight:600">${p.id}</span></div>
      <div class="slip-row"><span>Date</span><span>${p.date}</span></div>
      <div class="slip-row"><span>Student Name</span><span style="font-weight:600">${stu?.name||'Unknown'}</span></div>
      <div class="slip-row"><span>Student ID</span><span>${p.studentId}</span></div>
      <div class="slip-row"><span>Class / Batch</span><span>${stu?.class||'-'} / ${stu?.batch||'-'}</span></div>
      <div class="slip-row"><span>Guardian</span><span>${stu?.guardian||'-'}</span></div>
      <div class="slip-row"><span>Description</span><span>${p.note}</span></div>
      <div class="slip-row"><span>Payment Method</span><span>${p.method}</span></div>
      <div class="slip-total"><span>Amount Paid</span><span style="color:var(--accent2)">${fmt(p.amount)}</span></div>
      <div style="text-align:center;margin-top:16px">
        <div class="slip-seal">✓ PAID</div>
        <div class="slip-footer">This is a computer-generated receipt. ${inst.name}</div>
      </div>
    </div>
  `, `<button class="btn btn-primary" onclick="printSlip()">🖨 Print</button><button class="btn btn-outline" onclick="closeModal()">Close</button>`);
}

function printSlip() {
  const content = document.querySelector('.slip').outerHTML;
  const w = window.open('','_blank');
  w.document.write(`<html><head><title>Receipt</title><style>body{font-family:monospace;padding:20px}${document.querySelector('style').innerHTML}</style></head><body>${content}<script>window.onload=function(){window.print()}<\/script></body></html>`);
  w.document.close();
}

// ========== REPORTS ==========
function renderReports() {
  const months = ['Aug','Sep','Oct','Nov','Dec'];
  const monthlyData = ['2024-08','2024-09','2024-10','2024-11','2024-12'].map(m=>
    DATA.payments.filter(p=>p.month===m).reduce((a,p)=>a+p.amount,0)
  );
  const methodTotals = {};
  DATA.payments.forEach(p=>{ methodTotals[p.method]=(methodTotals[p.method]||0)+p.amount; });
  const totalPay = Object.values(methodTotals).reduce((a,b)=>a+b,0);
  const maxM = Math.max(...monthlyData);

  $('mainContent').innerHTML = `
    <div class="grid-2" style="margin-bottom:24px">
      <div class="card">
        <div class="card-header"><span class="card-title">Monthly Income Trend</span></div>
        <div class="card-body">
          ${months.map((m,i)=>`
            <div style="margin-bottom:12px">
              <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
                <span style="color:var(--text2);font-weight:500">${m} 2024</span>
                <span style="font-weight:700">${fmt(monthlyData[i])}</span>
              </div>
              <div class="progress"><div class="progress-fill" style="width:${maxM>0?pct(monthlyData[i],maxM):0}%"></div></div>
            </div>`).join('')}
          <div style="margin-top:12px;padding:10px;background:var(--surface2);border-radius:8px;font-size:12px">
            <div style="display:flex;justify-content:space-between"><span style="color:var(--text2)">Total collected (5 months)</span><span style="font-weight:700;color:var(--accent2)">${fmt(monthlyData.reduce((a,b)=>a+b,0))}</span></div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">Payment Method Breakdown</span></div>
        <div class="card-body">
          ${Object.entries(methodTotals).map(([m,v])=>`
            <div style="margin-bottom:12px">
              <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
                <span style="color:var(--text2);font-weight:500">${m}</span>
                <span style="font-weight:700">${fmt(v)} <span style="color:var(--text3);font-weight:400">(${pct(v,totalPay)}%)</span></span>
              </div>
              <div class="progress"><div class="progress-fill green" style="width:${pct(v,totalPay)}%"></div></div>
            </div>`).join('')}
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-header">
        <span class="card-title">Student Fee Summary</span>
        <button class="btn btn-outline btn-sm" onclick="exportCSV()">⬇ Export CSV</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Student</th><th>Class</th><th>Total Fee</th><th>Paid</th><th>Due</th><th>Progress</th><th>Status</th></tr></thead>
          <tbody>${DATA.students.map(s=>`<tr>
            <td><div class="avatar-cell"><div class="ava" style="background:${avatarColor(s.name)}">${initials(s.name)}</div><span style="font-weight:600">${s.name}</span></div></td>
            <td>${s.class}</td>
            <td>${fmt(s.totalFee)}</td>
            <td style="color:var(--accent2);font-weight:600">${fmt(s.paid)}</td>
            <td style="color:var(--danger);font-weight:600">${fmt(s.totalFee-s.paid)}</td>
            <td style="min-width:100px"><div class="progress"><div class="progress-fill ${statusOf(s)==='paid'?'green':statusOf(s)==='partial'?'amber':'red'}" style="width:${pct(s.paid,s.totalFee)}%"></div></div><div style="font-size:10px;color:var(--text3);margin-top:2px">${pct(s.paid,s.totalFee)}%</div></td>
            <td>${statusBadge(statusOf(s))}</td>
          </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function exportCSV() {
  const rows = [['ID','Name','Class','Batch','Phone','Total Fee','Paid','Due','Status']];
  DATA.students.forEach(s=>rows.push([s.id,s.name,s.class,s.batch,s.phone,s.totalFee,s.paid,s.totalFee-s.paid,statusOf(s)]));
  const csv = rows.map(r=>r.map(c=>`"${c}"`).join(',')).join('\n');
  const a = document.createElement('a'); a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv); a.download='edupay_report.csv'; a.click();
  showToast('CSV exported!');
}

// ========== DUE LIST ==========
function renderDueList() {
  const dueStu = DATA.students.filter(s=>statusOf(s)!=='paid').sort((a,b)=>(b.totalFee-b.paid)-(a.totalFee-a.paid));
  $('mainContent').innerHTML = `
    <div class="stat-grid" style="margin-bottom:20px">
      <div class="stat-card"><div class="stat-icon" style="background:#fee2e2">⚠️</div><div class="stat-label">Unpaid Students</div><div class="stat-val" style="color:var(--danger)">${DATA.students.filter(s=>statusOf(s)==='unpaid').length}</div></div>
      <div class="stat-card"><div class="stat-icon" style="background:#fef3c7">◑</div><div class="stat-label">Partial Students</div><div class="stat-val" style="color:var(--accent3)">${DATA.students.filter(s=>statusOf(s)==='partial').length}</div></div>
      <div class="stat-card"><div class="stat-icon" style="background:#fee2e2">💸</div><div class="stat-label">Total Due Amount</div><div class="stat-val" style="color:var(--danger);font-size:18px">${fmt(DATA.students.reduce((a,s)=>a+(s.totalFee-s.paid),0))}</div></div>
    </div>
    <div class="card">
      <div class="card-header"><span class="card-title">Students with Outstanding Dues</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Student</th><th>Class</th><th>Phone</th><th>Guardian</th><th>Total Fee</th><th>Paid</th><th>Due Amount</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>${dueStu.map(s=>`<tr>
            <td><div class="avatar-cell"><div class="ava" style="background:${avatarColor(s.name)}">${initials(s.name)}</div><div><div style="font-weight:600">${s.name}</div><div style="font-size:11px;color:var(--text3)">${s.id}</div></div></div></td>
            <td>${s.class}</td>
            <td>${s.phone}</td>
            <td>${s.guardian}</td>
            <td>${fmt(s.totalFee)}</td>
            <td>${fmt(s.paid)}</td>
            <td style="font-weight:700;color:var(--danger)">${fmt(s.totalFee-s.paid)}</td>
            <td>${statusBadge(statusOf(s))}</td>
            <td><button class="btn btn-primary btn-sm" onclick="openAddPaymentModal('${s.id}')">Collect</button></td>
          </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ========== SETTINGS ==========
function renderSettings() {
  $('mainContent').innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><span class="card-title">Institute Information</span></div>
        <div class="card-body">
          <div class="form-grid" style="grid-template-columns:1fr">
            <div class="form-group"><label>Institute Name</label><input id="iName" value="${DATA.institute.name}"></div>
            <div class="form-group"><label>Address</label><input id="iAddr" value="${DATA.institute.address}"></div>
            <div class="form-group"><label>Phone</label><input id="iPhone" value="${DATA.institute.phone}"></div>
            <div class="form-group"><label>Email</label><input id="iEmail" value="${DATA.institute.email}"></div>
          </div>
          <button class="btn btn-primary" style="margin-top:12px" onclick="saveInstitute()">Save Changes</button>
        </div>
      </div>
      <div>
        <div class="card" style="margin-bottom:20px">
          <div class="card-header">
            <span class="card-title">Fee Structure</span>
            <button class="btn btn-outline btn-sm" onclick="openAddFeeModal()">+ Add</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Fee Type</th><th>Amount</th><th>Period</th><th></th></tr></thead>
              <tbody id="feeTableBody">${renderFeeRows()}</tbody>
            </table>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">Admin Profile</span></div>
          <div class="card-body">
            <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
              <div class="ava" style="width:52px;height:52px;font-size:20px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700">A</div>
              <div><div style="font-weight:700;font-size:15px">Administrator</div><div style="color:var(--text2);font-size:13px">Super Admin</div></div>
            </div>
            <div class="form-group" style="margin-bottom:10px"><label>New Password</label><input type="password" placeholder="Leave blank to keep current"></div>
            <button class="btn btn-outline btn-sm" onclick="showToast('Password updated (demo)')">Update Password</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderFeeRows() {
  return DATA.feeStructure.map(f=>`<tr>
    <td style="font-weight:600">${f.name}</td>
    <td style="color:var(--accent2);font-weight:600">${fmt(f.amount)}</td>
    <td><span class="badge badge-gray">${f.type}</span></td>
    <td><button class="btn btn-sm" style="background:#fee2e2;color:#991b1b;border:none;border-radius:6px;cursor:pointer;padding:4px 7px" onclick="deleteFee('${f.id}')">✕</button></td>
  </tr>`).join('');
}

function saveInstitute() {
  DATA.institute.name = $('iName').value;
  DATA.institute.address = $('iAddr').value;
  DATA.institute.phone = $('iPhone').value;
  DATA.institute.email = $('iEmail').value;
  showToast('Institute info saved!');
}

function openAddFeeModal() {
  openModal('Add Fee Type', `
    <div class="form-grid" style="grid-template-columns:1fr">
      <div class="form-group"><label>Fee Name</label><input id="ffName" placeholder="e.g. Lab Fee"></div>
      <div class="form-group"><label>Amount (BDT)</label><input id="ffAmount" type="number" placeholder="0"></div>
      <div class="form-group"><label>Type</label><select id="ffType"><option value="monthly">Monthly</option><option value="yearly">Yearly</option><option value="one-time">One-time</option></select></div>
    </div>
  `, `<button class="btn btn-primary" onclick="saveFee()">Add Fee</button><button class="btn btn-outline" onclick="closeModal()">Cancel</button>`);
}

function saveFee() {
  const name=$('ffName').value.trim(), amount=parseInt($('ffAmount').value)||0, type=$('ffType').value;
  if(!name||!amount) { showToast('Fill all fields','error'); return; }
  DATA.feeStructure.push({ id:genId('FS',DATA.feeStructure), name, amount, type });
  closeModal();
  renderSettings();
  showToast('Fee type added');
}

function deleteFee(id) {
  const i = DATA.feeStructure.findIndex(f=>f.id===id);
  if(i>-1) DATA.feeStructure.splice(i,1);
  $('feeTableBody').innerHTML = renderFeeRows();
  showToast('Fee type removed');
}

// ========== STUDENT PANEL ==========
function getMyStudent() {
  return DATA.students.find(s=>s.id===loggedInUser?.studentId);
}

function renderStudentDashboard() {
  const s = getMyStudent();
  if(!s) { $('mainContent').innerHTML='<div class="empty"><div class="empty-ico">⚠️</div><div>Student record not found</div></div>'; return; }
  const due = s.totalFee - s.paid;
  const st = statusOf(s);
  const myPays = DATA.payments.filter(p=>p.studentId===s.id).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);

  $('mainContent').innerHTML = `
    <div class="stat-grid" style="margin-bottom:24px">
      <div class="stat-card">
        <div class="stat-icon" style="background:#dbeafe">💰</div>
        <div class="stat-label">Total Fee</div>
        <div class="stat-val" style="color:var(--accent)">${fmt(s.totalFee)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#d1fae5">✓</div>
        <div class="stat-label">Amount Paid</div>
        <div class="stat-val" style="color:var(--accent2)">${fmt(s.paid)}</div>
        <div class="stat-sub">${pct(s.paid,s.totalFee)}% complete</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#fee2e2">⏳</div>
        <div class="stat-label">Amount Due</div>
        <div class="stat-val" style="color:${due>0?'var(--danger)':'var(--accent2)'}">${fmt(due)}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header"><span class="card-title">My Information</span></div>
        <div class="card-body">
          <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
            <div class="ava" style="width:56px;height:56px;font-size:22px;border-radius:50%;background:${avatarColor(s.name)};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700">${initials(s.name)}</div>
            <div><div style="font-size:16px;font-weight:700">${s.name}</div><div style="color:var(--text2)">${s.id} · ${s.class}</div></div>
          </div>
          <div class="info-list">
            <div class="info-row"><span class="info-key">Batch</span><span class="info-val">${s.batch}</span></div>
            <div class="info-row"><span class="info-key">Phone</span><span class="info-val">${s.phone}</span></div>
            <div class="info-row"><span class="info-key">Guardian</span><span class="info-val">${s.guardian}</span></div>
            <div class="info-row"><span class="info-key">Join Date</span><span class="info-val">${s.joinDate}</span></div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">Payment Progress</span></div>
        <div class="card-body">
          <div style="text-align:center;margin-bottom:16px">
            <div style="font-size:40px;font-weight:800;color:${st==='paid'?'var(--accent2)':st==='partial'?'var(--accent3)':'var(--danger)'}">${pct(s.paid,s.totalFee)}%</div>
            <div style="color:var(--text2);font-size:13px">of total fees paid</div>
          </div>
          <div class="progress" style="height:10px;margin-bottom:12px"><div class="progress-fill ${st==='paid'?'green':st==='partial'?'amber':'red'}" style="width:${pct(s.paid,s.totalFee)}%"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text2)">
            <span>Paid: <b style="color:var(--accent2)">${fmt(s.paid)}</b></span>
            <span>Due: <b style="color:var(--danger)">${fmt(due)}</b></span>
          </div>
          <div style="text-align:center;margin-top:16px">${statusBadge(st)}</div>
          ${due>0?`<div style="margin-top:12px;padding:10px;background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;font-size:12px;color:#92400e">⚠️ You have an outstanding balance of <b>${fmt(due)}</b>. Please contact the office to clear dues.</div>`:'<div style="margin-top:12px;padding:10px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;font-size:12px;color:#065f46">✓ All fees are cleared! Thank you.</div>'}
        </div>
      </div>
    </div>

    <div style="margin-top:24px" class="card">
      <div class="card-header"><span class="card-title">Recent Payments</span><button class="btn btn-outline btn-sm" onclick="navigateTo('stu-history')">View All</button></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Description</th><th>Receipt</th></tr></thead>
          <tbody>${myPays.length===0?`<tr><td colspan="5"><div class="empty"><div class="empty-ico">💳</div><div class="empty-text">No payment records yet</div></div></td></tr>`:myPays.map(p=>`
            <tr><td>${p.date}</td><td style="font-weight:700;color:var(--accent2)">${fmt(p.amount)}</td><td><span class="badge badge-blue">${p.method}</span></td><td style="color:var(--text2)">${p.note}</td><td><button class="btn btn-outline btn-sm" onclick="viewSlip('${p.id}')">Download</button></td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderStudentHistory() {
  const s = getMyStudent();
  if(!s) return;
  const pays = DATA.payments.filter(p=>p.studentId===s.id).sort((a,b)=>b.date.localeCompare(a.date));
  $('mainContent').innerHTML = `
    <div class="card">
      <div class="card-header"><span class="card-title">All Transactions — ${s.name}</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Receipt ID</th><th>Date</th><th>Amount</th><th>Method</th><th>Description</th><th>Receipt</th></tr></thead>
          <tbody>${pays.length===0?`<tr><td colspan="6"><div class="empty"><div class="empty-ico">📋</div><div class="empty-text">No payment history found</div></div></td></tr>`:pays.map(p=>`
            <tr><td style="font-family:monospace;font-size:12px">${p.id}</td><td>${p.date}</td><td style="font-weight:700;color:var(--accent2)">${fmt(p.amount)}</td><td><span class="badge badge-blue">${p.method}</span></td><td style="color:var(--text2)">${p.note}</td><td><button class="btn btn-primary btn-sm" onclick="viewSlip('${p.id}')">📄 Slip</button></td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
    <div style="margin-top:16px;padding:14px 18px;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);display:flex;justify-content:space-between;font-size:13px">
      <span style="color:var(--text2)">Total Paid</span>
      <span style="font-weight:700;color:var(--accent2)">${fmt(pays.reduce((a,p)=>a+p.amount,0))}</span>
    </div>
  `;
}

function renderStudentProfile() {
  const s = getMyStudent();
  if(!s) return;
  $('mainContent').innerHTML = `
    <div class="card" style="max-width:540px">
      <div class="card-body">
        <div style="text-align:center;margin-bottom:24px">
          <div class="profile-avatar" style="margin:0 auto;background:${avatarColor(s.name)}">${initials(s.name)}</div>
          <div style="font-size:20px;font-weight:700">${s.name}</div>
          <div style="color:var(--text2);font-size:13px">${s.id} · ${s.class} · Batch ${s.batch}</div>
          <div style="margin-top:8px">${statusBadge(statusOf(s))}</div>
        </div>
        <div class="divider"></div>
        <div class="info-list">
          <div class="info-row"><span class="info-key">Student ID</span><span class="info-val" style="font-family:monospace">${s.id}</span></div>
          <div class="info-row"><span class="info-key">Full Name</span><span class="info-val">${s.name}</span></div>
          <div class="info-row"><span class="info-key">Class</span><span class="info-val">${s.class}</span></div>
          <div class="info-row"><span class="info-key">Batch Year</span><span class="info-val">${s.batch}</span></div>
          <div class="info-row"><span class="info-key">Phone</span><span class="info-val">${s.phone}</span></div>
          <div class="info-row"><span class="info-key">Email</span><span class="info-val">${s.email}</span></div>
          <div class="info-row"><span class="info-key">Guardian</span><span class="info-val">${s.guardian}</span></div>
          <div class="info-row"><span class="info-key">Join Date</span><span class="info-val">${s.joinDate}</span></div>
        </div>
        <div class="divider"></div>
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px"><span style="color:var(--text2)">Total Fee</span><span style="font-weight:600">${fmt(s.totalFee)}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px"><span style="color:var(--text2)">Total Paid</span><span style="font-weight:600;color:var(--accent2)">${fmt(s.paid)}</span></div>
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:16px"><span style="color:var(--text2)">Balance Due</span><span style="font-weight:600;color:var(--danger)">${fmt(s.totalFee-s.paid)}</span></div>
        <div class="progress"><div class="progress-fill ${statusOf(s)==='paid'?'green':statusOf(s)==='partial'?'amber':'red'}" style="width:${pct(s.paid,s.totalFee)}%"></div></div>
      </div>
    </div>
  `;
}

// ========== MODAL ==========
function openModal(title, body, footer='') {
  $('modalTitle').textContent = title;
  $('modalBody').innerHTML = body;
  $('modalFooter').innerHTML = footer;
  $('modalBg').classList.add('show');
}
function closeModal() { $('modalBg').classList.remove('show'); editingId=null; }
$('modalBg').addEventListener('click', e=>{ if(e.target===$('modalBg')) closeModal(); });

// Init
window.onload = () => {};