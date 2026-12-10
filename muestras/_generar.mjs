import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const carpeta = path.dirname(fileURLToPath(import.meta.url));
const rutasCsv = process.argv.slice(2);
if (!rutasCsv.length) {
  console.error('Uso: node muestras/_generar.mjs "<ruta del CSV>" ["<otro CSV>" ...]');
  process.exit(1);
}

const BASE = 'https://akiko-tech.com/muestras/';
const WA_AKIKO = 'https://wa.me/525515338822?text=';
const MENSAJE_GENERAL = 'Hola, vi su página y quiero información.';
const NICHOS = {
  'barbería': 'barberia', 'clínica dental': 'dental', 'restaurante': 'restaurante', 'cafetería': 'cafeteria',
  'estudio de tatuaje': 'tatuaje', 'florería': 'floreria', 'gimnasio': 'gimnasio', 'pastelería': 'pasteleria',
  'salón de belleza': 'salon', 'veterinaria': 'veterinaria', 'spa': 'spa', 'estética canina': 'estetica',
};
const CIUDADES = ['CDMX', 'Monterrey', 'Guadalajara', 'Querétaro', 'Puebla', 'Mérida', 'Cancún', 'Tijuana', 'León', 'Morelia', 'Puerto Escondido', 'Culiacán'];

const leerJson = (nombre) => JSON.parse(fs.readFileSync(path.join(carpeta, nombre), 'utf8'));
const giros = leerJson('_giros.json');
const ajustes = leerJson('_ajustes.json');
const plantilla = fs.readFileSync(path.join(carpeta, '_plantilla.html'), 'utf8');

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const render = (tpl, vars) => tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (!(k in vars)) throw new Error(`Falta la variable ${k}`);
  return k.endsWith('Html') ? vars[k] : esc(vars[k]);
});

function leerCsv(texto) {
  const filas = [];
  let fila = [];
  let campo = '';
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ',') { fila.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      fila.push(campo); campo = '';
      filas.push(fila); fila = [];
    } else campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  const [cabecera, ...datos] = filas.filter((f) => f.length > 1);
  return datos.map((f) => Object.fromEntries(cabecera.map((h, i) => [h.trim(), f[i]])));
}

const hacerSlug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const soloDigitos = (s) => s.replace(/\D/g, '');

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const luminancia = (rgb) => {
  const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const mezcla = (a, b, p) => a.map((v, i) => v * p + b[i] * (1 - p));

function paleta(g, variante) {
  const { bg, ink, accent, accentInk, sec } = g.A;
  const [cBg, cInk] = variante === 'A' ? [bg, ink] : [ink, bg];
  const paleta = { cBg, cInk, accent, accentInk, sec };
  if (sec) paleta.onSec = contraste(hex(cInk), hex(sec)) >= contraste(hex(cBg), hex(sec)) ? cInk : cBg;
  return paleta;
}

function revisarColores(clave, variante, p) {
  const [cBg, cInk, accent, accentInk] = [p.cBg, p.cInk, p.accent, p.accentInk].map(hex);
  const pruebas = [
    ['tinta sobre fondo', contraste(cInk, cBg)],
    ['texto sobre acento', contraste(accentInk, accent)],
    ['texto atenuado', contraste(mezcla(cInk, cBg, 0.72), cBg)],
    ...(p.sec ? [['texto sobre secundario', contraste(hex(p.onSec), hex(p.sec))]] : []),
  ];
  for (const [nombre, valor] of pruebas) {
    if (valor < 4.5) console.warn(`Contraste bajo en ${clave} ${variante}: ${nombre} = ${valor.toFixed(2)}`);
  }
}

function tamanoNombre(nombre, ancho) {
  const lineas = (c) => {
    let n = 0;
    let total = 1;
    for (const palabra of nombre.split(' ')) {
      if (palabra.length > c) return 99;
      if (n === 0) n = palabra.length;
      else if (n + 1 + palabra.length <= c) n += 1 + palabra.length;
      else { total++; n = palabra.length; }
    }
    return total;
  };
  for (const [maxLineas, minimo] of [[1, 9], [2, 4]]) {
    for (let k = 16; k > minimo; k -= 0.25) if (lineas(Math.floor(84 / (k * ancho))) <= maxLineas) return k;
  }
  return 4;
}

function sacarRedes(texto) {
  const redes = [];
  const ig = texto.match(/Instagram\s+@([\w.]+)/i);
  if (ig) redes.push(['Instagram', `https://www.instagram.com/${ig[1].replace(/\.$/, '')}/`]);
  const fb = texto.match(/(?:facebook\.com|fb\.me)\/[^\s;,)]+/i);
  if (fb) redes.push(['Facebook', `https://${fb[0]}`]);
  return redes;
}

