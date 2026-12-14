/* Pieza Last Heard: tabla de transmisiones, filtros, búsqueda en el historial y cola de QSL. */
/* ---------- LAST HEARD ---------- */
// Protocolos detectables por texto del campo "mode" que devuelve la API.
// El filtro es puramente visual, independiente de si ese protocolo está
// habilitado o no en MMDVMHost — solo oculta/muestra filas ya recibidas.
var LH_PROTOCOLOS = [
  {key:'dmr',    label:'DMR',    test: m => /dmr/i.test(m)},
  {key:'dstar',  label:'D-Star', test: m => /d-star|dstar/i.test(m)},
  {key:'ysf',    label:'YSF',    test: m => /ysf|fusion/i.test(m)},
  {key:'p25',    label:'P25',    test: m => /p25/i.test(m)},
  {key:'nxdn',   label:'NXDN',   test: m => /nxdn/i.test(m)},
  {key:'pocsag', label:'POCSAG', test: m => /pocsag/i.test(m)},
];
var lhFiltrosActivos = new Set(
  JSON.parse(localStorage.getItem('pcbox-lh-filtros') || 'null')
  || LH_PROTOCOLOS.map(p => p.key) // por defecto, todos activos
);
var lhMinDur = parseFloat(localStorage.getItem('pcbox-lh-mindur')) || 0;
var lhUltimosDatos = [];

function protocoloDe(modeTexto){
  const match = LH_PROTOCOLOS.find(p => p.test(modeTexto||''));
  return match ? match.key : null;
}

function renderLhFiltros(){
  const cont = document.getElementById('lh-filters');
  cont.innerHTML = LH_PROTOCOLOS.map(p => `
    <button class="lh-chip ${lhFiltrosActivos.has(p.key) ? 'on' : ''}" data-proto="${p.key}">${p.label}</button>
  `).join('');
  cont.querySelectorAll('.lh-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const key = chip.dataset.proto;
      if(lhFiltrosActivos.has(key)) lhFiltrosActivos.delete(key);
      else lhFiltrosActivos.add(key);
      localStorage.setItem('pcbox-lh-filtros', JSON.stringify([...lhFiltrosActivos]));
      chip.classList.toggle('on');
      renderLhTabla();
    });
  });
}
renderLhFiltros();
(() => {
  const inp = document.getElementById('lh-mindur');
  inp.value = lhMinDur;
  inp.addEventListener('input', () => {
    lhMinDur = Math.max(0, parseFloat(inp.value) || 0);
    localStorage.setItem('pcbox-lh-mindur', String(lhMinDur));
    renderLhTabla();
  });
})();

/* ---- Last Heard: búsqueda por indicativo en el historial ---- */
var lhBusq = '', lhBusqTimer = null, lhBusqSeq = 0;
function lhFmtDur(s){
  s = Math.round(s || 0);
  const m = Math.floor(s / 60);
  return m ? (m + ' min ' + (s % 60) + ' s') : (s + ' s');
}
async function lhBuscar(){
  const info = document.getElementById('lh-q-info'), body = document.getElementById('lh-body');
  const seq = ++lhBusqSeq;
  body.innerHTML = '<tr><td colspan="8" class="lh-empty">Buscando...</td></tr>';
  try{
    const d = await getJSON(EP.lastheard + '/search?q=' + encodeURIComponent(lhBusq) + '&limit=300');
    if(seq !== lhBusqSeq) return;
    lhUltimosDatos = d.transmissions || [];
    info.textContent = d.count
      ? (d.count + ' transmisiones · ' + lhFmtDur(d.segundos) + ' al aire · Primera: ' + utcAFechaHoraLocal(d.primero) + ' · Última: ' + utcAFechaHoraLocal(d.ultimo)
         + (d.count > d.mostrando ? ' · mostrando las ' + d.mostrando + ' más recientes' : ''))
      : 'Sin registros para ese indicativo';
    renderLhTabla();
  }catch(e){
    if(seq !== lhBusqSeq) return;
    info.textContent = 'Error en la búsqueda';
    body.innerHTML = '<tr><td colspan="8" class="lh-empty">Error en la búsqueda</td></tr>';
  }
}
(function(){
  const inp = document.getElementById('lh-q'), x = document.getElementById('lh-q-x'), info = document.getElementById('lh-q-info');
  function limpiar(){
    inp.value = ''; lhBusq = ''; lhBusqSeq++; clearTimeout(lhBusqTimer);
    x.style.display = 'none'; info.textContent = '';
    cargarLastHeard();
  }
  inp.addEventListener('input', () => {
    clearTimeout(lhBusqTimer);
    const v = inp.value.toUpperCase().replace(/[^A-Z0-9\/\-]/g, '');
    if(inp.value !== v) inp.value = v;
    if(!v){ limpiar(); return; }
    x.style.display = '';
    lhBusqTimer = setTimeout(() => {
      if(v.length < 3){ lhBusq = ''; lhBusqSeq++; info.textContent = 'Escribe al menos 3 caracteres'; cargarLastHeard(); return; }
      lhBusq = v;
      lhBuscar();
    }, 400);
  });
  x.addEventListener('click', limpiar);
})();

