/* DMRShack · pieza BrandMeister: TG activo, TGs seguidos, actividad reciente y señal (RSSI). Servicio: servicio.py */
(function(){
  const BM_API = 'http://' + location.hostname + ':5007';
  const EPB = {
    bmTgActivo:   BM_API + '/tg-activo',
    bmTgsDetalle: BM_API + '/tgs-detalle',
    bmInactivos:  BM_API + '/inactivos',
    bmConfig:     BM_API + '/config-tgs',
  };
  /* ---------- BRANDMEISTER ---------- */
  async function cargarBrandMeister(){
    try{
      const d = await getJSON(EPB.bmTgActivo);
      document.getElementById('bm-tg').textContent = d.tg ?? '--';
      document.getElementById('bm-ultimo').textContent = d.eventos?.[0]?.callsign ?? '--';
    }catch(e){}

    try{
      const d = await getJSON(EPB.bmTgsDetalle);
      const cont = document.getElementById('bm-tgs-seguidos');
      const arr = Array.isArray(d) ? d : [];
      cont.innerHTML = arr.length ? `<table style="width:100%;font-size:0.85em;border-collapse:collapse"><thead><tr style="text-align:left"><th>TG</th><th>Protocolo</th><th>Nombre TG</th><th>Último</th></tr></thead><tbody>${arr.map(t => `<tr><td>${t.tg}</td><td title="${t.red||''}">${t.protocolo||'—'}${t.habilitada===false?' (off)':''}</td><td>${t.nombre||'—'}</td><td class="lh-call">${t.ultimo||'—'}</td></tr>`).join('')}</tbody></table>` : '<div class="empty-state">Sin TGs seguidos</div>';
    }catch(e){
      document.getElementById('bm-tgs-seguidos').innerHTML = '<div class="empty-state">Sin datos</div>';
    }

    try{
      const d = await getJSON(EPB.bmInactivos);
      const cont = document.getElementById('bm-tgs-inactivos');
      const arr = Array.isArray(d) ? d : [];
      cont.innerHTML = arr.length ? arr.map(tg => `
        <div class="list-row">
          <span class="list-name">TG ${tg.tg}</span>
          <span class="list-status">${tg.silencio_min ?? '?'} min</span>
        </div>`).join('') : '<div class="empty-state">Todos activos</div>';
    }catch(e){
      document.getElementById('bm-tgs-inactivos').innerHTML = '<div class="empty-state">Sin datos</div>';
    }
  }


  /* ---------- BRANDMEISTER: actividad reciente de los TGs elegidos ---------- */
  (function(){
    const API = 'http://' + location.hostname + ':5007';
    const $ = id => document.getElementById(id);
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    async function cargar(){
      if(document.hidden || cerrada('brandmeister')) return;
      try{
        const l = await getJSON(API + '/actividad');
        $('bm-act-lista').innerHTML = l.length ? l.map(e => '<div class="stat-row"><span class="stat-label">' + esc(e.time) + ' · TG ' + esc(e.destination) +
          '</span><span class="stat-value">' + esc(e.callsign) + (e.name ? ' <small style="opacity:.7">' + esc(e.name) + '</small>' : '') + (e.rssi ? ' · ' + esc(e.rssi) + ' dBm' : '') + '</span></div>').join('')
          : '<div class="empty-state">Sin actividad todavía en los TGs elegidos</div>';
      }catch(e){ $('bm-act-lista').innerHTML = '<div class="empty-state">Sin conexión</div>'; }
    }
    $('bm-act-cfg').addEventListener('click', async () => {
      const f = $('bm-act-form'), ab = f.style.display === 'none';
      f.style.display = ab ? '' : 'none';
      if(ab){ try{ const c = await getJSON(API + '/actividad-config'); $('bm-act-tgs').value = (c.actividad || []).join(','); }catch(e){} }
    });
    $('bm-act-ok').addEventListener('click', async () => {
      const m = $('bm-act-msg'); m.textContent = 'Guardando…';
      try{
        const r = await fetch(API + '/actividad-config', {method: 'POST', body: JSON.stringify({actividad: $('bm-act-tgs').value})});
        const c = await r.json();
        if(!r.ok) throw new Error(c.error || ('HTTP ' + r.status));
        $('bm-act-tgs').value = c.actividad.join(','); m.textContent = 'Guardado'; cargar();
      }catch(e){ m.textContent = 'Error: ' + e.message; }
    });
    $('bm-seg-cfg').addEventListener('click', async () => {
      const f = $('bm-seg-form'), ab = f.style.display === 'none';
      f.style.display = ab ? '' : 'none';
      if(ab){ try{ const c = await getJSON(API + '/config-tgs'); $('bm-seg-tgs').value = (c.seguimiento || []).join(','); }catch(e){} }
    });
    $('bm-seg-ok').addEventListener('click', async () => {
      const m = $('bm-seg-msg'); m.textContent = 'Guardando…';
      try{
        const r = await fetch(API + '/config-tgs', {method: 'POST', body: JSON.stringify({seguimiento: $('bm-seg-tgs').value})});
        const c = await r.json();
        if(!r.ok) throw new Error(c.error || ('HTTP ' + r.status));
        $('bm-seg-tgs').value = c.seguimiento.join(',');
        const cfg = $('bm-cfg-tgs'); if(cfg) cfg.value = c.seguimiento.join(',');
        m.textContent = 'Guardado (' + c.seguimiento.length + ' TGs)';
        cargarBrandMeister();
      }catch(e){ m.textContent = 'Error: ' + e.message; }
    });
    setInterval(cargar, 8000); cargar();
  })();

  /* ---------- CONFIG BRANDMEISTER: TGs a monitorear ---------- */
  (async () => {
    const inp = document.getElementById('bm-cfg-tgs');
    const st = document.getElementById('bm-cfg-status');
    try { const c = await getJSON(EPB.bmConfig); inp.value = (c.seguimiento || []).join(','); } catch(e) {}
    document.getElementById('bm-cfg-guardar').addEventListener('click', async () => {
      st.textContent = 'Guardando...';
      try {
        const r = await fetch(EPB.bmConfig, {method:'POST', body: JSON.stringify({seguimiento: inp.value})});
        const c = await r.json();
        if(!r.ok) throw new Error(c.error || ('HTTP ' + r.status));
        inp.value = c.seguimiento.join(',');
        st.textContent = 'Guardado (' + c.seguimiento.length + ' TGs)';
        cargarBrandMeister();
      } catch(e) { st.textContent = 'Error: ' + e.message; }
    });
  })();


  window.cargarBrandMeister = cargarBrandMeister;
  cargarBrandMeister();
})();
