/* Pieza estilos: estilos de ventana retro (Windows 98 y Mac OS 9) para todo el dashboard.
   Solo CSS: no cambia datos ni funciones. Se elige en Configuración → Apariencia → Estilo de ventanas
   (se guarda por navegador en pcbox-skin). La pantalla Nextion (#hsnx) mantiene su estilo. */
(function(){
  var CSS = `:root[data-skin="win98"],:root[data-skin="win98"][data-pal][data-mode]{color-scheme:light;--bg:#008080;--panel:#c0c0c0;--panel-alt:#d4d0c8;--border:#808080;--text:#000;--text-dim:#404040;--green:#00468c;--amber:#7a4a00;--ok:#007000;--warn:#8a5a00;--bad:#c00000;--off:#808080;--green-rgb:0,70,140;--amber-rgb:122,74,0;--bad-rgb:192,0,0;--ov-rgb:0,0,0;--sans:Tahoma,"MS Sans Serif",Verdana,Arial,sans-serif;--mono:"Lucida Console","Courier New",monospace;--w-raised:inset -1px -1px #0a0a0a,inset 1px 1px #fff,inset -2px -2px #808080,inset 2px 2px #dfdfdf;--w-sunk:inset -1px -1px #fff,inset 1px 1px #808080,inset -2px -2px #dfdfdf,inset 2px 2px #0a0a0a;--w-dither:repeating-conic-gradient(#c0c0c0 0 25%,#fff 0 50%) 0 0/2px 2px;}
:root[data-skin="win98"] body{background:#008080;font-size:13px}
:root[data-skin="win98"] :not(#hsnx *){text-shadow:none !important}
:root[data-skin="win98"] .sidebar{background:#c0c0c0;border:0;box-shadow:var(--w-raised);margin:6px 0 6px 6px;padding:14px 10px;gap:18px}
:root[data-skin="win98"] .main{padding:6px 6px 0 6px}
:root[data-skin="win98"] .topbar{background:#c0c0c0;border:0;box-shadow:var(--w-raised);padding:3px}
:root[data-skin="win98"] .topbar-item{border-right:0;box-shadow:var(--w-sunk);margin:2px;background:#c0c0c0;padding:8px 12px}
:root[data-skin="win98"] .topbar-value.green,:root[data-skin="win98"] .topbar-value.amber{text-shadow:none}
:root[data-skin="win98"] .grid{padding:10px 2px;gap:12px}
:root[data-skin="win98"] .identity .callsign{color:#000080;font-weight:700}
:root[data-skin="win98"] .sidebar-footer a{color:#0000ee}
:root[data-skin="win98"] .card{background:#c0c0c0;border:0;box-shadow:var(--w-raised);padding:3px;overflow:visible}
:root[data-skin="win98"] .card-head{background:linear-gradient(90deg,#000080,#1084d0);border:0;color:#fff;padding:3px 4px 3px 6px;min-height:22px;box-shadow:none !important}
:root[data-skin="win98"] .card.tiene-x .card-head{padding-right:50px}
:root[data-skin="win98"] .card-title{color:#fff;font-weight:700;letter-spacing:0;font-size:.85em}
:root[data-skin="win98"] .card-meta{color:#fff;font-family:var(--sans);font-size:.72em}
:root[data-skin="win98"] .card-body .card-title{color:#000}
:root[data-skin="win98"] .card-ctl{right:4px;gap:2px;flex-direction:row-reverse}
:root[data-skin="win98"] .card-ctl .card-x,:root[data-skin="win98"] .card-ctl .card-min{width:16px;height:14px;border:0;border-radius:0 !important;background:#c0c0c0;color:#000;box-shadow:var(--w-raised);font-size:10px;font-weight:700;filter:none}
:root[data-skin="win98"] .card-ctl .card-x:active,:root[data-skin="win98"] .card-ctl .card-min:active{box-shadow:var(--w-sunk)}
:root[data-skin="win98"] .card-ctl .card-x:hover,:root[data-skin="win98"] .card-ctl .card-min:hover{filter:none;color:#000}
:root[data-skin="win98"] .card-body{background:#c0c0c0;color:#000;padding:10px}
:root[data-skin="win98"] .card.minimizada .card-head{border-radius:0}
:root[data-skin="win98"] .nav button,:root[data-skin="win98"] .lh-chip,:root[data-skin="win98"] .qsl-btn,:root[data-skin="win98"] .qsl-mini-btn,:root[data-skin="win98"] .cfg-tab,:root[data-skin="win98"] .ap-seg button,:root[data-skin="win98"] .hs-pill,:root[data-skin="win98"] #sb-toggle,:root[data-skin="win98"] .card-body button:not(.card-x):not(.card-min){background:#c0c0c0;color:#000;border:0;box-shadow:var(--w-raised);padding:4px 10px;font-family:var(--sans);letter-spacing:0;font-size:.85em;border-radius:0 !important;text-shadow:none;box-sizing:border-box}
:root[data-skin="win98"] .nav button{padding:6px 10px;margin:2px 0;border-left:0}
:root[data-skin="win98"] .nav button:hover,:root[data-skin="win98"] .lh-chip:hover,:root[data-skin="win98"] .qsl-btn:hover,:root[data-skin="win98"] .cfg-tab:hover,:root[data-skin="win98"] .ap-seg button:hover{background:#c0c0c0;color:#000;border-color:transparent}
:root[data-skin="win98"] .nav button.active,:root[data-skin="win98"] .lh-chip.on,:root[data-skin="win98"] .cfg-tab.on,:root[data-skin="win98"] .ap-seg button.on,:root[data-skin="win98"] .hs-pill.on,:root[data-skin="win98"] .qsl-btn:active,:root[data-skin="win98"] .lh-chip:active,:root[data-skin="win98"] .nav button:active{background:var(--w-dither);box-shadow:var(--w-sunk);color:#000;font-weight:700;border-color:transparent}
:root[data-skin="win98"] .qsl-btn.primary{font-weight:700;box-shadow:0 0 0 1px #000,var(--w-raised)}
:root[data-skin="win98"] .qsl-btn.danger{color:#a00000}
:root[data-skin="win98"] .ap-seg,:root[data-skin="win98"] .ap-pal{border:0;box-shadow:var(--w-sunk)}
:root[data-skin="win98"] .ap-pal.on{box-shadow:0 0 0 2px #000080}
:root[data-skin="win98"] input:not([type=checkbox]):not([type=radio]):not([type=color]):not([type=range]):not(#hsnx *),:root[data-skin="win98"] select:not(#hsnx *),:root[data-skin="win98"] textarea:not(#hsnx *){background:#fff;color:#000;border:0;box-shadow:var(--w-sunk);padding:3px 4px;border-radius:0 !important;font-family:var(--sans)}
:root[data-skin="win98"] input::placeholder{color:#808080}
:root[data-skin="win98"] .lh-table{background:#fff;color:#000;box-shadow:var(--w-sunk)}
:root[data-skin="win98"] .lh-table th{background:#c0c0c0;color:#000;box-shadow:var(--w-raised);border:0;font-weight:700;font-size:.85em}
:root[data-skin="win98"] .lh-table td{color:#000;border-bottom:1px solid #e0e0e0}
:root[data-skin="win98"] .lh-call{color:#000080}
:root[data-skin="win98"] .lh-mode{color:#7a4a00}
:root[data-skin="win98"] .stat-box{border-right:1px solid #808080}
:root[data-skin="win98"] .list-row,:root[data-skin="win98"] .stat-row{border-bottom:1px solid #a0a0a0}
:root[data-skin="win98"] .led,:root[data-skin="win98"] .hs-dot,:root[data-skin="win98"] .sal-dot,:root[data-skin="win98"] .hs-led::before{box-shadow:none !important}
:root[data-skin="win98"] .hs-led{background:#c0c0c0 !important;box-shadow:var(--w-sunk);border-radius:0 !important}
:root[data-skin="win98"] .hs-pill{border-radius:0 !important}
:root[data-skin="win98"] *:not(.led):not(.hs-dot):not(.sal-dot):not(.pv i):not(.card-ctl *):not(#hsnx *){border-radius:0 !important}
:root[data-skin="win98"] :focus-visible{outline:1px dotted #000;outline-offset:-4px}
:root[data-skin="win98"] ::selection{background:#000080;color:#fff}
:root[data-skin="win98"] ::-webkit-scrollbar{width:16px;height:16px;background:#c0c0c0}
:root[data-skin="win98"] ::-webkit-scrollbar-track{background:var(--w-dither)}
:root[data-skin="win98"] ::-webkit-scrollbar-thumb{background:#c0c0c0;box-shadow:var(--w-raised)}
:root[data-skin="win98"] ::-webkit-scrollbar-corner{background:#c0c0c0}
:root[data-skin="win98"] ::-webkit-scrollbar-button:single-button{display:block;width:16px;height:16px;background-color:#c0c0c0;box-shadow:var(--w-raised);background-repeat:no-repeat;background-position:center}
:root[data-skin="win98"] ::-webkit-scrollbar-button:vertical:decrement{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath d='M8 5l4 5H4z'/%3E%3C/svg%3E")}
:root[data-skin="win98"] ::-webkit-scrollbar-button:vertical:increment{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath d='M8 11l4-5H4z'/%3E%3C/svg%3E")}
:root[data-skin="win98"] ::-webkit-scrollbar-button:horizontal:decrement{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath d='M5 8l5-4v8z'/%3E%3C/svg%3E")}
:root[data-skin="win98"] ::-webkit-scrollbar-button:horizontal:increment{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath d='M11 8l-5-4v8z'/%3E%3C/svg%3E")}
@supports not selector(::-webkit-scrollbar){:root[data-skin="win98"] *{scrollbar-color:#808080 #dfdfdf}
}
:root[data-skin="mac9"],:root[data-skin="mac9"][data-pal][data-mode]{color-scheme:light;--bg:#8f9dc0;--panel:#dddddd;--panel-alt:#eeeeee;--border:#808080;--text:#000;--text-dim:#444;--green:#22227a;--amber:#7a4a00;--ok:#0a700a;--warn:#8a5a00;--bad:#b00000;--off:#888;--green-rgb:34,34,122;--amber-rgb:122,74,0;--bad-rgb:176,0,0;--ov-rgb:0,0,0;--sans:Geneva,"Lucida Grande",Helvetica,Arial,sans-serif;--mono:Monaco,"Lucida Console","Courier New",monospace;--m-btn:linear-gradient(#ffffff,#e6e6e6 48%,#cfcfcf 52%,#dcdcdc);--m-btn-down:linear-gradient(#8c8c8c,#b4b4b4 50%,#a6a6a6);--m-stripes:repeating-linear-gradient(to bottom,#fff 0 1px,#b9b9b9 1px 2px);--m-hi:#9999cc;}
:root[data-skin="mac9"] body{background:#8f9dc0;font-size:13px}
:root[data-skin="mac9"] :not(#hsnx *){text-shadow:none !important}
:root[data-skin="mac9"] .sidebar{background:#ddd;border:1px solid #000;box-shadow:1px 1px 0 #000,inset 1px 1px 0 #fff,inset -1px -1px 0 #999;margin:8px 0 8px 8px;padding:14px 10px;gap:18px}
:root[data-skin="mac9"] .main{padding:8px 8px 0 8px}
:root[data-skin="mac9"] .topbar{background:#ddd;border:1px solid #000;box-shadow:1px 1px 0 #000,inset 1px 1px 0 #fff,inset -1px -1px 0 #999}
:root[data-skin="mac9"] .topbar-item{border-right:1px solid #999}
:root[data-skin="mac9"] .topbar-value.green,:root[data-skin="mac9"] .topbar-value.amber{text-shadow:none}
:root[data-skin="mac9"] .grid{padding:12px 2px;gap:14px}
:root[data-skin="mac9"] .identity .callsign{color:#000;font-weight:700}
:root[data-skin="mac9"] .sidebar-footer a{color:#22227a}
:root[data-skin="mac9"] .card{background:#ddd;border:1px solid #000;box-shadow:1px 1px 0 #000,inset 1px 1px 0 #fff,inset -1px -1px 0 #999;overflow:visible}
:root[data-skin="mac9"] .card-head{background:var(--m-stripes);border:0;border-bottom:1px solid #000;color:#000;padding:2px 30px 2px 28px;min-height:21px;box-shadow:none !important;align-items:center}
:root[data-skin="mac9"] .card.tiene-x .card-head{padding-left:28px;padding-right:30px}
:root[data-skin="mac9"] .card-title{background:#ddd;color:#000;font-weight:700;letter-spacing:0;font-size:.85em;padding:0 8px;line-height:17px}
:root[data-skin="mac9"] .card-body .card-title{background:transparent;padding:0}
:root[data-skin="mac9"] .card-meta{background:#ddd;color:#222;font-family:var(--sans);font-size:.72em;padding:0 6px;line-height:17px}
:root[data-skin="mac9"] .card-ctl{display:contents}
:root[data-skin="mac9"] .card-ctl .card-x,:root[data-skin="mac9"] .card-ctl .card-min{position:absolute;top:50%;transform:translateY(-50%);width:13px;height:13px;border:1px solid #000;border-radius:0 !important;background:#ddd;box-shadow:inset 1px 1px 0 #fff,inset -1px -1px 0 #999;color:transparent;font-size:0;filter:none;opacity:1}
:root[data-skin="mac9"] .card-ctl .card-x{left:8px;right:auto}
:root[data-skin="mac9"] .card-ctl .card-min{right:8px;left:auto}
:root[data-skin="mac9"] .card-ctl .card-x:active,:root[data-skin="mac9"] .card-ctl .card-min:active{background:#888;box-shadow:inset 1px 1px 0 #555}
:root[data-skin="mac9"] .card-ctl .card-x:hover,:root[data-skin="mac9"] .card-ctl .card-min:hover{filter:none;color:transparent}
:root[data-skin="mac9"] .card-body{background:#ddd;color:#000;padding:10px}
:root[data-skin="mac9"] .card.minimizada .card-head{border-radius:0;border-bottom-color:#000}
:root[data-skin="mac9"] .lh-chip,:root[data-skin="mac9"] .qsl-btn,:root[data-skin="mac9"] .qsl-mini-btn,:root[data-skin="mac9"] .cfg-tab,:root[data-skin="mac9"] .ap-seg button,:root[data-skin="mac9"] .hs-pill,:root[data-skin="mac9"] #sb-toggle,:root[data-skin="mac9"] .card-body button:not(.card-x):not(.card-min){background:var(--m-btn);color:#000;border:1px solid #000;border-radius:6px !important;box-shadow:inset 1px 1px 0 #fff,inset -1px -1px 0 #9a9a9a;padding:3px 12px;font-family:var(--sans);letter-spacing:0;font-size:.85em;text-shadow:none;box-sizing:border-box}
:root[data-skin="mac9"] .lh-chip:hover,:root[data-skin="mac9"] .qsl-btn:hover,:root[data-skin="mac9"] .cfg-tab:hover,:root[data-skin="mac9"] .ap-seg button:hover{background:var(--m-btn);color:#000;border-color:#000}
:root[data-skin="mac9"] .lh-chip.on,:root[data-skin="mac9"] .cfg-tab.on,:root[data-skin="mac9"] .ap-seg button.on,:root[data-skin="mac9"] .hs-pill.on,:root[data-skin="mac9"] .qsl-btn:active,:root[data-skin="mac9"] .lh-chip:active{background:var(--m-btn-down);box-shadow:inset 1px 1px 0 #555;color:#000;font-weight:700;border-color:#000}
:root[data-skin="mac9"] .qsl-btn.primary{font-weight:700;box-shadow:0 0 0 1px #fff,0 0 0 2px #000,inset 1px 1px 0 #fff,inset -1px -1px 0 #9a9a9a}
:root[data-skin="mac9"] .qsl-btn.danger{color:#a00000}
:root[data-skin="mac9"] .nav button{box-sizing:border-box;background:transparent;color:#000;border:0;border-left:0;box-shadow:none;padding:5px 10px;margin:1px 0;font-family:var(--sans);letter-spacing:0}
:root[data-skin="mac9"] .nav button:hover{background:#eee;color:#000;border-left-color:transparent}
:root[data-skin="mac9"] .nav button.active{background:var(--m-hi);color:#000;font-weight:700;border-left-color:transparent}
:root[data-skin="mac9"] .ap-seg{border:1px solid #000;box-shadow:none;overflow:visible;gap:4px;border-color:transparent}
:root[data-skin="mac9"] .ap-pal{border:1px solid #000;box-shadow:none}
:root[data-skin="mac9"] .ap-pal.on{box-shadow:0 0 0 2px #22227a}
:root[data-skin="mac9"] input:not([type=checkbox]):not([type=radio]):not([type=color]):not([type=range]):not(#hsnx *),:root[data-skin="mac9"] select:not(#hsnx *),:root[data-skin="mac9"] textarea:not(#hsnx *){background:#fff;color:#000;border:1px solid #000;box-shadow:inset 1px 1px 0 #999;padding:2px 4px;border-radius:0 !important;font-family:var(--sans)}
:root[data-skin="mac9"] input::placeholder{color:#808080}
:root[data-skin="mac9"] .lh-table{background:#fff;color:#000;box-shadow:0 0 0 1px #000}
:root[data-skin="mac9"] .lh-table th{background:linear-gradient(#fff,#cfcfcf);color:#000;border-bottom:1px solid #000;border-right:1px solid #999;font-weight:700;font-size:.85em}
:root[data-skin="mac9"] .lh-table td{color:#000;border-bottom:1px solid #e6e6e6}
:root[data-skin="mac9"] .lh-call{color:#22227a}
:root[data-skin="mac9"] .lh-mode{color:#7a4a00}
:root[data-skin="mac9"] .stat-box{border-right:1px solid #aaa}
:root[data-skin="mac9"] .list-row,:root[data-skin="mac9"] .stat-row{border-bottom:1px solid #bbb}
:root[data-skin="mac9"] .led,:root[data-skin="mac9"] .hs-dot,:root[data-skin="mac9"] .sal-dot,:root[data-skin="mac9"] .hs-led::before{box-shadow:none !important}
:root[data-skin="mac9"] .hs-led{background:#ddd !important;border:1px solid #000;border-radius:6px !important}
:root[data-skin="mac9"] .card,:root[data-skin="mac9"] .card-head,:root[data-skin="mac9"] .sidebar,:root[data-skin="mac9"] .topbar,:root[data-skin="mac9"] .lh-table,:root[data-skin="mac9"] .qsl-preview canvas{border-radius:0 !important}
:root[data-skin="mac9"] :focus-visible{outline:2px solid #22227a;outline-offset:1px}
:root[data-skin="mac9"] ::selection{background:var(--m-hi);color:#000}
:root[data-skin="mac9"] ::-webkit-scrollbar{width:16px;height:16px;background:#e4e4e4}
:root[data-skin="mac9"] ::-webkit-scrollbar-track{background:linear-gradient(90deg,#c9c9c9,#f0f0f0 40%,#fafafa);border-left:1px solid #777}
:root[data-skin="mac9"] ::-webkit-scrollbar-thumb{background:linear-gradient(90deg,#fff,#c6c6dd 45%,#9a9ab8);border:1px solid #000;border-radius:0}
:root[data-skin="mac9"] ::-webkit-scrollbar-corner{background:#ddd}
:root[data-skin="mac9"] ::-webkit-scrollbar-button:single-button{display:block;width:16px;height:16px;background-color:#ddd;border:1px solid #000;background-repeat:no-repeat;background-position:center;box-shadow:inset 1px 1px 0 #fff,inset -1px -1px 0 #999}
:root[data-skin="mac9"] ::-webkit-scrollbar-button:vertical:decrement{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath d='M8 5l4 5H4z'/%3E%3C/svg%3E")}
:root[data-skin="mac9"] ::-webkit-scrollbar-button:vertical:increment{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath d='M8 11l4-5H4z'/%3E%3C/svg%3E")}
:root[data-skin="mac9"] ::-webkit-scrollbar-button:horizontal:decrement{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath d='M5 8l5-4v8z'/%3E%3C/svg%3E")}
:root[data-skin="mac9"] ::-webkit-scrollbar-button:horizontal:increment{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath d='M11 8l-5-4v8z'/%3E%3C/svg%3E")}
@supports not selector(::-webkit-scrollbar){:root[data-skin="mac9"] *{scrollbar-color:#9a9ab8 #e4e4e4}
}`;
  var d = document, h = d.documentElement;
  function sk(){ try{ return localStorage.getItem('pcbox-skin') || ''; }catch(e){ return ''; } }
  function aplicar(){ var s = sk(); if(s === 'win98' || s === 'mac9') h.setAttribute('data-skin', s); else h.removeAttribute('data-skin'); }
  if(!d.getElementById('skins-css')){ var st = d.createElement('style'); st.id = 'skins-css'; st.textContent = CSS; d.head.appendChild(st); }
  aplicar();
  function pintar(){ var s = sk(); d.querySelectorAll('#ap-skin [data-skin]').forEach(function(b){ b.classList.toggle('on', b.dataset.skin === s); }); }
  function caja(){
    var g = d.querySelector('#cfg-panel-apariencia .cfg-grid');
    if(!g || d.getElementById('ap-skin-box')) return;
    var b = d.createElement('div'); b.className = 'cfg-box'; b.id = 'ap-skin-box'; b.style.gridColumn = '1 / -1';
    b.innerHTML = '<div class="cfg-box-title">Estilo de ventanas</div>' +
      '<div class="ap-seg" id="ap-skin"><button data-skin="">Moderno</button><button data-skin="win98">Windows 98</button><button data-skin="mac9">Mac OS 9</button></div>' +
      '<p class="ap-nota">Los estilos clásicos usan sus propios colores: el Modo y la Combinación de colores no se aplican mientras uno esté activo. La pantalla Nextion de la tarjeta Hotspot mantiene su estilo.</p>';
    g.insertBefore(b, g.firstChild); pintar();
  }
  d.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('#ap-skin [data-skin]'); if(!b) return;
    try{ localStorage.setItem('pcbox-skin', b.dataset.skin); }catch(x){}
    aplicar(); pintar();
  });
  caja();
})();