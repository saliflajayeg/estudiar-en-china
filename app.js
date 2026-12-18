'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const C = window.CONFIG, U = window.UNIS;
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const P = window.CARRERAS.R.map(([n, o, u, nivel, idioma, anos, y, area, nota], i) => ({
  i, n, o, u: U[u], nivel, idioma, anos, y, area, nota,
  key: [n, U[u].id, nivel, idioma, anos, nota].join('|'), es: norm(n).split(/[^a-z0-9]+/), orig: norm(o).split(/[^a-z0-9]+/)
}));
const AREAS = {I: 'Ingeniería y arquitectura', T: 'Informática y tecnología', N: 'Empresa y economía', S: 'Salud', C: 'Ciencias', E: 'Educación, idiomas y letras', A: 'Arte, diseño y comunicación', M: 'Medio ambiente y agricultura', L: 'Derecho y sociedad'};
const NIVEL = {B: 'Carreras de grado', M: 'Másteres', L: 'Cursos de chino y previos'};
// Lo que la gente escribe → lo que aparece en los nombres
const SINON = {medico: 'medicina', doctor: 'medicina', abogado: 'derecho', abogacia: 'derecho', leyes: 'derecho', informatico: 'informatica', programacion: 'software', ordenadores: 'informatica', computacion: 'informatica', ade: 'administracion empresas', negocios: 'empresas', dentista: 'odontologia', enfermero: 'enfermeria', enfermera: 'enfermeria', arquitecto: 'arquitectura', ia: 'inteligencia artificial', economicas: 'economia', contable: 'contabilidad', periodista: 'periodismo', profesor: 'educacion', maestro: 'educacion', magisterio: 'educacion', aviacion: 'aeronaves', aeronautica: 'aeronaves', ingles: 'inglesa', mecanico: 'mecanica', electricidad: 'electrica', electricista: 'electrica', coches: 'automovil', construccion: 'civil', farmaceutico: 'farmacia', veterinario: 'veterinaria', agronomia: 'agricolas', agricultura: 'agricolas', telecom: 'telecomunicaciones'};
const VACIAS = new Set(['de', 'la', 'el', 'en', 'y', 'del', 'las', 'los', 'a', 'para', 'e', 'ingenieria']);
// Sin búsqueda: primero las carreras más conocidas, una universidad de cada, empezando por lo que hay en inglés
const PEDIDAS = ['Medicina', 'Ingeniería informática', 'Administración de empresas', 'Derecho', 'Ingeniería civil', 'Enfermería', 'Comercio internacional', 'Farmacia', 'Arquitectura', 'Ingeniería eléctrica', 'Economía', 'Odontología', 'Ingeniería mecánica', 'Contabilidad', 'Relaciones internacionales', 'Salud pública'];
const est = {nivel: 'B', q: '', idioma: '', uni: '', ciudad: '', area: '', orden: '', ver: 12, mon: 'F'};
let elec = [];
try { elec = JSON.parse(localStorage.getItem('china-eleccion') || '[]').filter(k => P.some(p => p.key === k)); } catch {}

const num = n => n.toLocaleString('de-DE');
const fcfa = (y, r) => Math.round(y * C.cambio / r) * r;
const din = (y, r = C.redondeo) => est.mon === 'Y' ? num(y) + '\u00a0¥' : num(fcfa(y, r)) + '\u00a0FCFA';
const rango = (a, b) => a === b ? din(a, 1000) : `${num(est.mon === 'Y' ? a : fcfa(a, 1000))} a ${din(b, 1000)}`;
const wa = t => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;
const sello = (u, g = '') => { const c = [...u.sello]; return `<span class="sello ${g}" aria-hidden="true">${c.length === 3 ? c[0] + '<br>' + c[1] + c[2] : c.join('<br>')}</span>`; };
const dura = p => p.anos === .5 ? 'un semestre' : p.anos ? `${p.anos} ${p.anos === 1 ? 'año' : 'años'}` : '';
const idi = p => p.idioma === 'EN' ? 'en inglés' : 'en chino';

