/* Nucleo: paisaje y camara, carga de datos a demanda, graficos, tablas y rutas.
   Cada pantalla se registra en PAG desde assets/js/paginas/. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
const num = (v, d = 1) => Math.abs(v).toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))(?<!,\d*)/g, '.'), sg = (v, d = 1) => v < 0 && +Math.abs(v).toFixed(d) ? '−' : '';
const val = (v, d = 1, u = '') => v == null ? 's/d' : sg(v, d) + num(v, d) + u.replace(' ', '\u00a0');
const mas = (v, d = 1, u = '\u00a0%') => v == null ? 's/d' : (+Math.abs(v).toFixed(d) == 0 ? '' : v > 0 ? '+' : '−') + num(v, d) + u, pct = (v, d = 1) => mas(v, d), cl = v => v > 0 ? 'sube' : v < 0 ? 'baja' : '';
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], dia = f => +f.slice(8) + ' ' + MES[f.slice(5, 7) - 1], diaA = f => dia(f) + ' ' + f.slice(0, 4), mesA = f => MES[f.slice(5, 7) - 1] + ' ' + f.slice(0, 4), tri = f => Math.ceil(f.slice(5, 7) / 3) + 'T ' + f.slice(0, 4);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), ms = f => Date.UTC(+f.slice(0, 4), f.slice(5, 7) - 1, +f.slice(8, 10) || 1), iso = t => new Date(t).toISOString().slice(0, 10), ult = a => a.at(-1);
const menosMes = (f, n) => { const k = +f.slice(0, 4) * 12 + +f.slice(5, 7) - 1 - n, a = Math.floor(k / 12), m = k % 12, d = Math.min(+f.slice(8, 10), new Date(Date.UTC(a, m + 1, 0)).getUTCDate()); return iso(Date.UTC(a, m, d)); };
const en = (p, f) => { let r = null; for (const q of p) { if (q[0] > f) break; r = q[1]; } return r; };   // p = [[fecha, valor]]
const cambio = (p, f) => { const b = en(p, f); return b == null ? null : (ult(p)[1] / b - 1) * 100; };
const clarea = (p, n) => { const k = Math.ceil(p.length / n); return k < 2 ? p : p.filter((_, i) => i == p.length - 1 || i % k == 0); };

/* ---------- datos: cada archivo se pide una vez, cuando hace falta ---------- */
const pedidos = {}, carga = f => pedidos[f] ??= new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'assets/' + f; s.onload = ok; s.onerror = () => { delete pedidos[f]; mal(Error(f)); }; document.head.append(s); });

