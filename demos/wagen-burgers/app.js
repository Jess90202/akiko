const RUTA_FOTOS='fotos/';
const MAX_CANT=20;
const FORMA={domicilio:'A domicilio',pickup:'Paso por mi pedido',uber:'Mando mi Uber'};
const sinMovimiento=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let carrito=[];
let intentado=false;
let enHoja=null;
let cantHoja=1;
let ubic=null;

const unitario=l=>precioDe(plato(l.id))+(l.tune?TUNEO[plato(l.id).cat].p:0);
const nombre=()=>$('#nombre').value.trim();
const tel=()=>$('#tel').value.replace(/\D/g,'');
const dir=()=>$('#dir').value.trim();
const km=()=>parseFloat($('#km').value.replace(',','.'));
const pagaCon=()=>Number($('#paga-con').value.replace(/\D/g,''))||0;
const pago=()=>entrega()==='uber'?'whatsapp':$('input[name=pago]:checked').value;
const entrega=()=>$('input[name=entrega]:checked')?.value||'pickup';
const fuera=()=>entrega()==='domicilio'&&km()>RADIO_KM();
const sinTxt=l=>l.quitar.map(q=>'sin '+q).join(', ');
const tuneoTxt=l=>TUNEO[plato(l.id).cat].t;
const detalle=l=>{
  const t=[l.opcion&&OPCIONES[l.id].t+': '+l.opcion,sinTxt(l),l.tune&&tuneoTxt(l),l.nota&&'nota: '+l.nota].filter(Boolean).join(' · ');
  return t.charAt(0).toUpperCase()+t.slice(1);
};
const fotoDe=(p,i)=>{const f=FOTOS[p.cat];return f&&f[i%f.length]};
const ponerAuto=(n,p)=>n.querySelectorAll('use').forEach(u=>u.setAttribute('href','#'+autoDe(p)));

function tarjeta(p,i){
  const pau=pausado(p.id),f=fotoDe(p,i);
  const n=clonar('t-plato',{n:p.n,desc:p.d,precio:fmt(precioDe(p)),accion:pau?'Pausado hoy':'Agregar'});
  n.dataset.lado=i%2?'d':'i';
  n.dataset.pausado=pau;
  ponerAuto(n,p);
  const cofre=n.querySelector('.cofre');
  if(COFRES[p.id]){
    cofre.src=`cofres/${p.id}.webp`;
    cofre.width=640;
    cofre.height=COFRES[p.id];
  }else cofre.replaceWith(clonar('t-cono'));
  const foto=n.querySelector('.foto');
  if(f){
    foto.querySelector('img').src=RUTA_FOTOS+f;
    foto.dataset.foto=p.id;
    foto.setAttribute('aria-label',`Ver foto de ${p.n} en grande`);
  }else{
    const caja=document.createElement('div');
    caja.className='foto sin-foto';
    caja.append(foto.querySelector('svg'));
    foto.replaceWith(caja);
  }
  const b=n.querySelector('[data-add]');
  b.dataset.add=p.id;
  b.disabled=pau;
  return n;
}

function letrero(t,lado,grande){
  const n=clonar('t-letrero',{t});
  n.dataset.lado=lado;
  if(grande)n.firstElementChild.classList.add('grande');
  return n;
}

function renderMenu(){
  $('#menu').replaceChildren($('#ruta'),...CATS.map(c=>{
    const platos=PLATOS.filter(p=>p.cat===c.id);
    const sec=clonar('t-cat',{n:c.n,cuenta:`${platos.length} opciones`,note:c.note});
    sec.id='cat-'+c.id;
    sec.querySelector('[data-f=note]').hidden=!c.note;
    sec.querySelector('[data-lista]').append(
      letrero(c.letrero,'d',true),
      ...platos.flatMap((p,i)=>[...LETREROS.filter(l=>l.antes===p.id).map(l=>letrero(l.t,l.lado)),tarjeta(p,i)]),
      ...(c===CATS.at(-1)?[letrero('Parada: nuestra historia','i',true)]:[])
    );
    return sec;
  }));
  trazar();
  observar();
}