// ---- Búsqueda
function puntos(p, q) {                                   // 0 = no coincide, 1 = solo en el nombre original en inglés
  const n = norm(p.n); if (n === q || n === SINON[q]) return 9;
  let pal = q.split(/[^a-z0-9]+/).filter(Boolean);
  const utiles = pal.filter(w => !VACIAS.has(w)); if (utiles.length) pal = utiles;
  if (!pal.length) return 0;
  const en = lista => w => lista.some(x => x.startsWith(w)), raiz = w => w.length > 5 ? w.replace(/(es|s|o|a)$/, '') : w;
  const casa = hay => pal.every(w => hay(w.length < 3 && SINON[w] ? '~' : raiz(w)) || (SINON[w] && SINON[w].split(' ').every(hay)));
  if (!casa(en(p.es))) return casa(en(p.orig)) ? 1 : 0;
  const ini = pal[0] in SINON ? SINON[pal[0]].split(' ')[0] : raiz(pal[0]);
  return n.startsWith(ini) ? 6 : n.includes(ini) ? 4 : 2;
}
function filtra(todos) {
  const q = norm(est.q.trim());
  const porPrecio = (a, b) => (a.y ?? 1e9) - (b.y ?? 1e9), porNombre = (a, b) => a.n.localeCompare(b.n, 'es'), porIngles = (a, b) => (b.idioma === 'EN') - (a.idioma === 'EN');
  const pts = P.map(p => [p, q ? puntos(p, q) : 1]), soloEs = pts.some(x => x[1] > 1);
  const l = pts.filter(x => !soloEs || x[1] > 1)
    .filter(([p, s]) => s && (todos || p.nivel === est.nivel) && (!est.idioma || p.idioma === est.idioma) && (!est.uni || p.u.id === est.uni) && (!est.ciudad || p.u.ciudad === est.ciudad) && (!est.area || p.area === est.area))
    .sort(([a, s], [b, z]) => est.orden === 'p' ? porPrecio(a, b) || porNombre(a, b) : est.orden === 'n' ? porNombre(a, b) || porPrecio(a, b)
      : z - s || (q ? porPrecio(a, b) || porNombre(a, b) : porIngles(a, b) || porNombre(a, b) || porPrecio(a, b)))
    .map(x => x[0]);
  if (q || est.orden) return l;
  const dest = PEDIDAS.map(n => l.find(p => p.n === n)).filter(Boolean);
  return [...dest, ...l.filter(p => !dest.includes(p))];
}
function fila(p) {
  const on = elec.includes(p.key), i = idi(p);
  return `<li>${sello(p.u)}<div><h3>${p.n}</h3><p><button class="uni" data-uni="${p.u.id}">${p.u.nombre}</button>, ${p.u.ciudad}</p><p>${[i[0].toUpperCase() + i.slice(1), dura(p)].filter(Boolean).join(', ')}${p.nota ? '. ' + p.nota : ''}</p></div>
  <div class="precio">${p.y ? `<b>${din(p.y)}</b><small>${p.anos === .5 ? 'el curso' : p.anos > 1 ? `al año, ${din(p.y * p.anos)} en total` : 'al año'}</small>` : '<b>A confirmar</b><small>te lo consultamos</small>'}</div>
  <button class="elige" data-elige="${p.i}" aria-pressed="${on}" aria-label="${on ? 'Quitar' : 'Elegir'} ${p.n}, ${p.u.nombre}">${on ? 'Elegida' : 'Elegir'}</button></li>`;
}
function pinta() {
  const r = filtra(), unis = new Set(r.map(p => p.u.id)).size, min = Math.min(...r.filter(p => p.y).map(p => p.y));
  $('#titulo').textContent = est.q ? `${NIVEL[est.nivel]}: ${est.q}` : NIVEL[est.nivel];
  $('#cuenta').textContent = r.length ? `${r.length} ${r.length === 1 ? 'opción' : 'opciones'} en ${unis} ${unis === 1 ? 'universidad' : 'universidades'}${isFinite(min) ? `, desde ${din(min)}` : ''}` : '';
  $('#lista').innerHTML = r.slice(0, est.ver).map(fila).join(''); $('#lista').hidden = !r.length;
  $('#mas').hidden = r.length <= est.ver;
  $('#limpiar').hidden = !(est.q || est.idioma || est.uni || est.ciudad || est.area);
  const v = $('#vacio'); v.hidden = !!r.length; v.textContent = '';
  if (!r.length) {
    const otros = filtra(true), h = document.createElement('h3'), p = document.createElement('p'), b = document.createElement(otros.length ? 'button' : 'a');
    h.textContent = est.q ? `No encontramos «${est.q}» con estos filtros` : 'No hay nada con estos filtros';
    p.textContent = otros.length ? 'Pero sí la hay en otro nivel de estudios.' : 'Prueba con una palabra más general o quita algún filtro. También puedes preguntarnos.';
    b.className = 'boton rojo';
    if (otros.length) { b.textContent = 'Ver ' + NIVEL[otros[0].nivel].toLowerCase(); b.onclick = () => pon({nivel: otros[0].nivel}); }
    else { b.target = '_blank'; b.rel = 'noopener'; b.href = wa(`Hola, busco estudiar ${est.q || 'en China'} y no lo encuentro en la web.`); b.textContent = 'Preguntar por WhatsApp'; }
    v.append(h, p, b);
  }
  $$('[data-nivel]').forEach(b => b.setAttribute('aria-pressed', b.dataset.nivel === est.nivel));
  $$('[data-moneda]').forEach(b => b.setAttribute('aria-pressed', b.dataset.moneda === est.mon));
  for (const k of ['idioma', 'ciudad', 'uni', 'area', 'orden']) $('#f-' + k).value = est[k];
}
function enlace() {                                       // la búsqueda queda en la dirección, para poder compartirla
  const u = new URLSearchParams(); for (const k of ['q', 'idioma', 'uni', 'area', 'orden']) if (est[k]) u.set(k, est[k]);
  if (est.nivel !== 'B') u.set('nivel', est.nivel);
  history.replaceState(null, '', u.size ? '?' + u + '#carreras' : location.pathname);
}
function pon(o, ir) { Object.assign(est, {ver: 12}, o); if ('q' in o) $('#q').value = est.q; pinta(); enlace(); if (ir) $('#carreras').scrollIntoView(); }

