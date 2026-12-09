const CATS=[{id:'burgers',n:'Burgers',note:'Acompañadas de papas',letrero:'Burgers'},{id:'hotdogs',n:'Hot-dogs',note:'Acompañados de papas',letrero:'Salida Hot-dogs'},{id:'ensaladas',n:'Ensaladas',note:'',letrero:'Salida Ensaladas'},{id:'snacks',n:'Snacks',note:'',letrero:'Salida Snacks'}];
const BASE=[
['Classic','burgers',113,'Queso tipo americano'],['Safari','burgers',133,'Queso Oaxaca, jamón y piña'],['Torino','burgers',133,'Queso Oaxaca, tocino y salsa buffalo'],['Esprit','burgers',133,'4 quesos: manchego, Philadelphia, Oaxaca y americano'],['Cheyenne','burgers',136,'Queso Oaxaca, nopal asado, chorizo verde y habanero toreado'],['Fiat','burgers',136,'Queso gouda, salsa de tomate, pepperoni y champiñones'],['Charger','burgers',142,'Queso gouda, chorizo argentino y chimichurri'],['Ranger','burgers',142,'Queso manchego, tocino, aros de cebolla y BBQ'],['Fury','burgers',142,'Queso Oaxaca, pastor y piña'],['Javelin','burgers',144,'Pechuga de pollo, queso doble crema, chicharrón y guacamole'],['Cadillac','burgers',144,'Pechuga empanizada rellena de jamón y queso · aderezo a elegir'],['Rambler','burgers',147,'Queso Oaxaca, chorizo, pastor, tocino y guacamole'],['Maverick','burgers',162,'Arrachera, queso manchego, champiñones y guacamole'],['Malibu','burgers',162,'Queso manchego y camarones empanizados · aderezo a elegir'],
['Galaxy','hotdogs',113,'Salchicha de pavo con queso manchego y guacamole'],['Ferrari','hotdogs',113,'Salchicha de pavo cubierta de queso manchego y tocino'],['Cabrio','hotdogs',120,'Salchicha de pavo, queso Oaxaca, piña, tocino y aderezo de chipotle'],['No Te Desvieles','hotdogs',60,'Un jocho sencillo y uno con tocino, con porción de papas'],
['Giulietta','ensaladas',142,'Lechugas, fresa, durazno, queso de cabra, almendra y pechuga empanizada'],['Mercedes','ensaladas',142,'Lechugas, jitomate, elote, tocino, tiras de tortilla y arrachera'],
['Aros de cebolla','snacks',80,'Porción'],['Combo banderilla','snacks',80,'Porción'],['Salchipulpos','snacks',88,'10 piezas'],['Camarones empanizados','snacks',125,'10 piezas'],['Papas a la francesa','snacks',68,'Porción'],['Papas gajo','snacks',79,'Porción'],['Papas curly','snacks',79,'Porción'],['Dedos de queso','snacks',93,'6 piezas'],['Boneless','snacks',93,'Mango habanero, tamarindo morita, clásicas, BBQ, tajín o hot'],['Alitas','snacks',85,'6 piezas · mismas salsas que boneless']];

const DOBLE=35;
const QUITAR={burgers:['jitomate','cebolla','lechuga','pepinillos','chile','aderezo'],hotdogs:['cebolla','jitomate','chile','aderezo'],ensaladas:['aderezo','cebolla'],snacks:['chile']};
const FOTOS={burgers:['burger-2.webp','burger-3.webp'],hotdogs:['hotdog-1.webp'],snacks:['papas.webp']};
const AUTO={classic:'vocho',safari:'safari',charger:'muscle',javelin:'muscle',torino:'muscle',fury:'muscle',cadillac:'sedan',galaxy:'sedan',rambler:'sedan',cheyenne:'pickup',ranger:'pickup',maverick:'pickup',esprit:'cuna',ferrari:'cuna',fiat:'chico',giulietta:'chico',cabrio:'conv',malibu:'conv',mercedes:'euro'};
const LETREROS=[{antes:'torino',t:'Tu combi a 2 km',lado:'d'},{antes:'fury',t:'Curva peligrosa: Fury con habanero',lado:'i'},{antes:'ferrari',t:'Aquí no hay límite de velocidad',lado:'d'},{antes:'mercedes',t:'Siguiente salida: Snacks',lado:'i'},{antes:'papas-a-la-francesa',t:'Gasolinera de papas a 100 m',lado:'d'}];
const REDES={instagram:null,facebook:null,tiktok:null};
const WA='5215500000000';
const CFG={envio:30,radio:2,lugares:30,dominio:'2027-03-15'};