function trazar(){
  const m=$('#menu'),c=m.clientWidth/2,arriba=m.getBoundingClientRect().top;
  const a=parseFloat(getComputedStyle(m).getPropertyValue('--a'));
  const trazos=$$('.lista').map(l=>{
    const r=l.getBoundingClientRect();
    const pts=[[c,r.top-arriba],...[...l.querySelectorAll('.plato')].map(p=>{
      const f=p.querySelector('.foto').getBoundingClientRect();
      return[c+(p.dataset.lado==='i'?-a:a),f.top+f.height/2-arriba];
    }),[c,r.bottom-arriba]];
    return`M${pts[0]}`+pts.slice(1).map((p,i)=>{const y=(pts[i][1]+p[1])/2;return`C${pts[i][0]} ${y} ${p[0]} ${y} ${p}`}).join('');
  });
  $('#ruta').setAttribute('viewBox',`0 0 ${m.clientWidth} ${m.clientHeight}`);
  $$('#ruta path').forEach(p=>p.setAttribute('d',trazos.join('')));
}

let vigia;
function observar(){
  vigia?.disconnect();
  vigia=new IntersectionObserver(es=>{
    const e=es.filter(x=>x.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];
    if(e)$$('.chip').forEach(c=>c.classList.toggle('activo',c.getAttribute('href')==='#'+e.target.id));
  },{rootMargin:'-130px 0px -60% 0px'});
  $$('.cat').forEach(s=>vigia.observe(s));
}

function pintarEstado(){
  const s=openState();
  $$('[data-semaforo]').forEach(e=>{
    e.dataset.estado=s.estado;
    e.querySelector('[data-semaforo-texto]').textContent=s.texto;
  });
  $$('[data-solo-cerrado]').forEach(e=>{e.hidden=s.estado!=='cerrado'});
}

function pintarDatos(){
  const valores={envio:fmt(cfgVivo().envio),radio:cfgVivo().radio,lugares:CFG.lugares};
  $$('[data-cfg]').forEach(e=>{e.textContent=valores[e.dataset.cfg]});
  $('#horario').replaceChildren(...HORARIO_TXT.map(x=>clonar('t-hora',x)));
}

function anunciar(texto){
  const a=$('#anuncio');
  a.textContent='';
  requestAnimationFrame(()=>{a.textContent=texto});
}

function rebote(){
  const b=$('#btn-combi');
  b.classList.remove('rebote');
  void b.offsetWidth;
  b.classList.add('rebote');
}

function volar(desde,auto){
  if(sinMovimiento())return Promise.resolve();
  const destino=$('#btn-combi').getBoundingClientRect();
  const el=$('#t-vuelo').content.firstElementChild.cloneNode(true);
  el.querySelector('use').setAttribute('href','#'+auto);
  el.style.left=desde.left+desde.width/2-28+'px';
  el.style.top=desde.top+desde.height/2-14+'px';
  document.body.append(el);
  const dx=destino.left+destino.width/2-(desde.left+desde.width/2);
  const dy=destino.top+destino.height/2-(desde.top+desde.height/2);
  return el.animate([
    {transform:'translate(0,0) scale(1)'},
    {transform:`translate(${dx*.5}px,${dy*.5-70}px) scale(1.15)`,offset:.5},
    {transform:`translate(${dx}px,${dy}px) scale(.6)`}
  ],{duration:500,easing:'cubic-bezier(0.23,1,0.32,1)',fill:'forwards'}).finished.finally(()=>el.remove());
}

function pintarHoja(){
  const tune=TUNEO[enHoja.cat]&&$('#tunear').checked;
  $('#cant-hoja').textContent=cantHoja;
  $('#subir').textContent=`Subir a la combi · ${fmt((precioDe(enHoja)+(tune?TUNEO[enHoja.cat].p:0))*cantHoja)}`;
}