// ---- Sugerencias
let sel = -1;
function cierra(si = true) { $('#sug').hidden = si; $('#q').setAttribute('aria-expanded', !si); }
function sugiere() {
  const q = norm($('#q').value.trim()), m = new Map(); sel = -1; $('#q').removeAttribute('aria-activedescendant');
  if (q.length > 1) for (const p of P) {
    if (p.nivel !== est.nivel) continue;
    const s = puntos(p, q); if (!s) continue;
    const e = m.get(p.n) || {s, u: new Set()}; e.u.add(p.u.id); m.set(p.n, e);
  }
  const l = [...m].sort((a, b) => b[1].s - a[1].s || b[1].u.size - a[1].u.size || a[0].length - b[0].length).slice(0, 6);
  $('#sug').innerHTML = l.map(([n, e], i) => `<li role="option" id="s${i}" aria-selected="false" data-n="${n}"><span>${n}</span><small>${e.u.size} ${e.u.size === 1 ? 'universidad' : 'universidades'}</small></li>`).join('');
  cierra(!l.length);
}
function busca(t) { $('#q').blur(); pon({q: t.trim(), uni: '', ciudad: '', area: '', idioma: ''}, true); }
$('#q').addEventListener('input', sugiere); $('#q').addEventListener('focus', sugiere); $('#q').addEventListener('blur', () => cierra());
$('#q').addEventListener('keydown', e => {
  const l = $$('#sug li'); if ($('#sug').hidden || !l.length) return;
  if (e.key === 'Escape') return cierra();
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); sel = e.key === 'ArrowDown' ? (sel + 1) % l.length : (sel <= 0 ? l.length : sel) - 1;
    l.forEach((x, i) => x.setAttribute('aria-selected', i === sel)); $('#q').setAttribute('aria-activedescendant', 's' + sel);
  }
  if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); busca(l[sel].dataset.n); }
});
$('#sug').addEventListener('mousedown', e => { const li = e.target.closest('li'); if (li) { e.preventDefault(); busca(li.dataset.n); } });
$('#busca').addEventListener('submit', e => { e.preventDefault(); busca($('#q').value); });

