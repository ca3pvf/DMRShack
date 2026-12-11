/* Pieza guardia (Libro de guardia). Movida desde dashboard.html. Se inicia cuando la página terminó de cargar. */
(function(){
function iniciarGuardia(){
/* ---------- LIBRO DE GUARDIA: registro de QSO para QSL (comparte el registro del Generador QSL) ---------- */
(function(){
  const $ = id => document.getElementById(id);
  if(!$('guardia') || typeof qslSaveQsos !== 'function') return;
  const LSQ = 'pcbox-qsl-qsos', LSM = 'pcbox-gd-modo';
  const SOLO = !!window.GD_SOLO;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const BANDAS = [['70cm','70 cm','430.000'],['2m','2 m','144.000'],['6m','6 m','50.000'],['10m','10 m','28.000'],
    ['12m','12 m','24.890'],['15m','15 m','21.000'],['17m','17 m','18.068'],['20m','20 m','14.000'],
    ['30m','30 m','10.100'],['40m','40 m','7.000'],['80m','80 m','3.500'],['160m','160 m','1.800']];
  const MODOS = ['SSB','USB','LSB','CW','FM','AM','DMR','DV','C4FM','FT8','FT4','RTTY','PSK31','SSTV','PKT','VOI'];
  const utcFecha = () => new Date().toISOString().slice(0, 10);
  const utcHora = () => new Date().toISOString().slice(11, 16);
  const rstDef = m => (m === 'CW' || m === 'RTTY' || m === 'PSK31') ? '599' : '59';
  const selB = $('gd-band'), selF = $('gd-fb'), selM = $('gd-mode'), com = $('gd-com');
  let editUid = null, editIdx = -1, tMsg = null;

  BANDAS.forEach(b => {
    selB.insertAdjacentHTML('beforeend', '<option value="' + b[0] + '">' + b[1] + '</option>');
    selF.insertAdjacentHTML('beforeend', '<option value="' + b[0] + '">' + b[1] + '</option>');
  });
  MODOS.forEach(m => selM.insertAdjacentHTML('beforeend', '<option>' + m + '</option>'));
  const poner = (sel, v) => {
    if(v && !Array.from(sel.options).some(o => o.value === v)) sel.insertAdjacentHTML('beforeend', '<option>' + esc(v) + '</option>');
    sel.value = v || '';
  };

  /* ---- registro compartido ---- */
  function leer(){
    try{ const a = JSON.parse(localStorage.getItem(LSQ) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; }
  }
  function guardar(arr){
    qslQsos = arr;
    qslSaveQsos();
    try{ qslRenderTabla(); }catch(e){}
    pintar();
  }
  function avisar(t){
    $('gd-msg').textContent = t;
    clearTimeout(tMsg);
    tMsg = setTimeout(() => { $('gd-msg').textContent = ''; }, 3500);
  }
  const cuenta = () => { $('gd-cnt').textContent = com.value.length + '/150'; };

  /* ---- formulario ---- */
  function limpiar(){
    editUid = null; editIdx = -1;
    $('gd-dx').value = ''; $('gd-ini').value = ''; $('gd-fin').value = ''; com.value = ''; cuenta(); $('gd-tel').value = '';
    $('gd-fecha').value = utcFecha();
    $('gd-rs').value = rstDef(selM.value); $('gd-rr').value = rstDef(selM.value);
    $('gd-add').textContent = 'Registrar QSO';
    $('gd-cancel').style.display = 'none';
    $('gd-tit').textContent = 'Nuevo contacto';
  }
  function registrar(){
    const dx = $('gd-dx').value.trim().toUpperCase();
    if(!/^[A-Z0-9\/]{3,14}$/.test(dx)){ alert('Ingresa el indicativo del colega (3 a 14 letras o números).'); $('gd-dx').focus(); return; }
    const pwr = $('gd-pwr').value.trim().replace(',', '.');
    if(pwr && !/^\d{1,5}(\.\d+)?$/.test(pwr)){ alert('La potencia debe ser un número en watts.'); $('gd-pwr').focus(); return; }
    const tel = $('gd-tel').value.trim() ? pcboxWa.normalizar($('gd-tel').value) : '';
    if(tel === null){ alert('El WhatsApp debe tener el formato +56999998888 (signo +, prefijo del país y número, sin espacios).'); $('gd-tel').focus(); return; }
    const nuevo = {
      fechaHora: ($('gd-fecha').value || utcFecha()) + ' ' + ($('gd-ini').value || utcHora()),
      horaFin: $('gd-fin').value || utcHora(),
      opCall: ($('qsl-op-call') && $('qsl-op-call').value.trim().toUpperCase()) || '@@CALL@@',
      dxCall: dx, freq: $('gd-freq').value.trim(), band: selB.value, mode: selM.value,
      rstS: $('gd-rs').value.trim(), rstR: $('gd-rr').value.trim(), power: pwr, comments: com.value.trim().slice(0, 150), tel: tel
    };
    const arr = leer();
    let i = -1;
    if(editUid || editIdx >= 0){
      i = editUid ? arr.findIndex(q => q && q.uid === editUid) : editIdx;
      if(i >= 0 && arr[i]) arr[i] = Object.assign({}, arr[i], nuevo); else i = -1;
    }
    if(i < 0){ nuevo.fuente = 'guardia'; arr.push(nuevo); }
    if(tel) pcboxWa.guardar(dx, tel);
    guardar(arr);
    const editado = i >= 0;
    limpiar();
    avisar((editado ? 'QSO actualizado: ' : 'QSO registrado: ') + dx);
  }
  function editar(q, i){
    editUid = q.uid || null; editIdx = i;
    const p = String(q.fechaHora || '').split(' ');
    $('gd-dx').value = q.dxCall || ''; $('gd-fecha').value = p[0] || ''; $('gd-ini').value = p[1] || ''; $('gd-fin').value = q.horaFin || '';
    poner(selB, q.band); poner(selM, q.mode);
    $('gd-freq').value = q.freq || ''; $('gd-rs').value = q.rstS || ''; $('gd-rr').value = q.rstR || '';
    $('gd-pwr').value = q.power || ''; com.value = q.comments || ''; cuenta(); $('gd-tel').value = q.tel || '';
    $('gd-add').textContent = 'Guardar cambios';
    $('gd-cancel').style.display = '';
    $('gd-tit').textContent = 'Editando contacto con ' + (q.dxCall || '');
    $('gd-dx').scrollIntoView({block: 'nearest'});
  }

  selB.addEventListener('change', () => { const b = BANDAS.find(x => x[0] === selB.value); if(b) $('gd-freq').value = b[2]; });
  selM.addEventListener('change', () => {
    ['gd-rs', 'gd-rr'].forEach(id => { const e = $(id); if(['', '59', '599'].indexOf(e.value.trim()) >= 0) e.value = rstDef(selM.value); });
  });
  $('gd-dx').addEventListener('input', e => {
    const el = e.target, v = el.value.toUpperCase().replace(/[^A-Z0-9\/]/g, '');
    if(v !== el.value) el.value = v;
    if(v && !$('gd-tel').value && pcboxWa.tel(v)) $('gd-tel').value = pcboxWa.tel(v);
    if(v && editUid === null && editIdx < 0 && !$('gd-ini').value){ $('gd-fecha').value = utcFecha(); $('gd-ini').value = utcHora(); }
  });
  $('gd-dx').addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); registrar(); } });
  com.addEventListener('input', cuenta);
  $('gd-ini-now').addEventListener('click', () => { if(!$('gd-fecha').value) $('gd-fecha').value = utcFecha(); $('gd-ini').value = utcHora(); });
  $('gd-fin-now').addEventListener('click', () => { $('gd-fin').value = utcHora(); });
  $('gd-add').addEventListener('click', registrar);
  $('gd-cancel').addEventListener('click', limpiar);
  $('gd-limpiar').addEventListener('click', limpiar);
  $('gd-ir-qsl').addEventListener('click', () => setView('qsl'));

  /* ---- lista ---- */
  function pintar(){
    const todos = leer();
    $('gd-meta').textContent = todos.length + ' QSO';
    const q = $('gd-q').value.trim().toUpperCase(), fb = selF.value, n = parseInt($('gd-n').value, 10) || 20;
    let filas = todos.map((x, i) => ({x: x, i: i})).filter(o => o.x);
    if(q) filas = filas.filter(o => String(o.x.dxCall || '').toUpperCase().indexOf(q) >= 0);
    if(fb) filas = filas.filter(o => o.x.band === fb);
    filas.sort((a, b) => String(b.x.fechaHora || '').localeCompare(String(a.x.fechaHora || '')) || (b.i - a.i));
    const total = filas.length;
    filas = filas.slice(0, n);
    $('gd-body').innerHTML = filas.length ? filas.map(o => {
      const x = o.x, p = String(x.fechaHora || '').split(' '), f = (p[0] || '').split('-').reverse().join('-');
      const id = x.uid ? ' data-uid="' + esc(x.uid) + '"' : ' data-i="' + o.i + '"';
      const bt = (a, t) => '<button type="button" class="qsl-mini-btn" data-a="' + a + '"' + id + '>' + t + '</button> ';
      return '<tr><td>' + esc(f) + '</td><td class="lh-call">' + esc(x.dxCall) + '</td>' +
        '<td>' + esc(p[1] || '') + (x.horaFin ? '–' + esc(x.horaFin) : '') + '</td>' +
        '<td>' + esc(x.band) + (x.freq ? '<br>' + esc(x.freq) : '') + '</td>' +
        '<td class="lh-mode">' + esc(x.mode) + '</td><td>' + esc(x.rstS) + '/' + esc(x.rstR) + '</td>' +
        '<td>' + esc(x.power || '') + '</td>' +
        '<td title="' + esc(x.comments) + '" style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(x.comments) + '</td>' +
        '<td style="white-space:nowrap;">' + bt('qsl', 'QSL') + bt('wa', 'WhatsApp') + bt('edit', 'Editar') + bt('del', 'Borrar') + '</td></tr>';
    }).join('') : '<tr><td colspan="9" class="lh-empty">' + (todos.length ? 'Sin resultados para el filtro' : 'Sin QSOs registrados') + '</td></tr>';
    $('gd-pie').textContent = total > n ? 'Mostrando ' + n + ' de ' + total + ' QSO' : '';
  }
  $('gd-body').addEventListener('click', e => {
    const b = e.target.closest('button[data-a]');
    if(!b) return;
    const arr = leer();
    const i = b.dataset.uid ? arr.findIndex(q => q && q.uid === b.dataset.uid) : parseInt(b.dataset.i, 10);
    const q = arr[i];
    if(!q) return;
    if(b.dataset.a === 'edit') editar(q, i);
    else if(b.dataset.a === 'qsl'){ try{ qslDescargarUna(q); }catch(err){ alert('No se pudo generar la QSL: ' + err.message); } }
    else if(b.dataset.a === 'wa') pcboxWa.qso(q);
    else if(b.dataset.a === 'del'){
      if(!confirm('¿Borrar el QSO con ' + (q.dxCall || '') + ' del registro?')) return;
      arr.splice(i, 1);
      if(editUid && q.uid === editUid) limpiar();
      guardar(arr);
    }
  });
  $('gd-q').addEventListener('input', pintar);
  selF.addEventListener('change', pintar);
  $('gd-n').addEventListener('change', pintar);

  /* ---- en esta tarjeta / nueva pestaña / nueva ventana ---- */
  let modo = SOLO ? 'tarjeta' : (localStorage.getItem(LSM) || 'tarjeta');
  if(['tarjeta', 'pestana', 'ventana'].indexOf(modo) < 0) modo = 'tarjeta';
  function abrirVentana(m){
    const u = location.pathname + '?guardia=1';
    try{
      return m === 'ventana' ? window.open(u, 'pcbox-guardia', 'popup=yes,width=640,height=880,resizable=yes,scrollbars=yes')
                             : window.open(u, '_blank');
    }catch(e){ return null; }
  }
  function modoUI(){
    document.querySelectorAll('#gd-seg button').forEach(b => b.classList.toggle('on', b.dataset.m === modo));
    const fuera = modo !== 'tarjeta';
    $('gd-cuerpo').style.display = fuera ? 'none' : '';
    const av = $('gd-aviso');
    av.style.display = fuera ? '' : 'none';
    if(fuera) av.innerHTML = 'El libro de guardia está abierto en ' + (modo === 'pestana' ? 'una nueva pestaña' : 'una nueva ventana') +
      '. Los QSO se guardan en el mismo registro del Generador QSL.<br><br>' +
      '<button type="button" class="qsl-btn" data-g="abrir">Abrir de nuevo</button> <button type="button" class="qsl-btn" data-g="aqui">Usar en esta tarjeta</button>';
  }
  function elegir(m, abrir){
    if(m !== 'tarjeta' && abrir && !abrirVentana(m)){
      alert('El navegador bloqueó la nueva ' + (m === 'pestana' ? 'pestaña' : 'ventana') + '. Permite las ventanas emergentes para este sitio.');
      m = 'tarjeta';
    }
    modo = m;
    localStorage.setItem(LSM, m);
    modoUI();
  }
  $('gd-seg').addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if(b) elegir(b.dataset.m, true); });
  $('gd-aviso').addEventListener('click', e => {
    const b = e.target.closest('button[data-g]');
    if(!b) return;
    if(b.dataset.g === 'aqui') elegir('tarjeta', false); else elegir(modo, true);
  });

  /* ---- cambios hechos desde otra pestaña o ventana ---- */
  window.addEventListener('storage', e => {
    if(e.storageArea !== window.localStorage || e.key !== LSQ) return;
    try{ qslQsos = JSON.parse(e.newValue || '[]'); }catch(err){ return; }
    try{ qslRenderTabla(); }catch(err){}
    pintar();
  });

  limpiar(); modoUI(); pintar();
  if(SOLO){
    document.title = 'Libro de guardia';
    $('gd-ir-qsl').style.display = 'none';
    try{
      cardsCerradas = Object.keys(CARD_NOMBRES).filter(k => k !== 'guardia');
      setView('guardia');
    }catch(e){}
  }
})();
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciarGuardia); else iniciarGuardia();
})();
