/* El mundo: un unico paisaje dibujado por codigo. Las montanas tienen forma fija; sus carteles salen de PORTADA.cimas.
   dibujarMundo(tecnica) devuelve el interior del <svg>. tecnica: 'curvas' | 'pliegues' | 'planos' */
const MUNDO = (() => {
  const f = n => n.toFixed(1);
  const rnd = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const P = (c, d, x = '') => `<path class="${c}" d="${d}" ${x}/>`;
  const curva = p => { let d = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d; };
  const recta = p => 'M' + p.map(q => f(q[0]) + ' ' + f(q[1])).join('L');
  const suave = (a, s) => a.map((_, i) => { let n = 0, w = 0; for (let k = -Math.ceil(s * 3); k <= s * 3; k++) { const j = clamp(i + k, 0, a.length - 1), g = Math.exp(-k * k / (2 * s * s || 1)); n += a[j] * g; w += g; } return n / w; });

  /* crestas, de la mas alta a la mas baja. La forma es fija (nacio de la cotizacion de 2026); los carteles son los cuatro activos de PORTADA.cimas, del que mas gana al que menos. x0 = punta en el mar, d0..d1 = tramo con datos, y = [minimo, maximo], agua = nivel de la orilla */
  const FORMA = [[100.0,104.1,106.7,112.4,111.0,111.3,116.3,133.8,165.1,184.4,185.3,155.7,163.3,173.1,188.1,177.1,172.6,151.3,154.9,129.8,123.7,118.3,139.2,154.6,146.3,137.3,149.3,145.6,157.2,171.9,164.9,168.6,164.7,174.1,191.8,172.2,150.4,151.1,156.8,147.7,136.7,149.0,148.4],[100.0,102.0,99.0,103.1,97.2,98.0,99.0,99.4,97.2,94.8,90.9,98.7,104.3,108.1,109.5,115.1,116.1,120.2,116.6,118.8,116.6,117.7,117.2,114.8,111.3,117.7,118.8,115.7,115.5,116.4,120.7,120.1,123.3,118.5,114.7,110.9,109.8,107.4,106.0,104.9,102.0,110.2,107.8],[100.0,101.8,99.4,102.0,99.4,100.0,100.8,100.5,97.7,95.1,92.7,99.1,102.9,104.7,105.3,108.3,108.7,110.9,108.4,110.0,107.7,110.2,110.3,109.6,108.8,113.4,113.3,112.3,112.2,112.1,113.4,112.1,114.0,113.2,111.4,110.3,110.0,107.1,106.8,105.8,101.0,107.7,106.1],[100.0,104.3,105.0,106.9,106.4,107.8,109.0,108.1,105.3,102.3,101.2,102.6,108.6,109.9,110.4,111.0,110.6,114.2,112.1,115.6,114.3,115.7,114.4,112.8,113.1,117.1,117.5,117.8,117.2,114.2,114.4,112.3,110.7,111.8,112.0,113.2,113.7,108.3,109.8,110.2,106.5,109.3,108.7]];
  const SUAVE = 5, CRESTAS = [
    { k: 'c0', x0: 1235, d0: 1390, d1: 2290, y: [640, 285], agua: 690, sem: 3 },
    { k: 'c1', x0: 1120, d0: 1270, d1: 2330, y: [705, 505], agua: 765, sem: 5 },
    { k: 'c2', x0: 1215, d0: 1350, d1: 2300, y: [835, 655], agua: 905, sem: 8 },
    { k: 'c3', x0: 1690, d0: 1800, d1: 2420, y: [1060, 890], agua: 1192, sem: 11 }
  ].map((c, i) => ({ ...c, ...PORTADA.cimas[i], v: FORMA[i] }));
  const STEP = 10, X1 = 2760;
  const cresta = c => {
    const v = c.v, s = suave(Array.from({ length: 85 }, (_, i) => { const u = i / 84 * (v.length - 1), k = Math.min(Math.floor(u), v.length - 2); return lerp(v[k], v[k + 1], u - k); }), SUAVE), mn = Math.min(...s), mx = Math.max(...s), Y = v => lerp(c.y[0], c.y[1], (v - mn) / (mx - mn));
    const at = x => { const t = clamp((x - c.d0) / (c.d1 - c.d0), 0, 1) * (s.length - 1), i = Math.floor(t); return Y(lerp(s[i], s[Math.min(i + 1, s.length - 1)], t - i)); };
    const r0 = at(c.d0), pts = [];
    for (let x = c.x0; x <= X1; x += STEP) {
      let y;
      if (x < c.d0) { const u = (x - c.x0) / (c.d0 - c.x0); y = c.agua - (c.agua - r0) * (1 - Math.pow(1 - u, 2.7)); }
      else if (x > c.d1) { const u = x - c.d1; y = at(c.d1) + Math.sin(u / 95 + c.sem) * 14 - Math.sin(c.sem) * 14 - u * .05; }
      else y = at(x);
      pts.push([x, y]);
    }
    return pts;
  };
  const yEn = (pts, x) => { const i = clamp((x - pts[0][0]) / STEP, 0, pts.length - 1.001), k = Math.floor(i); return lerp(pts[k][1], pts[k + 1][1], i - k); };
  const fondo = (c, x) => c.agua + Math.max(0, x - c.d0 - 10) * .62 + Math.sin(x / 37 + c.sem) * 4;

  /* ---------- piezas de relieve ---------- */
  const espuma = (x0, x1, yb, h, r) => { let o = '', x = x0; while (x < x1) { const w = 26 + r() * 46, H = h * (.45 + r() * .75), b = yb(x), b2 = yb(x + w); o += `M${f(x)} ${f(b + 3)}C${f(x + w * .06)} ${f(b - H * .55)} ${f(x + w * .22)} ${f(b - H)} ${f(x + w * .4)} ${f(b - H)}C${f(x + w * .56)} ${f(b - H)} ${f(x + w * .55)} ${f(b - H * .62)} ${f(x + w * .7)} ${f(b - H * .55)}C${f(x + w * .86)} ${f(b - H * .48)} ${f(x + w * .92)} ${f(b2 - H * .2)} ${f(x + w)} ${f(b2 + 3)}Z`; x += w * (.95 + r() * .5); } return P('k', o); };
  /* ys = perfil; devuelve los niveles ya recortados: cada curva se interrumpe donde la tapa la anterior, asi nunca se cruzan */
  const niveles = (ys, N, sem, gap = 11, sesgo = 2.2) => { const tope = ys.slice(), T = [ys], V = []; let acum = 0; for (let k = 1; k <= N; k++) { acum += gap + k * .62; const sm = suave(ys, 1 + k * .9), sh = k * sesgo; V.push(sm.map((_, i) => { const y = sm[clamp(Math.round(i - sh), 0, sm.length - 1)] + acum + Math.sin(i / 11 + k * .23 + sem) * Math.min(k, 9) * .9, ok = y > tope[i] + 5; tope[i] = Math.max(tope[i], y); return ok ? y : null; })); T.push(tope.slice()); } return { T, V }; };
  const trazos = (xs, v, a = 0) => { let o = '', t = []; for (let i = a; i <= v.length; i++) { if (i < v.length && v[i] != null) t.push([xs[i], v[i]]); else { if (t.length > 9) o += curva(t.filter((_, j) => j % 3 == 0 || j == t.length - 1)); t = []; } } return o; };
  /* tramos que bajan hacia la derecha desde una cima: [desde, hasta, grosor de la sombra] */
  const laderas = (pts, c) => {
    const R = []; let i = pts.findIndex(p => p[0] >= c.d0 - 60);
    while (i < pts.length - 1) { while (i < pts.length - 1 && pts[i + 1][1] <= pts[i][1]) i++; let j = i; while (j < pts.length - 1 && pts[j + 1][1] > pts[j][1]) j++; const cae = pts[j][1] - pts[i][1]; if (cae > 22 && j - i > 7) R.push([pts[i][0], Math.min(X1, pts[j][0] + (pts[j][0] - pts[i][0]) * .25), clamp(cae * .95, 46, 150)]); i = j + 1; }
    return R;
  };
  const colinaCurvas = (c, pts, plano, nivel) => {
    const r = rnd(c.sem * 77), id = 'c' + c.k, ys = pts.map(p => p[1]);
    const forma = curva(pts) + `L${X1} ${f(fondo(c, X1))}` + pts.slice().reverse().filter((_, i) => i % 3 == 0).map(p => `L${f(p[0])} ${f(fondo(c, p[0]))}`).join('') + 'Z';
    let o = `<clipPath id="${id}"><path d="${forma}"/></clipPath>` + P(plano ? 'n' + nivel : 'p0', forma);
    let lin = '', man = ''; const N = 24, { T, V } = niveles(ys, N, c.sem), xs = pts.map(p => p[0]);
    for (let k = 1; k <= N; k++) lin += trazos(xs, V[k - 1], Math.floor(r() * 14));
    for (const [a, b, h] of laderas(pts, c)) { const ia = Math.round((a - c.x0) / STEP), ib = Math.round((b - c.x0) / STEP), A = [], B = []; for (let i = ia; i <= ib; i++) { const u = (i - ia) / (ib - ia), y = ys[i], g = Math.pow(Math.sin(Math.PI * Math.pow(u, .72)), .85); A.push([pts[i][0] - u * 10, y]); B.push([pts[i][0] - g * h * .16, y + g * h]); } man += P('t', curva(A) + 'L' + curva(B.reverse()).slice(1) + 'Z'); }
    o += `<g clip-path="url(#${id})">${man}${plano ? '' : P('l f', lin)}</g>`;
    if (!plano) o += P('l g', curva(pts));
    return o + `<g class="${c.k == 'c3' ? 'delante' : ''}">` + espuma(c.x0 + 8, c.k == 'c2' ? 1300 : c.d0 + 150, x => c.k == 'c3' ? c.agua + 2 : fondo(c, x), c.agua > 1000 ? 74 : 20 + (c.agua - 690) * .18, r) + '</g>';
  };
  const filos = {}, enFilo = (t, x) => { const i = Math.max(1, t.findIndex(p => p[0] >= x)); return lerp(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); };
  const colinaPliegues = (c, pts) => {
    const r = rnd(c.sem * 31), n = 10, top = [], dx = (X1 - c.x0) / n;
    top.push([c.x0, fondo(c, c.x0)], [c.d0 - 20, yEn(pts, c.d0)]);
    for (let i = 1; i < n + 4; i++) { const x = c.d0 - 20 + i * dx * .76; if (x < X1) top.push([x, yEn(pts, x)]); }
    top.push([X1, yEn(pts, X1)]); filos[c.k] = top;
    let o = '', fila = top;
    for (let j = 0; j < 4; j++) {
      const sig = []; for (let i = 0; i < fila.length; i++) { const a = fila[i], b = fila[Math.min(i + 1, fila.length - 1)], x = i == fila.length - 1 ? X1 : lerp(a[0], b[0], .45 + r() * .25); sig.push([x, Math.min(Math.max(a[1], b[1]) + 46 + j * 26 + r() * 46, Math.max(fondo(c, x), Math.max(a[1], b[1])))]); }
      for (let i = 0; i < fila.length - 1; i++) { const t1 = [fila[i], fila[i + 1], sig[i]], sube = fila[i + 1][1] < fila[i][1]; o += P(sube ? 'p' : 't', recta(t1) + 'Z'); if (i < fila.length - 2) o += P((i + j) % 4 == 1 ? 'u' : sube ? 't' : 'p', recta([fila[i + 1], sig[i + 1], sig[i]]) + 'Z'); }
      if (j == 0) o = P('p0', recta(top) + `L${X1} ${f(fondo(c, X1))}L${f(c.d0)} ${f(fondo(c, c.d0))}Z`) + o;
      fila = sig;
    }
    return o + P('l g', recta(top));
  };
  /* lomas de cultivo del primer plano */
  const loma = (x0, x1, y0, y1, h, n, gap, cls, tec, k) => {
    const Y = (x, d = 0) => { const u = (x - x0) / (x1 - x0); return lerp(y0, y1, u) - h * Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), 1.15) * (1 + .18 * Math.sin(5 * u + k)) + d; };
    if (tec == 'pliegues') { const v = [0, .3, .62, 1].map(u => lerp(x0, x1, u)).map(x => [x, Y(x)]), b = [.2, .55, .85].map(u => lerp(x0, x1, u)).map(x => [x, Y(x) + 150]); return P('p', recta(v) + `L${x1} 2400L${x0 - 120} 2400L${x0 - 60} ${y0 + 180}Z`) + P('t', recta([v[1], v[2], b[1]]) + 'Z') + P('p', recta([v[0], v[1], b[0]]) + 'Z') + P('u', recta([v[2], v[3], b[2]]) + 'Z') + P('l', recta([b[0], v[1], b[1], v[2], b[2]])); }
    const fila = (d, a = 0, b = 1) => { const q = []; for (let i = 0; i <= 24; i++) { const x = lerp(lerp(x0, x1, a), lerp(x0, x1, b), i / 24); q.push([x, Y(x, d)]); } return curva(q); };
    let l = ''; for (let i = 1; i <= n; i++) l += fila(i * gap + i * i * .25, Math.min(.42, i * .012), 1 - Math.min(.3, i * .006));
    return P(cls, fila(0) + `L${x1} 2400L${x0 - 90} 2400C${x0 - 130} ${y0 + 420} ${x0 - 70} ${y0 + 200} ${x0 - 34} ${y0 + 110}C${x0 - 22} ${y0 + 60} ${x0 - 16} ${y0 + 20} ${x0} ${y0}Z`) + (tec == 'planos' ? '' : P('l f', l) + P('l', fila(0)));
  };

  /* ---------- objetos ---------- */
  const g = (x, y, s, c, e = '') => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" ${e}>${c}</g>`;
  const pino = (x, y, s, sem, tec) => {
    const r = rnd(sem), L = (r() - .5) * 30;
    const copa = (cx, cy, rx, ry) => {
      if (tec == 'pliegues') return P('k', `M${cx - rx} ${cy + 6}L${cx - rx * .5} ${cy - ry}L${cx + rx * .35} ${cy - ry * 1.15}L${cx + rx} ${cy + 2}L${cx + rx * .3} ${cy + ry * .55}L${cx - rx * .4} ${cy + ry * .5}Z`) + P('u', `M${cx + rx * .35} ${cy - ry * 1.15}L${cx + rx} ${cy + 2}L${cx + rx * .3} ${cy + ry * .55}Z`);
      const n = 15, q = []; for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + (r() - .5) * .16, yy = Math.sin(a); q.push([cx + Math.cos(a) * rx * (.95 + r() * .09), cy + yy * ry * (yy > 0 ? .42 : 1)]); }
      let d = `M${f(q[0][0])} ${f(q[0][1])}`; for (let i = 1; i <= n; i++) { const a = q[i - 1], b = q[i % n], R = Math.hypot(a[0] - b[0], a[1] - b[1]) * .6; d += `A${f(R)} ${f(R)} 0 0 1 ${f(b[0])} ${f(b[1])}`; }
      let h = ''; for (const [u, v, w] of [[-.42, -.3, .3], [.1, -.52, .34], [.46, -.12, .26], [-.1, -.02, .22]]) h += `M${f(cx + (u - w / 2) * rx)} ${f(cy + v * ry + 5)}q${f(w * rx / 2)} ${f(-ry * .28)} ${f(w * rx)} 0`;
      return P('k', d + 'Z') + P('hl', h);
    };
    const T = -150, tr = `M-9 4C-6 -40 ${L - 8} -70 ${L - 5} -104L${L + 5} -104C${L + 6} -70 8 -40 11 4Z`;
    const ra = `M${L} -92Q${L - 20} -116 ${L - 58} ${T + 14}M${L} -98Q${L - 8} -124 ${L - 22} ${T + 8}M${L} -98Q${L + 10} -122 ${L + 28} ${T + 8}M${L} -90Q${L + 24} -112 ${L + 62} ${T + 14}M${L - 24} -115L${L - 40} ${T + 8}M${L + 22} -112L${L + 46} ${T + 8}`;
    return g(x, y, s, P('k', tr) + P('r', ra) + copa(L, T - 4, 100, 42));
  };
  const cipres = (x, y, s, tec) => g(x, y, s, tec == 'pliegues' ? P('k', 'M-13 -14L0 -128L0 0Z') + P('u', 'M13 -14L0 -128L0 0Z') : P('k', 'M0 4C-17 -8 -15 -72 0 -134C15 -72 17 -8 0 4Z') + P('hl', 'M5 -92C9 -60 9 -36 5 -16'));
  const masia = (x, y, s) => g(x, y, s,
    P('t', 'M84 -58H106V2H84Z') + P('p', 'M78 -58L100 -72L112 -54H84Z') + P('k', 'M91 -36h9v18h-9z') +
    P('p', 'M-44 2V-142H-4V2Z') + P('k', 'M-50 -142H2V-150H-50Z') + P('k', 'M-31 -124h13v20h-13z') +
    P('p', 'M-14 2V-74L38 -104L90 -74V2Z') + P('k', 'M-24 -68L38 -106L100 -68L95 -60L38 -94L-19 -60Z') +
    P('k', 'M27 2V-22A11 11 0 0 1 49 -22V2Z') + P('k', 'M0 -50h12v16h-12zM32 -58h12v17h-12zM64 -50h12v16h-12z') + P('l f', 'M21 2V-23A17 17 0 0 1 55 -23V2'));
  const faro = (x, y, s) => g(x, y, s,
    P('p', 'M34 2V-36L66 -54L98 -36V2Z') + P('t', 'M98 -36L128 -44V0L98 2Z') + P('k', 'M28 -33L66 -60L72 -60L134 -48L128 -42L98 -36L66 -52L32 -30Z') + P('k', 'M50 -28h11v15h-11zM74 -28h11v15h-11z') +
    P('p', 'M-26 2L-17 -150H17L26 2Z') + P('t', 'M6 2L4 -150H17L26 2Z') + P('k', 'M-22.5 -58L-20 -96H20L22.5 -58Z') +
    P('k', 'M-27 -150H27V-158H-27Z') + P('l', 'M-25 -158V-170H25V-158M-12 -158V-170M0 -158V-170M12 -158V-170') + P('p', 'M-14 -170H14V-194H-14Z') + P('a', 'M-6 -170H6V-194H-6Z') + P('k', 'M-19 -194H19C14 -210 6 -214 0 -216C-6 -214 -14 -210 -19 -194Z') + P('l', 'M0 -214V-228') + P('k', 'M-6 2V-20A6 6 0 0 1 6 -20V2Z'));
  const plataforma = (x, y, s, id = 'agua') => g(x, y, s,
    P('k', 'M-88 0V-74H-72V0ZM72 0V-74H88V0ZM-26 0V-74H-14V0ZM14 0V-74H26V0Z') + P('l', 'M-72 -66L-26 -8M-26 -66L-72 -8M26 -66L72 -8M72 -66L26 -8') +
    P('p', 'M-118 -74H118V-94H-118Z') + P('k', 'M-118 -82H118V-74H-118Z') + P('p', 'M-104 -94V-138H-46V-94Z') + P('t', 'M-46 -94V-122H-22V-94Z') + P('k', 'M-96 -128h11v10h-11zM-78 -128h11v10h-11zM-60 -128h9v10h-9zM-96 -111h11v10h-11zM-78 -111h11v10h-11z') +
    P('p', 'M-14 -94L4 -232H20L38 -94Z') + P('l', 'M-10 -122H34M-6 -150H30M-2 -178H26M1 -205H23M-14 -94L34 -122L-10 -122L38 -94M-10 -122L30 -150L-6 -150L34 -122M-6 -150L26 -178L-2 -178L30 -150M-2 -178L23 -205L1 -205L26 -178') + P('k', 'M0 -232H24V-242H0Z') + P('l', 'M12 -242V-262') +
    P('p', 'M54 -94V-116H92V-94Z') + P('k', 'M70 -116V-142H80V-116Z') + P('r', 'M75 -140L142 -186') + P('l', 'M75 -142L75 -160L142 -186') + `<clipPath id="${id}"><path d="M112 -187H172V12H112Z"/></clipPath><g clip-path="url(#${id})"><g class="gancho">${P('l', 'M142 -400V-140M142 -127V-121A5 5 0 1 1 136 -117')}${P('a', 'M134 -140h16v14h-16z')}</g></g><g class="ondas">${P('l', 'M122 12a20 5 0 1 0 40 0a20 5 0 1 0 -40 0M130 12a12 3 0 1 0 24 0a12 3 0 1 0 -24 0')}</g>` + P('l', 'M-118 -94V-104H-104M92 -104H118V-94'));
  const barca = (x, y, s) => g(x, y, s, P('k', 'M-46 -8C-30 6 30 6 48 -12L40 2C24 14 -26 14 -38 4Z') + P('l', 'M0 -4V-122') + P('p', 'M4 -118C30 -84 40 -50 42 -20H4Z') + P('t', 'M4 -60C18 -50 34 -34 42 -20H4Z') + P('p', 'M-4 -104C-12 -70 -24 -42 -38 -20H-4Z'));
  const gaviota = (x, y, s) => g(x, y, s, P('k', 'M-40 -8C-24 -18 -8 -14 0 0C10 -18 28 -24 46 -20C30 -14 14 -6 4 8C0 12 -4 10 -6 6C-12 -4 -24 -10 -40 -8Z'));

  const VIA = { x0: 1372, x1: 2120, y: 930 };
  /* boca de tunel: portada de piedra con cornisa y dovelas; dentro, la pared iluminada y la sombra */
  const boca = (x, y, s = 1) => g(x, y, s, P('p', 'M-40 6V-64H40V6Z') + P('p', 'M-46 -64H46V-73H-46Z') + P('p', 'M-29 6V-27A29 29 0 0 1 29 -27V6Z') + P('l f', 'M-29 -10H-20M-29 -27H-20M-26 -42L-18 -37M-15 -52L-10 -44M0 -56V-47M15 -52L10 -44M26 -42L18 -37M29 -27H20M29 -10H20M-40 -18H-29M-40 -40H-28M29 -18H40M28 -40H40') + P('t', 'M-20 6V-27A20 20 0 0 1 20 -27V6Z') + P('k', 'M-9 6V-22A20 22 0 0 1 11 -43.5A20 20 0 0 1 20 -27V6Z') + P('l', 'M-20 6V-27A20 20 0 0 1 20 -27V6'));
  const viaducto = ({ x0, x1, y } = VIA) => { const w = 78, n = Math.floor((x1 - x0) / w); let hue = '', som = ''; for (let i = 0; i < n; i++) { const a = x0 + i * w + 12, b = a + w - 22, r = (b - a) / 2; hue += `M${a} 1190V${y + 24 + r}A${r} ${r} 0 0 1 ${b} ${y + 24 + r}V1190Z`; som += `M${a} 1190V${y + 24 + r}A${r} ${r} 0 0 1 ${a + r} ${y + 24}Q${a + 13} ${y + 30 + r} ${a + 13} 1190Z`; } return P('p0', `M${x0-10} ${y+20}h${x1-x0}v10H${x0-10}Z`) + P('p', `M${x0 - 10} ${y}H${x1}V1190H${x0 - 10}Z${hue}`, 'fill-rule="evenodd"') + P('k', som) + P('k', `M${x0 - 16} ${y - 3}H${x1}V${y + 6}H${x0 - 16}Z`); };
  const tren = (y = VIA.y - 4) => { let o = ''; for (let i = 0; i < 4; i++) { const x = 66 + i * 84; o += P('p', `M${x} ${y}V${y - 30}H${x + 80}V${y}Z`) + P('k', `M${x + 7} ${y - 23}h66v9h-66z`); } o += P('p', `M0 ${y - 4}C4 ${y - 18} 24 ${y - 30} 46 ${y - 30}H62V${y}H4Z`) + P('k', `M14 ${y - 16}C22 ${y - 23} 32 ${y - 25} 44 ${y - 25}V${y - 16}Z`) + P('a', `M2 ${y - 7}H62V${y - 3}H1ZM66 ${y - 7}H146V${y - 3}H66ZM150 ${y - 7}H230V${y - 3}H150ZM234 ${y - 7}H314V${y - 3}H234ZM318 ${y - 7}H398V${y - 3}H318Z`); return o; };

  const islote = tec => { const x = 890, y = 985, r = rnd(44);
    if (tec == 'pliegues') return P('p', 'M690 1062L742 985L830 948L905 940L1000 962L1062 1018L1098 1066Z') + P('t', 'M742 985L830 948L800 1062L690 1062ZM905 940L1000 962L940 1064Z') + P('u', 'M1000 962L1062 1018L1010 1064L940 1064Z') + P('k', 'M830 948L905 940L870 1064L800 1062Z', 'opacity=".001"');
    const top = [[684, 1064], [712, 1016], [752, 978], [810, 956], [868, 946], [930, 946], [992, 962], [1040, 994], [1076, 1034], [1100, 1066]];
    let l = ''; for (let i = 1; i < 8; i++) l += curva(top.map(([a, b]) => [lerp(a, 890, i * .045), lerp(b, 1064, i * .11) + Math.sin(a / 40 + i) * 3]));
    return P(tec == 'planos' ? 'n2' : 'p0', curva(top) + 'Z') + (tec == 'planos' ? '' : P('l f', l) + P('l', curva(top))) + P('t', 'M868 952C850 980 800 984 806 1006C812 1030 880 1030 866 1062L912 1064C930 1030 850 1016 850 1000C852 984 890 974 900 952Z') + espuma(690, 1090, () => 1066, 62, r); };
  const medes = tec => P(tec == 'planos' ? 'n1' : 'p0', 'M598 652C610 630 626 622 640 606C654 600 664 614 680 618C700 622 716 640 730 652ZM748 652C756 638 770 626 784 628C800 632 806 644 812 652ZM826 652C830 644 838 640 846 652Z') + (tec == 'planos' ? '' : P('l', 'M598 652C610 630 626 622 640 606C654 600 664 614 680 618C700 622 716 640 730 652M748 652C756 638 770 626 784 628C800 632 806 644 812 652M826 652C830 644 838 640 846 652') + P('k', 'M640 606C654 600 664 614 680 618C700 622 716 640 730 652H668C676 636 652 626 640 606ZM784 628C800 632 806 644 812 652H788C792 642 788 636 784 628Z'));
  const mar = tec => {
    const r = rnd(21); let o = '', t = '';
    if (tec == 'planos') o += P('n0', 'M-600 652H2800V2400H-600Z') + P('n1', 'M-600 1250C0 1190 500 1290 1100 1230S2200 1260 2800 1240V2400H-600Z', 'opacity=".55"');
    const ELI = [[400, 890, 240, 84], [892, 1078, 372, 104], [1290, 915, 196, 74], [1560, 1196, 246, 90]], CAJ = [[270, 590, 530, 880], [660, 720, 1130, 1080], [410, 1000, 530, 1262], [1200, 640, 1420, 940], [1350, 900, 2200, 1200]];
    const libre = (x, y) => !ELI.some(e => ((x - e[0]) / e[2]) ** 2 + ((y - e[1]) / e[3]) ** 2 < 1) && !CAJ.some(c => x > c[0] && x < c[2] && y > c[1] && y < c[3]);
    const trozos = q => { let o = '', t = []; for (const p of [...q, null]) { if (p && libre(...p)) t.push(p); else { if (t.length > 4) o += curva(t); t = []; } } return o; };
    let l = '';
    for (let i = 0; i < 46; i++) { const u = i / 46, y = 668 + Math.pow(u, 1.55) * 1150, tr = 1 + Math.floor(r() * 2.4); for (let j = 0; j < tr; j++) { const a = -500 + r() * 2500, w = 90 + r() * 260 + u * 480, A = 2 + u * 15, q = []; for (let x = 0; x <= w; x += tec == 'pliegues' ? w / 3.01 : 15) q.push([a + x, y + (tec == 'pliegues' ? (Math.round(x / (w / 3)) % 2 ? -A : A) * .6 : Math.sin((a + x) / (70 + u * 120) + i) * A)]); l += tec == 'pliegues' ? recta(q) : trozos(q); } }
    const aro = (cx, cy, rx, n) => { for (let i = 1; i <= n; i++) { const q = []; for (let a = .12; a <= 3.02 + .0; a += .2) q.push([cx + Math.cos(a) * (rx + i * 26) * (1 + .02 * Math.sin(a * 5 + i)), cy + Math.sin(a) * (16 + i * 13) + Math.sin(a * 6 + i) * 2]); l += (tec == 'pliegues' ? recta : curva)(q); } };
    aro(892, 1064, 196, 5); aro(400, 862, 104, 3); aro(1290, 905, 90, 3); /* ondas al pie del viaducto: nunca por encima de su base */ for (let i = 1; i <= 4; i++) { const q = []; for (let x = 1352 + i * 20; x <= 1712 - i * 16; x += 24) { const u = (x - 1352 - i * 20) / (360 - i * 36); q.push([x, 1196 + i * 3 + Math.sin(Math.PI * u) * (4 + i * 9) + Math.sin(x / 40 + i) * 1.5]); } l += curva(q); }
    return o + P('l f', `M-600 652H2800${l}`);
  };

  const pts = {}; let tecAct = 'curvas';
  const dibujar = tec => {
    tecAct = tec; CRESTAS.forEach(c => pts[c.k] = cresta(c));
    const pl = tec == 'planos', colina = (c, i) => `<g class="cresta" data-k="${c.k}">` + (tec == 'pliegues' ? colinaPliegues(c, pts[c.k]) : colinaCurvas(c, pts[c.k], pl, i + 1)) + '</g>';
    const Y = (k, x, d = 0) => yEn(pts[k], x) + d, pi = (k, x, s, sem, d = 6) => pino(x, Y(k, x, d), s, sem, tec);
    let o = mar(tec) + '<g id="o-medes">' + medes(tec) + '</g>';
    o += colina(CRESTAS[0], 0) + pi('c0', 1500, .34, 6);
    o += colina(CRESTAS[1], 1) + pi('c1', 1318, .42, 9) + pi('c1', 1362, .52, 10) + cipres(1930, Y('c1', 1930, 8), .42, tec) + cipres(1950, Y('c1', 1950, 8), .5, tec) + cipres(1968, Y('c1', 1968, 8), .4, tec);
    o += colina(CRESTAS[2], 2) + '' + pi('c2', 1470, .62, 16) + pi('c2', 2130, .6, 18);
    o += viaducto() + boca(VIA.x0 + 31, VIA.y - 2) + `<clipPath id="tunel"><rect x="${VIA.x0 + 35}" y="820" width="707" height="120"/></clipPath><g clip-path="url(#tunel)"><g id="tren">${tren()}</g></g>`;
    o += colina(CRESTAS[3], 3) + cipres(1968, Y('c3', 1968, 14), .86, tec) + cipres(1996, Y('c3', 1996, 14), 1.05, tec) + '<g id="o-masia">' + masia(2062, Y('c3', 2062, 24), 1) + '</g>';
    const cl = ['p0', 't0', 'p0', 'p0', 't0'], nn = ['n3', 'n4', 'n3', 'n4', 'n3'];
    [[1830, 2900, 1290, 1150, 70, 15, 14], [1650, 2560, 1420, 1330, 90, 17, 14], [1900, 2900, 1530, 1380, 100, 22, 15], [1520, 2300, 1640, 1560, 70, 30, 15], [1960, 2900, 1760, 1640, 110, 34, 15]].forEach((a, i) => o += loma(...a, pl ? nn[i] : cl[i], tec, i));
    o += `<g class="delante">${pino(1985, 1372, 1.25, 33, tec) + pino(2300, 1400, 1.7, 31, tec)}</g>`;
    o += islote(tec) + '<g id="o-faro">' + faro(862, 958, 1) + '</g>' + '<g id="o-plat">' + plataforma(400, 862, 1) + '</g>' + '<g id="fondeo"><g id="barca">' + barca(470, 1248, .95) + '</g></g>' + gaviota(150, 606, .5) + gaviota(212, 584, .36) + gaviota(276, 612, .3) + gaviota(1090, 560, .6) + gaviota(1150, 600, .42);
    return o;
  };
  return { util: { f, rnd, lerp, clamp, P, suave, niveles, trazos, espuma, g, pino, cipres, masia, faro, plataforma, gaviota, viaducto, boca, tren, islote, medes }, dibujar, barca, curva, CRESTAS, punto: (k, x) => tecAct == 'pliegues' ? enFilo(filos[k], x) : yEn(pts[k], x), pts, VIA };
})();
