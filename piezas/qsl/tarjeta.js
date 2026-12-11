/* Pieza qsl (Generador QSL). Movida desde dashboard.html: sus declaraciones de nivel superior son 'var'
   para quedar globales, porque Last Heard, la cola QSL, el Libro de guardia y Mail las usan (qslDrawCard,
   qslDesign, qslQsos, qslSaveQsos, qslRenderTabla, qslDescargarUna). */
/* ============================================================
   GENERADOR DE QSL
   Inspirado en https://qsl.net/ce4jwi/QSO_logger.html: diseño de
   QSL personalizable (colores + imagen de fondo opcional + cuadro
   de datos arrastrable), registro de contactos con generación de
   imagen PNG por QSO, import/export ADIF. Todo local (localStorage),
   sin backend — cada QSO se descarga como imagen al agregarlo.
   ============================================================ */
var QSL_LS = { design: 'pcbox-qsl-design', bg: 'pcbox-qsl-bg', qsos: 'pcbox-qsl-qsos' };
var qslDefaults = {
  colorText:'#566573', colorBox:'#154360', colorTitle:'#ffffff', colorBoxBg:'#ffffff', boxTransp:0,
  showComments:true, boxX:15, boxY:420, boxW:380, estilo:2,
};
var qslDesign = Object.assign({}, qslDefaults, JSON.parse(localStorage.getItem(QSL_LS.design) || 'null') || {});
if(qslDesign.estilo !== 2){
  qslDesign.estilo = 2;
  qslDesign.colorText = qslDefaults.colorText; qslDesign.colorBox = qslDefaults.colorBox;
  qslDesign.colorTitle = qslDefaults.colorTitle; qslDesign.colorBoxBg = qslDefaults.colorBoxBg;
  localStorage.setItem(QSL_LS.design, JSON.stringify(qslDesign));
}
var qslBgImage = null;
var qslQsos = JSON.parse(localStorage.getItem(QSL_LS.qsos) || '[]');
var qslEditIndex = null;

function qslSaveDesign(){ localStorage.setItem(QSL_LS.design, JSON.stringify(qslDesign)); }
function qslSaveQsos(){
  qslQsos.forEach(q => { if(q && !q.uid) q.uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); });
  localStorage.setItem(QSL_LS.qsos, JSON.stringify(qslQsos));
}

(function qslLoadSavedBg(){
  const saved = localStorage.getItem(QSL_LS.bg);
  if(saved){
    const img = new Image();
    img.onload = () => { qslBgImage = img; qslRenderCanvas(); };
    img.src = saved;
  }
})();

var qslColorText = document.getElementById('qsl-color-text');
var qslColorBox = document.getElementById('qsl-color-box');
var qslColorTitle = document.getElementById('qsl-color-title');
var qslColorBoxBg = document.getElementById('qsl-color-boxbg');
var qslShowComments = document.getElementById('qsl-show-comments');
qslColorText.value = qslDesign.colorText;
qslColorBox.value = qslDesign.colorBox;
qslColorTitle.value = qslDesign.colorTitle;
qslColorBoxBg.value = qslDesign.colorBoxBg;
qslShowComments.checked = qslDesign.showComments;
var qslBoxTransp = document.getElementById('qsl-box-transp');
var qslBoxTranspVal = document.getElementById('qsl-box-transp-val');
qslBoxTransp.value = qslDesign.boxTransp || 0;
qslBoxTranspVal.textContent = (qslDesign.boxTransp || 0) + '%';
qslBoxTransp.addEventListener('input', () => {
  qslDesign.boxTransp = parseInt(qslBoxTransp.value, 10) || 0;
  qslBoxTranspVal.textContent = qslDesign.boxTransp + '%';
  qslSaveDesign();
  qslRenderCanvas();
});

[qslColorText, qslColorBox, qslColorTitle, qslColorBoxBg].forEach(inp => {
  inp.addEventListener('input', () => {
    qslDesign.colorText = qslColorText.value;
    qslDesign.colorBox = qslColorBox.value;
    qslDesign.colorTitle = qslColorTitle.value;
    qslDesign.colorBoxBg = qslColorBoxBg.value;
    qslSaveDesign();
    qslRenderCanvas();
  });
});
qslShowComments.addEventListener('change', () => {
  qslDesign.showComments = qslShowComments.checked;
  qslSaveDesign();
  qslRenderCanvas();
});