function abrirHoja(id){
  const p=plato(id);
  if(!p||pausado(id))return;
  enHoja=p;
  cantHoja=1;
  const f=fotoDe(p,PLATOS.filter(x=>x.cat===p.cat).indexOf(p)),img=$('#hoja-img');
  img.hidden=!f;
  if(f)img.src=RUTA_FOTOS+f;
  $('#hoja-foto').classList.toggle('sin-foto',!f);
  $('#hoja-n').textContent=p.n;
  $('#hoja-d').textContent=p.d;
  ['#hoja-auto','#hoja-auto-g'].forEach(s=>$(s).setAttribute('href','#'+autoDe(p)));
  const quitar=QUITAR[p.cat]??[],op=OPCIONES[p.id],tuneo=TUNEO[p.cat];
  $('#hoja-quitar').replaceChildren(...quitar.map(q=>{
    const n=clonar('t-chip',{n:'Sin '+q});
    n.querySelector('input').value=q;
    return n;
  }));
  $('#hoja-quitar').parentElement.hidden=!quitar.length;
  $('#hoja-opcion').hidden=!op;
  if(op){
    $('#hoja-opcion-t').textContent=op.t;
    $('#hoja-opciones').replaceChildren(...op.l.map((o,i)=>{
      const n=clonar('t-chip',{n:o}),inp=n.querySelector('input');
      inp.type='radio';
      inp.name='opcion';
      inp.value=o;
      inp.checked=!i;
      return n;
    }));
  }
  $('#hoja-tunear').hidden=!tuneo;
  if(tuneo)$('#hoja-tunear span').textContent=`${tuneo.t} +${fmt(tuneo.p)}`;
  $('#tunear').checked=false;
  $('#nota').value='';
  pintarHoja();
  $('#hoja').showModal();
}

let fotoId=null;
function abrirFoto(id){
  const p=plato(id),f=fotoDe(p,PLATOS.filter(x=>x.cat===p.cat).indexOf(p));
  fotoId=id;
  const img=$('#fd-img');
  img.src=RUTA_FOTOS+f.replace('.webp','-grande.webp');
  img.alt=`Foto provisional de ${p.n}`;
  $('#fd-n').textContent=p.n;
  $('#fd-precio').textContent=fmt(precioDe(p));
  $('#fd-agregar').disabled=pausado(id);
  $('#fd-agregar').textContent=pausado(id)?'Pausado hoy':'Agregar';
  $('#foto-dlg').showModal();
}

function subirALaCombi(e){
  e.preventDefault();
  const p=enHoja,cant=cantHoja;
  const quitar=$$('#hoja-quitar input:checked').map(i=>i.value).sort();
  const tune=!!TUNEO[p.cat]&&$('#tunear').checked;
  const opcion=OPCIONES[p.id]?$('#hoja-opciones input:checked').value:'';
  const nota=$('#nota').value.trim().slice(0,120);
  const k=[p.id,opcion,quitar.join(','),tune?'t':'',nota.toLowerCase()].join('|');
  const desde=$('#subir').getBoundingClientRect();
  $('#hoja').close();
  const l=carrito.find(x=>x.k===k);
  if(l)l.cant=Math.min(MAX_CANT,l.cant+cant);
  else carrito.push({k,id:p.id,cant,opcion,quitar,tune,nota});
  render();
  anunciar(`${p.n} agregado a tu combi`);
  volar(desde,autoDe(p)).then(rebote);
}

function abrirCarrito(){
  $('#tk-fecha').textContent=new Date().toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'});
  $('#carrito').showModal();
}

function renderLineas(){
  $('#lineas').replaceChildren(...carrito.map(l=>{
    const p=plato(l.id);
    const n=clonar('t-linea',{n:p.n,det:detalle(l),cant:l.cant,qty:l.cant,precio:fmt(unitario(l)*l.cant)});
    n.dataset.k=l.k;
    n.querySelector('[data-f=det]').hidden=!detalle(l);
    ponerAuto(n,p);
    return n;
  }));
}

function pagoCorto(){
  const t=totales().total;
  return entrega()==='domicilio'&&pago()==='efectivo'&&pagaCon()&&pagaCon()<t?`Es menos que el total (${fmt(t)})`:'';
}