/* ---------- lugares: las paradas de la panoramica (costa.js); la portada tiene su propio paisaje (mundo.js) ---------- */
const LUG = COSTA.PARADAS;
const MENU = {
  cartera: ['Cartera', [['Posiciones', 'cartera'], ['Watchlist', 'watchlist']]],
  mercados: ['Mercados', [['Resumen', 'mercados'], ['Heatmaps', 'heatmaps'], ['Energía', 'energia'], ['Resultados', 'resultados']]],
  macro: ['Macro', [['Resumen', 'macro'], ['Crecimiento', 'crecimiento'], ['Inflación y tipos', 'tipos']]],
  analisis: ['Análisis', [['Recaps y artículos', 'analisis']]]
};
/* PAG[nombre] = { g: apartado, lugar, alto: 'corto'|'cinta'|'' , datos: [archivos] o funcion, html(arg), listo(arg), clic(q, e) } */
const PAG = {}; let sitio = null, arg = '', turno = 0;
const submenu = () => { const [n, l] = MENU[PAG[sitio].g] || []; return !l || l.length < 2 ? '' : `<nav class="sub" aria-label="Apartados de ${n}">${l.map(([n, h]) => `<a href="#${h}" data-rotulo="${n}" ${h == (PAG[sitio].en || sitio) ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`; };

/* ---------- camara ---------- */
let svg, esce, caja = null, viaje = 0;
const encuadre = s => {
  const w = esce.clientWidth, h = esce.clientHeight;
  if (s != 'inicio') {   // la escena se ajusta al alto libre (lo que no tapan el grafico o la ola del titulo), asi no se corta nada por arriba
    const L = LUG[PAG[s].lugar], mv = w <= 820, pie = 24, k = (h - pie - 6) / (L.alto || 330), a = w / k;
    return [(mv ? L.xm : L.x) - a / 2, -(h - pie) / k, a, h / k];
  }
  const r = w / h, an = r >= 1.5 ? Math.min(2640, Math.max(2400, 1300 * r)) : Math.min(2400, Math.max(w < 600 ? 1050 : 1350, 1350 * r)), k = w / an, t = $('.portada h1'), fin = t.offsetTop + t.offsetHeight + t.offsetParent.offsetTop * (t.offsetParent != $('.portada'));
  const y = r < 1 ? 285 - (fin + 76) / k : Math.min(590 - (fin + 26) / k, 285 - 135 / k);   // el paisaje empieza donde acaba el titular
  return [(an < 1200 ? 2335 : 2400) - an, y, an, an * h / w];
};
const pon = b => { caja = b; svg.setAttribute('viewBox', b.map(v => v.toFixed(1)).join(' ')); };
/* portada y costa son dos dibujos: solo uno esta visible. En la portada, el barco fondea siempre por encima de la ola del primer plano y, si sube mucho, a la izquierda de la plataforma */
const coloca = s => { const por = s == 'inicio', b = encuadre(s); $('#m-portada').style.display = por ? '' : 'none'; $('#m-costa').style.display = por ? 'none' : ''; svg.dataset.m = por ? 'portada' : 'costa'; if (por) { const dy = Math.min(0, b[1] + b[3] - 100 * b[2] / esce.clientWidth - 1262); $('#fondeo').setAttribute('transform', `translate(${dy < -130 ? -390 : 0} ${dy.toFixed(0)})`); } return b; };
let fundido = 0;
const volar = s => {
  cancelAnimationFrame(viaje); clearTimeout(fundido); document.body.classList.remove('viaja', 'funde'); const otro = (s == 'inicio' ? 'portada' : 'costa') != svg.dataset.m;
  if (!caja || calma) { pon(coloca(s)); senales(); return; }
  if (!otro) return vuela(coloca(s)); document.body.classList.add('viaja', 'funde');
  fundido = setTimeout(() => { const b = coloca(s), z = 1.14; pon([b[0] - b[2] * (z - 1) / 2, b[1] - b[3] * (z - 1) / 2, b[2] * z, b[3] * z]); document.body.classList.remove('funde'); vuela(b); }, 200);
};
const vuela = b => { const a = caja, t0 = performance.now(), dura = 1000 + Math.min(900, Math.abs(a[0] - b[0]) / 9); document.body.classList.add('viaja'); const paso = t => { const u = Math.max(0, Math.min(1, (t - t0) / dura)), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; pon(a.map((v, i) => v + (b[i] - v) * e)); if (u < 1) viaje = requestAnimationFrame(paso); else { document.body.classList.remove('viaja'); senales(); } }; viaje = requestAnimationFrame(paso); };
const aPantalla = (x, y) => [(x - caja[0]) / caja[2] * esce.clientWidth, (y - caja[1]) / caja[3] * esce.clientHeight];
const SEN = { BNO: 2110, QQQ: 1700, SPY: 1880, WSML: 2200 }, SENM = { BNO: 1715, QQQ: 2105, SPY: 1700, WSML: 2310 };
const senales = () => {   // la senal que taparia la masia sube por encima del tejado
  if (sitio != 'inicio') return; const S = caja[2] < 1700 ? SENM : SEN, W = esce.clientWidth;
  $('#senales').innerHTML = MUNDO.CRESTAS.map(c => { const [x, y] = aPantalla(S[c.k], MUNDO.punto(c.k, S[c.k])); return `<button type="button" data-t="${c.k}" style="left:${x.toFixed(0)}px;top:${Math.min(y, esce.clientHeight - 64).toFixed(0)}px"><span>${c.n} <b>${pct(ult(DATOS[c.k]) - 100)}</b></span><i></i></button>`; }).join('');
  const m = $('#o-masia').getBoundingClientRect();
  $$('#senales button').forEach(b => { const s = b.firstChild; let r = s.getBoundingClientRect(); const d = Math.min(0, W - 5 - r.right) || Math.max(0, 5 - r.left); if (d) s.style.transform = `translateX(${d}px)`; r = s.getBoundingClientRect(); if (r.left < m.right && r.right > m.left && r.top < m.bottom && r.bottom > m.top) b.lastChild.style.height = b.lastChild.offsetHeight + r.bottom - m.top + 12 + 'px'; });
};

/* ---------- graficos ----------
   c = { s: [{f, v, n, c}], banda: {f, min, max}, fmt, base, prev, mensual, der, cero } ; s[0] manda */
const linea = p => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L'), GR = {};
const COLOR = ['tinta', 'acento', 'serie3', 'serie4'];
const marcas = (a, b, W) => { const o = [], y0 = new Date(a).getUTCFullYear(), dias = (b - a) / 864e5, paso = dias < 45 ? .5 : dias < 400 ? (W < 620 ? 2 : 1) : dias < 900 ? (W < 620 ? 6 : 3) : 12; for (let m = 0; ; m += paso) { const t = Date.UTC(y0, Math.floor(m), paso == .5 ? (m % 1 ? 15 : 1) : dias < 400 ? 15 : 1); if (t > b) break; if (t < a) continue; const d = new Date(t); o.push([t, paso == 12 ? d.getUTCFullYear() : paso == .5 ? d.getUTCDate() + ' ' + MES[d.getUTCMonth()] : MES[d.getUTCMonth()] + (dias < 400 ? '' : ' ' + String(d.getUTCFullYear()).slice(2))]); } return o; };
const dibuja = el => {
  const c = GR[el.id]; if (!c) return; if (c.pinta) return c.pinta(el);
  const hz = el.classList.contains('horizonte'), W = el.clientWidth, H = el.clientHeight, mov = W < 620, S = c.s.map((s, i) => ({ c: COLOR[i], ...s, t: s.f.map(ms) })), a = Math.min(...S.map(s => s.t[0])), b = Math.max(...S.map(s => s.t.at(-1)));
  const der = c.der ?? Math.max(hz && !mov ? 130 : 76, ...S.map(s => (S.length > 1 ? s.n : '').length * 8 + 20)), arr = 30, aba = 30; let izq = hz ? 0 : 52; const X = t => izq + (t - a) / (b - a || 1) * (W - der - izq);
  const V = S.flatMap(s => s.v.filter(v => v != null)).concat(c.banda ? [...c.banda.min, ...c.banda.max] : [], c.base != null ? [c.base] : []); let mn = Math.min(...V), mx = Math.max(...V); if (c.cero) mn = Math.min(0, mn);
  let T = [], et = [];   // marcas en numeros redondos; el margen crece si la etiqueta es larga
  if (!hz) { const n = H > 320 ? 5 : 3, b0 = (mx - mn || 1) / n, e = Math.pow(10, Math.floor(Math.log10(b0))), paso = [1, 2, 2.5, 5, 10].map(k => k * e).find(k => k >= b0 * .8); for (let v = Math.ceil(mn / paso - 1e-9) * paso; v <= mx + paso * 1e-6; v += paso) T.push(Math.abs(v) < paso * 1e-6 ? 0 : v); et = T.map(v => c.fmt(v)); if (et.every(x => !/,/.test(x) || /,0+(?!\d)/.test(x))) et = et.map(x => x.replace(/,0+(?!\d)/, '')); izq = Math.max(52, ...et.map(x => x.length * 7.4 + 10)); }
  const Y = v => arr + (mx - v) / (mx - mn || 1) * (H - arr - aba - (hz ? 62 : 14)), P = S.map(s => s.t.map((t, i) => [X(t), Y(s.v[i])])), p = P[0], fin = p.at(-1); let o = '';
  if (hz) { const e = linea([...p, [W + 20, fin[1]]]); o += `<defs><linearGradient id="llano" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--claro)" stop-opacity=".5"/><stop offset="1" stop-color="var(--claro)" stop-opacity="0"/></linearGradient></defs><path class="l" style="stroke:var(--papel);stroke-width:16" d="${e}"/><path class="p0" d="${e}V${H}H0Z"/><path fill="url(#llano)" d="${e}V${H - aba}H0Z"/>`; }
  if (!hz) {
    T.forEach((v, i) => o += `<path class="guia" d="M${izq} ${Y(v)}H${W - der}"/><text class="tx" x="0" y="${Y(v) + 5}">${et[i]}</text>`);
    if (el.classList.contains('grande') && S.length == 1) o += `<defs><linearGradient id="g${el.id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--claro)" stop-opacity=".55"/><stop offset="1" stop-color="var(--claro)" stop-opacity="0"/></linearGradient></defs><path fill="url(#g${el.id})" d="${linea(p)}V${H - aba}H${p[0][0]}Z"/>`;
  }
  if (c.base != null) o += `<path class="l" style="stroke-width:1;stroke-dasharray:1 6" d="M${hz ? 0 : izq} ${Y(c.base)}H${W - der}"/>`;
  if (c.hito && ms(c.hito.f) > a && ms(c.hito.f) < b) { const x = X(ms(c.hito.f)), der2 = x > W * .55; o += `<path class="l" style="stroke-width:1.5;stroke-dasharray:3 6;stroke:var(--acento)" d="M${x} ${arr}V${H - aba}"/><text x="${x + (der2 ? -8 : 8)}" y="${H - aba - 8}" text-anchor="${der2 ? 'end' : 'start'}" style="fill:var(--acento);font-weight:600">${c.hito.t}</text>`; }
  if (c.banda) { const q = c.banda.f.map(ms); o += `<path class="bd" d="${linea(q.map((t, i) => [X(t), Y(c.banda.max[i])]))}L${linea(q.map((t, i) => [X(t), Y(c.banda.min[i])]).reverse()).slice(1)}Z"/>`; }
  const cp = c.prev ? X(ms(c.prev)) : null;
  S.map((_, k) => S.length - 1 - k).forEach(k => { const d = linea(P[k]), st = `stroke-width:${k ? 2.5 : hz ? 4 : 3.2};stroke:var(--${S[k].c})`; if (cp == null) o += `<path class="l" style="${st}" d="${d}"/>`; else { const i = Math.max(1, P[k].findIndex(q => q[0] >= cp - .5)); o += `<path class="l" style="${st}" d="${linea(P[k].slice(0, i + 1))}"/><path class="l" style="${st};stroke-dasharray:1 8" d="${linea(P[k].slice(i))}"/>`; } });
  if (cp != null) o += `<text class="tx" x="${Math.min(cp + 6, W - der - 60)}" y="${H - aba - 6}">previsión</text>`;
  if (hz) { const v = S[0].v, im = v.indexOf(Math.max(...v)), iM = v.indexOf(Math.min(...v)); [[im, -14], [iM, 26]].forEach(([i, d]) => { if (i > 1 && i < v.length - 2) o += `<text x="${Math.max(44, Math.min(W - der - 40, p[i][0]))}" y="${p[i][1] + d}" text-anchor="middle">${c.fmt(v[i])}</text>`; }); }
  const ys = P.map(q => q.at(-1)[1]), ord = ys.map((y, i) => [y, i]).sort((m, n) => m[0] - n[0]); for (let i = 1; i < ord.length; i++) if (ord[i][0] - ord[i - 1][0] < 20) ord[i][0] = ord[i - 1][0] + 20;
  const sobra = ord.length ? Math.max(0, ord.at(-1)[0] + 5 - (H - aba - 4)) : 0;
  ord.forEach(([y, i]) => o += `<text x="${P[i].at(-1)[0] + 10}" y="${y + 5 - sobra}" style="font-weight:${i ? 500 : 700};fill:var(--${S.length > 1 ? S[i].c : 'texto'})">${S.length > 1 ? esc(S[i].n) : c.fmt(S[i].v.at(-1))}</text>`);
  marcas(a, b, W).reduceRight((l, m) => { const q = z => Math.max(String(z[1]).length * 4 + 1, X(z[0])); return !l.length || q(l[0]) - q(m) > 12 + String(m[1]).length * 7.4 ? [m, ...l] : l; }, []).forEach(([t, n]) => o += `<text class="tx" x="${Math.max(String(n).length * 4 + 1, X(t))}" y="${H - 6}" text-anchor="middle">${n}</text>`);
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.alt || '')}">${o}<g class="cur" visibility="hidden"><path class="l" style="stroke-width:1.5"/><circle r="6" class="a" style="stroke:var(--papel);stroke-width:2"/><text text-anchor="middle" style="font-weight:600"></text></g></svg>`;
  el.onpointermove = el.onpointerup = e => { const x = e.clientX - el.getBoundingClientRect().left; let i = 0; p.forEach((q, k) => { if (Math.abs(q[0] - x) < Math.abs(p[i][0] - x)) i = k; }); const g = el.querySelector('.cur'), [A, B] = p[i], f = S[0].f[i]; g.setAttribute('visibility', 'visible'); g.children[0].setAttribute('d', `M${A} ${B}V${H - aba}`); g.children[1].setAttribute('cx', A); g.children[1].setAttribute('cy', B); const t = g.children[2], vs = S.map(s => { let j = -1; s.t.forEach((q, k) => { if (q <= S[0].t[i]) j = k; }); return j < 0 ? '' : (S.length > 1 ? s.n + ' ' : '') + c.fmt(s.v[j]); }).filter(Boolean).join(', '); t.textContent = `${c.trim ? tri(f) : c.mensual ? mesA(f) : dia(f) + (b - a > 4e10 ? ' ' + f.slice(0, 4) : '')}: ${vs}`; const an = t.getComputedTextLength() / 2 + 6; t.setAttribute('x', Math.max(an, Math.min(W - an, A))); t.setAttribute('y', Math.max(16, hz ? B - 18 : 16)); };
  el.onpointerleave = e => dedo(e) || el.querySelector('.cur').setAttribute('visibility', 'hidden');
};
const graf = (id, c, hz) => { GR[id] = c; return `<div class="${hz == 1 ? 'horizonte' : hz ? 'graf ' + hz : 'graf'}" id="${id}"></div>`; };   // hz: 1 = sobre la escena (solo Macro); 'grande' = grafico principal
const color = (v, d = 1) => v == null ? '<span class="tenue">s/d</span>' : `<span class="${cl(v)}">${pct(v, d)}</span>`;
const pares = (p, x) => ({ f: p.map(q => q[0]), v: p.map(q => q[1]), ...x });
const mini = (p, c = 'tinta') => { if (p.length < 2) return ''; const v = p.map(q => q[1]), a = Math.min(...v), b = Math.max(...v), P = p.map((q, i) => [2 + i / (p.length - 1) * 92, 24 - (q[1] - a) / (b - a || 1) * 20]); return `<svg class="mini" viewBox="0 0 100 28" aria-hidden="true"><path class="l" style="stroke:var(--${c})" d="${linea(P)}"/><circle class="a" cx="${ult(P)[0]}" cy="${ult(P)[1]}" r="3"/></svg>`; };