document.getElementById('qsl-bg-input').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      qslBgImage = img;
      localStorage.setItem(QSL_LS.bg, ev.target.result);
      qslRenderCanvas();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});
document.getElementById('qsl-clear-bg').addEventListener('click', () => {
  qslBgImage = null;
  localStorage.removeItem(QSL_LS.bg);
  document.getElementById('qsl-bg-input').value = '';
  qslRenderCanvas();
});
document.getElementById('qsl-reset-pos').addEventListener('click', () => {
  qslDesign.boxX = qslDefaults.boxX;
  qslDesign.boxY = qslDefaults.boxY;
  qslSaveDesign();
  qslRenderCanvas();
});

var qslAutoUtc = document.getElementById('qsl-auto-utc');
var qslManualDT = document.getElementById('qsl-manual-datetime');
qslAutoUtc.addEventListener('change', () => {
  qslManualDT.style.display = qslAutoUtc.checked ? 'none' : 'flex';
});

function qslCurrentFormData(){
  let fechaHora;
  if(qslAutoUtc.checked){
    const now = new Date();
    const p = n => String(n).padStart(2,'0');
    fechaHora = `${now.getUTCFullYear()}-${p(now.getUTCMonth()+1)}-${p(now.getUTCDate())} ${p(now.getUTCHours())}:${p(now.getUTCMinutes())}`;
  } else {
    const d = document.getElementById('qsl-date').value;
    const t = document.getElementById('qsl-time').value;
    fechaHora = (d && t) ? `${d} ${t}` : '';
  }
  return {
    fechaHora,
    opCall: document.getElementById('qsl-op-call').value.trim().toUpperCase(),
    dxCall: document.getElementById('qsl-dx-call').value.trim().toUpperCase(),
    freq: document.getElementById('qsl-freq').value.trim(),
    band: document.getElementById('qsl-band').value,
    mode: document.getElementById('qsl-mode').value,
    rstS: document.getElementById('qsl-rst-s').value.trim(),
    rstR: document.getElementById('qsl-rst-r').value.trim(),
    comments: document.getElementById('qsl-comments').value.trim(),
  };
}
function qslPreviewData(){
  const d = qslCurrentFormData();
  if(d.dxCall) return d;
  return {
    fechaHora: d.fechaHora || '2026-09-23 20:00', opCall: d.opCall || '@@CALL@@', dxCall: 'CE4XYZ',
    freq: d.freq || '146.520', band: d.band || '2m', mode: d.mode || 'FM',
    rstS: d.rstS || '59', rstR: d.rstR || '59', comments: d.comments || 'Gracias por el contacto — 73!',
  };
}

/* ---- Canvas: dibujo del QSL (reutilizable a cualquier resolución) ---- */
var qslCanvas = document.getElementById('qsl-canvas');
var qslCtx = qslCanvas.getContext('2d');