function textoPago(){
  const p=pago();
  if(p==='whatsapp')return 'Pago: lo acordamos por WhatsApp';
  if(p==='tarjeta')return 'Pago: Tarjeta';
  return `Pago: Efectivo${entrega()==='domicilio'&&pagaCon()?`, pago con ${fmt(pagaCon())}`:''}`;
}

function error(){
  const radio=RADIO_KM();
  if(!carrito.length)return 'Tu combi está vacía: agrega algo del menú.';
  if(nombre().length<2)return 'Escribe tu nombre.';
  if(tel().length<10||tel().length>13)return 'Escribe tu teléfono con 10 dígitos.';
  if(entrega()==='domicilio'){
    if(!(km()>0))return 'Dinos a cuántos km estás.';
    if(km()>radio)return `Estás a más de ${radio} km: elige que pasas por tu pedido o manda tu Uber.`;
    if(dir().length<5)return 'Escribe tu dirección.';
  }
  if(pagoCorto())return pagoCorto();
  return '';
}

function totales(){
  const sub=carrito.reduce((s,l)=>s+unitario(l)*l.cant,0);
  const envio=entrega()==='domicilio'&&km()>0&&!fuera()?cfgVivo().envio:0;
  return{sub,envio,total:sub+envio};
}

function waText(){
  const{envio,total}=totales();
  const lineas=carrito.map(l=>[
    `${l.cant} x ${plato(l.id).n}${l.opcion?` (${l.opcion})`:''}${l.tune?` (${tuneoTxt(l).toLowerCase()})`:''} - ${fmt(unitario(l)*l.cant)}`,
    l.quitar.length&&`   ${sinTxt(l)}`,
    l.nota&&`   Nota: ${l.nota}`
  ].filter(Boolean).join('\n'));
  return[
    `Hola, soy ${nombre()} (${tel()}). Quiero pedir en Wagen Burgers:`,'',
    ...lineas,'',
    `Entrega: ${FORMA[entrega()]}`,
    ...(entrega()==='domicilio'?[`Dirección: ${dir()} (${km()} km)`]:[]),
    ...(entrega()==='domicilio'&&ubic?[`Ubicación: https://maps.google.com/?q=${ubic.lat.toFixed(5)},${ubic.lng.toFixed(5)}`]:[]),
    textoPago(),
    `Envío: ${fmt(envio)}`,
    `Total: ${fmt(total)}`
  ].join('\n');
}

function resumen(){
  const t=totales(),hay=carrito.length>0,e=error();
  $('#subtotal').textContent=fmt(t.sub);
  $('#envio').textContent=fmt(t.envio);
  $('#total').textContent=fmt(t.total);
  $$('[data-cuenta]').forEach(c=>{c.textContent=carrito.reduce((s,l)=>s+l.cant,0)});
  document.body.classList.toggle('con-carrito',hay);
  $$('[data-vacio]').forEach(x=>{x.hidden=hay});
  $$('[data-con-lineas]').forEach(x=>{x.hidden=!hay});
  $$('[data-solo-domicilio]').forEach(x=>{x.hidden=entrega()!=='domicilio'});
  $('#aviso-km').hidden=!fuera();
  const dom=entrega()==='domicilio',efe=pago()==='efectivo';
  $('#pago-pills').hidden=entrega()==='uber';
  $('#paga-con-campo').hidden=!(dom&&efe);
  $('#pago-nota').textContent=pagoCorto()||(entrega()==='uber'?'Wagen te escribe por WhatsApp para decirte cómo pagar':dom?(efe?'':'El repartidor lleva terminal'):efe?'':'Pagas en caja al recoger');
  $('#aviso-txt').textContent=`Estás a ${ubic?km():'más de '+RADIO_KM()} km${ubic?` y llevamos hasta ${RADIO_KM()} km`:': no llegamos a domicilio'}. ${ubic?'Puedes pasar por él o mandar tu Uber':'¿Qué prefieres?'}`;
  const msg=$('#error');
  msg.textContent=intentado&&!fuera()?e:'';
  msg.hidden=!msg.textContent;
  const b=$('#enviar');
  b.setAttribute('aria-disabled',!!e);
  if(e)b.removeAttribute('href');
  else b.href=`https://wa.me/${cfgVivo().WA}?text=${encodeURIComponent(waText())}`;
}

