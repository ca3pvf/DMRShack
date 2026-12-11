/* DMRShack · pieza RadioID: ficha del colega (RadioID), busqueda manual, historial, QSL, APRS y ubicacion aprox. Servicio: servicio.py */
/* ---------- RADIOID: ficha del indicativo ---------- */
(() => {
  const el = id => document.getElementById(id);
  let autoLast = null;
  let ridTimer = null;
  function limpiarRadioId(){
    el('rid-id').textContent = '--';
    el('rid-call').textContent = '--';
    ['rid-name','rid-city','rid-state','rid-country'].forEach(i => el(i).textContent = '');
    el('rid-last').textContent = '--';
    el('rid-tg').textContent = '--';
    el('rid-extra').style.display = 'none';
    el('rid-estado').textContent = 'Clic en un indicativo';
  }
  function armarOcultar(){
    clearTimeout(ridTimer);
    if(window.RID_MANUAL) return;
    const seg = parseInt(localStorage.getItem('rid_timeout') ?? '10');
    if(seg > 0) ridTimer = setTimeout(limpiarRadioId, seg * 1000);
  }
  const ridInp = document.getElementById('rid-cfg-timeout');
  if(ridInp){
    ridInp.value = localStorage.getItem('rid_timeout') ?? '10';
    ridInp.addEventListener('change', () => {
      const v = Math.max(0, parseInt(ridInp.value) || 0);
      ridInp.value = v;
      localStorage.setItem('rid_timeout', v);
    });
  }
  const st = document.createElement('style');
  st.textContent = '#lh-body td.lh-call{cursor:pointer;text-decoration:underline dotted}';
  document.head.appendChild(st);

  // ---- bloques extra: otros IDs, historial propio, QSL, APRS cercano y enlaces ----
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let ridSeq = 0, ridCache = {t: 0, qsos: [], cola: []}, ridTx = null;
  const dur = s => { s = Math.round(s || 0); const m = Math.floor(s / 60); return m ? m + ' min ' + (s % 60) + ' s' : s + ' s'; };
  async function ridDatos(){
    if(Date.now() - ridCache.t > 30000){
      const base = 'http://' + location.hostname + ':5013/api/store/';
      const r = await Promise.all([getJSON(base + 'qsos').catch(() => []), getJSON(base + 'qslcola').catch(() => [])]);
      ridCache = {t: Date.now(), qsos: Array.isArray(r[0]) ? r[0] : [], cola: Array.isArray(r[1]) ? r[1] : []};
    }
    return ridCache;
  }
  const OPC0 = {ids: 1, hist: 1, qsl: 1, aprs: 1, geo: 1, links: 1};
  function ridOpc(){ try{ return Object.assign({}, OPC0, JSON.parse(localStorage.getItem('pcbox-rid-mostrar') || '{}')); }catch(e){ return Object.assign({}, OPC0); } }
  Object.keys(OPC0).forEach(k => {
    const c = document.getElementById('rid-op-' + k);
    if(!c) return;
    c.checked = !!ridOpc()[k];
    c.addEventListener('change', () => { const o = ridOpc(); o[k] = c.checked ? 1 : 0; localStorage.setItem('pcbox-rid-mostrar', JSON.stringify(o)); });
  });
  const geoCache = {}, rad = x => x * Math.PI / 180, PUNTOS = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSO','SO','OSO','O','ONO','NO','NNO'];
  function locator(lat, lon){
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWX', a = 'abcdefghijklmnopqrstuvwx';
    lon += 180; lat += 90;
    return A[Math.floor(lon / 20)] + A[Math.floor(lat / 10)] + Math.floor((lon % 20) / 2) + Math.floor(lat % 10) + a[Math.floor((lon % 2) * 12)] + a[Math.floor((lat % 1) * 24)];
  }
  async function ridGeo(d, seq){
    const box = el('rid-geo'); box.innerHTML = '';
    if(!ridOpc().geo || !d.city) return;
    const clave = [d.city, d.state, d.country].join('|');
    let g = geoCache[clave];
    if(g === undefined){
      try{
        const r = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(d.city) + '&count=10&language=es')).json();
        const rs = (r.results || []).filter(x => String(x.country || '').toLowerCase() === String(d.country || '').toLowerCase());
        g = rs.find(x => d.state && String(x.admin1 || '').toLowerCase().includes(String(d.state).toLowerCase())) || rs[0] || null;
      }catch(e){ g = null; }
      geoCache[clave] = g;
    }
    if(!g || seq !== ridSeq) return;
    let o = null; try{ o = JSON.parse(localStorage.getItem('pcbox-sys-wx-loc') || 'null'); }catch(e){}
    const mlat = o && isFinite(o.lat) ? +o.lat : (typeof LAT !== 'undefined' ? LAT : 0), mlon = o && isFinite(o.lon) ? +o.lon : (typeof LON !== 'undefined' ? LON : 0);
    const dl = rad(g.longitude - mlon), p1 = rad(mlat), p2 = rad(g.latitude);
    const dist = 6371 * 2 * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2));
    const rumbo = (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) * 180 / Math.PI + 360) % 360;
    let hora = '';
    try{ hora = new Date().toLocaleTimeString('es-CL', {timeZone: g.timezone, hour: '2-digit', minute: '2-digit'}); }catch(e){}
    box.innerHTML = '<div style="margin-top:6px"><b>Ubicación aprox.:</b> ' + esc(g.name) + ' · ' + Math.round(dist).toLocaleString('es-CL') + ' km · rumbo ' +
      Math.round(rumbo) + '° ' + PUNTOS[Math.round(rumbo / 22.5) % 16] + (hora ? ' · hora allá ' + hora : '') + ' · locator ' + locator(g.latitude, g.longitude) + '</div>';
  }
  async function ridExtras(d){
    const call = String(d.callsign || '').toUpperCase().split('-')[0].split('/')[0];
    const box = el('rid-extra'), seq = ++ridSeq, op = ridOpc();
    if(!call){ box.style.display = 'none'; return; }
    box.style.display = '';
    let h = '';
    if(op.ids && (d.otros_ids || []).length) h += '<div><b>Otros IDs:</b> ' + d.otros_ids.map(esc).join(', ') + '</div>';
    if(op.ids && d.remarks) h += '<div><b>Observaciones:</b> ' + esc(d.remarks) + '</div>';
    el('rid-ids').innerHTML = h;
    el('rid-links').innerHTML = !op.links ? '' : '<div style="margin-top:6px"><b>Ver en:</b> ' + [
      ['QRZ', 'https://www.qrz.com/db/' + call], ['HamQTH', 'https://www.hamqth.com/' + call],
      ['aprs.fi', 'https://aprs.fi/#!call=a%2F' + call], ['RadioID', 'https://radioid.net/database/view?callsign=' + call]
    ].map(x => '<a href="' + x[1] + '" target="_blank" rel="noopener noreferrer">' + x[0] + '</a>').join(' · ') + '</div>';
    ridGeo(d, seq);
    el('rid-hist').innerHTML = '<div style="opacity:.7">Cargando historial…</div>';
    el('rid-aprs').innerHTML = '';
    const u = (puerto, ruta) => 'http://' + location.hostname + ':' + puerto + ruta;
    const r = await Promise.all([
      getJSON(u(5011, '/api/lastheard/search?q=' + encodeURIComponent(call) + '&limit=300')).catch(() => null),
      ridDatos(),
      getJSON(EP.aprs + '/stations?limit=50&q=' + encodeURIComponent(call)).catch(() => null)]);
    if(seq !== ridSeq) return;
    const lh = r[0], datos = r[1], ap = r[2];
    let t = '';
    ridTx = lh && lh.transmissions && lh.transmissions[0] ? lh.transmissions[0] : null;
    if(!op.hist){ }else if(lh && lh.count){
      const hoyStr = new Date().toDateString();
      const hoy = (lh.transmissions || []).filter(x => new Date(String(x.time_utc).replace(' ', 'T') + 'Z').toDateString() === hoyStr).length;
      t += '<div><b>Escuchado:</b> hoy ' + hoy + ' · total ' + lh.count + ' · ' + dur(lh.segundos) + ' al aire</div>' +
        '<div style="opacity:.8">Primera ' + utcAFechaHoraLocal(lh.primero) + ' · última ' + utcAFechaHoraLocal(lh.ultimo) + '</div>';
    }else{
      t += '<div style="opacity:.7">Sin transmisiones suyas en tu historial.</div>';
    }
    const mis = datos.qsos.filter(x => String(x.dxCall || '').toUpperCase().split('/')[0] === call);
    if(op.qsl) t += '<div><b>QSOs contigo:</b> ' + (mis.length ? mis.length + ' · último ' + esc(mis[mis.length - 1].fechaHora) : 'ninguno registrado') + '</div>';
    const cc = datos.cola.filter(x => String(x.callsign || '').toUpperCase() === call);
    if(op.qsl && cc.length) t += '<div><b>Cola QSL:</b> ' + esc(cc[0].estado) + (cc[0].email ? ' · con correo' : ' · sin correo') + '</div>';
    if(op.qsl) t += '<div style="margin-top:6px"><button type="button" class="lh-chip" data-ridadd="1" data-requiere-pieza="qsl"' + (ridTx ? '' : ' disabled') + '>Agregar a cola QSL</button> <span id="rid-add-msg" style="opacity:.8"></span></div>';
    el('rid-hist').innerHTML = t;
    if(op.aprs && Array.isArray(ap) && ap.length){
      el('rid-aprs').innerHTML = '<div style="margin-top:6px"><b>Visto en APRS:</b> ' + ap.slice(0, 3).map(e => {
        const url = typeof aprsUrlMapa === 'function' ? aprsUrlMapa(e) : 'https://aprs.fi/#!call=a%2F' + encodeURIComponent(e.call);
        return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + esc(e.call) + '</a> ' + Math.round(e.dist_km) + ' km · hace ' + Math.max(1, Math.round(e.hace_s / 60)) + ' min';
      }).join(' · ') + '</div>';
    }
  }
  el('rid-extra').addEventListener('click', async e => {
    if(!e.target.dataset.ridadd || !ridTx) return;
    const t = ridTx, msg = el('rid-add-msg');
    armarOcultar();
    try{
      const r = await qcPost('', {items: [{uid: qcKey(t), callsign: t.callsign, time_utc: t.time_utc, target: t.target || '',
        mode: t.mode || '', name: t.name || '', country: t.country || '', duration: parseFloat(t.duration) || 0}]});
      msg.textContent = r.agregados ? 'Agregada a la cola' : 'Ya estaba en la cola';
      ridCache.t = 0; qcCargar();
    }catch(err){ msg.textContent = 'Error: ' + err.message; }
  });

  async function cargarRadioId(q){
    if(cerrada('radioid')) return;
    el('rid-estado').textContent = 'Consultando ' + q + '...';
    el('rid-call').textContent = q;
    armarOcultar();
    try{
      const d = await getJSON(EP.radioid + '?q=' + encodeURIComponent(q));
      if(!d.found){
        el('rid-id').textContent = '--';
        el('rid-call').textContent = q;
        ['rid-name','rid-city','rid-state','rid-country'].forEach(i => el(i).textContent = '');
        el('rid-last').textContent = '--';
        el('rid-tg').textContent = '--';
        el('rid-estado').textContent = 'No está en RadioID';
        ridExtras(/^\d+$/.test(q) ? {} : {callsign: q});
        return;
      }
      el('rid-id').textContent = d.id ?? '--';
      el('rid-call').textContent = d.callsign ?? q;
      el('rid-name').textContent = d.name || '';
      el('rid-city').textContent = d.city || '';
      el('rid-state').textContent = d.state || '';
      el('rid-country').textContent = d.country || '';
      const f = d.lastheard ? new Date(d.lastheard) : null;
      el('rid-last').textContent = f && !isNaN(f) ? f.toLocaleString('es-CL') : (d.lastheard || '--');
      el('rid-tg').textContent = (d.lasttg ? 'TG ' + d.lasttg : '--') + (d.lastmaster ? ' · ' + d.lastmaster : '');
      el('rid-estado').textContent = 'RadioID';
      armarOcultar();
      ridExtras(d);
    }catch(e){
      el('rid-estado').textContent = 'Sin conexión';
    }
  }

  /* RIDBUSCA: búsqueda manual por indicativo o ID RadioID */
  (() => {
    const bus = el('rid-bus'), btn = el('rid-bus-btn'), tipo = el('rid-bus-tipo'), inp = el('rid-bus-q'), msg = el('rid-bus-msg');
    if(!bus || !btn) return;
    const ph = () => { inp.placeholder = tipo.value === 'id' ? 'Ej: 7302665' : 'Ej: CA3PVF'; inp.inputMode = tipo.value === 'id' ? 'numeric' : 'text'; };
    function cerrar(){
      window.RID_MANUAL = false; bus.style.display = 'none'; msg.textContent = ''; inp.value = '';
      autoLast = null; limpiarRadioId();
    }
    async function buscar(){
      let q = inp.value.trim().toUpperCase();
      if(tipo.value === 'id'){
        q = q.replace(/\D/g, '');
        if(!q || q.length > 9){ msg.textContent = 'El ID RadioID es numérico (hasta 9 dígitos).'; return; }
      }else{
        q = q.split('/')[0];
        if(!/^[A-Z0-9]{3,10}$/.test(q) || /^\d+$/.test(q)){ msg.textContent = 'Indicativo inválido (letras y números, 3 a 10 caracteres).'; return; }
      }
      window.RID_MANUAL = true; clearTimeout(ridTimer);
      msg.textContent = 'Modo búsqueda: la ficha no se oculta ni sigue el QSO activo. ✕ para volver.';
      await cargarRadioId(q);
      if(tipo.value === 'id' && el('rid-estado').textContent === 'No está en RadioID'){ el('rid-id').textContent = q; el('rid-call').textContent = '--'; }
    }
    btn.addEventListener('click', () => { if(bus.style.display === 'none'){ bus.style.display = ''; ph(); inp.focus(); } else cerrar(); });
    tipo.addEventListener('change', () => { ph(); inp.value = ''; inp.focus(); });
    el('rid-bus-go').addEventListener('click', buscar);
    el('rid-bus-x').addEventListener('click', cerrar);
    inp.addEventListener('keydown', e => { if(e.key === 'Enter') buscar(); });
  })();

  if(el('lh-body')) el('lh-body').addEventListener('click', e => {
    const td = e.target.closest('td.lh-call');
    if(td && td.textContent.trim()) cargarRadioId(td.textContent.trim());
  });

  async function seguirQso(){
    if(!el('rid-auto').checked || window.RID_MANUAL) return;
    try{
      const a = (window.QSO_ACTIVOS || [])[0];
      if(a && a.callsign && a.callsign !== autoLast){ autoLast = a.callsign; cargarRadioId(a.callsign); }
      else if(a && a.callsign === autoLast){ armarOcultar(); }
      if(!a) autoLast = null;
    }catch(e){}
  }
  document.addEventListener('qso-activos', seguirQso);
})();
