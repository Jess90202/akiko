const CATS=[{id:'burgers',n:'Burgers',note:'Acompañadas de papas',letrero:'Burgers'},{id:'hotdogs',n:'Hot-dogs',note:'Acompañados de papas',letrero:'Salida Hot-dogs'},{id:'ensaladas',n:'Ensaladas',note:'',letrero:'Salida Ensaladas'},{id:'snacks',n:'Snacks',note:'',letrero:'Salida Snacks'},{id:'crepas-dulces',n:'Crepas dulces',note:'',letrero:'Salida Crepas'},{id:'crepas-saladas',n:'Crepas saladas',note:'',letrero:'Crepas saladas'},{id:'algo-mas',n:'Y algo más…',note:'',letrero:'Y algo más…'},{id:'tortas',n:'Tortas',note:'Ingrediente extra $25',letrero:'Salida Tortas'},{id:'bebidas',n:'Bebidas',note:'',letrero:'Salida Bebidas'}];
const BASE=[
['Classic','burgers',113,'Queso tipo americano'],['Safari','burgers',133,'Queso Oaxaca, jamón y piña'],['Torino','burgers',133,'Queso Oaxaca, tocino y salsa buffalo'],['Esprit','burgers',133,'4 quesos: manchego, Philadelphia, Oaxaca y americano'],['Cheyenne','burgers',136,'Queso Oaxaca, nopal asado, chorizo verde y habanero toreado'],['Fiat','burgers',136,'Queso gouda, salsa de tomate, pepperoni y champiñones'],['Charger','burgers',142,'Queso gouda, chorizo argentino y chimichurri'],['Ranger','burgers',142,'Queso manchego, tocino, aros de cebolla y BBQ'],['Fury','burgers',142,'Queso Oaxaca, pastor y piña'],['Javelin','burgers',144,'Pechuga de pollo, queso doble crema, chicharrón y guacamole'],['Cadillac','burgers',144,'Pechuga empanizada rellena de jamón y queso'],['Rambler','burgers',147,'Queso Oaxaca, chorizo, pastor, tocino y guacamole'],['Maverick','burgers',162,'Arrachera, queso manchego, champiñones y guacamole'],['Malibu','burgers',162,'Queso manchego y camarones empanizados'],
['Galaxy','hotdogs',113,'Salchicha de pavo con queso manchego y guacamole'],['Ferrari','hotdogs',113,'Salchicha de pavo cubierta de queso manchego y tocino'],['Cabrio','hotdogs',120,'Salchicha de pavo, queso Oaxaca, piña, tocino y aderezo de chipotle'],['No Te Desvieles','hotdogs',60,'Un jocho sencillo y uno con tocino, con porción de papas'],['Jocho sencillo','hotdogs',35,''],['Jocho con tocino','hotdogs',40,''],['Jocho con queso','hotdogs',40,''],['Jocho con tocino y queso','hotdogs',48,''],
['Giulietta','ensaladas',142,'Lechugas, fresa, durazno, queso de cabra, almendra y pechuga empanizada'],['Mercedes','ensaladas',142,'Lechugas, jitomate, elote, tocino, tiras de tortilla y arrachera · vinagreta italiana'],
['Aros de cebolla','snacks',80,'Porción'],['Combo banderilla','snacks',80,'Porción'],['Salchipulpos','snacks',88,'10 piezas'],['Camarones empanizados','snacks',125,'10 piezas'],['Papas a la francesa','snacks',68,'Porción'],['Papas gajo','snacks',79,'Porción'],['Papas curly','snacks',79,'Porción'],['Dedos de queso','snacks',93,'6 piezas'],['Boneless','snacks',93,'6 piezas'],['Alitas','snacks',85,'6 piezas'],
['Corvette','crepas-dulces',120,'Nutella o crema de cacahuate, fresa, plátano y mazapán'],['Cupra','crepas-dulces',128,'Philadelphia, lechera, durazno, Hershey\'s cookies & cream y almendra fileteada'],['Bentley','crepas-dulces',128,'Philadelphia, zarzamora, mermelada de zarzamora, Ferrero y Kit Kat'],['Jaguar','crepas-dulces',148,'Nutella, fresa, frambuesa, blueberry, zarzamora, Kit Kat, Kinder Stick y Kinder Bueno'],['Crepa a tu gusto','crepas-dulces',45,'1 ingrediente a elegir. Ingrediente extra $20'],
['Pinto','crepas-saladas',105,'Queso manchego, Philadelphia y queso tipo americano'],['Lambo','crepas-saladas',118,'Queso manchego, salsa de tomate, pepperoni y champiñones'],['Barracuda','crepas-saladas',128,'Queso manchego, pechuga de pollo, champiñón y salsa BBQ'],['Jeep','crepas-saladas',133,'Queso manchego, jamón y piña'],
['Fresas con crema','algo-mas',85,'Fresas bañadas con crema de la casa y un topping a elegir'],
['Torta milanesa con salchicha','tortas',90,'Milanesa, queso Oaxaca y salchicha'],['Torta milanesa con piña','tortas',90,'Milanesa, queso Oaxaca y piña'],['Torta milanesa con pierna','tortas',90,'Milanesa, queso Oaxaca y pierna'],['Torta de arrachera','tortas',90,'Arrachera y queso Oaxaca'],['Torta de pastor','tortas',90,'Pastor, queso Oaxaca y piña'],['Torta de pollo 4 quesos','tortas',90,'Pollo asado y cuatro quesos: americano, doble crema, manchego y Oaxaca'],
['Refresco','bebidas',30,''],['Flotante','bebidas',75,''],['Limonada','bebidas',49,''],['Naranjada','bebidas',49,''],['Agua artesanal','bebidas',49,'1 litro'],['Malteada','bebidas',85,''],['Malteada de Oreo','bebidas',89,''],['Mojito sin alcohol','bebidas',130,'']];

