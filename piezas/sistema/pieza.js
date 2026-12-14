/* Pieza Sistema: RAM, disco, temperatura, servicios, vista gráfica y botón VNC. */
/* ---------- SISTEMA: vista gráfica (anillos + historial) ---------- */
var SIS_VISTA_LS = 'pcbox-sis-vista';
var SIS_C = 2 * Math.PI * 26;
var sisVista = 'clasica', sisLib = null, sisCharts = {}, sisHistTs = 0, sisRO = null;
try{ sisVista = localStorage.getItem(SIS_VISTA_LS) === 'grafica' ? 'grafica' : 'clasica'; }catch(e){}

function sisColor(p, a, b){ return p >= b ? 'var(--bad)' : (p >= a ? 'var(--warn)' : 'var(--ok)'); }

function sisAnilloHtml(id, etiqueta){
  return '<div style="text-align:center">' +
    '<svg viewBox="0 0 64 64" width="100%" style="max-width:84px">' +
    '<circle cx="32" cy="32" r="26" fill="none" stroke="var(--border)" stroke-width="6"/>' +
    '<circle id="sis-r-' + id + '" cx="32" cy="32" r="26" fill="none" stroke="var(--ok)" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 ' + SIS_C.toFixed(1) + '" transform="rotate(-90 32 32)"/>' +
    '<text id="sis-t-' + id + '" x="32" y="36" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text)" style="font-family:var(--mono)">--</text></svg>' +
    '<div style="font-size:11px;color:var(--text-dim)">' + etiqueta + '</div>' +
    '<div id="sis-s-' + id + '" style="font-size:10px;color:var(--text-dim)">&nbsp;</div></div>';
}

function sisMontar(){
  const g = document.getElementById('sis-grafica');
  if(g.dataset.ok) return;
  g.dataset.ok = '1';
  const tit = {cpu: 'CPU %', ram: 'RAM %', temp: 'Temp °C'};
  g.innerHTML = '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:10px 14px 4px">' +
      sisAnilloHtml('ram', 'RAM') + sisAnilloHtml('disco', 'Disco') + sisAnilloHtml('cpu', 'CPU') + sisAnilloHtml('temp', 'Temp') + '</div>' +
    '<div id="sis-hist" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:2px 14px 8px">' +
      ['cpu', 'ram', 'temp'].map(k => '<div style="overflow:hidden"><div style="font-size:10px;color:var(--text-dim)">' + tit[k] + ' · historial</div><div id="sis-h-' + k + '"></div></div>').join('') + '</div>';
}

function sisPintarAnillo(id, pct, txt, sub, a, b){
  const r = document.getElementById('sis-r-' + id);
  if(!r) return;
  const p = Math.max(0, Math.min(100, pct));
  r.setAttribute('stroke-dasharray', (p / 100 * SIS_C).toFixed(1) + ' ' + SIS_C.toFixed(1));
  r.setAttribute('stroke', sisColor(p, a, b));
  document.getElementById('sis-t-' + id).textContent = txt;
  document.getElementById('sis-s-' + id).textContent = sub;
}

function sisGrafica(d){
  if(sisVista !== 'grafica') return;
  sisMontar();
  const rT = d.ram && d.ram.total_gb, rL = d.ram && d.ram.libre_gb;
  if(rT){ const u = (1 - rL / rT) * 100; sisPintarAnillo('ram', u, Math.round(u) + '%', rL + ' GB libres', 70, 90); }
  const dT = d.disco && d.disco.total_gb, dL = d.disco && d.disco.libre_gb;
  if(dT){ const u = (1 - dL / dT) * 100; sisPintarAnillo('disco', u, Math.round(u) + '%', dL + ' GB libres', 80, 92); }
  if(d.cpu_pct !== null && d.cpu_pct !== undefined) sisPintarAnillo('cpu', d.cpu_pct, Math.round(d.cpu_pct) + '%', 'uso', 70, 90);
  if(d.temp_c !== null && d.temp_c !== undefined) sisPintarAnillo('temp', d.temp_c, d.temp_c + '°', d.temp_f + ' °F', 65, 80);
  sisHistorial();
}

function sisCargarLib(){
  if(window.uPlot) return Promise.resolve(true);
  if(sisLib) return sisLib;
  sisLib = new Promise(res => {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = 'vendor/uPlot.min.css';
    document.head.appendChild(l);
    const s = document.createElement('script');
    s.src = 'vendor/uPlot.iife.min.js';
    s.onload = () => res(!!window.uPlot);
    s.onerror = () => res(false);
    document.head.appendChild(s);
  });
  return sisLib;
}

function sisRango(k, mn, mx){
  if(k === 'cpu') return [0, Math.min(100, Math.max(20, mx * 1.3))];
  if(k === 'ram') return [Math.max(0, mn - 5), Math.min(100, mx + 5)];
  return [Math.max(0, mn - 5), mx + 5];
}