const enlaceWa = (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
const mapas = (nombre, direccion) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${nombre}, ${direccion}`)}`;

const filas = rutasCsv.flatMap((ruta) => leerCsv(fs.readFileSync(ruta, 'utf8')).map((f) => ({ ...f, ruta })))
  .sort((a, b) => Number(a.ranking) - Number(b.ranking));

for (const [clave, g] of Object.entries(giros)) {
  for (const v of ['A', 'B']) revisarColores(clave, v, paleta(g, v));
}

const usados = new Set();
const contadorGiro = {};
const negocios = filas.map((f) => {
  const giro = NICHOS[f.nicho.trim().toLowerCase()];
  if (!giro) throw new Error(`Nicho desconocido: ${f.nicho}`);
  const zona = f['ciudad/zona'];
  let slug = hacerSlug(f.nombre);
  if (usados.has(slug)) slug = `${slug}-${hacerSlug(zona)}`;
  usados.add(slug);
  const n = contadorGiro[giro] = (contadorGiro[giro] ?? 0) + 1;
  const tel = f['teléfono'].trim();
  return {
    ruta: f.ruta, ranking: f.ranking, nombre: f.nombre.trim(), giro, slug, zona,
    ciudad: CIUDADES.find((c) => zona.includes(c)) ?? zona,
    variante: n % 2 === 1 ? 'A' : 'B',
    direccion: f['dirección'].trim(),
    rating: Number(f.rating).toFixed(1),
    resenas: Number(f['num_reseñas']).toLocaleString('en-US'),
    tel, digitos: soloDigitos(tel),
    redes: sacarRedes(f.instagram_facebook_si_visible ?? ''),
  };
});

for (const slug of Object.keys(ajustes)) {
  if (!usados.has(slug)) console.warn(`Ajuste sin negocio: ${slug}`);
}

function htmlServicios(grupos) {
  return grupos.map(([titulo, items]) => `          <div class="grupo">
            <h3 class="grupo-n">${esc(titulo)}</h3>
${items.map((s) => `            <button type="button" class="sv" aria-pressed="false" data-s="${esc(s)}" data-cur><span class="sv-fill" aria-hidden="true"></span><span class="sv-n">${esc(s)}</span><small>ejemplo</small><span class="sv-m" aria-hidden="true"></span></button>`).join('\n')}
          </div>`).join('\n');
}

function htmlCinta(grupos) {
  const pista = grupos.flatMap(([, items]) => items).map((s) => `<span>${esc(s)}</span><span>✦</span>`).join('');
  return `<div class="pista">${pista}</div><div class="pista">${pista}</div>`;
}

function htmlRedes(redes) {
  if (!redes.length) return '';
  const enlaces = redes.map(([texto, url]) => `<a class="enl" href="${esc(url)}" target="_blank" rel="noopener">${texto}</a>`).join(' ');
  return `      <p class="redes">${enlaces}</p>`;
}

function paginaNegocio(n) {
  const giro = { ...giros[n.giro], ...ajustes[n.slug] };
  const c = paleta(giros[n.giro], n.variante);
  const f = giro.fuente;
  const tokens = `--c-bg:${c.cBg};--c-ink:${c.cInk};--accent:${c.accent};--on-accent:${c.accentInk};--display:${f.familia},sans-serif;--dw:${f.peso};--fr:${Math.min(1, 0.62 / f.ancho).toFixed(2)};--radio-btn:${giro.radio ? '999px' : '0'}${c.sec ? `;--sec:${c.sec};--on-sec:${c.onSec}` : ''}`;
  const mensajeAkiko = `Hola Akiko, vi la muestra de página web de ${n.nombre} y me interesa.`;
  return render(plantilla, {
    nombre: n.nombre, giroNombre: giro.nombre, zona: n.zona, giro: n.giro, frase: giro.frase, forma: giro.forma,
    descripcion: `Muestra de página web para ${n.nombre}, ${giro.nombre.toLowerCase()} en ${n.zona}. Hecha por Akiko Tech; no es la página oficial.`,
    url: `${BASE}${n.slug}/`,
    fuentes: `https://api.fontshare.com/v2/css?f[]=${f.slug}&f[]=general-sans@400,500,600&display=swap`,
    ciudad: n.ciudad,
    kc: Math.min(26, 68 / (n.ciudad.length * (n.ciudad.length <= 6 ? Math.max(f.ancho, 0.85) : f.ancho))).toFixed(2),
    selloTexto: `★ ${n.rating} EN GOOGLE · ${n.resenas} RESEÑAS · `,
    huecoEstrellas: `${(100 - Number(n.rating) * 20).toFixed(1)}%`,
    tokens,
    waAkiko: WA_AKIKO + encodeURIComponent(mensajeAkiko),
    waBase: `https://wa.me/${n.digitos}`,
    waNegocio: enlaceWa(n.digitos, MENSAJE_GENERAL),
    telLink: `tel:+${n.digitos}`, tel: n.tel,
    maps: mapas(n.nombre, n.direccion), direccion: n.direccion,
    rating: n.rating, resenas: n.resenas,
    k: tamanoNombre(n.nombre, f.ancho),
    tituloLista: giro.tituloLista, verbo: giro.verbo, verboMinuscula: giro.verbo.toLowerCase(),
    tituloFotos: giro.tituloFotos,
    alt2: giro.altFotos[1], alt3: giro.altFotos[2],
    serviciosHtml: htmlServicios(giro.grupos),
    cintaHtml: htmlCinta(giro.grupos),
    redesHtml: htmlRedes(n.redes),
  });
}

function paginaIndice() {
  const porCiudad = Map.groupBy(negocios, (n) => n.ciudad);
  const secciones = [...porCiudad.keys()].sort((a, b) => a.localeCompare(b, 'es')).map((ciudad) => `    <section>
      <h2>${esc(ciudad)}</h2>
      <ul>
${porCiudad.get(ciudad).map((n) => `        <li><span class="n">${esc(n.ranking)}</span><div><a href="${n.slug}/">${esc(n.nombre)}</a><p>${esc(giros[n.giro].nombre)} · ${n.rating} ★ · ${n.resenas} reseñas</p></div></li>`).join('\n')}
      </ul>
    </section>`).join('\n');
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Muestras de página web</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Young+Serif&family=Source+Serif+4:wght@400;600&display=swap">
<style>
*{box-sizing:border-box}
body{margin:0;padding:48px 20px 80px;background:#ECE8DF;color:#1F1D1A;font:400 clamp(1.0625rem,1.02rem + .25vw,1.25rem)/1.55 "Source Serif 4",Georgia,serif}
main{max-width:760px;margin:0 auto}
h1,h2{font-family:"Young Serif",Georgia,serif;font-weight:400;letter-spacing:-.02em;line-height:.95;margin:0}
h1{font-size:clamp(2rem,1.3rem + 3.2vw,4rem);margin-bottom:56px}
h2{font-size:clamp(1.25rem,1.1rem + .7vw,1.625rem);margin-bottom:12px}
section{margin-bottom:48px;padding:28px 24px;background:#F6F3EC}
ul{list-style:none;margin:0;padding:0}
li{display:flex;gap:16px;align-items:flex-start;padding:6px 0}
.n{flex:none;width:2.5em;text-align:right;color:#4C4740}
p{margin:0;font-size:clamp(.8125rem,.79rem + .1vw,.875rem);color:#4C4740}
a{display:inline-flex;align-items:center;min-height:44px;color:#1F5F8B;font-weight:600}
:focus-visible{outline:3px solid #1F5F8B;outline-offset:3px}
</style>
</head>
<body>
<main>
  <h1>Muestras de página web</h1>
${secciones}
</main>
</body>
</html>
`;
}

for (const n of negocios) {
  const destino = path.join(carpeta, n.slug);
  fs.mkdirSync(destino, { recursive: true });
  fs.writeFileSync(path.join(destino, 'index.html'), paginaNegocio(n));
}
fs.writeFileSync(path.join(carpeta, 'index.html'), paginaIndice());

const celda = (s) => `"${String(s).replace(/"/g, '""')}"`;
for (const ruta of rutasCsv) {
  const ligas = ['ranking,nombre,ciudad,giro,liga', ...negocios.filter((n) => n.ruta === ruta).map((n) =>
    [n.ranking, n.nombre, n.ciudad, giros[n.giro].nombre, `${BASE}${n.slug}/`].map(celda).join(','))];
  fs.writeFileSync(path.join(path.dirname(ruta), 'ligas.csv'), '\ufeff' + ligas.join('\r\n') + '\r\n');
}

console.log(`${negocios.length} muestras generadas.`);