function qslRR(ctx, x, y, w, h, r){
  r = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+r, y);
  ctx.arcTo(x+w, y, x+w, y+h, r);
  ctx.arcTo(x+w, y+h, x, y+h, r);
  ctx.arcTo(x, y+h, x, y, r);
  ctx.arcTo(x, y, x+w, y, r);
  ctx.closePath();
}
function qslFmtFecha(fh){
  const m = String(fh || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}:\d{2}))?/);
  return m ? [m[3] + '-' + m[2] + '-' + m[1], m[4] || ''] : [String(fh || ''), ''];
}
function qslDrawCard(ctx, w, h, data, design){
  ctx.clearRect(0,0,w,h);
  if(qslBgImage){
    ctx.drawImage(qslBgImage, 0, 0, w, h);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0,0,w,h);
  }
  const s = w / qslCanvas.width;
  const X = design.boxX * s, Y = design.boxY * s, W = design.boxW * s;
  const gap = 4*s, rad = 5*s, h1 = 28*s, hH = 22*s, hV = 24*s, hC = 26*s;
  const alpha = 1 - Math.min(100, Math.max(0, Number(design.boxTransp) || 0)) / 100;
  const fnt = (px, bold) => (bold ? 'bold ' : '') + Math.round(px*s) + 'px sans-serif';
  const fit = (t, mw) => {
    t = String(t == null ? '' : t);
    if(ctx.measureText(t).width <= mw) return t;
    while(t.length > 1 && ctx.measureText(t + '…').width > mw) t = t.slice(0, -1);
    return t + '…';
  };
  const [fecha, hora] = qslFmtFecha(data.fechaHora);
  const rst = (data.rstS && data.rstR && data.rstS !== data.rstR) ? data.rstS + '/' + data.rstR : (data.rstS || data.rstR || '');
  ctx.textBaseline = 'middle';

  let y = Y;
  const pw1 = W*0.25, vw1 = W*0.27, pw2 = W*0.24, vw2 = W - pw1 - vw1 - pw2;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = design.colorBoxBg; qslRR(ctx, X, y, W, h1, rad); ctx.fill();
  ctx.fillStyle = design.colorBox;
  qslRR(ctx, X, y, pw1, h1, rad); ctx.fill();
  qslRR(ctx, X + pw1 + vw1, y, pw2, h1, rad); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.font = fnt(12, true);
  ctx.fillStyle = design.colorTitle;
  ctx.fillText('OPERADOR', X + pw1/2, y + h1/2 + 0.5*s);
  ctx.fillText('QSO CON', X + pw1 + vw1 + pw2/2, y + h1/2 + 0.5*s);
  ctx.font = fnt(13, true);
  ctx.fillStyle = design.colorText;
  ctx.fillText(fit(data.opCall, vw1 - 8*s), X + pw1 + vw1/2, y + h1/2 + 0.5*s);
  ctx.fillText(fit(data.dxCall, vw2 - 8*s), X + pw1 + vw1 + pw2 + vw2/2, y + h1/2 + 0.5*s);

  y += h1 + gap;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = design.colorBoxBg; qslRR(ctx, X, y, W, hH + hV, rad); ctx.fill();
  ctx.save();
  qslRR(ctx, X, y, W, hH + hV, rad); ctx.clip();
  ctx.fillStyle = design.colorBox; ctx.fillRect(X, y, W, hH);
  ctx.restore();
  ctx.globalAlpha = 1;
  const pesos = [1.75, 0.95, 1.0, 0.95, 1.65, 0.8], tot = pesos.reduce((a, b) => a + b, 0);
  const cab = ['FECHA', 'UTC', 'BANDA', 'MODO', 'FRECUENCIA', 'RST'];
  const val = [fecha, hora, data.band, data.mode, data.freq, rst];
  let cx = X;
  for(let i = 0; i < 6; i++){
    const cw = W * pesos[i] / tot, mid = cx + cw/2;
    ctx.font = fnt(11, true); ctx.fillStyle = design.colorTitle;
    ctx.fillText(fit(cab[i], cw - 4*s), mid, y + hH/2 + 0.5*s);
    ctx.font = fnt(12, true); ctx.fillStyle = design.colorText;
    ctx.fillText(fit(val[i], cw - 4*s), mid, y + hH + hV/2 + 0.5*s);
    cx += cw;
  }
  y += hH + hV;

  if(design.showComments && data.comments){
    y += gap;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = design.colorBoxBg; qslRR(ctx, X, y, W, hC, rad); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
    ctx.font = fnt(12, false); ctx.fillStyle = design.colorText;
    ctx.fillText(fit(data.comments, W - 20*s), X + 10*s, y + hC/2 + 0.5*s);
    y += hC;
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  return {boxX: X, boxY: Y, boxW: W, boxH: y - Y};
}
var qslLastBoxRect = null;
function qslRenderCanvas(){
  qslLastBoxRect = qslDrawCard(qslCtx, qslCanvas.width, qslCanvas.height, qslPreviewData(), qslDesign);
}
['qsl-op-call','qsl-dx-call','qsl-freq','qsl-band','qsl-mode','qsl-rst-s','qsl-rst-r','qsl-comments','qsl-date','qsl-time']
  .forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('input', qslRenderCanvas);
    el.addEventListener('change', qslRenderCanvas);
  });