async function sisHistorial(){
  if(Date.now() - sisHistTs < 28000) return;
  sisHistTs = Date.now();
  const ok = await sisCargarLib();
  const cont = document.getElementById('sis-hist');
  if(!ok){ if(cont) cont.style.display = 'none'; return; }
  let h;
  try{ h = await getJSON(EP.system + '/history'); }catch(e){ sisHistTs = 0; return; }
  if(!h || !h.t || h.t.length < 2) return;
  const cols = {cpu: '--green', ram: '--amber', temp: '--bad'};
  ['cpu', 'ram', 'temp'].forEach(k => {
    const el = document.getElementById('sis-h-' + k);
    if(!el) return;
    const datos = [h.t, h[k]];
    if(sisCharts[k]){ sisCharts[k].setData(datos); return; }
    const color = getComputedStyle(document.documentElement).getPropertyValue(cols[k]).trim() || '#39ff14';
    sisCharts[k] = new uPlot({
      width: Math.max(60, el.clientWidth), height: 48,
      cursor: {show: false}, legend: {show: false}, select: {show: false},
      axes: [{show: false}, {show: false}],
      scales: {x: {time: true}, y: {range: (u, mn, mx) => sisRango(k, mn, mx)}},
      series: [{}, {stroke: color, width: 1.5, fill: color + '22'}]
    }, datos, el);
  });
  sisObservar();
}

function sisObservar(){
  if(sisRO || !window.ResizeObserver) return;
  let t = null;
  sisRO = new ResizeObserver(() => {
    clearTimeout(t);
    t = setTimeout(() => {
      for(const k in sisCharts){
        const el = document.getElementById('sis-h-' + k);
        if(el) sisCharts[k].setSize({width: Math.max(60, el.clientWidth), height: 48});
      }
    }, 150);
  });
  sisRO.observe(document.getElementById('sis-grafica'));
}

function sisAplicarVista(){
  const g = sisVista === 'grafica';
  document.getElementById('sis-clasica').style.display = g ? 'none' : '';
  document.getElementById('sis-grafica').style.display = g ? '' : 'none';
  document.getElementById('sis-vista').textContent = g ? 'Vista: gráfica' : 'Vista: clásica';
}
(function(){
  const b = document.getElementById('sis-vista');
  ['mousedown', 'pointerdown', 'touchstart'].forEach(ev => b.addEventListener(ev, e => e.stopPropagation()));
  b.addEventListener('click', () => {
    sisVista = sisVista === 'grafica' ? 'clasica' : 'grafica';
    try{ localStorage.setItem(SIS_VISTA_LS, sisVista); }catch(e){}
    sisAplicarVista();
    sisHistTs = 0;
    cargarSistema();
  });
  sisAplicarVista();
})();

/* ---------- BOTÓN VNC (Sistema pcbox) ---------- */
var vncActivo = null, vncBusy = false;
function vncPintar(){
  const b = document.getElementById('sis-vnc');
  if(!b) return;
  b.classList.toggle('on', vncActivo === true);
  b.textContent = vncBusy ? 'VNC: …' : (vncActivo === null ? 'VNC: --' : (vncActivo ? 'VNC: activo' : 'VNC: apagado'));
}
async function vncCargar(){
  const b = document.getElementById('sis-vnc');
  if(!b || vncBusy) return;
  try{
    const d = await getJSON(EP.vnc);
    if(!d.soportado){ b.style.display = 'none'; return; }
    b.style.display = '';
    vncActivo = !!d.activo;
  }catch(e){ vncActivo = null; }
  vncPintar();
}
(function(){
  const b = document.getElementById('sis-vnc');
  if(!b) return;
  ['mousedown', 'pointerdown', 'touchstart'].forEach(ev => b.addEventListener(ev, e => e.stopPropagation()));
  b.addEventListener('click', async () => {
    if(vncBusy || vncActivo === null) return;
    const accion = vncActivo ? 'stop' : 'start';
    if(accion === 'stop' && !confirm('¿Apagar el VNC? Si estás conectado por VNC se cerrará tu sesión y perderás lo que tengas abierto ahí.')) return;
    vncBusy = true; vncPintar();
    try{
      const r = await fetch(EP.vnc, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({accion})});
      const d = await r.json();
      vncActivo = !!d.activo;
      if(!r.ok) alert('No se pudo cambiar el VNC: ' + (d.error || ('HTTP ' + r.status)));
    }catch(e){
      alert('No se pudo cambiar el VNC (sin respuesta del servicio de sistema)');
    }
    vncBusy = false; vncPintar();
  });
  vncPintar();
})();

/* ---------- SISTEMA ---------- */
async function cargarSistema(){
  try{
    const d = await getJSON(EP.system);
    document.getElementById('sis-ram').textContent = (d.ram?.libre_gb ?? '--') + ' GB';
    document.getElementById('sis-disco').textContent = (d.disco?.libre_gb ?? '--') + ' GB';
    document.getElementById('sis-temp').textContent = (d.temp_c ?? '--') + '°C';
    document.getElementById('sis-temp-f').textContent = (d.temp_f ?? '--') + '°F';
    document.getElementById('sistema-meta').textContent = 'OK';
    sisGrafica(d);
    vncCargar();
  }catch(e){
    document.getElementById('sistema-meta').textContent = 'sin datos';
  }
  try{
    const d = await getJSON(EP.services);
    const cont = document.getElementById('sis-servicios');
    cont.innerHTML = '';
    const OCULTOS = ['dm1701-watchdog', 'dmrgateway', 'mmdvmhost', 'vncserver@1'];
    Object.entries(d)
      .filter(([nombre]) => !OCULTOS.includes(nombre))
      .forEach(([nombre, estado])=>{
        const row = document.createElement('div');
        row.className = 'list-row';
        row.innerHTML = `<span class="list-name">${nombre}</span><span class="list-status">${ledHtml(estado)}</span>`;
        cont.appendChild(row);
      });
  }catch(e){
    document.getElementById('sis-servicios').innerHTML = '<div class="empty-state">Sin datos</div>';
  }
}

cargarSistema();
