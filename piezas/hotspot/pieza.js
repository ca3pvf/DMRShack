/* Pieza Hotspot: estado del hotspot elegido y lista de hasta 5 hotspots en Configuración. */
/* Configuración -> Hotspot: lista de hasta 5 hotspots (la contraseña NO se guarda aquí) */
(() => {
  const panel = document.getElementById('cfg-panel-hotspot');
  if(!panel) return;
  panel.querySelectorAll('.cfg-placeholder').forEach(x => x.remove());
  const box = document.createElement('div');
  box.className = 'cfg-box';
  box.innerHTML = '<div class="cfg-box-title">Hotspots monitoreados (máx. 5)</div>' +
    '<div style="overflow-x:auto"><table id="hs-cfg-tabla" style="border-collapse:collapse;font-size:0.9em"></table></div>' +
    '<button id="hs-cfg-guardar" style="margin-top:10px">Guardar</button> ' +
    '<button id="hs-cfg-descartar" style="margin-top:10px">Descartar cambios</button>' +
    '<div class="cfg-status" id="hs-cfg-status"></div>' +
    '<div style="font-size:0.8em;opacity:.7;margin-top:8px">Una fila sin IP no se usa. Marca "SSH vinculado" solo si pcbox ya entra a ese hotspot por SSH ' +
    'sin contraseña; sin SSH se muestran estado, Last Heard y BrandMeister (si pones el DMR ID).</div>';
  panel.insertBefore(box, panel.firstChild);
  const tabla = box.querySelector('#hs-cfg-tabla');
  const status = box.querySelector('#hs-cfg-status');
  function dibujar(lista){
    const por = {};
    lista.forEach(x => { por[x.id] = x; });
    let html = '<tr><th>HS</th><th>Activo</th><th>Nombre</th><th>IP</th><th>Usuario SSH</th><th>Puerto Remote</th><th>DMR ID</th><th>SSH vinculado</th></tr>';
    for(let i = 1; i <= 5; i++){
      const x = por[i];
      const v = x || {name: '', ip: '', user: 'pi-star', remote_port: '7642', dmr_id: '', ssh: false, enabled: true};
      html += '<tr data-slot="' + i + '"><td style="padding:3px 8px">' + i + '</td>' +
        '<td style="text-align:center"><input type="checkbox" data-c="enabled"' + (v.enabled ? ' checked' : '') + '></td>' +
        '<td><input type="text" data-c="name" maxlength="24" style="width:120px" value="' + hsEsc(v.name) + '"></td>' +
        '<td><input type="text" data-c="ip" style="width:130px" placeholder="192.168.1.x" value="' + hsEsc(v.ip) + '"></td>' +
        '<td><input type="text" data-c="user" style="width:90px" value="' + hsEsc(v.user) + '"></td>' +
        '<td><input type="text" data-c="remote_port" style="width:70px" value="' + hsEsc(v.remote_port) + '"></td>' +
        '<td><input type="text" data-c="dmr_id" style="width:100px" value="' + hsEsc(v.dmr_id) + '"></td>' +
        '<td style="text-align:center"><input type="checkbox" data-c="ssh"' + (v.ssh ? ' checked' : '') + '></td></tr>';
    }
    tabla.innerHTML = html;
  }
  function leer(){
    const lista = [];
    tabla.querySelectorAll('tr[data-slot]').forEach(tr => {
      const g = c => tr.querySelector('[data-c="' + c + '"]');
      const ip = g('ip').value.trim();
      if(!ip) return;
      lista.push({id: parseInt(tr.dataset.slot, 10), name: g('name').value.trim(), ip: ip,
        user: g('user').value.trim(), remote_port: g('remote_port').value.trim(), dmr_id: g('dmr_id').value.trim(),
        ssh: g('ssh').checked, enabled: g('enabled').checked});
    });
    return lista;
  }
  async function cargar(){
    try{
      const d = await getJSON(HS_API);
      dibujar(d.hotspots || []);
    }catch(e){
      status.textContent = 'No se pudo leer la lista (¿está activo wpsd-dashboard?)';
    }
  }
  box.querySelector('#hs-cfg-descartar').addEventListener('click', () => { status.textContent = ''; cargar(); });
  box.querySelector('#hs-cfg-guardar').addEventListener('click', async () => {
    const lista = leer();
    if(!lista.length){ status.textContent = 'Ingresa al menos un hotspot (IP).'; return; }
    try{
      const r = await fetch(HS_API, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({hotspots: lista})});
      const d = await r.json().catch(() => ({}));
      if(!r.ok) throw new Error(d.error || ('error ' + r.status));
      dibujar(d.hotspots || []);
      status.textContent = 'Guardado.';
      hsCargarLista();
    }catch(e){
      status.textContent = 'No se guardó: ' + e.message;
    }
  });
  dibujar([]);
  cargar();
})();

function hsEstado(ok, texto){
  const led = document.getElementById('hs-led');
  const card = document.getElementById('hotspot');
  if(led){ led.className = 'hs-led ' + (ok ? 'ok' : 'down'); led.textContent = texto; }
  if(card){
    card.style.setProperty('--accent', ok ? '#39ff14' : '#ff1744');
    card.classList.toggle('hs-ok', ok);
    card.classList.toggle('hs-down', !ok);
  }
}
async function cargarHotspot(){
  try{
    const d = await getJSON(EP.wpsd);
    document.getElementById('hs-callsign').textContent = d.brandmeister?.callsign ?? '--';
    document.getElementById('hs-dmr').textContent = d.wpsd?.network_status?.dmr ?? '--';
    document.getElementById('hs-bm').textContent = d.brandmeister?.status_text ?? '--';
    document.getElementById('hs-uptime').textContent = formatUptime(d.wpsd?.uptime);
    const edad = d.updated_at ? (Date.now() - new Date(d.updated_at).getTime()) / 1000 : Infinity;
    if(d.wpsd?.reachable === false){
      document.getElementById('hs-meta').textContent = 'sin respuesta';
      hsEstado(false, 'HOTSPOT CAÍDO');
    }else if(edad > 60){
      document.getElementById('hs-meta').textContent = 'datos antiguos';
      hsEstado(false, 'SIN DATOS');
    }else{
      document.getElementById('hs-meta').textContent = 'en línea';
      hsEstado(true, 'ACCESIBLE');
    }
  }catch(e){
    document.getElementById('hs-meta').textContent = 'sin conexión';
    hsEstado(false, 'SIN CONEXIÓN');
  }
}

cargarHotspot();
