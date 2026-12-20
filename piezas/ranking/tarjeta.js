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
function rkHoy(){ const n = new Date(); return n.getFullYear() + '-' + String(n.getMonth()+1).padStart(2,'0') + '-' + String(n.getDate()).padStart(2,'0'); }
var RK_FECHA = /^\d{4}-\d{2}-\d{2}$/;
var rkDesde = localStorage.getItem('pcbox-rk-desde') || '';
var rkHasta = localStorage.getItem('pcbox-rk-hasta') || '';
if(!RK_FECHA.test(rkDesde) || !RK_FECHA.test(rkHasta)){
  /* migra el rango antiguo (mes + días) o parte con el mes actual hasta hoy */
  const mes = /^\d{4}-\d{2}$/.test(localStorage.getItem('pcbox-rk-mes') || '') ? localStorage.getItem('pcbox-rk-mes') : rkHoy().slice(0,7);
  const ult = new Date(+mes.slice(0,4), +mes.slice(5,7), 0).getDate(), p2 = n => String(n).padStart(2,'0');
  const cl = (v, def) => { const n = parseInt(v, 10); return isNaN(n) ? def : Math.min(ult, Math.max(1, n)); };
  rkDesde = mes + '-' + p2(cl(localStorage.getItem('pcbox-rk-d1'), 1));
  rkHasta = mes + '-' + p2(cl(localStorage.getItem('pcbox-rk-d2'), ult));
  if(rkHasta > rkHoy()) rkHasta = rkHoy();
  if(rkDesde > rkHasta) rkDesde = rkHasta;
}
(function(){
  const a = document.getElementById('rk-desde'), b = document.getElementById('rk-hasta'), t = document.getElementById('rk-todo-mes');
  if(!a || !b || !t) return;
  a.max = b.max = rkHoy(); a.value = rkDesde; b.value = rkHasta;
  const cambio = () => {
    if(RK_FECHA.test(a.value) && RK_FECHA.test(b.value)){
      if(a.value > b.value){ const x = a.value; a.value = b.value; b.value = x; }
      rkDesde = a.value; rkHasta = b.value;
      localStorage.setItem('pcbox-rk-desde', rkDesde);
      localStorage.setItem('pcbox-rk-hasta', rkHasta);
      cargarRanking();
    }else{ a.value = rkDesde; b.value = rkHasta; }
  };
  a.addEventListener('change', cambio);
  b.addEventListener('change', cambio);
  t.addEventListener('click', () => { a.value = rkHoy().slice(0,7) + '-01'; b.value = rkHoy(); cambio(); });
})();
function rkRango(){ return rkDesde <= rkHasta ? [rkDesde, rkHasta] : [rkHasta, rkDesde]; }
var rkTg = localStorage.getItem('pcbox-rk-tg') || '';
function rkExtra(){
  let x = rkTg ? '&tgs=' + encodeURIComponent(rkTg) : '';
  if(rkPeriodo !== 'custom') return x;
  const r = rkRango();
  return x + '&from=' + r[0] + '&to=' + r[1];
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
  const r = rkRango(), f = s => new Date(+s.slice(0,4), +s.slice(5,7) - 1, +s.slice(8,10)).toLocaleDateString('es-CL', {day:'numeric', month:'short', year:'numeric'});
  return r[0] === r[1] ? f(r[0]) : f(r[0]) + ' – ' + f(r[1]);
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