/* ---- Arrastrar el cuadro de datos sobre la vista previa ---- */
var qslDragging = false, qslDragOffX = 0, qslDragOffY = 0;
qslCanvas.addEventListener('mousedown', (e) => {
  if(!qslLastBoxRect) return;
  const rect = qslCanvas.getBoundingClientRect();
  const scaleX = qslCanvas.width / rect.width, scaleY = qslCanvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX, my = (e.clientY - rect.top) * scaleY;
  const {boxX, boxY, boxW, boxH} = qslLastBoxRect;
  if(mx >= boxX && mx <= boxX+boxW && my >= boxY && my <= boxY+boxH){
    qslDragging = true;
    qslDragOffX = mx - qslDesign.boxX;
    qslDragOffY = my - qslDesign.boxY;
    qslCanvas.style.cursor = 'grabbing';
  }
});
window.addEventListener('mousemove', (e) => {
  if(!qslDragging) return;
  const rect = qslCanvas.getBoundingClientRect();
  const scaleX = qslCanvas.width / rect.width, scaleY = qslCanvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX, my = (e.clientY - rect.top) * scaleY;
  qslDesign.boxX = Math.max(0, Math.min(qslCanvas.width - qslDesign.boxW, mx - qslDragOffX));
  qslDesign.boxY = Math.max(0, Math.min(qslCanvas.height - 40, my - qslDragOffY));
  qslRenderCanvas();
});
window.addEventListener('mouseup', () => {
  if(qslDragging){ qslDragging = false; qslCanvas.style.cursor = 'default'; qslSaveDesign(); }
});

/* ---- Tabla de QSOs registrados ---- */
function qslRenderTabla(){
  const body = document.getElementById('qsl-body');
  document.getElementById('qsl-count').textContent = qslQsos.length;
  document.getElementById('qsl-count-meta').textContent = qslQsos.length + ' QSOs';
  if(!qslQsos.length){
    body.innerHTML = '<tr><td colspan="8" class="lh-empty">Sin QSOs registrados</td></tr>';
    return;
  }
  body.innerHTML = qslQsos.map((q, i) => `
    <tr>
      <td>${q.fechaHora}</td>
      <td class="lh-call">${q.opCall}</td>
      <td class="lh-call">${q.dxCall}</td>
      <td class="lh-mode">${q.mode}</td>
      <td>${q.band}</td>
      <td>${q.freq}</td>
      <td>${q.rstS}/${q.rstR}</td>
      <td>
        <button class="qsl-mini-btn" data-action="qsl" data-i="${i}">QSL</button>
        <button class="qsl-mini-btn" data-action="edit" data-i="${i}">Editar</button>
        <button class="qsl-mini-btn" data-action="del" data-i="${i}">Borrar</button>
      </td>
    </tr>`).join('');
  body.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.i);
      const accion = btn.dataset.action;
      if(accion === 'qsl') qslDescargarUna(qslQsos[i]);
      else if(accion === 'edit') qslCargarEnFormulario(i);
      else if(accion === 'del'){ qslQsos.splice(i,1); qslSaveQsos(); qslRenderTabla(); }
    });
  });
}
function qslCargarEnFormulario(i){
  const q = qslQsos[i];
  qslEditIndex = i;
  qslAutoUtc.checked = false;
  qslManualDT.style.display = 'flex';
  const [fecha, hora] = (q.fechaHora || '').split(' ');
  document.getElementById('qsl-date').value = fecha || '';
  document.getElementById('qsl-time').value = hora || '';
  document.getElementById('qsl-op-call').value = q.opCall;
  document.getElementById('qsl-dx-call').value = q.dxCall;
  document.getElementById('qsl-freq').value = q.freq;
  document.getElementById('qsl-band').value = q.band;
  document.getElementById('qsl-mode').value = q.mode;
  document.getElementById('qsl-rst-s').value = q.rstS;
  document.getElementById('qsl-rst-r').value = q.rstR;
  document.getElementById('qsl-comments').value = q.comments;
  document.getElementById('qsl-add').textContent = 'Guardar cambios';
  qslRenderCanvas();
}
function qslLimpiarFormulario(){
  qslEditIndex = null;
  document.getElementById('qsl-dx-call').value = '';
  document.getElementById('qsl-freq').value = '';
  document.getElementById('qsl-band').value = '';
  document.getElementById('qsl-mode').value = '';
  document.getElementById('qsl-rst-s').value = '';
  document.getElementById('qsl-rst-r').value = '';
  document.getElementById('qsl-comments').value = '';
  qslAutoUtc.checked = true;
  qslManualDT.style.display = 'none';
  document.getElementById('qsl-add').textContent = 'Agregar QSO y generar QSL';
  qslRenderCanvas();
}
document.getElementById('qsl-clear-form').addEventListener('click', qslLimpiarFormulario);