const distancia=(a,b)=>{
  const r=x=>x*Math.PI/180;
  const h=Math.sin(r(b.lat-a.lat)/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(r(b.lng-a.lng)/2)**2;
  return Math.round(12742*Math.asin(Math.sqrt(h))*10)/10;
};

function usarUbicacion(){
  const b=$('#ubicacion'),msg=$('#ubi-msg');
  b.disabled=true;
  b.querySelector('span').textContent='Buscando tu ubicación…';
  const fin=texto=>{
    b.disabled=false;
    b.querySelector('span').textContent='Usar mi ubicación';
    msg.textContent=texto;
    msg.hidden=!texto;
    $('#km-auto').hidden=!ubic;
    resumen();
  };
  navigator.geolocation.getCurrentPosition(pos=>{
    ubic={lat:pos.coords.latitude,lng:pos.coords.longitude};
    const d=distancia(LOCAL,ubic);
    $('#km').value=d;
    fin(d>RADIO_KM()?'':`Estás a ${d} km. Te lo llevamos por ${fmt(cfgVivo().envio)}`);
  },()=>{
    ubic=null;
    fin('No pudimos ver tu ubicación. Escribe tu dirección y los km aproximados');
  },{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
}

function render(){renderLineas();resumen()}

function sincronizarPausas(){
  carrito=carrito.filter(l=>!pausado(l.id));
  renderMenu();
  render();
}

function cambiarLinea(k,fn){
  const l=carrito.find(x=>x.k===k);
  if(!l)return;
  fn(l);
  carrito=carrito.filter(x=>x.cant>0);
  render();
}

document.addEventListener('click',e=>{
  if(e.target.matches('dialog'))return e.target.close();
  const t=e.target.closest('button,a');
  if(!t)return;
  if(t.dataset.add)abrirHoja(t.dataset.add);
  else if(t.dataset.foto)abrirFoto(t.dataset.foto);
  else if(t.id==='fd-agregar'){
    $('#foto-dlg').close();
    abrirHoja(fotoId);
  }
  else if(t.matches('[data-abrir-carrito]'))abrirCarrito();
  else if(t.id==='ubicacion')usarUbicacion();
  else if(t.matches('[data-cerrar]'))t.closest('dialog').close();
  else if(t.dataset.cantHoja){
    cantHoja=Math.max(1,Math.min(MAX_CANT,cantHoja+Number(t.dataset.cantHoja)));
    pintarHoja();
  }else if(t.dataset.elegir){
    $(`input[name=entrega][value=${t.dataset.elegir}]`).checked=true;
    resumen();
  }else if(t.id==='enviar'&&t.getAttribute('aria-disabled')==='true'){
    e.preventDefault();
    intentado=true;
    resumen();
  }else{
    const k=t.closest('[data-k]')?.dataset.k;
    if(t.matches('[data-mas]'))cambiarLinea(k,l=>{l.cant=Math.min(MAX_CANT,l.cant+1)});
    else if(t.matches('[data-menos]'))cambiarLinea(k,l=>{l.cant-=1});
    else if(t.matches('[data-quitar]'))cambiarLinea(k,l=>{l.cant=0});
  }
});
$('#hoja-f').addEventListener('submit',subirALaCombi);
document.addEventListener('input',e=>{
  if(e.target.id==='km'){
    ubic=null;
    $('#km-auto').hidden=true;
    $('#ubi-msg').hidden=true;
  }
  if(e.target.closest('#carrito'))resumen();
});
document.addEventListener('change',e=>{
  if(e.target.id==='tunear')pintarHoja();
  else if(e.target.closest('#carrito'))resumen();
});
addEventListener('storage',sincronizarPausas);
new ResizeObserver(trazar).observe($('#menu'));
document.fonts.ready.then(trazar);

$('#ubicacion').hidden=!navigator.geolocation;
renderMenu();
pintarDatos();
pintarEstado();
setInterval(pintarEstado,60000);
render();