// ---- Universidades
const deUni = u => P.filter(p => p.u === u);
const minimo = (u, n = 'B', i) => { const y = deUni(u).filter(p => p.nivel === n && p.y && (!i || p.idioma === i)).map(p => p.y); return y.length ? Math.min(...y) : null; };
const abre = s => { if (!$(s).open) $(s).showModal(); };
function pintaUnis() {
  $('#unis').innerHTML = [...U].sort((a, b) => (minimo(a) ?? 1e9) - (minimo(b) ?? 1e9)).map(u => {
    const m = minimo(u), g = deUni(u).filter(p => p.nivel === 'B'), en = g.filter(p => p.idioma === 'EN').length;
    return `<tr><th scope="row">${sello(u)}<span><button data-uni="${u.id}">${u.nombre}</button><small>${u.ciudad}. ${u.fuerte}</small></span></th><td data-t="Grado desde"><b>${m ? din(m) : 'A confirmar'}</b></td><td data-t="Residencia al mes, desde">${u.res ? din(u.res[0], 1000) : 'A confirmar'}</td><td data-t="Grados en inglés">${en ? `${en} de ${g.length}` : 'No'}</td><td data-t="Último día">${(u.plazo || 'A confirmar').replace(/ de 2027| \(.*/g, '')}</td></tr>`;
  }).join('');
}
function pintaPedidas() {
  $('#pedidas').innerHTML = PEDIDAS.slice(0, 8).map(n => {
    const l = P.filter(p => p.n === n && p.nivel === 'B'), k = new Set(l.map(p => p.u.id)).size;
    return `<li><button data-busca="${n}"><b>${n}</b><span>Desde ${din(Math.min(...l.filter(p => p.y).map(p => p.y)))}</span><small>${k} ${k === 1 ? 'universidad' : 'universidades'}${l.some(p => p.idioma === 'EN') ? ', también en inglés' : ''}</small></button></li>`;
  }).join('');
}
function abreUni(id) {
  const u = U.find(x => x.id === id), b = minimo(u), m = minimo(u, 'M'), grados = deUni(u).filter(p => p.nivel === 'B').length;
  const curso = u.curso ? ` (${/\d/.test(u.curso) ? 'curso ' : ''}${u.curso})` : '';
  const f = [
    ['Grado', b ? `Desde ${din(b)} al año${curso}` : 'Precio a confirmar'],
    m && ['Máster', `Desde ${din(m)} al año`],
    u.res && ['Residencia', `${rango(...u.res)} al mes`],
    u.seg && ['Seguro médico', `${din(u.seg, 1000)} al año`],
    u.sol && ['Tasa de solicitud', `${din(u.sol, 1000)}, no se devuelve`],
    u.plazo && ['Último día', u.plazo],
    ['Idioma', u.idioma],
    u.edad && ['Edad y notas', u.edad],
    ['Ten en cuenta', u.ojo]
  ].filter(Boolean);
  $('#du').innerHTML = `<button class="cerrar" data-cerrar aria-label="Cerrar">×</button><div class="du-cab">${sello(u, 'g')}<div><h2 id="du-t">${u.nombre}</h2><p>${u.en}<br><span lang="zh">${u.zh}</span>, ${u.ciudad}</p></div></div><dl>${f.map(([a, c]) => `<div><dt>${a}</dt><dd>${c}</dd></div>`).join('')}</dl><div class="acciones"><button class="boton rojo" data-carreras="${id}">${grados === 1 ? 'Ver su carrera' : `Ver sus ${grados} grados`}</button><a href="${u.web}" target="_blank" rel="noopener">Web oficial</a></div>`;
  abre('#d-uni');
}

