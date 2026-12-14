/* DMRShack · pieza Pantalla Hotspot: pantalla Nextion, RSSI, skins, opciones y escucha en vivo. Servicio: servicio.py (hscard).
   Va sin envoltura: define funciones y variables globales (hsnx*) que usa el nucleo, igual que antes. */
window.HSSkins=(function(){
var CC={'chile':'CL','argentina':'AR','brasil':'BR','brazil':'BR','uruguay':'UY','paraguay':'PY','bolivia':'BO','peru':'PE','per\u00fa':'PE','ecuador':'EC','colombia':'CO','venezuela':'VE','mexico':'MX','m\u00e9xico':'MX','spain':'ES','espa\u00f1a':'ES','united states':'US','usa':'US','canada':'CA','germany':'DE','france':'FR','italy':'IT','portugal':'PT','united kingdom':'GB','england':'GB','japan':'JP','australia':'AU','cuba':'CU','costa rica':'CR','panama':'PA','panam\u00e1':'PA','guatemala':'GT','el salvador':'SV','honduras':'HN','nicaragua':'NI','dominican republic':'DO','puerto rico':'PR'};
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
var CCX={'afghanistan':'AF','albania':'AL','algeria':'DZ','andorra':'AD','angola':'AO','armenia':'AM','austria':'AT','azerbaijan':'AZ','bahamas':'BS','bahrain':'BH','bangladesh':'BD','barbados':'BB','belarus':'BY','belgium':'BE','belize':'BZ','bermuda':'BM','bosnia and herzegovina':'BA','bulgaria':'BG','cambodia':'KH','china':'CN','croatia':'HR','cyprus':'CY','czech republic':'CZ','czechia':'CZ','denmark':'DK','egypt':'EG','estonia':'EE','finland':'FI','georgia':'GE','greece':'GR','guyana':'GY','haiti':'HT','hong kong':'HK','hungary':'HU','iceland':'IS','india':'IN','indonesia':'ID','iran':'IR','iraq':'IQ','ireland':'IE','israel':'IL','jamaica':'JM','jordan':'JO','kazakhstan':'KZ','kenya':'KE','south korea':'KR','republic of korea':'KR','korea':'KR','kuwait':'KW','latvia':'LV','lebanon':'LB','lithuania':'LT','luxembourg':'LU','malaysia':'MY','malta':'MT','moldova':'MD','monaco':'MC','morocco':'MA','netherlands':'NL','new zealand':'NZ','nigeria':'NG','north macedonia':'MK','norway':'NO','pakistan':'PK','philippines':'PH','poland':'PL','qatar':'QA','romania':'RO','russia':'RU','russian federation':'RU','saudi arabia':'SA','serbia':'RS','singapore':'SG','slovakia':'SK','slovenia':'SI','south africa':'ZA','sweden':'SE','switzerland':'CH','taiwan':'TW','thailand':'TH','trinidad and tobago':'TT','tunisia':'TN','turkey':'TR','ukraine':'UA','united arab emirates':'AE','vietnam':'VN','scotland':'GB','wales':'GB','northern ireland':'GB','great britain':'GB','uk':'GB','fed. rep. of germany':'DE','estados unidos':'US','alemania':'DE','francia':'FR','italia':'IT','reino unido':'GB','rep\u00fablica dominicana':'DO','suriname':'SR','french guiana':'GF','martinique':'MQ','guadeloupe':'GP','aruba':'AW','curacao':'CW','guam':'GU','hawaii':'US','alaska':'US','canary islands':'ES','balearic islands':'ES','easter island':'CL','juan fernandez islands':'CL','galapagos islands':'EC'};
var PF=[[/^(KP4|NP4|WP4)/,'PR'],[/^(CA|CB|CC|CD|CE|XQ|XR|3G)/,'CL'],[/^(LO|LP|LQ|LR|LS|LT|LU|LV|LW|AY|AZ|L[2-9])/,'AR'],[/^(PP|PQ|PR|PS|PT|PU|PV|PW|PX|PY|ZV|ZW|ZX|ZY|ZZ)/,'BR'],[/^(CV|CW|CX)/,'UY'],[/^ZP/,'PY'],[/^CP/,'BO'],[/^(OA|OB|OC|4T)/,'PE'],[/^(HC|HD)/,'EC'],[/^(HJ|HK|5J|5K)/,'CO'],[/^(YV|YW|YX|YY|4M)/,'VE'],[/^(XA|XB|XC|XD|XE|XF|4A|4B|4C|6D|6E|6F|6G|6H|6I|6J)/,'MX'],[/^(EA|EB|EC|ED|EE|EF|EG|EH)/,'ES'],[/^(CQ|CR|CS|CT)/,'PT'],[/^D[A-R]/,'DE'],[/^(F|HW|HX|HY|TM)/,'FR'],[/^I[0-9A-Z]/,'IT'],[/^(G|M|2E|2I|2M|2W)/,'GB'],[/^(J[A-S]|7[J-N]|8[J-N])/,'JP'],[/^(VK|AX)/,'AU'],[/^(VE|VA|VO|VY|C[F-K])/,'CA'],[/^(CM|CO|T4)/,'CU'],[/^(TI|TE)/,'CR'],[/^(HP|HO|H3|H8|H9|3E|3F)/,'PA'],[/^(TG|TD)/,'GT'],[/^(YS|HU)/,'SV'],[/^(HR|HQ)/,'HN'],[/^(YN|HT|H6|H7)/,'NI'],[/^HI/,'DO'],[/^(W|K|N|A[A-L])/,'US']];
function flag(c,call){c=String(c||'').trim();var l=c.toLowerCase(),k=CC[l]||CCX[l]||(/^[A-Za-z]{2}$/.test(c)?c.toUpperCase():'');
 if(!k&&call){var p=String(call).toUpperCase().split('/')[0];for(var i=0;i<PF.length;i++){if(PF[i][0].test(p)){k=PF[i][1];break}}}
 return k?{cc:k,e:String.fromCodePoint(127397+k.charCodeAt(0),127397+k.charCodeAt(1))}:{cc:'',e:''}}
function flagInject(id,el,d){
 if(!act(d)||id==='ea5sw'||id==='bandera')return;var f=flag(d.country,d.call);if(!f.e)return;
 var mk=function(){var i=document.createElement('i');i.className='flg';i.textContent=f.e;i.title=d.country||f.cc;return i},t;
 if(id==='g4klx'){t=el.querySelector('.sl b');if(t)t.insertBefore(mk(),t.firstChild)}
 else if(id==='on7lds'){t=el.querySelector('.call');if(t)t.insertBefore(mk(),t.firstChild)}
 else if(id==='wablue'||id==='wagreen'){t=el.querySelector('.pn .badge');if(t){var w=document.createElement('div');w.className='bdrow';t.parentNode.insertBefore(w,t);w.appendChild(t);w.appendChild(mk())}}}
function bars(r){var n=(r==null||isNaN(r))?0:Math.max(0,Math.min(4,Math.round((r+110)/12)));
 return '<span class="bars">'+[1,2,3,4].map(function(i){return '<i'+(i<=n?' class="on"':'')+' style="height:'+(i*25)+'%"></i>'}).join('')+'</span>'}
function act(d){return d.mode==='active'}
function own(d){return (d.owner&&d.owner.call||'')}
function oid(d){return (d.owner&&d.owner.id||'')}
function lh(d,n){return (d.lh||[]).slice(0,n).map(function(x){return '<div class="li"><b>'+E(x.call)+'</b><span>'+E(x.proto||'')+'</span><em>TG '+E(x.tg)+'</em><u>'+E(x.time||'')+'</u></div>'}).join('')}
function foot(d){return '<div class="ft"><span>TX '+E(d.tx)+'</span><span>RX '+E(d.rx)+'</span><span>'+E(d.temp)+'\u00b0C</span><span>Carga '+E(d.cpu)+(d.mhz?' '+E(d.mhz)+'MHz':'')+'</span></div>'}
function wa(d){
 return '<div class="top"><span>MMDVM Voice Modem \u00b7 Simplex</span><span>'+E(d.time)+'</span></div>'+
 (act(d)
  ?'<div class="pn"><i class="badge">'+E(d.proto)+'</i><div class="call">'+E(d.call)+'</div><div class="sub">'+E(d.name)+' \u00b7 TG '+E(d.tg)+' '+E(d.tgName)+'</div><div class="row">'+bars(d.rssi)+'<b>'+E(d.secs)+' s</b><span>BER '+E(d.ber)+'%</span></div></div>'
  :'<div class="pn"><div class="clock">'+E(d.time)+'</div><div class="sub">'+E(d.date)+'</div><div class="sub">\u00daltimo: '+E(d.lh&&d.lh[0]?d.lh[0].call+' \u00b7 TG '+d.lh[0].tg:'-')+' \u00b7 QSO hoy '+E(d.qsoHoy)+'</div></div>')+foot(d)}
/* PISTAR-INICIO: skin LCD Pi-Star (segmentos oscuros sobre panel retroiluminado) */
function psH(y){return '1,'+y+' 1.8,'+(y-.8)+' 4.2,'+(y-.8)+' 5,'+y+' 4.2,'+(y+.8)+' 1.8,'+(y+.8)}
function psV(x,a,b){return x+','+a+' '+(x+.8)+','+(a+.8)+' '+(x+.8)+','+(b-.8)+' '+x+','+b+' '+(x-.8)+','+(b-.8)+' '+(x-.8)+','+(a+.8)}
var PS_SP={a:psH(.8),g:psH(5),d:psH(9.2),f:psV(.8,1.2,4.4),b:psV(5.2,1.2,4.4),e:psV(.8,5.6,8.8),c:psV(5.2,5.6,8.8)};
var PS_SM={'0':'abcdef','1':'bc','2':'abged','3':'abgcd','4':'fgbc','5':'afgcd','6':'afgecd','7':'abc','8':'abcdefg','9':'abcdfg','-':'g'};
function psSeg(s,h){
 s=String(s==null?'':s);var x=0,o='';
 for(var i=0;i<s.length;i++){var c=s.charAt(i);
  if(c===':'){o+='<rect class="on" x="'+(x+.9)+'" y="2.8" width="1.3" height="1.3"/><rect class="on" x="'+(x+.9)+'" y="5.9" width="1.3" height="1.3"/>';x+=3}
  else if(c==='.'){o+='<rect class="on" x="'+(x+.6)+'" y="8.5" width="1.4" height="1.4"/>';x+=2.6}
  else if(PS_SM[c]!==undefined){var on=PS_SM[c];'abcdefg'.split('').forEach(function(k){o+='<polygon class="'+(on.indexOf(k)>=0?'on':'off')+'" points="'+PS_SP[k]+'" transform="translate('+x+',0)"/>'});x+=7}
  else x+=3.5}
 var w=x+1.2;
 return '<svg viewBox="0 0 '+w.toFixed(1)+' 10" style="height:'+h+'cqw;width:'+(w*h/10).toFixed(2)+'cqw"><g transform="translate(1.05,0) skewX(-6)">'+o+'</g></svg>'}
function pistar(d){
 var f=flag(d.country,d.call),a=act(d);
 var hd='<div class="r1"><b>'+E(own(d))+'</b>'+(a?'<span class="tag">'+E(d.proto)+'</span>':'<span>En espera</span>')+'</div>';
 var fr='<div class="lc"><span>TX</span>'+psSeg(d.tx,5.2)+'<span class="u">MHz</span><span>RX</span>'+psSeg(d.rx,5.2)+'<span class="u">MHz</span></div>';
 var st=function(t,v,u){return '<div class="st"><small>'+t+'</small><div>'+psSeg(v,5.2)+(u?'<span class="u">'+u+'</span>':'')+'</div></div>'};
 var sts='<div class="sts">'+st('TEMP',d.temp,'\u00b0C')+st('CPU',d.mhz!=null?d.mhz:'--')+st('CARGA',d.cpu)+st('PTT HOY',d.qsoHoy)+'</div>';
 var body=a
  ?'<div class="call">'+(f.e?'<i class="flg">'+f.e+'</i>':'')+E(d.call)+'</div><div class="sub">'+E(d.name)+(d.country?' \u00b7 '+E(d.country):'')+'</div>'+
   '<div class="lc"><span>TG '+E(d.tg)+(d.tgName?' '+E(d.tgName):'')+'</span>'+bars(d.rssi)+psSeg(String(d.secs),6.4)+'<span class="u">s</span><span>BER '+E(d.ber)+'%</span></div>'
  :'<div class="clk">'+psSeg(d.time,17)+'</div><div class="sub">'+E(d.date)+(d.lh&&d.lh[0]?' \u00b7 \u00daltimo '+E(d.lh[0].call)+' TG '+E(d.lh[0].tg):'')+'</div>';
 return hd+body+fr+sts}
var PISTAR_CSS=['.hs-pistar{background-color:#c9d1b2;background-image:radial-gradient(ellipse at 50% 35%,#dde4cb 0%,#c9d1b2 60%,#b9c19f 100%);color:#2f3629;box-shadow:inset 0 0 5cqw rgba(70,80,45,.45);padding:3.5cqw;gap:0;justify-content:space-between;box-sizing:border-box}',
'.hs-pistar>*{flex:none;box-sizing:border-box;overflow:visible;margin:0}',
'.hs-pistar .r1{height:7.5cqw;display:flex;align-items:center;justify-content:space-between;font-size:5.4cqw;line-height:1;border-bottom:.4cqw solid rgba(47,54,41,.35)}',
'.hs-pistar .tag{background:#2f3629;color:#cfd7b8;font-weight:700;font-size:4.2cqw;line-height:1;padding:.9cqw 2.6cqw;border-radius:1cqw}',
'.hs-pistar .call{height:15cqw;display:flex;align-items:center;justify-content:center;font-size:12.5cqw;line-height:1;white-space:nowrap;color:#2f3629;text-shadow:.3cqw .3cqw 0 rgba(255,255,255,.25)}',
'.hs-pistar .call .flg{font-size:7.5cqw;line-height:1;margin-right:2cqw}',
'.hs-pistar .sub{height:5cqw;line-height:5cqw;font-size:3.9cqw;text-align:center;white-space:nowrap;opacity:.85}',
'.hs-pistar .clk{flex:1 1 0;display:flex;align-items:center;justify-content:center;min-height:0}',
'.hs-pistar .lc{height:7cqw;display:flex;align-items:center;justify-content:center;gap:2cqw;white-space:nowrap;font-size:3.8cqw;line-height:1}',
'.hs-pistar svg{display:block;flex:none;overflow:visible}',
'.hs-pistar .u{font-size:3.2cqw;opacity:.8}.hs-pistar .bars{color:#2f3629}',
'.hs-pistar .sts{height:12.5cqw;display:flex;gap:1.6cqw}',
'.hs-pistar .st{flex:1;min-width:0;height:100%;border:.4cqw solid rgba(47,54,41,.4);border-radius:1cqw;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.8cqw;font-size:3cqw;line-height:1;white-space:nowrap}',
'.hs-pistar .st small{font-size:3cqw;line-height:1;opacity:.8}.hs-pistar .st>div{display:flex;align-items:center;gap:1cqw;height:5.2cqw}',
'.hs-pistar svg .on{fill:#2f3629}.hs-pistar svg .off{fill:#2f3629;opacity:.07}'].join('');
/* PISTAR-FIN */
/* BANDERA-INICIO: skin con la bandera del pais de fondo */
function bandera(d){
 if(!act(d))return '<div class="clock">'+E(d.time)+'</div><div class="sub">'+E(d.date)+' \u00b7 QSO hoy '+E(d.qsoHoy)+'</div>'+foot(d);
 var f=flag(d.country,d.call),cc=f.cc.toLowerCase(),nm=String(d.name||'').trim().split(/\s+/)[0],
  pl=[d.city,(d.state&&d.state!==d.city)?d.state:''].filter(function(x){return x}).join(' - ');
 return (cc?'<img class="bgf" alt="" data-cc="'+cc+'" src="flags/'+cc+'.svg" onerror="this.onerror=null;this.src=\'https://flagcdn.com/w640/'+cc+'.png\'">':'')+'<div class="vel"></div>'+
  '<div class="bx1"><div class="call">'+E(d.call)+'</div></div>'+
  (nm?'<div class="bx2"><div class="sub">'+E(nm)+'</div></div>':'')+
  (pl||d.country?'<div class="bx3">'+(pl?'<div class="mid">'+E(pl)+'</div>':'')+(d.country?'<div class="sub">'+E(d.country)+'</div>':'')+'</div>':'')+
  '<div class="pill">'+E(d.proto)+(d.tg?' \u00b7 TG '+E(d.tg):'')+' \u00b7 '+E(d.secs)+' s</div>'}
var BANDERA_CSS='.hs-bandera{position:relative;background-color:#0b1426;background-image:radial-gradient(ellipse at 50% 30%,#16264a 0%,#0b1426 70%);color:#fff;justify-content:center;align-items:center;gap:2.2cqw;padding:4cqw}'+
'.hs-bandera>*{position:relative;z-index:2;flex:none}'+
'.hs-bandera>.bgf{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}'+
'.hs-bandera>.vel{position:absolute;inset:0;z-index:1;background:rgba(0,0,0,.12)}'+
'.hs-bandera>.ft{align-self:stretch}'+
'.hs-bandera .bx1{width:86%;background:rgba(18,72,160,.93);border:.6cqw solid rgba(255,255,255,.9);border-radius:2.4cqw;padding:2cqw;box-shadow:0 1cqw 3cqw rgba(0,0,0,.45)}'+
'.hs-bandera .bx1 .call{font-size:14cqw;color:#fff}'+
'.hs-bandera .bx2{width:56%;background:rgba(14,48,120,.93);border:.5cqw solid rgba(255,255,255,.8);border-radius:2cqw;padding:1.2cqw 2cqw}'+
'.hs-bandera .bx2 .sub{font-size:6cqw;font-weight:700;color:#ffd54f;text-transform:uppercase}'+
'.hs-bandera .bx3{width:80%;background:rgba(40,10,14,.55);border:.4cqw solid rgba(255,255,255,.25);border-radius:2cqw;padding:1.6cqw 2cqw;text-shadow:0 .2cqw .6cqw #000}'+
'.hs-bandera .bx3 .mid{font-size:5.4cqw;font-weight:700;color:#fff;text-transform:uppercase}'+
'.hs-bandera .bx3 .sub{font-size:5cqw;font-weight:700;color:#7fffd4;text-transform:uppercase}'+
'.hs-bandera .pill{font-size:3.2cqw;background:rgba(0,0,0,.55);padding:.6cqw 2.4cqw;border-radius:3cqw;white-space:nowrap}';
/* BANDERA-FIN */
var skins={
 pistar:pistar,
 bandera:bandera,
 g4klx:function(d){return '<div class="r1"><b>'+E(own(d))+'</b><span>'+E(oid(d))+'</span></div>'+
  (act(d)?'<div class="pg">'+E(d.proto)+'</div><div class="sl"><span>Slot 2</span><b>'+E(d.call)+'</b><em>TG '+E(d.tg)+'</em></div><div class="mid">'+E(d.name)+' \u00b7 '+E(d.secs)+' s</div>'
         :'<div class="pg">MMDVM</div><div class="mid big">Listening</div>')+'<div class="ft"><span>'+E(d.date)+'</span><span>'+E(d.time)+'</span></div>'},
 on7lds:function(d){return '<div class="r1"><b>'+E(own(d))+'</b><span>'+E(oid(d))+'</span><em>'+E(d.time)+'</em></div>'+
  (act(d)?'<div class="pg">'+E(d.proto)+' \u00b7 TG '+E(d.tg)+'</div><div class="call">'+E(d.call)+'</div><div class="mid">'+E(d.name)+' \u00b7 '+E(d.secs)+' s \u00b7 BER '+E(d.ber)+'%</div>'
         :'<div class="pg">MMDVM</div><div class="mid big">'+E(d.date)+'</div><div class="mid">QSO hoy '+E(d.qsoHoy)+'</div>')+
  '<div class="ft"><span>'+E(d.iface)+' '+E(d.ip)+'</span><span>'+E(d.temp)+'\u00b0C</span><span>Carga '+E(d.cpu)+'</span></div>'},
 wablue:wa, wagreen:wa,
 ea5sw:function(d){var f=flag(d.country,d.call);
  var head=act(d)
   ?'<div class="hd"><div class="fl">'+(f.e||'')+'<small>'+E(f.cc)+'</small></div><div class="who"><div class="call">'+E(d.call)+'</div><div class="sub">'+E(d.name)+'</div><div class="sub">'+E(d.country)+'</div><div class="chip">'+E(d.proto)+' \u00b7 TG '+E(d.tg)+' \u00b7 '+E(d.secs)+' s</div></div></div>'
   :'<div class="hd"><div class="who"><div class="clock">'+E(d.time)+'</div><div class="sub">'+E(d.date)+' \u00b7 QSO hoy '+E(d.qsoHoy)+'</div></div></div>';
  return head+'<div class="lhl">'+lh(d,6)+'</div>'+foot(d)}
};
var list=[
 {id:'g4klx',name:'G4KLX cl\u00e1sico',src:'g4klx/MMDVMHost'},
 {id:'on7lds',name:'ON7LDS con IP',src:'ON7LDS / Nextion Driver'},
 {id:'wablue',name:'WA6HXG azul',src:'WA6HXG Blue1'},
 {id:'wagreen',name:'WA6HXG verde',src:'WA6HXG Green1'},
 {id:'ea5sw',name:'EA5SW banderas',src:'ea5gvk EA5SW-Flags'},
 {id:'pistar',name:'LCD Pi-Star',src:'Pi-Star MCP'},
 {id:'bandera',name:'Bandera completa',src:'bandera del pa\u00eds de fondo'}];
var CSS='.hs{container-type:inline-size;aspect-ratio:3/2;width:100%;box-sizing:border-box;padding:3cqw;display:flex;flex-direction:column;gap:1.6cqw;overflow:hidden;font-family:"DejaVu Sans Mono",monospace;font-size:3.6cqw;line-height:1.15}'+
'.hs b{font-weight:700}.hs em{font-style:normal}.hs u{text-decoration:none}.hs>*{font-size:3.6cqw}'+
'.hs .r1,.hs .ft,.hs .top,.hs .sl,.hs .row{display:flex;justify-content:space-between;align-items:center;gap:2cqw}'+
'.hs .ft{margin-top:auto;font-size:3.1cqw;opacity:.85}.hs .big{font-size:10cqw;text-align:center;margin:auto 0}.hs .mid{text-align:center}'+
'.hs .call{font-size:13cqw;font-weight:700;text-align:center;line-height:1}.hs .clock{font-size:16cqw;font-weight:700;text-align:center;line-height:1}.hs .sub{text-align:center;font-size:3.6cqw}'+
'.hs .pg{text-align:center;font-size:5cqw;font-weight:700}.hs .sl{font-size:5cqw}'+
'.hs-g4klx{background:#000;color:#fff}.hs-g4klx .pg{color:#4dd0e1}.hs-g4klx .sl{border-top:.4cqw solid #4dd0e1;border-bottom:.4cqw solid #4dd0e1;padding:1.5cqw 0}.hs-g4klx .sl em{color:#ffd54f}.hs-g4klx .call{font-size:11cqw}'+
'.hs-on7lds{background:#0a0a14;color:#e6e6e6}.hs-on7lds .pg{color:#ffd54f}.hs-on7lds .r1 em{color:#ffd54f}.hs-on7lds .call{color:#fff}'+
'.hs-wablue,.hs-wagreen{font-family:system-ui,sans-serif}.hs-wablue{--bg:#0b3a7e;--pn:#0a2f66;--ln:#4aa3ff;--tx:#d6ebff;--ac:#ffffff}.hs-wagreen{--bg:#0a4a1c;--pn:#073a15;--ln:#3dff7a;--tx:#d6ffe0;--ac:#ffffff}'+
'.hs-wablue,.hs-wagreen{background:var(--bg);color:var(--tx)}.hs .top{font-size:3cqw;opacity:.9}.hs .pn{flex:1;display:flex;flex-direction:column;justify-content:center;gap:1.4cqw;background:var(--pn);border:.5cqw solid var(--ln);border-radius:1.5cqw;padding:2cqw}.hs .pn .call,.hs .pn .clock{color:var(--ac)}'+
'.hs .badge{align-self:center;font-style:normal;font-weight:700;font-size:4cqw;padding:.4cqw 3cqw;border:.4cqw solid var(--ln);border-radius:5cqw}.hs .row{justify-content:center;gap:4cqw}'+
'.hs .bars{display:inline-flex;align-items:flex-end;gap:.6cqw;height:5cqw}.hs .bars i{width:1.4cqw;background:currentColor;opacity:.25}.hs .bars i.on{opacity:1}'+
'.hs-ea5sw{background:#14110d;color:#f2e6c9}.hs-ea5sw .hd{display:flex;gap:3cqw;align-items:center;justify-content:center}.hs-ea5sw .fl{width:24cqw;height:16cqw;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:11cqw;border:.4cqw solid #ff9800;border-radius:1cqw;line-height:1}.hs-ea5sw .fl small{font-size:3cqw;color:#ff9800}'+
'.hs-ea5sw .who{flex:1}.hs-ea5sw .who .call,.hs-ea5sw .who .clock{text-align:left;font-size:10cqw}.hs-ea5sw .who .sub{text-align:left}.hs-ea5sw .chip{display:inline-block;margin-top:1cqw;background:#ff9800;color:#14110d;font-weight:700;padding:.4cqw 2cqw;border-radius:1cqw;font-size:3.2cqw}'+
'.hs-ea5sw .lhl{flex:1;border-top:.3cqw solid #5a4a30;padding-top:1cqw;font-size:3.2cqw;display:flex;flex-direction:column;gap:.4cqw;overflow:hidden}.hs-ea5sw .li{display:flex;gap:2cqw}.hs-ea5sw .li b{width:22cqw;color:#ffcc80}.hs-ea5sw .li span{width:10cqw;opacity:.7}.hs-ea5sw .li em{width:18cqw}.hs-ea5sw .li u{margin-left:auto;opacity:.7}'+
'.hs .call,.hs .clock,.hs .big,.hs .sub,.hs .mid,.hs .pg{white-space:nowrap;overflow:hidden;max-width:100%;min-width:0;line-height:1.12}.hs-ea5sw .who{min-width:0}'+
'.hs .r1,.hs .ft,.hs .top,.hs .sl,.hs .row,.hs .chip,.hs .li{white-space:nowrap;overflow:hidden;min-width:0;max-width:100%}'+
'.hs .flg{font-style:normal;display:inline-block;line-height:1;vertical-align:middle;font-family:"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif}'+
'.hs-g4klx .sl .flg{font-size:6.5cqw;margin-right:1.6cqw}.hs-on7lds .call .flg{font-size:9cqw;margin-right:2.2cqw}'+
'.hs .bdrow{display:flex;justify-content:center;align-items:center;gap:2.5cqw}.hs .bdrow .flg{font-size:6cqw}'+PISTAR_CSS+BANDERA_CSS;
function css(){if(!document.getElementById('hs-skins-css')){var s=document.createElement('style');s.id='hs-skins-css';s.textContent=CSS;document.head.appendChild(s)}}
function fit(el){if(!el.clientWidth)return;var n=el.querySelectorAll('.call,.clock,.big,.sub,.mid,.pg,.chip,.r1,.ft,.top,.sl,.row');for(var i=0;i<n.length;i++){var x=n[i];x.style.fontSize='';var f=parseFloat(getComputedStyle(x).fontSize),k=0;while(x.scrollWidth>x.clientWidth+1&&f>7&&k<40){f*=0.93;x.style.fontSize=f+'px';k++}}}
function render(id,el,d){css();if(!skins[id])id='g4klx';var h=skins[id](d),w=el.clientWidth,fk=act(d)?flag(d.country,d.call).e:'';if(el._k===id+h+fk&&el._w===w)return;el._k=id+h+fk;el._w=w;el.className='hs hs-'+id;var ob=el.querySelector('.bgf');el.innerHTML=h;if(ob){var nb=el.querySelector('.bgf');if(nb&&nb.getAttribute('data-cc')&&nb.getAttribute('data-cc')===ob.getAttribute('data-cc'))nb.parentNode.replaceChild(ob,nb)}flagInject(id,el,d);fit(el)}
function mount(w,id,d,alto){css();if(alto)w.style.height=alto+'px';w.style.position='relative';w.style.overflow='hidden';w.style.width='100%';
var c=w._c;if(!c){c=w._c=document.createElement('div');w.innerHTML='';w.appendChild(c)}
c.style.width='480px';c.style.height='320px';c.style.aspectRatio='auto';c.style.position='absolute';c.style.left='0';c.style.top='0';c.style.transformOrigin='0 0';
render(id,c,d);
var W=w.clientWidth,H=w.clientHeight;if(!W||!H)return;var M=5,k=Math.min(W/480,Math.max(10,H-2*M)/320);
c.style.transform='translate('+((W-480*k)/2)+'px,'+((H-320*k)/2)+'px) scale('+k+')';
var bg=getComputedStyle(c).backgroundColor;if(w._bg!==bg){w._bg=bg;w.style.background=bg}}
return {list:list,render:render,mount:mount,flag:flag}
})();