const SALSAS=['mango habanero','tamarindo morita','clásicas','BBQ','tajín','hot'];
const ADEREZOS=['chipotle','BBQ','mango habanero','tamarindo morita','buffalo'];
const TUNEO={burgers:{t:'Tunéala: doble carne o doble queso',p:35},ensaladas:{t:'Tunéala con frutos rojos',p:35},'crepas-dulces':{t:'Ingrediente extra',p:20},'crepas-saladas':{t:'Ingrediente extra',p:20},tortas:{t:'Ingrediente extra',p:25}};
const OPCIONES={malteada:{t:'Sabor',l:['chocolate','fresa','vainilla']},'mojito-sin-alcohol':{t:'Sabor',l:['frutos rojos','mango','mora','tradicional de limón','maracuyá']},boneless:{t:'Salsa',l:SALSAS},alitas:{t:'Salsa',l:SALSAS},cadillac:{t:'Aderezo',l:ADEREZOS},malibu:{t:'Aderezo',l:ADEREZOS},'fresas-con-crema':{t:'Topping',l:['granillo de turín','nuez','almendra fileteada','mazapán','galleta Oreo']},'crepa-a-tu-gusto':{t:'Ingrediente',l:['lechera','Philadelphia','crema de cacahuate','Nutella','cajeta','fresa','plátano','durazno','nuez','almendra fileteada','Kit Kat','Kinder Bueno','Kinder Stick','Ferrero','Hershey\'s cookies & cream','galleta Oreo','mazapán']}};
const QUITAR={burgers:['jitomate','cebolla','lechuga','pepinillos','chile','aderezo'],hotdogs:['cebolla','jitomate','chile','aderezo'],ensaladas:['aderezo','cebolla'],snacks:['chile'],tortas:['jitomate','cebolla','chile','aguacate'],'crepas-saladas':['champiñones']};
const FOTOS={burgers:['burger-2.webp','burger-3.webp'],hotdogs:['hotdog-1.webp'],snacks:['papas.webp']};
const AUTO={classic:'vocho',safari:'safari',charger:'muscle',javelin:'muscle',torino:'muscle',fury:'muscle',cadillac:'sedan',galaxy:'sedan',rambler:'sedan',cheyenne:'pickup',ranger:'pickup',maverick:'pickup',esprit:'cuna',ferrari:'cuna',fiat:'chico',giulietta:'chico',cabrio:'conv',malibu:'conv',mercedes:'euro'};
const COFRES={cabrio:378,cadillac:391,charger:389,cheyenne:554,classic:479,esprit:394,ferrari:248,fiat:511,fury:304,galaxy:279,giulietta:427,javelin:630,malibu:345,maverick:385,mercedes:649,'no-te-desvieles':502,rambler:630,ranger:412,safari:403,torino:357};
const LETREROS=[{antes:'torino',t:'Tu combi a 2 km',lado:'d'},{antes:'fury',t:'Curva peligrosa: Fury con habanero',lado:'i'},{antes:'ferrari',t:'Aquí no hay límite de velocidad',lado:'d'},{antes:'mercedes',t:'Siguiente salida: Snacks',lado:'i'},{antes:'papas-a-la-francesa',t:'Gasolinera de papas a 100 m',lado:'d'}];
const REDES={instagram:null,facebook:null,tiktok:null};
const WA='5215500000000';
const CFG={envio:30,radio:2,lugares:30,dominio:'2027-03-15'};

const DIAS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const NOMBRES_DIA=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const HORARIO=[[840,1290],null,[840,1290],[840,1290],[840,1290],[840,1350],[840,1350]];
const HORARIO_TXT=[{dias:'Lunes',horas:'Cerrado'},{dias:'Martes a jueves',horas:'14:00 a 21:30'},{dias:'Viernes y sábado',horas:'14:00 a 22:30'},{dias:'Domingo',horas:'14:00 a 21:30'}];

const slug=t=>t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const PLATOS=BASE.map(([n,cat,p,d])=>({id:slug(n),n,cat,p,d}));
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