const DIAS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const NOMBRES_DIA=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const HORARIO=[[840,1290],null,[840,1290],[840,1290],[840,1290],[840,1350],[840,1350]];
const HORARIO_TXT=[{dias:'Lunes',horas:'Cerrado'},{dias:'Martes a jueves',horas:'14:00 a 21:30'},{dias:'Viernes y sábado',horas:'14:00 a 22:30'},{dias:'Domingo',horas:'14:00 a 21:30'}];

const slug=t=>t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const COLORES={classic:'#d9c7a1',safari:'#e2b93b',torino:'#3d6ea8',esprit:'#efece4',cheyenne:'#4f7a4a',fiat:'#9fd3c0',charger:'#e0702c',ranger:'#8a5a3b',fury:'#7a2433',javelin:'#6fae3a',cadillac:'#e8a0b4',rambler:'#3fa6a0',maverick:'#6b7a3a',malibu:'#23395d',galaxy:'#8fa3b8',ferrari:'#d02a20',cabrio:'#e9e6df',giulietta:'#a83232',mercedes:'#c0c4c8'};
const PLATOS=BASE.map(([n,cat,p,d])=>({id:slug(n),n,cat,p,d,color:COLORES[slug(n)]||'#e0702c'}));
const plato=id=>PLATOS.find(p=>p.id===id);
const autoDe=p=>'a-'+(AUTO[p.id]||'cono');
const fmt=n=>'$'+n.toLocaleString('es-MX');

const guardado=(k,def)=>{try{return JSON.parse(localStorage.getItem('wagen:'+k))??def}catch{return def}};
const guardar=(k,v)=>localStorage.setItem('wagen:'+k,JSON.stringify(v));
const cfgVivo=()=>({...CFG,WA,...guardado('cfg',{})});
const precioDe=p=>{const v=guardado('precios',{})[p.id];return Number.isInteger(v)&&v>0&&v<=9999?v:p.p};
const LOCAL={lat:19.4326,lng:-99.1332};
const RADIO_KM=()=>cfgVivo().radio;
const pausado=id=>!!guardado('pausas',{})[id];

const hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function openState(d=new Date()){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Mexico_City',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value]));
  const dia=DIAS.indexOf(p.weekday),min=+p.hour*60+ +p.minute,h=HORARIO[dia];
  if(h&&min>=h[0]&&min<h[1]){
    const pronto=h[1]-min<=45;
    return{estado:pronto?'pronto':'abierto',texto:(pronto?'Cierra pronto, a las ':'Abierto · cierra a las ')+hm(h[1])};
  }
  if(h&&min<h[0])return{estado:'cerrado',texto:'Cerrado · abrimos hoy a las '+hm(h[0])};
  for(let i=1;i<=7;i++){
    const n=(dia+i)%7;
    if(HORARIO[n])return{estado:'cerrado',texto:'Cerrado · abrimos '+(i===1?'mañana':'el '+NOMBRES_DIA[n])+' a las '+hm(HORARIO[n][0])};
  }
}

const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
function clonar(id,datos){
  const n=$('#'+id).content.firstElementChild.cloneNode(true);
  n.querySelectorAll('[data-f]').forEach(e=>{e.textContent=datos[e.dataset.f]??''});
  return n;
}