/* ---------- parcelas (mapa de areas) ---------- */
const cuadra = (it, x, y, w, h) => {
  const sal = [], tot = it.reduce((a, i) => a + i.w, 0), k2 = w * h / tot; let l = it.map(i => ({ ...i, a: i.w * k2 })).sort((a, b) => b.a - a.a);
  const peor = (f, lado) => { const s = f.reduce((a, i) => a + i.a, 0), m = Math.max(...f.map(i => i.a)), n = Math.min(...f.map(i => i.a)); return Math.max(lado * lado * m / (s * s), s * s / (lado * lado * n)); };
  while (l.length) { const lado = Math.min(w, h); let f = [l[0]], k = 1; while (k < l.length && peor([...f, l[k]], lado) <= peor(f, lado)) f.push(l[k++]); l = l.slice(k); const s = f.reduce((a, i) => a + i.a, 0), g = s / lado; let d = 0; for (const i of f) { const q = i.a / g; sal.push(w >= h ? { ...i, x, y: y + d, w: g, h: q } : { ...i, x: x + d, y, w: q, h: g }); d += q; } if (w >= h) { x += g; w -= g; } else { y += g; h -= g; } }
  return sal;
};
const tono = (v, te) => { if (v == null) return ['color-mix(in srgb,var(--claro) 30%,var(--papel))', 'var(--texto)']; const u = Math.pow(Math.min(1, Math.abs(v) / te), .75); return [`color-mix(in srgb,var(--${v < 0 ? 'baja' : 'sube'}) ${Math.round(6 + u * 88)}%,var(--papel))`, u > .48 ? 'var(--papel)' : 'var(--texto)']; };
/* sec = [{ n, f: [{ r: rotulo, w: peso, v: valor, sub, ficha, ir }] }] */
const parcelas = (el, sec, techo, H) => {
  const W = el.clientWidth, varios = sec.length > 1, plano = []; el.style.height = H + 'px'; let o = '';
  for (const s of varios ? cuadra(sec.map(s => ({ ...s, w: s.f.reduce((a, i) => a + i.w, 0) })), 0, 0, W, H) : [{ ...sec[0], x: 0, y: 0, w: W, h: H }]) {
    const cab = varios && s.h > 60 ? 24 : 0; if (cab) o += `<b class="sec" style="left:${s.x + 2}px;top:${s.y}px;width:${s.w - 6}px">${esc(s.n)}</b>`;
    for (const i of cuadra(s.f, s.x, s.y + cab, s.w - (varios ? 5 : 0), s.h - cab - (varios ? 5 : 0))) { const [bg, fg] = tono(i.v, techo), fs = Math.min(varios ? 30 : 34, i.w / (Math.max(i.r.length, 4) * .8), i.h / 2.3); o += `<${i.ir ? `a href="#${i.ir}"` : 'i'} class="pz" data-i="${plano.push(i) - 1}" style="left:${i.x.toFixed(1)}px;top:${i.y.toFixed(1)}px;width:${Math.max(1, i.w - 1.5).toFixed(1)}px;height:${Math.max(1, i.h - 1.5).toFixed(1)}px;background:${bg};color:${fg}">${fs >= 11 ? `<span style="font-size:${fs.toFixed(0)}px">${esc(i.r)}<small>${i.sub ?? (i.v == null ? 's/d' : pct(i.v))}</small></span>` : ''}</${i.ir ? 'a' : 'i'}>`; }
  }
  el.innerHTML = o + '<div class="ficha" hidden></div>'; const fi = el.querySelector('.ficha');
  el.onpointermove = el.onpointerup = e => { const i = e.target.closest('[data-i]'); if (!i) { fi.hidden = true; return; } const b = el.getBoundingClientRect(); fi.innerHTML = plano[i.dataset.i].ficha; fi.hidden = false; const x = e.clientX - b.left, y = e.clientY - b.top; fi.style.left = Math.max(0, Math.min(x + 16, b.width - fi.offsetWidth - 4)) + 'px'; fi.style.top = Math.max(0, Math.min(y + 16, b.height - fi.offsetHeight - 4)) + 'px'; };
  el.onpointerleave = e => dedo(e) || (fi.hidden = true);
};

