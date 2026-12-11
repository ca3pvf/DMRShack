/* DMRShack · pieza Protocolos: estado de redes DMR y de los modos MMDVM. Servicio: servicio.py (tambien entrega /api/active-qso) */
(function(){
  const PROTO_API = 'http://' + location.hostname + ':5009/api/protocols';
  /* ---------- PROTOCOLOS (listas dinámicas) ---------- */
  // Mapeo de patrones en el nombre de red -> tipo de protocolo DMR conocido.
  // Extensible: si agregas una red nueva con un nombre que no matchea ninguno,
  // se muestra el nombre crudo tal cual (no se pierde información).
  const DMR_TIPOS = [
    {test: n => /ADN/i.test(n),                    label: 'ADN Systems'},
    {test: n => /^BM[_-]|BRANDMEISTER/i.test(n),   label: 'DMR BM'},
    {test: n => /HBLINK|HB[_-]/i.test(n),          label: 'HBLink'},
    {test: n => /DMR\+|PLUS/i.test(n),             label: 'DMR+'},
    {test: n => /FREEDMR|^FD[_-](?!ADN)/i.test(n), label: 'FreeDMR'},
  ];
  function tipoYMasterDeRed(nombre){
    const n = nombre || '';
    const tipo = (DMR_TIPOS.find(t => t.test(n)) || {}).label || n;
    const masterMatch = n.match(/(\d{4,5})/);
    const master = masterMatch ? masterMatch[1] : null;
    return master ? `${tipo} - ${master}` : tipo;
  }

  async function cargarProtocolos(){
    try{
      const d = await getJSON(PROTO_API);

      const dmrCont = document.getElementById('proto-dmr');
      const redes = d.dmr_networks || [];
      dmrCont.innerHTML = redes.length ? redes.map(r => `
        <div class="list-row">
          <span class="list-name">${tipoYMasterDeRed(r.name || r.network)}</span>
          <span class="list-status">${ledHtml(r.status)}</span>
        </div>`).join('') : '<div class="empty-state">Sin redes configuradas</div>';

      const otros = [
        {name:'D-Star', status: d.dstar?.status},
        {name:'YSF / FCS', status: d.ysf?.status},
        {name:'P25', status: d.p25?.status},
        {name:'NXDN', status: d.nxdn?.status},
      ];
      document.getElementById('proto-otros').innerHTML = otros.map(o => `
        <div class="list-row">
          <span class="list-name">${o.name}</span>
          <span class="list-status">${ledHtml(o.status)}</span>
        </div>`).join('');

      // Modos cruzados — campos aún no confirmados en el backend
      // (protocols_status.py); mientras no existan, ledHtml() los
      // muestra en ⚪ (off) sin romper nada.
      const dmrCross = [
        {name:'DMR2YSF',  status: d.dmr2ysf?.status},
        {name:'DMR2NXDN', status: d.dmr2nxdn?.status},
      ];
      document.getElementById('proto-dmr-cross').innerHTML = dmrCross.map(o => `
        <div class="list-row">
          <span class="list-name">${o.name}</span>
          <span class="list-status">${ledHtml(o.status)}</span>
        </div>`).join('');

      const ysfCross = [
        {name:'YSF2DMR',  status: d.ysf2dmr?.status},
        {name:'YSF2NXDN', status: d.ysf2nxdn?.status},
        {name:'YSF2P25',  status: d.ysf2p25?.status},
      ];
      document.getElementById('proto-ysf-cross').innerHTML = ysfCross.map(o => `
        <div class="list-row">
          <span class="list-name">${o.name}</span>
          <span class="list-status">${ledHtml(o.status)}</span>
        </div>`).join('');
    }catch(e){
      document.getElementById('proto-dmr').innerHTML = '<div class="empty-state">Sin datos</div>';
      document.getElementById('proto-otros').innerHTML = '<div class="empty-state">Sin datos</div>';
      document.getElementById('proto-dmr-cross').innerHTML = '<div class="empty-state">Sin datos</div>';
      document.getElementById('proto-ysf-cross').innerHTML = '<div class="empty-state">Sin datos</div>';
    }
  }


  window.cargarProtocolos = cargarProtocolos;
  cargarProtocolos();
})();