/* ---------- PANTALLA HOTSPOT (estilo Nextion MMDVM) ---------- */
// Datos del equipo: pcbox-hscard.service (puerto 5016). QSO activo: window.QSO_ACTIVOS
// (lo llena cargarQsoActivos cada 1 s; esta tarjeta no hace consultas extra para eso).
var hsnxHw = null, hsnxT0 = 0, hsnxPtt = null, hsnxPttT = 0;
function hsnxApi(){ return 'http://' + location.hostname + ':5016/api/hscard'; }
function hsnxSet(id, h){ const e = document.getElementById(id); if(e && e._h !== h){ e._h = h; e.innerHTML = h; } }
function hsnxTxt(id, t){ const e = document.getElementById(id); if(e && e.textContent !== t) e.textContent = t; }
function hsnxModo(m){
  const COL = {DMR:'#ff9800', YSF:'#ab47bc', P25:'#29b6f6', NXDN:'#26a69a', 'D-STAR':'#ef5350', POCSAG:'#8d6e63'};
  m = String(m || '').toUpperCase();
  const x = m.match(/(DMR|YSF|P25|NXDN)2(DMR|YSF|P25|NXDN)/);
  if(x) return [x[1] + '→' + x[2], COL[x[1]]];
  for(const k of ['DMR', 'YSF', 'P25', 'NXDN', 'POCSAG']) if(m.includes(k)) return [k, COL[k]];
  if(/D-?STAR/.test(m)) return ['D-STAR', COL['D-STAR']];
  return [m || '?', '#78909c'];
}
function hsnxReloj(){
  if(!hsnxHw || !hsnxHw.hora) return '--:--:--';
  const a = hsnxHw.hora.split(':').map(Number), p = n => String(n).padStart(2, '0');
  const t = (a[0] * 3600 + a[1] * 60 + a[2] + Math.floor((Date.now() - hsnxT0) / 1000)) % 86400;
  return p(Math.floor(t / 3600)) + ':' + p(Math.floor(t % 3600 / 60)) + ':' + p(t % 60);
}
var hsnxVisto = {};
function hsnxSegundos(q){
  const k = (q.callsign || '') + '|' + (q.inicio || '');
  if(hsnxVisto.k !== k) hsnxVisto = {k: k, t0: Date.now()};
  const f = (Date.now() - hsnxVisto.t0) / 1000;
  const t = Date.parse(String(q.inicio || '').replace(' ', 'T').split('.')[0] + 'Z');
  let seg = (Date.now() - t) / 1000;
  if(!(seg >= 0 && seg < 3600)) seg = f;   // hora de inicio inválida o reloj del hotspot adelantado: contar desde que se vio
  return Math.floor(seg);
}
function hsnxPintarHw(){
  const h = hsnxHw || {};
  hsnxTxt('nx-tx', h.tx || '--'); hsnxTxt('nx-rx', h.rx || '--');
  hsnxTxt('nx-t', h.temp != null ? h.temp + ' °C' : '--');
  const t = document.getElementById('nx-t');
  if(t) t.style.color = h.temp >= 70 ? '#ff5252' : h.temp >= 60 ? '#ffb300' : '#69f0ae';
  hsnxTxt('nx-f', h.mhz != null ? h.mhz + ' MHz' : '--');
  hsnxTxt('nx-l', h.load || '--');
  hsnxTxt('nx-q', hsnxPtt != null ? String(hsnxPtt) : '--');
  hsnxTxt('nx-foot', h.ok ? 'MMDVM GATEWAY  ' + (h.iface || '') + ': ' + (h.ip || '') : 'sin conexión con el hotspot');
}
function nxFlag(q){
  try{
    const f = ((typeof lhUltimosDatos !== 'undefined' && Array.isArray(lhUltimosDatos)) ? lhUltimosDatos : []).find(x => x.callsign === q.callsign) || {};
    const b = HSSkins.flag(f.country, q.callsign);
    return b.e ? '<span class="nx-flg" title="' + hsEsc(f.country || b.cc) + '">' + b.e + '</span>' : '';
  }catch(e){ return ''; }
}
function hsnxPintar(){
  const card = document.getElementById('hsnx');
  if(!card || cerrada('hsnx') || card.classList.contains('hidden')) return;
  const on = !!(hsnxHw && hsnxHw.ok);
  card.classList.toggle('nx-off', !on);
  hsnxTxt('nx-estado', on ? 'en línea' : (hsnxHw ? 'sin conexión' : '--'));
  hsnxTxt('nx-dt', on ? (window.hsnxFecha ? hsnxFecha() : '') + ' ' + hsnxReloj() : '');
  const q = (hsSel === 1) ? ((window.QSO_ACTIVOS || [])[0] || null) : null;
  if(q){
    const m = hsnxModo(q.protocolo), col = m[1];
    hsnxSet('nx-logo', '<span class="nx-bd" style="background:' + col + '">' + hsEsc(m[0]) + '</span>');
    const dir = q.via === 'RF' ? 'RF → RED' : 'RED → RF';
    hsnxSet('nx-main', '<div class="nx-big" style="color:' + col + '">' + nxFlag(q) + hsEsc(q.callsign || '--') + '<span class="nx-seg" id="nx-seg"></span></div>' +
      '<div class="nx-mid">' + (q.target ? hsEsc(q.target) : '') + (q.slot ? ' · TS' + hsEsc(q.slot) : '') + ' · ' + dir + '</div>' +
      '<div class="nx-sm">desde ' + hsEsc(horaDeInicio(q.inicio)) + '</div><div class="nx-sm" id="nx-sig"></div>');
    hsnxTxt('nx-seg', String(hsnxSegundos(q)));
    const sg = document.getElementById('nx-sig'); if(sg) sg.innerHTML = hsnxSigHtml(q.callsign);
  }else{
    hsnxSet('nx-logo', '<span class="nx-mm">MMDVM</span>');
    hsnxSet('nx-main', on ? '<div class="nx-big">' + hsnxReloj() + '</div><div class="nx-sm">' + hsEsc(window.hsnxFecha ? hsnxFecha() : '') + '</div>'
                          : '<div class="nx-sm">sin conexión con el hotspot</div>');
  }
}
async function cargarHsNx(){
  if(cerrada('hsnx')) return;
  try{ hsnxHw = await getJSON(hsnxApi() + '?hs=' + hsSel); hsnxT0 = Date.now(); }
  catch(e){ hsnxHw = {ok: false}; }
  if(Date.now() - hsnxPttT > 30000 && (!window.DMRS_PIEZAS || window.DMRS_PIEZAS.ranking)){
    hsnxPttT = Date.now();
    try{
      const by = (typeof rkModo !== 'undefined') ? rkModo : 'ptt';
      const r = await getJSON(EP.ranking + '?period=day&by=' + by + '&min=0&limit=1&hs=' + hsSel);
      hsnxPtt = (r && r.total != null) ? r.total : null;
    }catch(e){ hsnxPtt = null; }
  }
  hsnxPintarHw(); hsnxPintar();
}
/* ---------- Pantalla Hotspot: barras de intensidad de señal (RSSI de BrandMeister) ---------- */
function hsnxBarras(r){
  const n = (r == null || isNaN(r)) ? 0 : Math.max(0, Math.min(5, Math.round((r + 110) / 10)));
  const col = n >= 4 ? '#39ff14' : (n >= 2 ? '#ffb000' : '#ff4d4d');
  return '<span style="display:inline-flex;align-items:flex-end;gap:3px;height:16px;vertical-align:middle">' +
    [1, 2, 3, 4, 5].map(i => '<i style="display:inline-block;width:20px;height:' + (i * 20) + '%;background:' + (i <= n ? col : 'rgba(255,255,255,.18)') + '"></i>').join('') + '</span>';
}
function hsnxSigDe(call){
  if(!call) return null;
  const c = window.hsnxSig = window.hsnxSig || {};
  if(Object.keys(c).length > 50){ for(const k in c) delete c[k]; }
  const s = c[call] || (c[call] = {rssi: null, t: 0, p: false});
  if(!s.p && Date.now() - s.t > 3000 && (!window.DMRS_PIEZAS || window.DMRS_PIEZAS.brandmeister)){
    s.p = true;
    getJSON('http://' + location.hostname + ':5007/rssi?call=' + encodeURIComponent(call))
      .then(r => { s.rssi = (r && r.rssi != null) ? r.rssi : null; })
      .catch(() => {})
      .finally(() => { s.t = Date.now(); s.p = false; });
  }
  return s.rssi;
}
function hsnxSigHtml(call){
  const r = hsnxSigDe(call);
  return '<span data-requiere-pieza="brandmeister">' + hsnxBarras(r) + ' <span style="font-size:0.85em;opacity:.8">' + (r == null ? 'sin dato de señal' : r + ' dBm') + '</span></span>';
}
/* ---------- SKINS de la tarjeta Pantalla Hotspot (patch_skins) ---------- */
var hsnxSkin = localStorage.getItem('pcbox-hs-skin') || 'hs3awo';
function hsnxHoraLocal(u){
  const t = Date.parse(String(u || '').replace(' ', 'T').split('.')[0] + 'Z');
  return isNaN(t) ? '' : new Date(t).toLocaleTimeString('es-CL', {hour: '2-digit', minute: '2-digit', hour12: false});
}
/* BANDERA: datos del colega (ciudad/pais) desde RadioID, con cache */
function hsnxRidDe(call){
  if(!call) return null;
  const c = window.hsnxRid = window.hsnxRid || {};
  if(Object.keys(c).length > 80){ for(const k in c) delete c[k]; }
  const s = c[call] || (c[call] = {d: null, t: 0, p: false});
  if(!s.d && !s.p && Date.now() - s.t > 10000 && (!window.DMRS_PIEZAS || window.DMRS_PIEZAS.radioid)){
    s.p = true;
    getJSON(EP.radioid + '?q=' + encodeURIComponent(call))
      .then(r => { s.d = (r && r.found) ? r : {}; })
      .catch(() => {})
      .finally(() => { s.t = Date.now(); s.p = false; });
  }
  return s.d;
}
function hsnxDatos(q){
  const h = hsnxHw || {};
  const lh = (typeof lhUltimosDatos !== 'undefined' && Array.isArray(lhUltimosDatos)) ? lhUltimosDatos : [];
  const tg = s => String(s || '').replace(/^TG\s*/i, '');
  let id = '@@DMR@@';
  try{ const i = JSON.parse(localStorage.getItem('pcbox-identidad') || '{}'); id = i.dmrid || i.dmrId || i.dmr_id || id; }catch(e){}
  const cs = document.querySelector('.identity .callsign');
  const d = {mode: q ? 'active' : 'idle', owner: {call: cs ? cs.textContent.trim() : '', id: id},
    date: (window.hsnxFecha ? hsnxFecha() : ''), time: hsnxReloj(), tx: h.tx || '--', rx: h.rx || '--', temp: h.temp != null ? h.temp : '--',
    cpu: h.load || '--', mhz: h.mhz, ip: h.ip || '--', iface: h.iface || '', qsoHoy: hsnxPtt != null ? hsnxPtt : '--',
    lh: lh.slice(0, 6).map(x => ({call: x.callsign, proto: hsnxModo(x.mode)[0], tg: tg(x.target), time: hsnxHoraLocal(x.time_utc)}))};
  if(q){
    const f = lh.find(x => x.callsign === q.callsign) || {};
    const rr = hsnxRidDe(q.callsign) || {}, lim = s => { s = String(s == null ? '' : s).trim(); return /^(undefined|null|none|nan|-+)$/i.test(s) ? '' : s; };
    d.call = lim(q.callsign) || '--'; d.name = lim(f.name) || lim(rr.name); d.country = lim(f.country) || lim(rr.country); d.city = lim(rr.city); d.state = lim(rr.state);
    d.proto = hsnxModo(q.protocolo)[0]; d.tg = lim(tg(q.target)); d.tgName = ''; d.secs = hsnxSegundos(q);
    d.rssi = hsnxSigDe(q.callsign); d.ber = '--';
  }
  return d;
}
var hsnxPintarOrig = hsnxPintar;
hsnxPintar = function(){
  const card = document.getElementById('hsnx');
  if(!card || cerrada('hsnx') || card.classList.contains('hidden')) return;
  const sk = document.getElementById('nx-skin'), body = sk ? sk.parentNode : null;
  if(!sk || hsnxSkin === 'hs3awo' || !window.HSSkins){
    if(sk) sk.style.display = 'none';
    if(body){ body.classList.remove('nx-skin-on'); for(const e of body.children) if(e !== sk) e.style.display = ''; }
    return hsnxPintarOrig();
  }
  body.classList.add('nx-skin-on');
  for(const e of body.children) if(e !== sk) e.style.display = 'none';
  sk.style.display = '';
  const on = !!(hsnxHw && hsnxHw.ok);
  card.classList.toggle('nx-off', !on);
  hsnxTxt('nx-estado', on ? 'en línea' : (hsnxHw ? 'sin conexión' : '--'));
  const q = (hsSel === 1) ? ((window.QSO_ACTIVOS || [])[0] || null) : null;
  const lib = document.querySelector('.grid').classList.contains('libre'), hd = card.querySelector('.card-head');
  const alto = lib ? Math.max(60, card.clientHeight - (hd ? hd.offsetHeight : 0) - 2) : Math.round(sk.parentNode.clientWidth * 2 / 3);
  if(!card._ro && window.ResizeObserver){ card._ro = new ResizeObserver(function(){ hsnxPintar(); }); card._ro.observe(card); }
  HSSkins.mount(sk, hsnxSkin, hsnxDatos(q), alto);
};
function hsnxCfgPrev(){
  const e1 = document.getElementById('nx-cfg-p1'), e2 = document.getElementById('nx-cfg-p2');
  if(!e1 || !e2 || !window.HSSkins) return;
  if(hsnxSkin === 'hs3awo'){
    e1.innerHTML = '<div class="qsl-hint">Skin original: se ve directamente en la tarjeta.</div>'; e2.innerHTML = ''; return;
  }
  const base = hsnxDatos(null);
  HSSkins.render(hsnxSkin, e1, base);
  HSSkins.render(hsnxSkin, e2, Object.assign({}, base, {mode: 'active', call: 'CE1ABC', name: 'Colega (demo)', country: 'Chile', city: 'Santiago',
    proto: 'DMR', tg: '730', tgName: 'Chile', secs: 12, rssi: -80, ber: '0.3'}));
}
/* HSOPC-INICIO: botón Opciones en Pantalla Hotspot (cambio rápido de skin) */
(function(){
  var st = document.createElement('style');
  st.textContent = '.nx-opt-btn{margin-left:auto;margin-right:8px;background:transparent;color:inherit;border:1px solid var(--accent,#4d7cff);border-radius:4px;padding:1px 8px;font-size:11px;cursor:pointer;font-family:inherit}'
    + '.nx-opt-btn:hover{background:var(--accent,#4d7cff);color:#fff}'
    + '#nx-opt-pan{position:fixed;z-index:99999;min-width:230px;max-width:90vw;padding:10px 12px;border:1px solid var(--accent,#4d7cff);border-radius:6px;box-shadow:0 6px 20px rgba(0,0,0,.45);font-size:13px}'
    + '#nx-opt-pan .nx-opt-tit{font-weight:bold;margin-bottom:6px}';
  document.head.appendChild(st);
  var btn = document.getElementById('nx-opt-btn'), pan = null;
  if(!btn) return;
  function cerrar(){ if(pan){ pan.remove(); pan = null; } }
  ['mousedown','pointerdown','touchstart','dblclick'].forEach(function(t){
    btn.addEventListener(t, function(e){ e.stopPropagation(); });
  });
  btn.addEventListener('click', function(e){
    e.stopPropagation();
    if(pan){ cerrar(); return; }
    if(!window.HSSkins) return;
    var card = document.getElementById('hsnx'), cs = getComputedStyle(card);
    var bg = cs.backgroundColor;
    if(!bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') bg = getComputedStyle(document.body).backgroundColor;
    var L = [{id: 'hs3awo', name: 'Actual (HS3AWO)', src: 'diseño original de pcbox'}].concat(HSSkins.list);
    pan = document.createElement('div');
    pan.id = 'nx-opt-pan';
    pan.style.background = bg;
    pan.style.color = cs.color;
    pan.innerHTML = '<div class="nx-opt-tit">Skin de la pantalla</div>' + L.map(function(x){
      return '<label style="display:block;margin:4px 0;cursor:pointer"><input type="radio" name="nx-opt-skin" value="' + x.id + '"' +
        (x.id === hsnxSkin ? ' checked' : '') + '> ' + x.name + '</label>';
    }).join('') + '<div style="margin-top:8px;border-top:1px solid currentColor;padding-top:6px"><div class="nx-opt-tit">Retardo de audio en vivo (🔊): <span id="nx-jit-v"></span> s</div><input type="range" id="nx-jit" min="0.1" max="1.5" step="0.05" style="width:100%"><div style="font-size:11px;opacity:.75">Menos = más en tiempo real, pero puede cortarse. Más = más estable. Rige desde la próxima transmisión.</div></div>';
    (function(){
      var s = pan.querySelector('#nx-jit'), l = pan.querySelector('#nx-jit-v');
      var v = parseFloat(localStorage.getItem('pcbox-hs-jit')); if(!(v >= 0.1 && v <= 1.5)) v = 0.35;
      s.value = v; l.textContent = v.toFixed(2);
      s.oninput = function(){ l.textContent = parseFloat(s.value).toFixed(2); };
    })();
    pan.onchange = function(ev){
      if(ev.target.id === 'nx-jit'){ if(window.hsJitSet) window.hsJitSet(parseFloat(ev.target.value)); return; }
      var v = ev.target.value; if(!v) return;
      hsnxSkin = v; localStorage.setItem('pcbox-hs-skin', v);
      hsnxCfgPrev(); hsnxPintar();
      var l = document.getElementById('nx-cfg-lista');
      if(l){ var r = l.querySelector('input[value="' + v + '"]'); if(r) r.checked = true; }
    };
    document.body.appendChild(pan);
    var r = btn.getBoundingClientRect(), w = pan.offsetWidth;
    pan.style.top = (r.bottom + 4) + 'px';
    pan.style.left = Math.max(4, Math.min(r.left, window.innerWidth - w - 4)) + 'px';
  });
  document.addEventListener('click', function(e){ if(pan && !pan.contains(e.target)) cerrar(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') cerrar(); });
})();
/* HSOPC-FIN */
/* VIVO-INICIO: escucha en vivo de la transmisión activa (Pantalla Hotspot) */
(function(){
  var st = document.createElement('style');
  st.textContent = '.nx-live-btn{margin-right:8px;background:transparent;color:inherit;border:1px solid var(--accent,#4d7cff);border-radius:4px;padding:1px 8px;font-size:11px;cursor:pointer;font-family:inherit}'
    + '.nx-live-btn:hover{background:var(--accent,#4d7cff);color:#fff}'
    + '.nx-live-btn.on{background:#2e7d32;border-color:#2e7d32;color:#fff}'
    + '.nx-live-btn.tx{background:#c62828;border-color:#c62828;color:#fff}'
    + '.nx-live-btn.err{background:#ef6c00;border-color:#ef6c00;color:#fff}';
  document.head.appendChild(st);
  var btn = document.getElementById('nx-live-btn');
  if(!btn) return;
  var ctx = null, gn = null, es = null, t = 0, JIT = (function(){ var v = parseFloat(localStorage.getItem('pcbox-hs-jit')); return v >= 0.1 && v <= 1.5 ? v : 0.35; })();
  window.hsJitSet = function(v){ if(v >= 0.1 && v <= 1.5){ JIT = v; try{ localStorage.setItem('pcbox-hs-jit', v); }catch(e){} } };
  var TIP = 'Escuchar en vivo la transmisión activa';
  function estado(cls, tip, txt){ btn.className = 'nx-live-btn' + (cls ? ' ' + cls : ''); btn.title = tip; btn.textContent = txt || '🔊'; }
  function pcm(s){
    var x = atob(s), n = x.length >> 1, f = new Float32Array(n);
    for(var i = 0; i < n; i++){ var v = x.charCodeAt(2 * i) | (x.charCodeAt(2 * i + 1) << 8); if(v & 32768) v -= 65536; f[i] = v / 32768; }
    return f;
  }
  function play(f){
    var bf = ctx.createBuffer(1, f.length, 8000); bf.copyToChannel(f, 0);
    var s = ctx.createBufferSource(); s.buffer = bf; s.connect(gn);
    var n = ctx.currentTime; if(t < n + 0.02) t = n + JIT;
    s.start(t); t += bf.duration;
  }
  function parar(){ if(es){ es.close(); es = null; } t = 0; estado('', TIP); }
  ['mousedown','pointerdown','touchstart','dblclick'].forEach(function(ev){ btn.addEventListener(ev, function(e){ e.stopPropagation(); }); });
  btn.addEventListener('click', function(e){
    e.stopPropagation();
    if(es){ parar(); return; }
    try{
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      if(!gn){ gn = ctx.createGain(); gn.connect(ctx.destination); }
    }catch(x){ estado('err', 'Este navegador no puede reproducir audio', '🔊 ⚠'); return; }
    estado('', 'Conectando…', '🔊…');
    es = new EventSource('http://' + location.hostname + ':5021/api/rec/live/stream');
    es.onmessage = function(ev){
      var m; try{ m = JSON.parse(ev.data); }catch(x){ return; }
      if(m.t === 'a') play(pcm(m.p));
      else if(m.t === 'ini'){ t = 0; estado('tx', 'En vivo: ' + (m.call || m.src) + ' → TG ' + m.dst + ' (TS' + m.slot + ')', '🔊 ' + (m.call || m.src)); }
      else if(m.t === 'call'){ estado('tx', 'En vivo: ' + m.call, '🔊 ' + m.call); }
      else if(m.t === 'fin'){ t = 0; estado('on', 'Escuchando, en espera. Pulsa para detener', '🔊 ON'); }
      else if(m.t === 'estado'){
        if(m.error) estado('err', m.error, '🔊 ⚠');
        else if(m.conectado) estado('on', 'Escuchando, en espera. Pulsa para detener', '🔊 ON');
        else estado('', 'Conectando con el hotspot…', '🔊…');
      }
    };
    es.onerror = function(){ estado('err', 'Sin respuesta del servicio de grabaciones (puerto 5021). Reintentando…', '🔊 ⚠'); };
  });
})();
/* VIVO-FIN */

function hsnxCfgInit(){
  const p = document.getElementById('nx-cfg-lista');
  if(!p || !window.HSSkins) return;
  const L = [{id: 'hs3awo', name: 'Actual (HS3AWO)', src: 'diseño original de pcbox'}].concat(HSSkins.list);
  p.innerHTML = L.map(s => '<label style="display:block;margin:4px 0"><input type="radio" name="nx-skin" value="' + s.id + '"' +
    (s.id === hsnxSkin ? ' checked' : '') + '> ' + s.name + ' <span class="nx-sm">' + s.src + '</span></label>').join('');
  p.onchange = ev => { hsnxSkin = ev.target.value; localStorage.setItem('pcbox-hs-skin', hsnxSkin); hsnxCfgPrev(); hsnxPintar(); };
  const tab = document.querySelector('[data-cfg="hsnx"]');
  if(tab) tab.addEventListener('click', hsnxCfgPrev);
  hsnxCfgPrev();
}
hsnxCfgInit();
document.addEventListener('qso-activos', hsnxPintar);
setInterval(() => { if(!document.hidden) hsnxPintar(); }, 1000);
cargarHsNx();
// Primera vez: ubicar la tarjeta en el primer hueco libre de la disposición libre (cuando el nucleo ya cargó)
window.addEventListener('load', function(){
  try{
    if(localStorage.getItem('pcbox-hsnx-colocada')) return;
    const l = JSON.parse(localStorage.getItem('pcbox-layout-v1') || '{}');
    if(l && l.hsnx && window.pcboxLayout){
      localStorage.setItem('pcbox-hsnx-colocada', '1');
      window.pcboxLayout.colocar(['hsnx']);
      tarjetasRefrescar();
    }
  }catch(e){}
});