// ---- Elección
function pintaElec() {
  const l = elec.map(k => P.find(p => p.key === k)); $('#bandeja').hidden = !l.length; $('#b-n').textContent = l.length;
  $('#de-lista').innerHTML = l.map(p => `<li><div><b>${p.n}</b><p>${p.u.nombre}, ${idi(p)}. ${p.y ? din(p.y) + (p.anos === .5 ? '' : ' al año') : 'Precio a confirmar'}</p></div><button class="enlace" data-elige="${p.i}" aria-label="Quitar ${p.n}">Quitar</button></li>`).join('');
  $('#de-wa').href = wa('Hola, quiero información para estudiar en China. He elegido:\n' + l.map(p => `- ${p.n} (${{B: 'grado', M: 'máster', L: 'curso'}[p.nivel]}, ${idi(p)}), ${p.u.nombre}${p.y ? `, ${num(p.y)} ¥` : ''}`).join('\n'));
  if (!l.length && $('#d-elec').open) $('#d-elec').close();
}
function elige(i) {
  const k = P[i].key;
  if (elec.includes(k)) elec = elec.filter(x => x !== k);
  else if (elec.length < 4) elec.push(k);
  else return abre('#d-elec');
  try { localStorage.setItem('china-eleccion', JSON.stringify(elec)); } catch {}
  pintaElec(); pinta(); if (!$('#d-elec').open) $(`#lista [data-elige="${i}"]`)?.focus({preventScroll: true});
}

// ---- Calculadora
function calcula() {
  const u = U.find(x => x.id === $('#c-uni').value), s = $('#c-idioma');
  for (const o of s.options) o.disabled = !minimo(u, 'B', o.value);
  if (s.selectedOptions[0].disabled) s.value = s.value === 'EN' ? 'ZH' : 'EN';
  const com = +$('#c-comida').value;
  const f = [['Matrícula de grado, desde', minimo(u, 'B', s.value)], ['Residencia, 10 meses', u.res[0] * 10], ['Comida, 10 meses', com * 10], [u.seg ? 'Seguro médico' : 'Seguro médico, estimado', u.seg || 800], ['Tasa de solicitud', u.sol]];
  $('#c-com').textContent = din(com, 1000);
  $('#c-filas').innerHTML = f.map(([a, y]) => `<div><dt>${a}</dt><dd>${din(y, 1000)}</dd></div>`).join('');
  $('#c-barra').innerHTML = f.map(x => `<i style="flex:${x[1]}"></i>`).join('');
  $('#c-total').textContent = din(f.reduce((t, x) => t + x[1], 0), 10000);
}
$('#calc').addEventListener('input', calcula); $('#calc').addEventListener('submit', e => e.preventDefault());

// ---- Clics
document.addEventListener('click', e => {
  if (e.target.nodeName === 'DIALOG') return e.target.close();
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('cerrar' in d) b.closest('dialog').close();
  else if (d.nivel) pon({nivel: d.nivel, q: $('#q').value.trim()});
  else if (d.moneda) { est.mon = d.moneda; pinta(); pintaUnis(); pintaPedidas(); pintaElec(); calcula(); }
  else if (d.ver) { const [nivel, idioma] = d.ver.split(','); pon({nivel, idioma, q: '', uni: '', ciudad: '', area: ''}, true); }
  else if (d.carreras) { $('#d-uni').close(); pon({nivel: 'B', uni: d.carreras, ciudad: '', q: '', idioma: '', area: ''}, true); }
  else if (d.busca) pon({nivel: 'B', q: d.busca, uni: '', ciudad: '', area: '', idioma: ''}, true);
  else if (d.ciudad) pon({nivel: 'B', ciudad: d.ciudad, uni: '', q: '', idioma: '', area: ''}, true);
  else if (d.uni) abreUni(d.uni);
  else if (d.elige) elige(+d.elige);
  else if (b.id === 'bandeja') abre('#d-elec');
  else if (b.id === 'mas') { const n = est.ver; est.ver += 24; pinta(); $$('#lista .elige')[n]?.focus({preventScroll: true}); }
  else if (b.id === 'limpiar') pon({q: '', idioma: '', uni: '', ciudad: '', area: ''});
});
for (const k of ['idioma', 'ciudad', 'uni', 'area', 'orden']) $('#f-' + k).addEventListener('change', e => pon({[k]: e.target.value, ...(k === 'uni' && {ciudad: ''}), ...(k === 'ciudad' && {uni: ''})}));

