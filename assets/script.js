
// StudyVault frontend demo JS (no server)
// Provides search, rendering sample datasets, and storing submissions locally

const STORAGE_PREFIX = 'sv_';

const SAMPLE_SSC = [
  {id:1, title:'Matric Math Past Paper 2024 (Board A)', board:'bise', subject:'Math', year:2024, file:'templates/matric-math-2024.pdf'},
  {id:2, title:'Matric Physics 2023 (Solved)', board:'punjab', subject:'Physics', year:2023, file:'templates/matric-physics-2023.pdf'}
];
const SAMPLE_HSSC = [
  {id:1, title:'Inter Physics 2024', subject:'Physics', year:2024, file:'templates/inter-physics-2024.pdf'}
];
const SAMPLE_ENTRY = [
  {id:1, title:'MDCAT Past Paper 2023', test:'mdcat', year:2023, file:'templates/mdcat-2023.pdf'}
];
const SAMPLE_UNI = [
  {id:1, title:'CS Semester 1 — Data Structures Past Paper', dept:'Computer Science', sem:1, file:'templates/cs-s1-ds.pdf'}
];

function el(q){ return document.querySelector(q); }
function els(q){ return Array.from(document.querySelectorAll(q)); }
function save(key, val){ localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val)); }
function load(key, def){ try{ const v = localStorage.getItem(STORAGE_PREFIX + key); return v? JSON.parse(v): def; } catch(e){ return def; } }

document.addEventListener('DOMContentLoaded', ()=>{
  // search
  el('#searchBtn')?.addEventListener('click', ()=>{
    const q = el('#globalSearch').value.trim().toLowerCase();
    if(!q){ alert('Type a keyword to search (subject, board, year)'); return; }
    const results = [].concat(SAMPLE_SSC, SAMPLE_HSSC, SAMPLE_ENTRY, SAMPLE_UNI).filter(r=> JSON.stringify(r).toLowerCase().includes(q));
    if(results.length){
      const html = results.map(r=> `<div class="item"><div><strong>${r.title}</strong><div class="muted">${r.subject || r.test || r.dept || ''} · ${r.year || ''}</div></div><div><a class="btn" href="${r.file}" download>Download</a></div></div>`).join('');
      const container = document.createElement('div'); container.innerHTML = '<h3>Search results</h3>' + html;
      document.querySelector('.container').appendChild(container);
      window.scrollTo(0, document.body.scrollHeight);
    } else {
      alert('No results found for: ' + q);
    }
  });

  // render lists
  function renderSSC(list = SAMPLE_SSC){ const wrap = el('#sscList'); if(!wrap) return; wrap.innerHTML = list.map(r=>`<div class="item"><div><strong>${r.title}</strong><div class="muted">${r.subject} · ${r.board} · ${r.year}</div></div><div><a class="btn" href="${r.file}" download>Download</a></div></div>`).join(''); }
  renderSSC();

  el('#sscFilter')?.addEventListener('click', ()=>{
    const board = el('#sscBoard').value; const subject = el('#sscSubject').value; const year = el('#sscYear').value;
    let out = SAMPLE_SSC.slice();
    if(board !== 'all') out = out.filter(i=> i.board === board);
    if(subject !== 'all') out = out.filter(i=> i.subject === subject);
    if(year !== 'all') out = out.filter(i=> String(i.year) === year);
    renderSSC(out);
  });

  function renderHSSC(list = SAMPLE_HSSC){ const wrap = el('#hsscList'); if(!wrap) return; wrap.innerHTML = list.map(r=>`<div class="item"><div><strong>${r.title}</strong><div class="muted">${r.subject} · ${r.year}</div></div><div><a class="btn" href="${r.file}" download>Download</a></div></div>`).join(''); }
  renderHSSC();
  el('#hsscFilter')?.addEventListener('click', ()=>{
    const subject = el('#hsscSubject').value; const year = el('#hsscYear').value;
    let out = SAMPLE_HSSC.slice(); if(subject!=='all') out = out.filter(i=> i.subject === subject); if(year!=='all') out = out.filter(i=> String(i.year) === year); renderHSSC(out);
  });

  function renderEntry(list = SAMPLE_ENTRY){ const wrap = el('#entryList'); if(!wrap) return; wrap.innerHTML = list.map(r=>`<div class="item"><div><strong>${r.title}</strong><div class="muted">${r.test} · ${r.year}</div></div><div><a class="btn" href="${r.file}" download>Download</a></div></div>`).join(''); }
  renderEntry();
  el('#entryFilter')?.addEventListener('click', ()=>{
    const test = el('#entryTest').value; const year = el('#entryYear').value;
    let out = SAMPLE_ENTRY.slice(); if(test) out = out.filter(i=> i.test === test); if(year!=='all') out = out.filter(i=> String(i.year) === year); renderEntry(out);
  });

  function renderUni(list = SAMPLE_UNI){ const wrap = el('#uniList'); if(!wrap) return; wrap.innerHTML = list.map(r=>`<div class="item"><div><strong>${r.title}</strong><div class="muted">${r.dept} · Sem ${r.sem}</div></div><div><a class="btn" href="${r.file}" download>Download</a></div></div>`).join(''); }
  renderUni();
  el('#uniFilter')?.addEventListener('click', ()=>{
    const dept = el('#uniDept').value; const sem = el('#uniSemester').value;
    let out = SAMPLE_UNI.slice(); if(dept!=='all') out = out.filter(i=> i.dept === dept); if(sem!=='all') out = out.filter(i=> String(i.sem) === sem); renderUni(out);
  });

  // submit notes (frontend only)
  function handleSubmit(){ const form = el('#submitForm'); if(!form) return; form.addEventListener('submit', (e)=>{ e.preventDefault(); const title = el('#sub_title').value.trim(); const category = el('#sub_category').value; const subject = el('#sub_subject').value.trim(); const year = el('#sub_year').value; const fileInput = el('#sub_file'); if(!title || !subject){ alert('Please fill title and subject'); return; } const files = fileInput.files; let fileUrl = ''; if(files && files[0]){ fileUrl = URL.createObjectURL(files[0]); } const store = load('submissions', []); store.push({id: Date.now(), title, category, subject, year, file: fileUrl, notes: el('#sub_notes').value }); save('submissions', store); renderSubmissions(); form.reset(); alert('Submission saved locally (demo). It will require admin approval in a real app.'); }); }
  function renderSubmissions(){ const wrap = el('#subList'); if(!wrap) return; const list = load('submissions', []); if(!list.length){ wrap.innerHTML = '<p class="muted">No submissions yet.</p>'; return; } wrap.innerHTML = list.map(s=> `<div class="item"><div><strong>${s.title}</strong><div class="muted">${s.subject} · ${s.category} · ${s.year||''}</div></div><div>${s.file? '<a class="btn" href="'+s.file+'" download>Download</a>':'<span class="muted">No file</span>'}</div></div>`).join(''); }
  handleSubmit(); renderSubmissions();

});