function renderLhTabla(){
  const body = document.getElementById('lh-body');
  const rows = lhUltimosDatos.filter(t => {
    if(lhBusq) return true;
    const proto = protocoloDe(t.mode);
    // si el modo no matchea ningún protocolo conocido, se muestra igual
    // (mejor mostrar de más que ocultar algo sin explicación)
    if(lhMinDur > 0 && parseFloat(t.duration) < lhMinDur) return false;
    return proto === null || lhFiltrosActivos.has(proto);
  });
  if(!rows.length){
    body.innerHTML = '<tr><td colspan="8" class="lh-empty">' + (lhBusq ? 'Sin registros para ese indicativo' : 'Sin transmisiones para los protocolos seleccionados') + '</td></tr>';
  } else {
    body.innerHTML = rows.slice(0, lhBusq ? rows.length : lhCount).map(t => `
      <tr>
        <td><input type="checkbox" class="qc-sel" data-k="${encodeURIComponent(qcKey(t))}"${qcSel&&qcSel.has(qcKey(t))?' checked':''}></td>
        <td style="white-space:nowrap">${utcAFechaCortaHora(t.time_utc)}</td>
        <td class="lh-call">${t.callsign||''}</td>
        <td>${t.name||''}</td>
        <td>${t.country||''}</td>
        <td class="lh-mode">${t.mode||''}</td>
        <td>${t.target||''}</td>
        <td>${t.duration||''}s</td>
      </tr>`).join('');
  }
  document.getElementById('lh-meta').textContent = lhBusq ? (rows.length + ' en registro') : (Math.min(rows.length, lhCount) + ' / ' + lhUltimosDatos.length);
}

async function cargarLastHeard(){
  try{
    if(lhBusq) return;
    const d = await getJSON(EP.lastheard);
    lhUltimosDatos = d.transmissions || [];
    renderLhTabla();
  }catch(e){
    document.getElementById('lh-body').innerHTML = '<tr><td colspan="8" class="lh-empty">Sin datos</td></tr>';
    document.getElementById('lh-meta').textContent = 'sin conexión';
  }
}