// ---- Cita
const fc = $('#form-cita'), hoy = new Date(); fc.dia.min = new Date(hoy - hoy.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
fc.addEventListener('submit', e => {
  e.preventDefault(); const d = new Date(fc.dia.value + 'T12:00'), er = $('#cita-error');
  er.hidden = d.getDay() % 6 !== 0;
  if (!er.hidden) { er.textContent = 'La oficina abre de lunes a viernes. Elige otro día.'; return fc.dia.focus(); }
  window.open(wa(`Hola, soy ${fc.nombre.value.trim()}. Quiero una cita para estudiar en China el ${d.toLocaleDateString('es', {weekday: 'long', day: 'numeric', month: 'long'})}. Mi situación: ${fc.nivel.value.toLowerCase()}.`), '_blank', 'noopener');
});

// ---- Arranque
$('#f-uni').innerHTML += U.map(u => `<option value="${u.id}">${u.nombre}</option>`).join('');
$('#f-ciudad').innerHTML += [...new Set(U.map(u => u.ciudad))].sort().map(c => `<option>${c}</option>`).join('');
$('#f-area').innerHTML += Object.entries(AREAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
$('#c-uni').innerHTML = U.filter(u => u.res).map(u => `<option value="${u.id}">${u.nombre}</option>`).join(''); $('#c-uni').value = 'HEU';
$('#fuentes').innerHTML = U.map(u => `<li><a href="${u.web}" target="_blank" rel="noopener">${u.nombre}</a>, ${u.curso ? (/\d/.test(u.curso) ? 'curso ' : '') + u.curso : 'precio pendiente de confirmar'}</li>`).join('');
$$('[data-n]').forEach(e => { const [n, i] = e.dataset.n.split('-'); e.textContent = P.filter(p => p.nivel === n && p.idioma === i).length; });
$('[data-cambio]').textContent = C.cambio; $('[data-oficina]').textContent = C.oficina; $('[data-horario]').textContent = C.horario; $('[data-tel]').textContent = C.telefono; for (const a of $$('[data-wa]')) { a.target = '_blank'; a.rel = 'noopener'; a.href = wa('Hola, quiero información para estudiar en China.'); }
const url = new URLSearchParams(location.search), valido = {nivel: 'BML', idioma: ['EN', 'ZH'], uni: U.map(u => u.id), ciudad: U.map(u => u.ciudad), area: Object.keys(AREAS), orden: 'pn'};
for (const [k, v] of Object.entries(valido)) if (url.get(k) && v.includes(url.get(k))) est[k] = url.get(k);
est.q = (url.get('q') || '').slice(0, 60); $('#q').value = est.q;
pinta(); pintaUnis(); pintaPedidas(); pintaElec(); calcula();

// ---- Menú móvil y sección activa
const menu = (si) => { $('#menu').classList.toggle('abierto', si); $('#abre-menu').setAttribute('aria-expanded', si); $('#abre-menu').textContent = si ? 'Cerrar' : 'Menú'; };
$('#abre-menu').addEventListener('click', () => menu(!$('#menu').classList.contains('abierto')));
$('#menu').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#menu').classList.contains('abierto')) { menu(false); $('#abre-menu').focus(); } });
const vista = new IntersectionObserver(es => es.forEach(e => { const a = $(`#menu a[href="#${e.target.id}"]`); if (a) e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }), {rootMargin: '-45% 0px -50%'});
$$('main section[id]').forEach(s => vista.observe(s));
let grados = '';
const reloj = () => { $('#ahora').textContent = `Ahora en Beijing: ${new Date().toLocaleTimeString('es', {timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit'})}${grados}. Son 7 horas más que en Malabo.`; };
reloj(); setInterval(reloj, 3e4);
fetch('https://api.open-meteo.com/v1/forecast?latitude=39.9&longitude=116.4&current=temperature_2m').then(r => r.json()).then(j => { grados = ` y ${Math.round(j.current.temperature_2m)} °C`.replace('-', '−'); reloj(); }).catch(() => {});