function qslDescargarCanvasComoImagen(data, nombreArchivo){
  const off = document.createElement('canvas');
  off.width = 1920; off.height = 1080;
  const octx = off.getContext('2d');
  qslDrawCard(octx, off.width, off.height, data, qslDesign);
  off.toBlob(function(blob){
    if(!blob){ alert('No se pudo generar la imagen de la QSL.'); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreArchivo;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 180000);
    const t = document.createElement('div');
    t.textContent = 'QSL generada: ' + nombreArchivo + ' (' + Math.round(blob.size / 1024) + ' KB) ';
    const l = document.createElement('a');
    l.href = url; l.target = '_blank'; l.rel = 'noopener'; l.textContent = '[Abrir imagen]';
    l.style.cssText = 'color:#7dffb0;text-decoration:underline;margin-left:8px';
    t.appendChild(l);
    t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#0b3d1f;color:#fff;border:1px solid #2ecc71;border-radius:8px;padding:10px 16px;font:13px sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.5)';
    document.body.appendChild(t);
    setTimeout(function(){ t.remove(); }, 10000);
  }, 'image/png');
}
function qslToast(txt, ms){
  const t = document.createElement('div');
  t.textContent = txt;
  t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#0b3d1f;color:#fff;border:1px solid #2ecc71;border-radius:8px;padding:10px 16px;font:13px sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.5)';
  document.body.appendChild(t);
  setTimeout(function(){ t.remove(); }, ms || 6000);
}
/* La QSL se dibuja en el servidor (puerto 5017) y llega como descarga normal del navegador.
   Si el servicio no responde, se usa el dibujo en el navegador como respaldo. */
function qslDescargarUna(q){
  const nombre = `QSL_${q.opCall}_${q.dxCall}_${(q.fechaHora||'').replace(/[: ]/g,'-')}.png`;
  const base = 'http://' + location.hostname + ':5017';
  const p = new URLSearchParams({call:q.dxCall||'', op:q.opCall||'', fecha:q.fechaHora||'', freq:q.freq||'', band:q.band||'', mode:q.mode||'', rst_s:q.rstS||'', rst_r:q.rstR||'', comments:q.comments||''});
  const f = document.createElement('iframe');
  f.style.display = 'none';
  f.src = base + '/api/qsl/descargar?' + p.toString();
  document.body.appendChild(f);
  setTimeout(function(){ f.remove(); }, 180000);
  qslToast('Preparando la QSL de ' + (q.dxCall || '') + ' en el servidor... la descarga empieza en unos segundos', 8000);
  fetch(base + '/api/mail/status', {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('sin servicio'); }).catch(function(){
    f.remove();
    qslDescargarCanvasComoImagen(q, nombre);
  });
}

document.getElementById('qsl-add').addEventListener('click', () => {
  const data = qslCurrentFormData();
  if(!data.dxCall){ alert('Ingresa el indicativo del colega.'); return; }
  if(qslEditIndex !== null){ data.uid = qslQsos[qslEditIndex].uid; qslQsos[qslEditIndex] = data; }
  else qslQsos.push(data);
  qslSaveQsos();
  qslRenderTabla();
  qslDescargarUna(data);
  qslLimpiarFormulario();
});
document.getElementById('qsl-download-all').addEventListener('click', () => {
  if(!qslQsos.length){ alert('No hay QSOs cargados.'); return; }
  // Descarga secuencial: el navegador puede pedir permiso para descargas múltiples
  qslQsos.forEach((q, i) => setTimeout(() => qslDescargarUna(q), i * 400));
});
document.getElementById('qsl-clear-log').addEventListener('click', () => {
  if(!confirm('¿Borrar todos los QSOs cargados? Esta acción no se puede deshacer.')) return;
  qslQsos = [];
  qslSaveQsos();
  qslRenderTabla();
});