/* ---------- COLA DE QSL (desde Last Heard) ---------- */
var qcSel = new Map();
var qcCola = [];
var QC_API = 'http://' + location.hostname + ':5013/api/store/qslcola';
function qcKey(t){ return [t.callsign, t.time_utc, t.target, t.mode].map(x => x || '').join('|'); }
function qcEsc(x){ return String(x == null ? '' : x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function qcMsg(t){ const m = document.getElementById('qc-msg'); m.textContent = t; setTimeout(() => { if(m.textContent === t) m.textContent = ''; }, 5000); }
function qcSelMarcar(){ document.getElementById('qc-sel-n').textContent = qcSel.size; }
function qcPintar(){
  document.getElementById('qc-n').textContent = qcCola.length;
  document.getElementById('qc-body').innerHTML = qcCola.length ? qcCola.map(q =>
    '<tr><td><button class="qsl-mini-btn" data-uid="' + encodeURIComponent(q.uid) + '" title="Quitar">✕</button></td>' +
    '<td class="lh-call">' + qcEsc(q.callsign) + '</td><td>' + qcEsc(q.time_utc) + '</td><td>' + qcEsc(q.target) +
    '</td><td>' + qcEsc(q.mode) + '</td><td>' + qcEsc(q.estado) + '</td><td>' + (q.email ? qcEsc(q.email) : '—') + ' <button class="qsl-mini-btn" data-mail="' + encodeURIComponent(q.callsign) + '" title="Editar correo">✎</button></td><td>' + (typeof waCelda === 'function' ? waCelda(q.callsign) : '') + '</td></tr>').join('')
    : '<tr><td colspan="8" class="lh-empty">Cola vacía</td></tr>';
}
async function qcCargar(){
  try{ const r = await fetch(QC_API); qcCola = await r.json(); }catch(e){ qcCola = []; }
  qcPintar();
}
async function qcPost(path, body){
  const r = await fetch(QC_API + path, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)});
  if(!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
document.getElementById('lh-body').addEventListener('change', e => {
  const c = e.target.closest('.qc-sel'); if(!c) return;
  const k = decodeURIComponent(c.dataset.k);
  if(c.checked){
    const t = lhUltimosDatos.find(x => qcKey(x) === k);
    if(t) qcSel.set(k, t); else c.checked = false;
  } else qcSel.delete(k);
  qcSelMarcar();
});
document.getElementById('qc-add').addEventListener('click', async () => {
  if(!qcSel.size){ qcMsg('Marca primero algún colega en la tabla'); return; }
  const items = [...qcSel.values()].map(t => ({uid: qcKey(t), callsign: t.callsign, time_utc: t.time_utc,
    target: t.target || '', mode: t.mode || '', name: t.name || '', country: t.country || '',
    duration: parseFloat(t.duration) || 0}));
  try{
    const r = await qcPost('', {items});
    qcSel.clear(); qcSelMarcar();
    document.querySelectorAll('.qc-sel:checked').forEach(c => c.checked = false);
    qcMsg(r.agregados + ' agregados' + (r.agregados < items.length ? ' (' + (items.length - r.agregados) + ' ya estaban)' : ''));
    qcCargar();
  }catch(e){ qcMsg('Error: ' + e.message); }
});
document.getElementById('qc-ver').addEventListener('click', () => {
  const b = document.getElementById('qc-box');
  b.style.display = b.style.display === 'none' ? '' : 'none';
});
document.getElementById('qc-body').addEventListener('click', async e => {
  const b = e.target.closest('[data-uid]'); if(!b) return;
  try{ await qcPost('/delete', {uids: [decodeURIComponent(b.dataset.uid)]}); qcCargar(); }
  catch(err){ qcMsg('Error: ' + err.message); }
});
document.getElementById('qc-vaciar').addEventListener('click', async () => {
  if(!confirm('¿Vaciar toda la cola de QSL?')) return;
  try{ await qcPost('/delete', {all: true}); qcCargar(); }
  catch(err){ qcMsg('Error: ' + err.message); }
});
function qcAdifCampo(n, v){ v = String(v == null ? '' : v); return v ? '<' + n + ':' + v.length + '>' + v + ' ' : ''; }
function qcAdifModo(m){
  const x = String(m || '').toLowerCase();
  if(x.includes('dmr')) return ['DIGITALVOICE', 'DMR'];
  if(x.includes('d-star') || x.includes('dstar')) return ['DSTAR', ''];
  if(x.includes('ysf') || x.includes('c4fm')) return ['DIGITALVOICE', 'C4FM'];
  return [String(m || '').toUpperCase(), ''];
}
document.getElementById('qc-adif').addEventListener('click', () => {
  if(!qcCola.length){ qcMsg('La cola está vacía'); return; }
  const op = ((document.getElementById('qsl-op-call') || {}).value || '@@CALL@@').trim().toUpperCase();
  let out = 'Cola QSL pcbox\n<ADIF_VER:5>3.1.4 <PROGRAMID:5>pcbox <EOH>\n\n';
  qcCola.slice().reverse().forEach(q => {
    const m = String(q.time_utc || '').match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
    const mm = qcAdifModo(q.mode);
    out += qcAdifCampo('CALL', q.callsign) + qcAdifCampo('STATION_CALLSIGN', op) +
      (m ? qcAdifCampo('QSO_DATE', m[1] + m[2] + m[3]) + qcAdifCampo('TIME_ON', m[4] + m[5] + m[6]) : '') +
      qcAdifCampo('MODE', mm[0]) + qcAdifCampo('SUBMODE', mm[1]) + qcAdifCampo('NAME', q.name) + qcAdifCampo('EMAIL', q.email) +
      qcAdifCampo('COMMENT', q.target ? 'TG ' + q.target : '') + '<EOR>\n';
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([out], {type: 'text/plain'}));
  a.download = 'cola_qsl_' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '.adi';
  a.click(); URL.revokeObjectURL(a.href);
});
qcCargar();

/* ---- QSL masivas desde la cola (ZIP sin dependencias) ---- */
var QC_CRC = (() => { const t = []; for(let n = 0; n < 256; n++){ let c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function qcCrc(u8){ let c = 0xFFFFFFFF; for(let i = 0; i < u8.length; i++) c = QC_CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function qcZip(files){
  const enc = new TextEncoder(), parts = [], central = [];
  let offset = 0;
  const now = new Date();
  const dd = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const tt = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  files.forEach(f => {
    const nm = enc.encode(f.name), crc = qcCrc(f.data), sz = f.data.length;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
    lh.setUint16(8, 0, true); lh.setUint16(10, tt, true); lh.setUint16(12, dd, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true);
    lh.setUint16(26, nm.length, true); lh.setUint16(28, 0, true);
    parts.push(new Uint8Array(lh.buffer), nm, f.data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
    ch.setUint16(10, 0, true); ch.setUint16(12, tt, true); ch.setUint16(14, dd, true);
    ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true);
    ch.setUint16(28, nm.length, true); ch.setUint32(42, offset, true);
    central.push(new Uint8Array(ch.buffer), nm);
    offset += 30 + nm.length + sz;
  });
  const csize = central.reduce((a, b) => a + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, csize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], {type: 'application/zip'});
}
document.getElementById('qc-gen').addEventListener('click', async () => {
  let lista = qcCola.filter(q => q.estado === 'pendiente');
  if(!lista.length){
    if(!qcCola.length){ qcMsg('La cola está vacía'); return; }
    if(!confirm('Todas las QSL de la cola ya fueron generadas. ¿Regenerar todas?')) return;
    lista = qcCola.slice();
  }
  const val = id => document.getElementById(id).value;
  const op = (val('qsl-op-call') || '@@CALL@@').trim().toUpperCase();
  const comunes = {freq: val('qsl-freq'), band: val('qsl-band'), rstS: val('qsl-rst-s') || '59',
                   rstR: val('qsl-rst-r') || '59', comments: val('qsl-comments')};
  qcMsg('Generando ' + lista.length + ' QSL...');
  const files = [], usados = new Set();
  try{
    for(const q of lista){
      const data = Object.assign({opCall: op, dxCall: q.callsign,
        fechaHora: String(q.time_utc || '').slice(0, 16),
        mode: (q.mode || '') + (q.target ? ' · ' + q.target : '')}, comunes);
      const off = document.createElement('canvas');
      off.width = 1920; off.height = 1080;
      qslDrawCard(off.getContext('2d'), off.width, off.height, data, qslDesign);
      const blob = await new Promise(r => off.toBlob(r, 'image/png'));
      const base = 'QSL_' + op + '_' + q.callsign.replace(/[^A-Za-z0-9]/g, '') + '_' + data.fechaHora.replace(/[: ]/g, '-');
      let n = base, i = 2;
      while(usados.has(n)) n = base + '_' + (i++);
      usados.add(n);
      files.push({name: n + '.png', data: new Uint8Array(await blob.arrayBuffer())});
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(qcZip(files));
    a.download = 'QSL_cola_' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '.zip';
    a.click(); URL.revokeObjectURL(a.href);
    await qcPost('/estado', {uids: lista.map(q => q.uid), estado: 'generada'});
    qcMsg(files.length + ' QSL generadas');
    qcCargar();
  }catch(e){ qcMsg('Error: ' + e.message); }
});

document.getElementById('qc-mail').addEventListener('click', async () => {
  const llamadas = [...new Set(qcCola.filter(q => !q.email).map(q => q.callsign))];
  if(!llamadas.length){ qcMsg('Todos los colegas de la cola ya tienen correo'); return; }
  qcMsg('Consultando QRZ (' + llamadas.length + ' indicativos, ~1 s cada uno)...');
  const emails = {}; let sin = 0, err = '';
  try{
    for(let i = 0; i < llamadas.length; i += 40){
      const r = await fetch(QZ_API + '/lookup-batch', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({calls: llamadas.slice(i, i + 40)})});
      const d = await r.json();
      Object.entries(d.results || {}).forEach(([c, x]) => {
        if(x.email) emails[c] = x.email; else { sin++; if(x.error) err = x.error; }
      });
    }
    if(Object.keys(emails).length) await qcPost('/email', {emails});
    qcMsg(Object.keys(emails).length + ' correos encontrados, ' + sin + ' sin correo público' + (err ? ' (error: ' + err + ')' : ''));
    qcCargar();
  }catch(e){ qcMsg('Error: ' + e.message); }
});
document.getElementById('qc-body').addEventListener('click', async e => {
  const b = e.target.closest('[data-mail]'); if(!b) return;
  const call = decodeURIComponent(b.dataset.mail);
  const actual = (qcCola.find(q => q.callsign === call) || {}).email || '';
  const nuevo = prompt('Correo para ' + call + ' (vacío = quitar):', actual);
  if(nuevo === null) return;
  try{ await qcPost('/email', {emails: {[call]: nuevo.trim()}}); qcCargar(); }
  catch(err){ qcMsg('Error: ' + err.message); }
});

document.getElementById('qc-enviar').addEventListener('click', async () => {
  const st = await mlCargar();
  if(!st || !st.configured){ qcMsg('Configura primero la cuenta en Configuración → Correo (Gmail)'); return; }
  const lista = qcCola.filter(q => q.email && q.estado !== 'enviada');
  const sinCorreo = qcCola.filter(q => !q.email && q.estado !== 'enviada').length;
  if(!lista.length){ qcMsg(sinCorreo ? 'Ninguna QSL pendiente tiene correo (usa "Buscar correos en QRZ")' : 'No hay QSL por enviar'); return; }
  if(!confirm('Se enviarán ' + lista.length + ' QSL desde ' + st.address + (sinCorreo ? ' (' + sinCorreo + ' sin correo se omiten)' : '') + '. ¿Continuar?')) return;
  const val = id => document.getElementById(id).value;
  const op = (val('qsl-op-call') || '@@CALL@@').trim().toUpperCase();
  const comunes = {freq: val('qsl-freq'), band: val('qsl-band'), rstS: val('qsl-rst-s') || '59',
                   rstR: val('qsl-rst-r') || '59', comments: val('qsl-comments')};
  let ok = 0, fallo = 0, ultimo = '';
  for(let i = 0; i < lista.length; i++){
    const q = lista[i];
    qcMsg('Enviando ' + (i + 1) + ' de ' + lista.length + ' (' + q.callsign + ')...');
    try{
      const data = Object.assign({opCall: op, dxCall: q.callsign,
        fechaHora: String(q.time_utc || '').slice(0, 16),
        mode: (q.mode || '') + (q.target ? ' · ' + q.target : '')}, comunes);
      const off = document.createElement('canvas');
      off.width = 1920; off.height = 1080;
      qslDrawCard(off.getContext('2d'), off.width, off.height, data, qslDesign);
      const blob = await new Promise(r => off.toBlob(r, 'image/png'));
      const b64 = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(blob); });
      const r = await fetch(ML_API + '/send', {method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({to: q.email, call: q.callsign, fecha: (String(data.fechaHora).match(/^(\d{4})-(\d{2})-(\d{2})/) || []).slice(1).reverse().join('-'),
          filename: 'QSL_' + op + '_' + q.callsign.replace(/[^A-Za-z0-9]/g, '') + '.png', png_b64: b64})});
      const d = await r.json();
      if(!r.ok) throw new Error(d.error || ('HTTP ' + r.status));
      await qcPost('/estado', {uids: [q.uid], estado: 'enviada'});
      ok++;
    }catch(e){
      fallo++; ultimo = e.message;
      if(/límite|limite|rechaz|sin configurar/i.test(ultimo)) break;
    }
  }
  qcMsg(ok + ' enviadas' + (fallo ? ', ' + fallo + ' con error (' + ultimo + ')' : ''));
  qcCargar(); mlCargar();
});

/* ---------- LAST HEARD: cantidad de filas ---------- */
var lhCount = Math.min(50, Math.max(5, parseInt(localStorage.getItem('pcbox-lh-count'), 10) || 30));
(function(){
  const inp = document.getElementById('lh-count');
  inp.value = lhCount;
  inp.addEventListener('change', () => {
    let n = parseInt(inp.value, 10);
    if(!(n >= 5)) n = 5;
    if(n > 50) n = 50;
    inp.value = n; lhCount = n;
    localStorage.setItem('pcbox-lh-count', n);
    try{ renderLhTabla(); }catch(e){}
  });
})();

cargarLastHeard();
