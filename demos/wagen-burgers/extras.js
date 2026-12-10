const CB=112;
const frente=$('#frente');
const sinMov=matchMedia('(prefers-reduced-motion:reduce)');
let pendiente=false;

function portada(){
  pendiente=false;
  const vh=innerHeight,vw=innerWidth,w=Math.min(vw,820),h0=vh*.4;
  let p=Math.min(1,Math.max(0,scrollY/Math.max(1,vh-CB)));
  if(sinMov.matches)p=p>.5?1:0;
  const l=(a,b)=>a+(b-a)*p;
  const v={'--ty':`${p*(CB-vh)}px`,'--ta':`${p*-34}px`,'--sx':l(vw/w,1),'--sy':l(h0/84,1),'--ly':`${l(h0-8,25)}px`,'--ls':l(2.5,.8),'--fo':Math.max(0,1-p*3),'--to':Math.max(0,1-p*1.8)};
  for(const k in v)frente.style.setProperty(k,v[k]);
  $('#botones').inert=p>=.5;
  document.body.classList.toggle('pasada',p>=.98);
}
function pedirPortada(){
  if(pendiente)return;
  pendiente=true;
  requestAnimationFrame(portada);
}
document.body.classList.add('con-portada');
addEventListener('scroll',pedirPortada,{passive:true});
addEventListener('resize',pedirPortada);
portada();

$$('[data-semaforo-slot]').forEach(s=>s.replaceWith($('#t-semaforo').content.cloneNode(true)));

let cargas=0;
$('#cargar').addEventListener('click',()=>{
  cargas=cargas>=8?0:cargas+1;
  $('#aguja').style.transform=`rotate(${-90+cargas*22.5}deg)`;
  $('#tanque-msg').textContent=cargas===8?'¡Tanque lleno! Tu Classic te espera':cargas?`Llevas ${cargas} de 8 cargas`:'Tu tanque va vacío.';
  const m=$('#medidor');
  m.classList.remove('rebote');
  if(cargas===8){void m.offsetWidth;m.classList.add('rebote')}
});

const destino=`${LOCAL.lat},${LOCAL.lng}`;
$('#mapa').src=`https://www.google.com/maps?q=${destino}&z=16&output=embed`;
$('#como-llegar').href=`https://www.google.com/maps/dir/?api=1&destination=${destino}`;

const redes=[['instagram','Instagram',REDES.instagram],['facebook','Facebook',REDES.facebook],['tiktok','TikTok',REDES.tiktok],['whatsapp','WhatsApp',`https://wa.me/${cfgVivo().WA}`]];
$('#redes').replaceChildren(...redes.map(([k,n,url])=>{
  const li=clonar('t-red',{n:url?n:`${n} · Pronto`});
  li.querySelector('use').setAttribute('href','#i-'+k);
  const a=li.firstElementChild;
  if(url)a.href=url;
  else{a.removeAttribute('target');a.removeAttribute('rel');a.setAttribute('aria-disabled','true')}
  return li;
}));

let sonidoOn=guardado('sonido',true);
const botonSonido=$('#sonido');
const pintarSonido=()=>{
  botonSonido.setAttribute('aria-label',sonidoOn?'Sonido encendido':'Sonido apagado');
  botonSonido.setAttribute('aria-pressed',sonidoOn);
};
botonSonido.addEventListener('click',()=>{
  sonidoOn=!sonidoOn;
  guardar('sonido',sonidoOn);
  pintarSonido();
});
pintarSonido();

const motor=new Audio();
motor.preload='none';
motor.volume=.6;
$('#ver-menu').addEventListener('click',e=>{
  const bajar=()=>$('#menu').scrollIntoView();
  if(!sonidoOn)return;
  e.preventDefault();
  motor.src='sonido/motor.mp3';
  motor.currentTime=0;
  motor.play().catch(()=>{});
  frente.classList.add('parpadea');
  setTimeout(()=>{frente.classList.remove('parpadea');bajar()},sinMov.matches?0:750);
});