/* ---- ADIF: export/import ---- */
function qslQsoToAdifRecord(q){
  const campo = (nombre, valor) => { valor = valor || ''; return `<${nombre}:${valor.length}>${valor}`; };
  const [fecha, hora] = (q.fechaHora || '').split(' ');
  const fechaAdif = (fecha || '').replace(/-/g,'');
  const horaAdif = (hora || '').replace(':','') + '00';
  let linea = '';
  linea += campo('CALL', q.dxCall);
  linea += campo('STATION_CALLSIGN', q.opCall);
  linea += campo('QSO_DATE', fechaAdif);
  linea += campo('TIME_ON', horaAdif);
  linea += campo('FREQ', q.freq);
  linea += campo('BAND', q.band);
  linea += campo('MODE', q.mode);
  linea += campo('RST_SENT', q.rstS);
  linea += campo('RST_RCVD', q.rstR);
  if(q.horaFin) linea += campo('TIME_OFF', String(q.horaFin).replace(':', '') + '00');
  if(q.power) linea += campo('TX_PWR', String(q.power));
  if(q.comments) linea += campo('COMMENT', q.comments);
  linea += '<eor>';
  return linea;
}
document.getElementById('qsl-download-adif').addEventListener('click', () => {
  if(!qslQsos.length){ alert('No hay QSOs cargados.'); return; }
  const header = `ADIF Export — pcbox\n<adif_ver:5>3.1.4\n<programid:5>pcbox\n<eoh>\n`;
  const cuerpo = qslQsos.map(qslQsoToAdifRecord).join('\n');
  const blob = new Blob([header + cuerpo], {type:'text/plain'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `pcbox_qsos_${new Date().toISOString().slice(0,10)}.adi`;
  a.click();
});
function qslParseAdif(texto){
  const eohMatch = texto.match(/<eoh>/i);
  const cuerpo = eohMatch ? texto.slice(eohMatch.index + eohMatch[0].length) : texto;
  const registros = cuerpo.split(/<eor>/i).map(r => r.trim()).filter(Boolean);
  const campoRe = /<([a-zA-Z_]+):(\d+)(?::[a-zA-Z])?>/g;
  const nuevos = [];
  registros.forEach(registro => {
    const campos = {};
    [...registro.matchAll(campoRe)].forEach(match => {
      const nombre = match[1].toUpperCase();
      const len = parseInt(match[2]);
      const inicio = match.index + match[0].length;
      campos[nombre] = registro.substr(inicio, len);
    });
    if(!campos.CALL) return;
    const fecha = campos.QSO_DATE ? `${campos.QSO_DATE.slice(0,4)}-${campos.QSO_DATE.slice(4,6)}-${campos.QSO_DATE.slice(6,8)}` : '';
    const hora = campos.TIME_ON ? `${campos.TIME_ON.slice(0,2)}:${campos.TIME_ON.slice(2,4)}` : '';
    nuevos.push({
      fechaHora: (fecha && hora) ? `${fecha} ${hora}` : (fecha || ''),
      opCall: (campos.STATION_CALLSIGN || document.getElementById('qsl-op-call').value || '').toUpperCase(),
      dxCall: (campos.CALL || '').toUpperCase(),
      freq: campos.FREQ || '', band: campos.BAND || '', mode: campos.MODE || '',
      rstS: campos.RST_SENT || '', rstR: campos.RST_RCVD || '', comments: campos.COMMENT || '',
    });
  });
  return nuevos;
}
document.getElementById('qsl-adif-input').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const nuevos = qslParseAdif(ev.target.result);
    if(!nuevos.length){ alert('No se encontraron QSOs válidos en el archivo ADIF.'); return; }
    qslQsos = qslQsos.concat(nuevos);
    qslSaveQsos();
    qslRenderTabla();
    alert(`Se importaron ${nuevos.length} QSO(s).`);
  };
  reader.readAsText(file);
  e.target.value = '';
});

qslRenderTabla();
qslRenderCanvas();