/* ---------- movil: con el dedo el dato se queda a la vista hasta tocar en otro sitio; con el raton no cambia nada ---------- */
const dedo = e => e.pointerType == 'touch', movil = () => innerWidth <= 820;
const desliza = () => $$('.tabla').forEach(x => { const m = () => x.classList.toggle('corre', movil() && x.scrollWidth - x.clientWidth - x.scrollLeft > 4); m(); x.onscroll = m; });

/* ---------- piezas comunes ---------- */
const cif = a => `<div class="cifras">${a.map(([n, v, t]) => `<div><b class="${t ? '' : cl(v)}">${t || pct(v)}</b>${n}</div>`).join('')}</div>`;
const titular = (h, p, c) => `<div class="titular ancho"><div>${submenu()}<h1>${h}</h1>${p ? `<p>${p}</p>` : ""}</div>${c || ''}</div>`;
const pildoras = (id, l, v, n) => `<div class="pild" id="${id}" role="group" ${n ? `aria-label="${n}"` : ''}>${l.map(([k, n]) => `<button type="button" data-v="${k}" aria-pressed="${k == v}">${n}</button>`).join('')}</div>`;
const fuente = t => `<p class="fuente">${t}</p>`, bloque = (t, p, g, f) => `<figure class="bloque"><figcaption><h3>${t}</h3><p>${p}</p></figcaption>${g}${f ? fuente(f) : ''}</figure>`;   // f: fuente y fecha, debajo y en pequeno
const calor = (v, te) => v == null ? '' : `background:color-mix(in srgb,var(--${v < 0 ? 'baja' : 'sube'}) ${Math.round(Math.min(1, Math.abs(v) / te) * 46)}%,var(--papel))`;
/* tabla que se ordena al pulsar la cabecera: col = [{ n, v: fila => valor, t: fila => html, c: fila => estilo, m: 1 si se oculta en movil, iz }] */
const ORD = {}, TB = {};
const cuerpo = id => { const { col, filas } = TB[id], o = ORD[id]; return (o == null ? filas : filas.slice().sort((a, b) => { const x = col[o[0]].v(a), y = col[o[0]].v(b); return x == null ? 1 : y == null ? -1 : (typeof x == 'string' ? x.localeCompare(y, 'es') : y - x) * o[1]; })).map(r => `<tr ${r.cls ? `class="${r.cls}"` : ''}>${col.map(c => `<td class="${(c.m ? 'nom ' : '') + (c.iz ? 'iz' : '')}" ${c.c ? `style="${c.c(r)}"` : ''}>${c.t ? c.t(r) : esc(c.v(r))}</td>`).join('')}</tr>`).join(''); };
const tabla = (id, col, filas) => { TB[id] = { col, filas }; const o = ORD[id]; return `<div class="tabla" id="${id}"><table><thead><tr>${col.map((c, i) => `<th scope="col" class="${(c.m ? 'nom ' : '') + (c.iz ? 'iz' : '')}" ${o?.[0] == i ? `aria-sort="${(o[1] > 0) == (typeof c.v(filas[0] || {}) != 'string') ? 'descending' : 'ascending'}"` : ''}>${c.v ? `<button type="button" data-o="${id},${i}">${c.n}</button>` : `<span>${c.n}</span>`}</th>`).join('')}</tr></thead><tbody>${cuerpo(id)}</tbody></table></div>`; };

