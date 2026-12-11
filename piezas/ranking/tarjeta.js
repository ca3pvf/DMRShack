/* Pieza ranking (Ranking de actividad). Movida desde dashboard.html. Sus declaraciones de nivel superior son 'var'
   para quedar globales (cargarRanking y rkModo los usan el botón 'Todos los HS' y Pantalla Hotspot).
   Los datos vienen de /api/ranking, que sirve el servicio de Last Heard (núcleo). */
/* ---------- RANKING DE ACTIVIDAD ---------- */
var rkPeriodo = localStorage.getItem('pcbox-rk-periodo') || 'day';
var rkModo = localStorage.getItem('pcbox-rk-modo') || 'count';
function rkTiempo(seg){
  seg = Math.round(seg || 0);
  const h = Math.floor(seg/3600), m = Math.floor((seg%3600)/60), s = seg%60;
  return h ? h+'h '+m+'m' : (m ? m+'m '+s+'s' : s+'s');
}
function rkMarcar(){
  document.querySelectorAll('[data-rk-periodo]').forEach(b => b.classList.toggle('on', b.dataset.rkPeriodo === rkPeriodo));
  document.querySelectorAll('[data-rk-modo]').forEach(b => b.classList.toggle('on', b.dataset.rkModo === rkModo));
  const rc = document.getElementById('rk-custom');
  if(rc) rc.style.display = (rkPeriodo === 'custom') ? 'inline' : 'none';
}
document.querySelectorAll('[data-rk-periodo]').forEach(b => b.addEventListener('click', () => {
  rkPeriodo = b.dataset.rkPeriodo;
  localStorage.setItem('pcbox-rk-periodo', rkPeriodo);
  rkMarcar(); cargarRanking();
}));
document.querySelectorAll('[data-rk-modo]').forEach(b => b.addEventListener('click', () => {
  rkModo = b.dataset.rkModo;
  localStorage.setItem('pcbox-rk-modo', rkModo);
  rkMarcar(); cargarRanking();
}));
function rkMesActual(){ const n = new Date(); return n.getFullYear() + '-' + String(n.getMonth()+1).padStart(2,'0'); }
var rkMes = localStorage.getItem('pcbox-rk-mes') || '';
var rkD1 = localStorage.getItem('pcbox-rk-d1') || '';
var rkD2 = localStorage.getItem('pcbox-rk-d2') || '';
if(!/^\d{4}-\d{2}$/.test(rkMes)) rkMes = rkMesActual();
(function(){
  const m = document.getElementById('rk-mes'), a = document.getElementById('rk-d1'),
        b = document.getElementById('rk-d2'), t = document.getElementById('rk-todo-mes');
  if(!m || !a || !b || !t) return;
  m.value = rkMes; m.max = rkMesActual(); a.value = rkD1; b.value = rkD2;
  const cambio = () => {
    if(/^\d{4}-\d{2}$/.test(m.value)) rkMes = m.value;
    rkD1 = a.value; rkD2 = b.value;
    localStorage.setItem('pcbox-rk-mes', rkMes);
    localStorage.setItem('pcbox-rk-d1', rkD1);
    localStorage.setItem('pcbox-rk-d2', rkD2);
    cargarRanking();
  };
  m.addEventListener('change', cambio);
  a.addEventListener('change', cambio);
  b.addEventListener('change', cambio);
  t.addEventListener('click', () => { a.value = ''; b.value = ''; cambio(); });
})();
function rkRango(){
  const y = +rkMes.slice(0,4), mo = +rkMes.slice(5,7), ult = new Date(y, mo, 0).getDate();
  const cl = (v, def) => { const n = parseInt(v, 10); return isNaN(n) ? def : Math.min(ult, Math.max(1, n)); };
  return [cl(rkD1, 1), cl(rkD2, ult), ult];
}
var rkTg = localStorage.getItem('pcbox-rk-tg') || '';
function rkExtra(){
  let x = rkTg ? '&tgs=' + encodeURIComponent(rkTg) : '';
  if(rkPeriodo !== 'custom') return x;
  const r = rkRango(), p = x2 => String(x2).padStart(2,'0');
  return x + '&from=' + rkMes + '-' + p(r[0]) + '&to=' + rkMes + '-' + p(r[1]);
}
/* Lista desplegable de TG: los que se ingresan en la tarjeta BrandMeister (Configuración → BrandMeister) */
var rkTgLista = '';
async function rkCargarTgs(){
  const sel = document.getElementById('rk-tg');
  if(!sel) return;
  let seg = [];
  try{ const c = await getJSON(EP.bmConfig); seg = (c.seguimiento || []).map(String); }catch(e){ return; }
  if(rkTg && seg.indexOf(rkTg) < 0){ rkTg = ''; localStorage.setItem('pcbox-rk-tg', ''); cargarRanking(); }
  const clave = seg.join(',') + '|' + rkTg;
  if(clave === rkTgLista) return;
  rkTgLista = clave;
  sel.innerHTML = '<option value="">Todos los TG</option>' + seg.map(t => '<option value="' + t + '">TG ' + t + '</option>').join('');
  sel.value = rkTg;
  sel.classList.toggle('on', !!rkTg);
}
(function(){
  const sel = document.getElementById('rk-tg');
  if(!sel) return;
  sel.addEventListener('change', () => {
    rkTg = sel.value;
    localStorage.setItem('pcbox-rk-tg', rkTg);
    sel.classList.toggle('on', !!rkTg);
    cargarRanking();
  });
  rkCargarTgs();
  setInterval(() => { if(!document.hidden) rkCargarTgs(); }, 60000);
})();
function rkEtiqueta(){
  const r = rkRango();
  let t = new Date(+rkMes.slice(0,4), +rkMes.slice(5,7) - 1, 1).toLocaleDateString('es-CL', {month:'long', year:'numeric'});
  if(r[0] !== 1 || r[1] !== r[2]) t += ' (días ' + Math.min(r[0], r[1]) + '–' + Math.max(r[0], r[1]) + ')';
  return t;
}
async function cargarRanking(){
  const body = document.getElementById('rk-body');
  const meta = document.getElementById('rk-meta');
  try{
    const min = (typeof lhMinDur !== 'undefined') ? lhMinDur : 0;
    const d = await getJSON(EP.ranking + '?period=' + rkPeriodo + '&by=' + rkModo + '&min=' + min + '&limit=15' + rkExtra());
    const rows = d.ranking || [];
    body.innerHTML = rows.length ? rows.map((r, i) =>
      '<tr><td>' + (i+1) + '</td><td class="lh-call">' + r.callsign + '</td><td>' + (r.name||'') +
      '</td><td>' + (r.country||'') + '</td><td>' + r.ptt + '</td><td>' + rkTiempo(r.segundos) + '</td></tr>'
    ).join('') : '<tr><td colspan="6" class="lh-empty">Sin registros en este período</td></tr>';
    let t = d.total + ' PTT';
    if(rkPeriodo === 'custom'){
      t = rkEtiqueta() + ' · ' + t;
      if(d.primer_registro && d.desde_utc && d.primer_registro > d.desde_utc){
        const f = new Date(d.primer_registro.replace(' ', 'T') + 'Z');
        if(!isNaN(f)) t += ' · historial desde ' + f.toLocaleDateString('es-CL');
      }
    }else if(d.primer_registro){
      const f = new Date(d.primer_registro.replace(' ', 'T') + 'Z');
      if(!isNaN(f)) t += ' · desde ' + f.toLocaleDateString('es-CL');
    }
    if(min > 0) t += ' · mín. ' + min + 's';
    if(rkTg) t += ' · TG ' + rkTg;
    meta.textContent = t;
  }catch(e){
    body.innerHTML = '<tr><td colspan="6" class="lh-empty">Sin datos</td></tr>';
    meta.textContent = 'sin conexión';
  }
}
rkMarcar();
cargarRanking();
setInterval(() => { if(!document.hidden && !cerrada('ranking')) cargarRanking(); }, 60000);