/* ---------- rutas: #pantalla o #pantalla/detalle; #recap-AAAA-MM-DD abre ese recap (lo usa el correo semanal) ---------- */
const ruta = () => { const h = decodeURIComponent(location.hash.slice(1)); if (LECTURAS.some(l => l.id == h)) return ['leer', h]; const [s0, ...a] = h.split('/'), s = { inflacion: 'tipos' }[s0] || s0; return PAG[s] ? [s, a.join('/')] : ['inicio', '']; };
const abrirRecapPorEnlace = ruta;   // nombre que comprueba WEEKLY RECAP/_herramientas/enviar_recap.py
const todo = () => { $$('.horizonte,.graf').forEach(dibuja); PAG[sitio].listo?.(arg); desliza(); };
const render = () => { const p = PAG[sitio]; $('#pagina').innerHTML = p.html(arg); todo(); };
const repinta = () => { const y = scrollY; render(); scrollTo(0, y); };
const ir = async () => {
  const [s, a] = ruta(); if (s == sitio && a == arg) return; const p = PAG[s], mio = ++turno, lugar = sitio && PAG[sitio].lugar == p.lugar && sitio != 'inicio' && s != 'inicio';
  sitio = s; arg = a; $('#lector').hidden = true; Object.assign(document.body.dataset, { sitio: s, alto: p.alto || '' }); document.title = (p.t ? p.t + ' · ' : '') + 'ALS Value';
  $$('#menu a').forEach(x => x.dataset.g == p.g ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  const d = typeof p.datos == 'function' ? p.datos(a) : p.datos || [], listo = d.every(f => pedidos[f]?.ya);
  if (!listo) { $('#pagina').innerHTML = `<div class="dentro"><p class="ancho espera">Cargando datos…</p></div>`; scrollTo(0, 0); if (s != 'inicio') lugar ? pon(encuadre(s)) : volar(s); }
  try { await Promise.all(d.map(f => carga(f).then(() => pedidos[f].ya = true))); } catch (e) { if (mio == turno) $('#pagina').innerHTML = `<div class="dentro"><p class="ancho espera">No se ha podido cargar «${esc(e.message)}». Comprueba la conexión y vuelve a entrar.</p></div>`; return; }
  if (mio != turno) return; try { render(); } catch (e) { console.error(e); $('#pagina').innerHTML = `<div class="dentro"><div class="titular ancho"><div>${submenu()}<p>Esta pantalla no se ha podido mostrar. <a href="#${s}" onclick="location.reload()">Volver a cargar</a></p></div></div></div>`; } scrollTo(0, 0); if (listo) lugar ? pon(encuadre(s)) : volar(s);
};
const arranca = () => {
  svg = $('#mundo'); esce = $('#escena');
  $('#menu').innerHTML = Object.entries(MENU).map(([k, [n]]) => `<a href="#${k}" data-g="${k}">${n}<svg viewBox="0 0 100 7" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 4C12 0 20 0 32 3S56 7 70 3 90 1 100 3" vector-effect="non-scaling-stroke"/></svg></a>`).join('');
  $('#senales').onclick = e => { const b = e.target.closest('button'); if (b) location.hash = b.dataset.t == 'BNO' ? 'energia' : 'mercados/' + b.dataset.t; };
  const lee = e => { const g = e.target.closest('.cresta'), L = $('#lector'); if (!g || sitio != 'inicio') { L.hidden = true; return; } const c = MUNDO.CRESTAS.find(c => c.k == g.dataset.k), r = svg.getBoundingClientRect(), x = caja[0] + (e.clientX - r.left) / r.width * caja[2], u = (x - c.d0) / (c.d1 - c.d0); if (u < 0 || u > 1) { L.hidden = true; return; } const i = Math.round(u * (DATOS[c.k].length - 1)), [px, py] = aPantalla(x, MUNDO.punto(c.k, x)); L.hidden = false; L.style.left = px + 'px'; L.style.top = py + 'px'; L.innerHTML = `<span>${c.n}, ${dia(PORTADA.crestas[c.k].f[i])}: ${pct(DATOS[c.k][i] - 100)}</span><i></i>`; };
  svg.addEventListener('pointermove', lee); svg.addEventListener('pointerup', lee); svg.addEventListener('pointerleave', e => dedo(e) || ($('#lector').hidden = true));
  addEventListener('pointerdown', e => { if (!dedo(e)) return; $('#lector').hidden = true; $$('.graf,.horizonte,.campo').forEach(x => { if (x.contains(e.target)) return; x.querySelector('.cur')?.setAttribute('visibility', 'hidden'); const f = x.querySelector('.ficha'); if (f) f.hidden = true; }); });
  $('#pagina').onclick = e => {
    if (e.target.closest('.sub')) return;   // el submenu solo navega: no llega a los botones de la pagina
    const q = a => e.target.closest(`[data-${a}]`)?.dataset[a], o = q('o'), r = q('ir');
    if (o) { const [id, i] = o.split(','), k = ORD[id]; ORD[id] = k?.[0] != i ? [+i, 1] : k[1] > 0 ? [+i, -1] : null; repinta(); }
    else if (r != null) $('#r' + r).scrollIntoView({ behavior: calma ? 'auto' : 'smooth' });
    else if (q('v') != null && PAG[sitio].pild) { PAG[sitio].pild(e.target.closest('.pild,.pest').id, q('v')); repinta(); }
    else if (movil() && !e.target.closest('a,button') && e.target.closest('.tabla tr')?.querySelector('td a[href^="#"]')) location.hash = e.target.closest('tr').querySelector('td a[href^="#"]').getAttribute('href');
    else PAG[sitio].clic?.(q, e);
  };
  svg.innerHTML = `<g id="m-portada">${MUNDO.dibujar('curvas')}</g><g id="m-costa">${COSTA.dibujar()}</g>`; ir(); addEventListener('hashchange', ir);
  const su = $('#arriba'); su.onclick = () => scrollTo({ top: 0, behavior: calma ? 'auto' : 'smooth' }); addEventListener('scroll', () => su.hidden = scrollY < innerHeight * 1.1, { passive: true });
  document.fonts?.ready.then(() => { if (!document.body.classList.contains('viaja') && $('.portada h1, .dentro')) { pon(coloca(sitio)); senales(); } });
  let an = innerWidth; new ResizeObserver(() => { if (document.body.classList.contains('viaja') || sitio == 'inicio' && !$('.portada')) return; pon(coloca(sitio)); senales(); if (an != innerWidth) { an = innerWidth; if (!$('.espera')) todo(); } }).observe(esce);
};
