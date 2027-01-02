/* La costa: panoramica continua para las cabeceras de los apartados. Cada parada es una escena completa y la camara viaja de una a otra.
   Cota 0 = pie de la escena (donde empieza el grafico o el titulo); hacia arriba es negativo. Nada sube de -330, asi ninguna cima sale cortada. */
const COSTA = (() => {
  const { f, rnd, lerp, clamp, P, suave, niveles, trazos, espuma, g, pino, cipres, masia, faro, plataforma, gaviota: pajaro, viaducto, boca, tren, islote, medes } = MUNDO.util, { curva } = MUNDO;
  const PASO = 10, FONDO = 520, HZ = -160, gaviota = (x, y, s) => pajaro(x, y * .84, s);   // HZ = linea del horizonte en el mar

  /* relieve: ctrl = [[x, y]...]; o = { s: suavizado, n: curvas, gap, sem, cls, manchas: [[x0, x1, k0, k1]], ruido } */
  const relieve = (ctrl, o = {}) => {
    const { s = 5, n = 20, gap = 12, sem = 1, cls = 'p0', manchas = [], ruido = 3, sesgo = 1.6, k: alza = .72 } = o, x0 = ctrl[0][0], x1 = ctrl.at(-1)[0], xs = [], ys = []; let j = 0;
    for (let x = x0; x <= x1; x += PASO) { while (j < ctrl.length - 2 && x > ctrl[j + 1][0]) j++; const a = ctrl[j], b = ctrl[j + 1], u = (x - a[0]) / (b[0] - a[0]), e = (1 - Math.cos(Math.PI * u)) / 2; xs.push(x); const y = lerp(a[1], b[1], e); ys.push((y < 0 ? y * alza : y) + Math.sin(x / 83 + sem) * ruido + Math.sin(x / 37 + sem * 2) * ruido * .4); }
    const Y = suave(ys, s), { T, V } = niveles(Y, n, sem, gap, sesgo), r = rnd(sem * 91), linea = xs.map((x, i) => [x, Y[i]]).filter((_, i) => i % 2 == 0 || i == xs.length - 1);
    let m = ''; for (const [a, b, k1, k2] of manchas) { const A = [], B = [], ia = Math.round((a - x0) / PASO), ib = Math.round((b - x0) / PASO); for (let i = ia; i <= ib; i += 2) { const u = (i - ia) / (ib - ia), t = Math.pow(Math.sin(Math.PI * u), .7), c = lerp(T[k1][i], T[k2][i], lerp(.15, .85, u)); A.push([xs[i], lerp(c, T[k1][i], t)]); B.push([xs[i], lerp(c, T[k2][i], t)]); } m += P('t', curva(A) + 'L' + curva(B.reverse()).slice(1) + 'Z'); }
    const y = x => { const i = clamp((x - x0) / PASO, 0, xs.length - 1.001), k = Math.floor(i); return lerp(Y[k], Y[k + 1], i - k); };
    return { y, svg: P(cls, curva(linea) + `V${FONDO}H${x0}Z`) + m + P('l f', V.map(v => trazos(xs, v, Math.floor(r() * 9))).join('')) + P('l g', curva(linea)) };
  };

  /* mar: trazos sueltos, mas largos cuanto mas cerca; huecos = elipses que se dejan limpias */
  const mar = (x0, x1, sem, huecos = []) => {
    const r = rnd(sem), libre = (x, y) => !huecos.some(e => ((x - e[0]) / e[2]) ** 2 + ((y - e[1]) / e[3]) ** 2 < 1); let l = `M${x0} ${HZ}H${x1}`;
    for (let i = 0; i < 24; i++) { const u = i / 24, y = HZ + 14 + Math.pow(u, 1.4) * 560, n = Math.round((x1 - x0) / (620 + u * 500)); for (let k = 0; k < n; k++) { const w = 80 + r() * 200 + u * 260, a = x0 + r() * (x1 - x0 - w), A = 1.5 + u * 9; let t = []; const sal = () => { if (t.length > 4) l += curva(t); t = []; }; for (let x = 0; x <= w; x += 16) { const q = [a + x, y + Math.sin((a + x) / (64 + u * 90) + i) * A]; libre(...q) ? t.push(q) : sal(); } sal(); } }
    return P('l f', l);
  };
  const aros = (cx, cy, rx, n) => { let l = ''; for (let i = 1; i <= n; i++) { const q = []; for (let a = .1; a <= 3.04; a += .2) q.push([cx + Math.cos(a) * (rx + i * 26) * (1 + .02 * Math.sin(a * 5 + i)), cy + Math.sin(a) * (14 + i * 12) + Math.sin(a * 6 + i) * 2]); l += curva(q); } return P('l f', l); };

  /* casas de pueblo */
  const casa = (x, y, w, h, o = {}) => {
    const t = h * .34, v = o.v || 2, la = w * .2; let s = P('t', `M${w} ${-h}H${w + la}V2H${w}Z`) + P('l', `M${w + la} ${-h}V2`);
    s += P('p', `M0 2V${-h}L${w / 2} ${-h - t}L${w} ${-h}V2Z`) + P('k', `M-7 ${-h + 5}L${w / 2} ${-h - t - 8}H${w / 2 + la}L${w + la + 7} ${-h + 5}H${w + 5}L${w / 2} ${-h - t + 3}L-3 ${-h + 9}Z`);
    for (let i = 0; i < v; i++) s += P('k', `M${f(w * (i + .5) / v - 5)} ${f(-h * .78)}h10v14h-10z`);
    s += o.arco ? P('k', `M${f(w / 2 - 9)} 2V-18A9 9 0 0 1 ${f(w / 2 + 9)} -18V2Z`) : P('k', `M${f(w * .2)} 2V-22h12V2Z`) + P('k', `M${f(w * .62)} ${f(-h * .4)}h10v13h-10z`);
    return g(x, y, o.s || 1, s);
  };
  /* torre redonda con espadana: la de las Horas, en Pals */
  const torre = (x, y, s, campana = 1) => g(x, y, s, P('p', 'M-30 4L-26 -150H26L30 4Z') + P('t', 'M8 4L6 -150H26L30 4Z') + P('k', 'M-31 -150H31V-160H-31Z') + P('p', 'M-29 -160V-174H-19V-160M-10 -160V-174H0V-160M9 -160V-174H19V-160') + P('k', 'M-5 -112h10v22h-10zM-5 -62h10v22h-10z') + P('l f', 'M-25 -130H-12M-26 -96H-16M-27 -52H-10M-28 -22H-14') + (campana ? P('p', 'M-17 -160V-204L0 -220L17 -204V-160Z') + P('k', 'M-9 -164V-190A9 9 0 0 1 9 -190V-164Z') + P('p0', 'M-4 -176C-4 -186 4 -186 4 -176L6 -170H-6Z') + P('l', 'M0 -220V-234M-5 -229H5') : ''));
  const olivo = (x, y, s) => g(x, y, s, P('k', 'M-3 2C-4 -12 -2 -16 -3 -24H4C3 -16 5 -10 5 2ZM-26 -30C-30 -46 -14 -54 -4 -50C6 -60 26 -52 24 -40C32 -30 18 -20 6 -24C-6 -16 -24 -20 -26 -30Z') + P('hl', 'M-16 -36q8 -8 16 -1M4 -40q8 -6 13 1'));

  /* parcelas en perspectiva: el mismo dibujo que el mapa de calor */
  const campos = (x0, x1, cx) => {
    const r = rnd(58), filas = [-138, -108, -66, -8, 74, 190, 380], W = (x, y) => y + (Math.sin(x / 270) * 15 + Math.sin(x / 113 + 1) * 5) * (1 - Math.max(0, y) / 900), K = y => 1 + (y + 138) / 620; let o = '', arb = '';
    for (let j = 0; j < filas.length - 1; j++) {
      const a = filas[j], b = filas[j + 1]; let u = (x0 - cx) / K(a) - r() * 200; const fin = (x1 - cx) / K(a);
      for (let n = 0; u < fin; n++) {
        const w = 150 + r() * 260, q = (t, v) => { const y = lerp(a, b, v), x = cx + (u + w * t) * K(y); return [x, W(x, y)]; }, lado = v => Array.from({ length: 9 }, (_, i) => q(i / 8, v)), tipo = Math.floor(r() * 5), borde = curva(lado(0)) + 'L' + curva(lado(1).reverse()).slice(1) + 'Z';
        let l = ''; if (tipo == 0 || tipo == 2) { const m = Math.round(w / 17); for (let i = 1; i < m; i++) l += `M${q(i / m, .05).map(f).join(' ')}L${q(i / m, .95).map(f).join(' ')}`; } else if (tipo == 1 || tipo == 4) { const m = Math.max(3, Math.round((b - a) / 10)); for (let i = 1; i < m; i++) l += curva(lado(i / m)); }
        o += P(tipo == 2 || tipo == 4 ? 't' : tipo == 1 ? 't0' : 'p0', borde) + P('l f', l) + P('l', borde);
        if (tipo == 3) { const m = Math.max(1, Math.round((b - a) / 34)), c = Math.round(w / 48); for (let v = 0; v < m; v++) for (let i = 0; i < c; i++) { const [x, y] = q((i + .5) / c, (v + .75) / m); arb += olivo(x, y, .34 + (b - a) / 330); } }
        u += w;
      }
    }
    return o + arb;
  };

  /* puerto */
  const nave = (x, y, n, h = 78) => { let o = ''; for (let i = 0; i < n; i++) o += P('p', `M${i * 86} 2V${-h}L${i * 86 + 30} ${-h - 30}H${i * 86 + 86}V2Z`) + P('t', `M${i * 86 + 30} ${-h - 30}H${i * 86 + 86}V${-h}H${i * 86}Z`) + P('l', `M${i * 86} ${-h}L${i * 86 + 30} ${-h - 30}H${i * 86 + 86}V${-h}Z`) + P('k', `M${i * 86 + 16} ${-h + 18}h14v16h-14zM${i * 86 + 42} ${-h + 18}h14v16h-14zM${i * 86 + 24} 2V-28h30V2Z`); return g(x, y, 1, o); };
  const pilas = (x, y, cols, alto, sem) => { const r = rnd(sem); let o = ''; for (let i = 0; i < cols; i++) for (let j = 0, n = 1 + Math.floor(r() * alto); j < n; j++) { const c = ['p', 't', 'k', 'p', 't'][Math.floor(r() * 5)], X = x + i * 62, Yb = y - j * 25; o += P(c == 'p' ? 'p' : c, `M${X} ${Yb}V${Yb - 24}H${X + 60}V${Yb}Z`) + (c == 'k' ? '' : P('l f', `M${X} ${Yb}V${Yb - 24}H${X + 60}V${Yb}ZM${X + 12} ${Yb - 4}V${Yb - 20}M${X + 24} ${Yb - 4}V${Yb - 20}M${X + 36} ${Yb - 4}V${Yb - 20}M${X + 48} ${Yb - 4}V${Yb - 20}`)); } return o; };
  const grua = (x, y, s, id) => g(x, y, s, P('l', 'M8 -14L66 -96M66 -14L8 -96M8 -106L66 -186M66 -106L8 -186') + P('k', 'M0 2V-214H10V2ZM64 2V-214H74V2ZM-6 -96H80V-106H-6ZM-10 2H20V10H-10ZM54 2H84V10H54Z') + P('k', 'M-70 -204H300V-216H-70Z') + P('p', 'M-66 -216V-240H-22V-216Z') + P('p', 'M84 -204V-184H112V-204Z') + P('k', 'M92 -199h13v10h-13z') + P('k', 'M34 -216L42 -292H50L60 -216H52L46 -272L42 -216Z') + P('l', 'M46 -290L-62 -218M46 -290L180 -216M46 -290L292 -216')
    + `<clipPath id="${id}"><path d="M170 -204H270V-60H170Z"/></clipPath><g clip-path="url(#${id})"><g class="izado">${P('l', 'M196 -420V-178M244 -420V-178M190 -178H250M196 -178V-170M244 -178V-170')}${P('a', 'M188 -170H252V-144H188Z')}</g></g>`);
  const carguero = (x, y, s) => g(x, y, s, pilas(150, -58, 9, 4, 12) + P('p', 'M40 -58V-176H118V-58Z') + P('k', 'M34 -176H124V-184H34ZM48 -166h62v13h-62z') + P('k', 'M52 -138h11v11h-11zM74 -138h11v11h-11zM96 -138h11v11h-11zM52 -112h11v11h-11zM74 -112h11v11h-11zM96 -112h11v11h-11zM52 -86h11v11h-11zM74 -86h11v11h-11zM96 -86h11v11h-11z') + P('p', 'M58 -184V-216H84V-184Z') + P('a', 'M58 -206H84V-196H58Z') + P('k', 'M0 -60H760L716 22H34C14 10 2 -20 0 -60Z') + P('a', 'M18 4H726L716 22H34C28 18 22 12 18 4Z') + P('hl', 'M40 -38H690'));
  const petrolero = (x, y, s) => g(x, y, s, P('k', 'M0 -22H250L236 0H14C4 -4 1 -12 0 -22Z') + P('p', 'M14 -22V-60H48V-22Z') + P('k', 'M10 -60H52V-66H10ZM20 -52h22v7h-22z') + P('l', 'M64 -22V-30H232M100 -30V-40M140 -30V-40M180 -30V-40M220 -22V-44'));

  /* las paradas van en el mismo orden que las pestanas: pasar a la siguiente siempre mueve la camara a la derecha. mueve() recoloca una escena entera */
  const mueve = (d, s) => `<g transform="translate(${d} 0)">${s}</g>`;
  /* paradas: x = centro, xm = centro en movil, alto = altura de escena que debe verse entera (330 si no se dice) */
  const PARADAS = {
    cartera: { x: -3120, xm: -3110 }, watchlist: { x: -700, xm: -750 }, mercados: { x: 5640, xm: 5160 }, heatmaps: { x: 8200, xm: 8300 }, energia: { x: 12250, xm: 12090 }, resultados: { x: 15000, xm: 14860 },
    macro: { x: 18150, xm: 18150, alto: 225 }, crecimiento: { x: 20900, xm: 21430, alto: 225 }, tipos: { x: 23650, xm: 24230, alto: 225 }, analisis: { x: 27150, xm: 27020 }, lectura: { x: 30600, xm: 30450, alto: 280 }
  };

  const dibujar = () => {
    let o = mar(-1300, 1900, 5, [[-100, 40, 300, 90]]) + mar(10300, 33800, 9, [[12090, -10, 300, 70], [12990, -140, 130, 24], [27050, 40, 420, 110], [11530, -158, 170, 22], [28040, -60, 130, 60], [31000, -60, 110, 60], [21650, -95, 170, 50], [20130, -40, 190, 110], [20630, -50, 130, 80], [20950, -100, 90, 50]]);
    const at = (h, x, d = 0) => h.y(x) + d;

    /* sierra del fondo, de punta a punta */
    const SI = { s: 7, n: 17, gap: 13, sem: 3, ruido: 7, sesgo: 2 }, sierra = relieve([[1280, 150], [1440, 40], [1600, -110], [1840, -250], [2260, -270], [2640, -330], [3000, -225], [3480, -300], [3900, -250], [4320, -395], [4700, -290], [5060, -350], [5420, -240], [5900, -318], [6300, -408], [6720, -270], [7180, -400], [7620, -300], [7960, -215], [8360, -290], [8760, -405], [9180, -280], [9560, -330], [9960, -205], [10260, -60]], { ...SI, manchas: [[2560, 2960, 2, 6], [3380, 3760, 2, 7], [4240, 4640, 1, 7], [5000, 5320, 2, 6], [6220, 6680, 2, 8], [7100, 7560, 2, 8], [8680, 9140, 2, 8], [9460, 9840, 2, 6]] });
    o += sierra.svg + espuma(1300, 1600, x => at(sierra, x, 34), 46, rnd(4));

    /* Cartera: el pueblo y, a su derecha, el cabo con la torre de vigia y el mar (Watchlist). Tramo propio, corrido 4240 a la izquierda de los campos */
    const sierra1 = relieve([[-2460, -290], [-2080, -395], [-1660, -250], [-1240, -300], [-760, -225], [-400, -330], [-20, -270], [400, -405], [840, -300], [1280, -250], [1620, -355], [2000, -235], [2300, -290], [2660, -180], [3000, -215], [3390, -150], [3740, -60]], { ...SI, manchas: [[-2400, -2000, 1, 7], [-1520, -1140, 2, 7], [-720, -320, 2, 6], [0, 480, 2, 8], [1340, 1680, 1, 6], [1860, 2360, 2, 7]] });
    let po = sierra1.svg;

    /* 1. torre de vigia sobre el cabo */
    const cabo = relieve([[1940, -10], [2300, -40], [2660, -96], [3000, -70], [3320, -150], [3560, -172], [3800, -130], [4040, -30], [4200, 70]], { n: 24, sem: 7, gap: 11, manchas: [[2500, 2940, 2, 8], [3360, 3740, 3, 9]] });
    po += cabo.svg + torre(3570, at(cabo, 3570, 8), 1.02, 0) + pino(3370, at(cabo, 3370, 8), .78, 6) + pino(3220, at(cabo, 3220, 8), .6, 10) + pino(2710, at(cabo, 2710, 8), .56, 9) + espuma(3840, 4190, x => at(cabo, x, 34), 46, rnd(4)) + gaviota(3940, -330, .6) + gaviota(3860, -290, .4);

    /* 2. el pueblo */
    const colina = relieve([[40, 40], [360, -60], [700, -128], [1000, -176], [1260, -168], [1560, -98], [1900, -46], [2300, 20]], { n: 26, sem: 11, gap: 11, manchas: [[420, 800, 4, 10], [1380, 1820, 3, 9]] });
    po += colina.svg + cipres(742, at(colina, 742, 10), .8) + cipres(770, at(colina, 770, 10), 1);
    const sube = (x, d) => at(colina, x, d);
    po += casa(905, sube(950, 2), 74, 66) + casa(1180, sube(1210, 0), 80, 70, { arco: 1 }) + torre(1068, sube(1068, 6), .96) + casa(806, sube(850, 30), 84, 62, { arco: 1 }) + casa(980, sube(1000, 44), 78, 74) + casa(1100, sube(1130, 48), 92, 64, { v: 3, arco: 1 }) + casa(1262, sube(1300, 34), 76, 72) + casa(1390, sube(1420, 30), 70, 56, { arco: 1 });
    po += cipres(1512, sube(1512, 14), .78) + cipres(1540, sube(1540, 14), .98) + pino(620, sube(620, 10), .7, 16) + pino(1690, sube(1690, 10), .66, 18);
    const ladera = relieve([[-2840, 130], [-2620, 10], [-2320, -70], [-1920, -74], [-1520, -44], [-1220, -92], [-1000, -88], [-720, -40], [-360, -58], [0, -30], [380, 50]], { n: 24, sem: 15, gap: 12, manchas: [[-1840, -1320, 3, 9], [-620, -140, 2, 8]] });
    po += ladera.svg + pino(-320, at(ladera, -320, 10), .78, 31) + [0, 1, 2].map(i => olivo(-710 + i * 80, at(ladera, -710 + i * 80, 12), .9)).join('') + cipres(-950, at(ladera, -950, 14), 1.15) + cipres(-986, at(ladera, -986, 14), 1.4) + masia(-1240, at(ladera, -1180, 12), 1.42);
    o += mueve(-4240, po);

    /* 4. los campos */
    o += mueve(2600, campos(4700, 7060, 5600) + masia(5930, -92, .62) + cipres(5880, -90, .5) + cipres(5896, -90, .62) + pino(5180, -84, .62, 31) + pino(6420, -66, .7, 18) + pino(4960, -60, .7, 9));

    /* 3. una masia sola */
    const llano = relieve([[1860, 50], [2240, -30], [2600, -58], [2960, -40], [3240, -88], [3460, -92], [3760, -44], [4160, -74], [4560, -70], [4860, 10], [5080, 130]], { n: 24, sem: 15, gap: 12, manchas: [[2380, 2860, 2, 8], [3560, 4080, 3, 9]] });
    o += llano.svg + pino(2560, at(llano, 2560, 10), .78, 31) + cipres(3190, at(llano, 3190, 14), 1.15) + cipres(3226, at(llano, 3226, 14), 1.4) + masia(3336, at(llano, 3336, 12), 1.42) + pino(3650, at(llano, 3650, 10), 1.12, 33) + [0, 1, 2, 3].map(i => olivo(3890 + i * 74, at(llano, 3890 + i * 74, 12), .9)).join('') + [0, 1, 2].map(i => olivo(2790 + i * 80, at(llano, 2790 + i * 80, 12), .9)).join('');

    /* 5. el viaducto */
    const V = { x0: 7366, x1: 8716, y: -150 }, oeste = relieve([[6560, 60], [6860, -80], [7100, -216], [7290, -262], [7400, -226], [7480, -90], [7600, 30], [7760, 120]], { n: 24, k: 1, sem: 21, gap: 11, manchas: [[6960, 7320, 2, 9]] }), este = relieve([[8360, 110], [8480, 30], [8600, -90], [8680, -226], [8800, -262], [9080, -206], [9420, -90], [9760, -40], [10000, 30]], { n: 24, k: 1, sem: 23, gap: 11, manchas: [[8800, 9240, 3, 10]] });
    let tr = oeste.svg + este.svg + `<g clip-path="url(#arcos)">${viaducto(V).replaceAll('1190', '46').replace(/V1190/g, 'V46')}</g><clipPath id="arcos"><path d="M7200 -200H8900V50H7200Z"/></clipPath>`;
    tr += boca(V.x0 + 31, V.y - 2) + boca(V.x1 - 41, V.y - 2) + `<clipPath id="tunel2"><path d="M${V.x0 + 35} -230H${V.x1 - 45}V-120H${V.x0 + 35}Z"/></clipPath><g clip-path="url(#tunel2)"><g class="tren2">${tren(V.y - 4)}</g></g>`;
    const ribera = relieve([[6900, 130], [7200, 64], [7520, 40], [7800, 74], [8060, 92], [8340, 60], [8700, 30], [9080, 60], [9400, 130]], { n: 20, sem: 27, gap: 13, cls: 't0' });
    tr += ribera.svg + pino(7130, at(oeste, 7130, 10), .58, 10) + pino(7010, at(oeste, 7010, 10), .5, 9) + cipres(8900, at(este, 8900, 12), .7) + cipres(8924, at(este, 8924, 12), .86) + pino(9010, at(este, 9010, 10), .62, 16);
    o += mueve(-2400, tr);

    /* la costa: aqui acaban los campos y empieza el mar */
    const punta = relieve([[9200, 90], [9440, -40], [9740, -128], [10000, -104], [10240, -40], [10420, 50], [10560, 140]], { n: 24, sem: 33, gap: 11, manchas: [[9560, 9980, 3, 9]] });
    o += punta.svg + pino(9700, at(punta, 9700, 10), .74, 31) + pino(9850, at(punta, 9850, 10), .56, 9) + cipres(9560, at(punta, 9560, 12), .8) + espuma(10240, 10560, x => at(punta, x, 34), 46, rnd(6));

    /* 6. el puerto */
    const muelle = relieve([[8850, 90], [9140, -30], [9480, -104], [9760, -92], [10000, -52], [10260, -8]], { n: 20, sem: 29, gap: 12, manchas: [[9300, 9720, 3, 8]] });
    o += mueve(4300, muelle.svg + pino(9850, at(muelle, 9850, 10), .7, 18) + pino(9460, at(muelle, 9460, 10), .8, 33) + cipres(9600, at(muelle, 9600, 12), .74) + cipres(9624, at(muelle, 9624, 12), .9) + P('p', 'M10060 -8H11560V60H10060Z') + P('k', 'M10060 -12H11566V0H10060Z') + P('l f', 'M10060 20H11560M10060 40H11560') + nave(10090, -12, 4) + pilas(11120, -12, 3, 3, 8) + grua(10480, -12, 1, 'izado1') + grua(10900, -12, 1, 'izado2') + carguero(10640, 78, .98) + aros(11010, 96, 330, 2) + gaviota(11420, -300, .6) + gaviota(11500, -262, .42));

    /* 7. la plataforma */
    o += mueve(-1000, petrolero(12430, HZ + 44, .8) + plataforma(13090, 8, 1.14, 'agua2') + aros(13090, 10, 120, 3) + plataforma(13990, HZ + 58, .46, 'agua3') + gaviota(13560, -330, .6) + gaviota(13640, -296, .4));

    /* 8. mar abierto (Macro dibuja su propia ola encima) */
    let al = gaviota(15430, -352, .5) + gaviota(15520, -322, .36) + gaviota(16400, -338, .42);

    /* 9. Crecimiento: un carguero a lo lejos. Inflacion y tipos: una islita en el horizonte */
    o += carguero(21530, -88, .31) + gaviota(20560, -196, .34) + gaviota(20622, -180, .26) + `<g transform="translate(${24420 - 722 * 1.25} ${HZ - 652 * 1.25}) scale(1.25)">${medes('curvas')}</g>` + gaviota(23420, -200, .3);

    o += mueve(2300, al); al = '';

    /* 10. el faro */
    const ESC = .94, tx = 20200 - 890 * ESC, ty = 34 - 1066 * ESC;
    al += aros(20200, 34, 196, 3) + `<g transform="translate(${tx} ${ty}) scale(${ESC})">${islote('curvas')}${faro(862, 958, 1)}</g>` + gaviota(20690, -330, .6) + gaviota(20780, -296, .42);

    /* 11. las Medes, en el horizonte */
    al += `<g transform="translate(${23600 - 700 * 2.1} ${HZ - 652 * 2.1}) scale(2.1)">${medes('curvas')}</g>` + gaviota(23160, -300, .55) + gaviota(23240, -270, .4) + gaviota(24120, -310, .45);
    return o + mueve(6800, al);
  };

  /* vineta para dentro de las paginas: una loma con masia, olivos, un molino que gira y un tractor que va por el camino. Sin marco: la loma separa dos partes */
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const marco = s => `<svg viewBox="-1900 -290 3800 300" preserveAspectRatio="xMidYMax slice">${s}</svg>`;

  /* balancin de petroleo. La biela une de verdad la manivela con la viga: para cada giro se resuelve el angulo de la viga, y la varilla sube y baja con la cabeza */
  const balancin = (x, y, s, dur, fase) => {
    const N = 36, C = [64, -40], r = 19, cola = 66, fr = 80, L = 80, A = [];
    for (let i = 0; i <= N; i++) { const w = 2 * Math.PI * (i / N + fase), pin = [C[0] + r * Math.cos(w), C[1] + r * Math.sin(w)], d = a => Math.hypot(cola * Math.cos(a) - pin[0], -120 + cola * Math.sin(a) - pin[1]) - L; let a = -.7, b = .7; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; d(m) > 0 ? a = m : b = m; } A.push({ w: w * 57.2958, a: a * 57.2958, pin, cola: [cola * Math.cos(a), -120 + cola * Math.sin(a)], baja: -fr * a }); }
    const an = (q, v) => quieto ? '' : `<${q} dur="${dur}s" repeatCount="indefinite" values="${A.map(v).join(';')}"/>`, giro = v => an('animateTransform attributeName="transform" type="rotate"', v), biela = q => `M${q.pin.map(f).join(' ')}L${q.cola.map(f).join(' ')}`, cable = q => `M${-fr} -118V${f(-64 + q.baja)}`, p = A[0];
    const arco = k => { const o = []; for (let i = 0; i <= 8; i++) { const a = (-.42 + i * .105) * k; o.push(`${f(-fr * Math.cos(a))} ${f(fr * Math.sin(a))}`); } return 'M' + o.join('L'); };
    return g(x, y, s, P('k', 'M-44 4V-4H118V4Z') + P('p', 'M88 -4V-30H112V-4Z') + P('l f', 'M94 -24H106M94 -17H106M94 -10H106') + P('t', 'M46 -4L52 -42H78L84 -4Z') + P('l', 'M46 -4L52 -42H78L84 -4')
      + P('r', 'M-26 -2L0 -120L26 -2') + P('l', 'M-19 -34H19M-12 -66H12M-19 -34L12 -66M19 -34L-12 -66') + P('k', `M${-fr - 7} 0V-24H${-fr + 7}V0ZM${-fr - 11} -24H${-fr + 11}V-29H${-fr - 11}Z`) + P('l', `M${-fr} -29V-64`)
      + `<path class="l" d="${cable(p)}">${an('animate attributeName="d"', cable)}</path><g transform="translate(0 ${f(p.baja)})">${an('animateTransform attributeName="transform" type="translate"', q => '0 ' + f(q.baja))}${P('k', `M${-fr - 8} -68H${-fr + 8}V-60H${-fr - 8}Z`)}${P('l', `M${-fr} -60V-34`)}</g>`
      + `<g transform="translate(${C[0]} ${C[1]})"><g transform="rotate(${f(p.w)})">${giro(q => f(q.w))}${P('k', 'M-9 -6H14L16 -15A30 30 0 0 1 40 -11V11A30 30 0 0 1 16 15L14 6H-9Z')}</g></g><path class="l g" d="${biela(p)}">${an('animate attributeName="d"', biela)}</path>`
      + `<g transform="translate(0 -120)"><g transform="rotate(${f(p.a)})">${giro(q => f(q.a))}${P('p', `M-62 -7H${cola + 6}V7H-62Z`)}${P('l f', 'M-50 0H56')}${P('a', arco(1) + 'L-60 20V-20Z')}<circle cx="${cola}" r="5" class="k"/></g><circle r="8" class="k"/></g>`);
  };
  const deposito = (x, y, s) => g(x, y, s, P('p', 'M-40 2V-70H40V2Z') + P('t', 'M14 2V-70H40V2Z') + P('p', 'M-40 -70Q0 -92 40 -70Z') + P('l f', 'M-40 -46H40M-40 -22H40M-30 2V-70M-22 2V-70M-30 -58H-22M-30 -46H-22M-30 -34H-22M-30 -22H-22M-30 -10H-22'));
  const petroleo = () => {
    const h = relieve([[-2700, -40], [-2100, -74], [-1500, -36], [-900, -62], [-420, -92], [60, -58], [520, -84], [1100, -46], [1650, -96], [2200, -52], [2700, -40]], { n: 6, sem: 47, gap: 11, ruido: 2, k: 1, manchas: [[-760, -160, 1, 5], [1380, 1900, 1, 5]] }), y = (x, d = 0) => h.y(x) + d;
    return marco(h.svg + deposito(-760, y(-760, 6), .82) + deposito(-676, y(-676, 6), .82) + [[-1420, .8, 7.5, .3], [-400, 1.12, 6, 0], [130, .92, 6.8, .55], [620, 1.02, 6.3, .8], [1560, .84, 7.2, .15]].map(([x, s, d, a]) => balancin(x, y(x, 4), s, d, a)).join('') + cipres(-1120, y(-1120, 8), .6) + pino(-1060, y(-1060, 8), .6, 31) + pino(1060, y(1060, 8), .62, 9) + [1130, 1200].map(x => olivo(x, y(x, 6), .78)).join('') + pino(-2050, y(-2050, 8), .7, 16) + deposito(1810, y(1810, 6), .7) + gaviota(330, -288, .45) + gaviota(400, -262, .34));
  };

  /* mina: castillete con la polea girando, cinta, montones y un volquete que va y viene */
  const mina = () => {
    const h = relieve([[-2700, -36], [-2150, -80], [-1600, -46], [-1000, -96], [-460, -64], [60, -40], [560, -52], [1040, -104], [1560, -58], [2100, -88], [2700, -40]], { n: 7, sem: 53, gap: 10, ruido: 2, k: 1, manchas: [[-1240, -780, 1, 6], [820, 1300, 1, 6]] }), y = (x, d = 0) => h.y(x) + d;
    const rueda = (r, s = 6) => { let l = ''; for (let i = 0; i < s; i++) { const a = i * 2 * Math.PI / s; l += `M0 0L${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`; } return `<g class="polea"><circle r="${r}" class="p"/><path class="l f" d="${l}"/><circle r="4" class="k"/></g>`; };
    const castillete = (x, s) => g(x, y(x, 6), s, P('l g', 'M-26 2L-12 -148M26 2L12 -148M84 2L12 -148') + P('l', 'M-23 -32H23M-19 -70H19M-16 -106H16M-23 -32L19 -70M23 -32L-19 -70M-19 -70L16 -106M19 -70L-16 -106M66 -36L23 -32M48 -76L19 -70') + P('k', 'M-22 -146H24V-153H-22Z') + `<g transform="translate(0 -170)">${rueda(20)}</g>` + P('l', 'M20 -170L128 -34M-20 -170V-30') + P('p', 'M-44 2V-32H30V2Z') + P('k', 'M-50 -32H36V-39H-50ZM-16 2V-22H4V2Z') + P('p', 'M106 2V-38L134 -54L162 -38V2Z') + P('k', 'M100 -36L134 -56L168 -36V-43L134 -64L100 -43ZM126 2V-22H142V2Z'));
    const monton = (x, w, a) => P('p', `M${x - w} ${f(y(x - w, 6))}Q${x - w * .35} ${f(y(x) - a * .8)} ${x} ${f(y(x) - a)}Q${x + w * .4} ${f(y(x) - a * .75)} ${x + w} ${f(y(x + w, 6))}Z`) + P('t', `M${x} ${f(y(x) - a)}Q${x + w * .4} ${f(y(x) - a * .75)} ${x + w} ${f(y(x + w, 6))}H${x + w * .2}Z`) + P('l f', `M${x - w * .5} ${f(y(x) - a * .3)}l${w * .3} ${-a * .22}M${x - w * .3} ${f(y(x) - a * .14)}l${w * .34} ${-a * .2}`);
    const cinta = (x, lar, alt) => { const a = y(x, 0) - 14, b = y(x + lar) - alt; let l = ''; for (let i = 1; i < 5; i++) { const u = i / 5, X = x + lar * u; l += `M${X} ${f(lerp(a, b, u))}V${f(y(X, 4))}`; } return P('l', l) + P('p', `M${x} ${f(a)}L${x + lar} ${f(b)}V${f(b - 11)}L${x} ${f(a - 11)}Z`) + P('l f', `M${x + 6} ${f(a - 6)}L${x + lar - 4} ${f(b - 6)}`); };
    const camino = []; for (let x = -2600; x <= 2600; x += 40) camino.push([x, y(x, -1)]);
    const llanta = (x, r) => `<g transform="translate(${x} ${-r})"><circle r="${r}" class="k"/><circle r="${f(r * .45)}" class="p0"/></g>`;
    const volquete = `<g class="volquete" style="offset-path:path('${curva(camino)}')">${g(0, 0, 1, P('k', 'M-52 -20H56V-30H-52Z') + P('k', 'M-50 -62Q-30 -82 -8 -74Q8 -86 22 -64Z') + P('a', 'M-64 -62H26L30 -74H52V-68H36L20 -30H-46Z') + P('hl', 'M-44 -52L-34 -36M-26 -52L-18 -36M-8 -52L-2 -36') + P('p', 'M30 -30V-62H52L58 -46V-30Z') + P('t', 'M38 -46V-56H49L53 -46Z') + llanta(-30, 19) + llanta(40, 17))}</g>`;
    return marco(h.svg + castillete(-1000, .94) + castillete(-210, 1.06) + monton(160, 92, 62) + monton(300, 104, 82) + cinta(400, 210, 112) + monton(660, 120, 88) + pino(980, y(980, 8), .64, 9) + pino(1090, y(1090, 8), .52, 18) + castillete(1500, .8) + cipres(-620, y(-620, 8), .6) + cipres(-600, y(-600, 8), .74) + pino(-1500, y(-1500, 8), .66, 31) + monton(-1290, 90, 56) + pino(2080, y(2080, 8), .7, 16) + gaviota(520, -286, .45) + gaviota(590, -260, .34) + volquete);
  };

  /* mar: un metanero y un carguero que cruzan, sin nada mas; la ola de delante los corta */
  const ruta = () => {
    const h = relieve([[-2700, -22], [-2000, -40], [-1300, -18], [-600, -44], [100, -16], [800, -42], [1500, -18], [2200, -40], [2700, -22]], { n: 6, sem: 61, gap: 11, ruido: 2, k: 1 });
    const esfera = x => P('p', `M${x - 46} -62A46 46 0 0 1 ${x + 46} -62Z`) + P('t', `M${x + 8} -62V-107A46 46 0 0 1 ${x + 46} -62Z`) + P('l', `M${x - 46} -62A46 46 0 0 1 ${x + 46} -62M${x} -108V-116`) + P('l f', `M${x - 32} -80Q${x - 24} -94 ${x - 12} -99`);
    const metanero = g(0, 0, 1, [180, 282, 384, 486].map(esfera).join('') + P('l', 'M134 -112H532M134 -112V-62M532 -112V-62') + P('p', 'M34 -62V-148H112V-62Z') + P('k', 'M26 -148H120V-157H26ZM42 -138H104V-126H42ZM46 -108h10v10h-10zM68 -108h10v10h-10zM90 -108h10v10h-10zM46 -84h10v10h-10zM68 -84h10v10h-10zM90 -84h10v10h-10z') + P('p', 'M44 -157V-184H68V-157Z') + P('a', 'M44 -176H68V-166H44Z') + P('k', 'M0 -62H640L600 26H30C10 10 2 -24 0 -62Z') + P('a', 'M14 4H610L600 26H30C23 20 18 12 14 4Z') + P('hl', 'M44 -42H580'));
    let olas = `M-2700 -128H2700`; const r = rnd(67); for (let i = 0; i < 46; i++) { const u = r(), x = -2600 + r() * 5000, w = 70 + u * 220, q = []; for (let k = 0; k <= w; k += 16) q.push([x + k, -116 + u * 84 + Math.sin((x + k) / 60) * (1 + u * 3)]); olas += curva(q); }
    return marco(P('l f', olas) + `<g class="crucero c1">${g(0, -116, .34, metanero)}</g><g class="crucero c2">${g(-320, -34, .92, metanero)}</g>` + h.svg + gaviota(-700, -270, .5) + gaviota(-620, -244, .36) + gaviota(760, -262, .44));
  };

  /* economia: tres pinos juntos, a distinta profundidad; aire, con un camion que cruza; y la ciudad agrupada: banco central (tipos) y obra (permisos de construccion) delante de un perfil de edificios */
  const economia = () => {
    const lejos = relieve([[-2700, -60], [-1950, -96], [-1260, -128], [-640, -74], [-60, -56], [520, -92], [1180, -108], [1800, -70], [2300, -104], [2700, -70]], { n: 9, sem: 83, gap: 11, ruido: 2, k: 1, manchas: [[-1500, -980, 1, 6], [1020, 1560, 1, 6]] }), b = (x, d = 0) => lejos.y(x) + d;
    const h = relieve([[-2700, -24], [-2000, -40], [-1100, -52], [-400, -26], [300, -38], [900, -40], [1600, -22], [2700, -36]], { n: 6, sem: 71, gap: 11, ruido: 1.5, k: 1, manchas: [[-1240, -700, 1, 5]] }), y = (x, d = 0) => h.y(x) + d;
    const anima = (q, at, ex, v) => quieto ? '' : `<${q} ${at} dur="26s" repeatCount="indefinite" ${ex} values="${v}"/>`;
    const edificio = (x, w, a, p) => { const Y = b(x + w / 2, 6); let v = ''; for (let i = 0; i < Math.floor((a - 22) / 22); i++) for (let k = 0; k < p; k++) v += `M${f(x + w * (k + .5) / p - 4)} ${f(Y - a + 14 + i * 22)}h8v10h-8z`; return P('t0', `M${x} ${f(Y)}V${f(Y - a)}H${x + w}V${f(Y)}Z`) + P('l f', `M${x} ${f(Y)}V${f(Y - a)}H${x + w}V${f(Y)}`) + P('t', v); };
    const columnas = [0, 1, 2, 3, 4, 5].map(i => P('p', `M${18 + i * 33} -22V-92H${33 + i * 33}V-22Z`) + P('t', `M${27 + i * 33} -23V-91H${32 + i * 33}V-23Z`)).join('');
    const bandera = ['M103 -196Q118 -204 132 -196T160 -196V-176Q146 -168 132 -176T103 -176Z', 'M103 -196Q118 -188 132 -196T160 -196V-176Q146 -184 132 -176T103 -176Z'];
    const banco = (x, s) => g(x, y(x + 107 * s, 6), s, P('k', 'M101 -128H105V-200H101Z') + `<path class="a" d="${bandera[0]}">${quieto ? '' : `<animate attributeName="d" dur="3.2s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" keyTimes="0;.5;1" values="${bandera[0]};${bandera[1]};${bandera[0]}"/>`}</path>`
      + P('t0', 'M14 -20V-94H202V-20Z') + P('k', 'M100 -22V-62H116V-22Z') + columnas + P('p', 'M4 -92H212V-106H4Z') + P('p', 'M-2 -106L108 -146L218 -106Z') + P('t', 'M34 -111L108 -137L182 -111Z') + P('p', 'M4 -12V-22H212V-12ZM-8 -2V-12H224V-2ZM-20 10V-2H236V10Z'));
    /* obra: la grua coge la viga del suelo, la sube, la lleva al edificio y vuelve de vacio */
    const T = 'calcMode="spline" keyTimes="0;.06;.26;.42;.54;.6;.7;.86;1" keySplines="' + Array(8).fill('.4 0 .6 1').join(';') + '"', X = [206, 206, 206, 96, 96, 96, 96, 206, 206], Z = [192, 192, 48, 48, 86, 86, 48, 48, 192];
    const celosia = [0, 1, 2, 3, 4, 5, 6, 7].map(i => `M-8 ${-10 - i * 26}L8 ${-36 - i * 26}M8 ${-10 - i * 26}L-8 ${-36 - i * 26}`).join(''), pluma = Array.from({ length: 11 }, (_, i) => `L${18 + i * 20} ${i % 2 ? -222 : -234}`).join('');
    const obra = (x, s) => g(x, y(x + 90 * s, 6), s, P('p', 'M44 8V-34H150V8ZM44 -34V-76H150V-34Z') + P('l', 'M44 -76V-108M79 -76V-108M115 -76V-108M150 -76V-108') + P('t', 'M52 -28H74V-4H52ZM86 -28H108V-4H86ZM120 -28H142V-4H120ZM52 -70H74V-46H52ZM86 -70H108V-46H86Z') + P('k', 'M38 -112H156V-106H38ZM38 -79H156V-73H38ZM38 -37H156V-31H38Z') + P('k', 'M176 8V3H238V8ZM182 1V-4H232V1Z')
      + P('l', 'M-8 6V-222M8 6V-222' ) + P('l f', celosia) + P('k', 'M-22 8H22V0H-22Z') + P('l', 'M-62 -222H236M8 -234H218L236 -222M0 -262L-62 -222M0 -262L150 -234M-8 -222L0 -262L8 -222') + P('l f', 'M8 -222' + pluma) + P('k', 'M-66 -222H-38V-200H-66Z') + P('p', 'M-12 -222H14V-200H-12Z')
      + `<g transform="translate(${X[0]} -218)">${anima('animateTransform', 'attributeName="transform" type="translate"', T, X.map(v => v + ' -218').join(';'))}${P('k', 'M-9 -5H9V2H-9Z')}<path class="l f" d="M0 0V${Z[3]}">${anima('animate', 'attributeName="d"', T, Z.map(v => 'M0 0V' + v).join(';'))}</path><g transform="translate(0 ${Z[3]})">${anima('animateTransform', 'attributeName="transform" type="translate"', T, Z.map(v => '0 ' + v).join(';'))}${P('k', 'M-4 0H4V6H-4Z')}<g>${anima('animate', 'attributeName="opacity"', 'calcMode="discrete" keyTimes="0;.58"', '1;0')}${P('l f', 'M0 4L-24 16M0 4L24 16')}${P('a', 'M-32 16H32V23H-32Z')}</g></g></g>`);
    const camino = []; for (let x = -2600; x <= 2600; x += 40) camino.push([x, y(x, 7)]);
    const rueda = x => `<g transform="translate(${x} -10)"><circle r="10" class="k"/><circle r="4" class="p0"/></g>`;
    const camion = (c, d) => `<g class="camion" style="offset-path:path('${curva(camino)}');animation-delay:${d}s">${P('k', 'M-74 -10H66V-17H-74Z') + P(c, 'M-76 -17V-62H24V-17Z') + (c == 'a' ? P('hl', 'M-60 -54V-25M-42 -54V-25M-24 -54V-25M-6 -54V-25M12 -54V-25') : P('l f', 'M-60 -54V-25M-42 -54V-25M-24 -54V-25M-6 -54V-25M12 -54V-25')) + P('p', 'M30 -14V-52H50L66 -34V-14Z') + P('k', 'M40 -34V-46H48L58 -34Z') + rueda(-56) + rueda(-32) + rueda(46)}</g>`;
    return marco(lejos.svg + pino(-1310, b(-1310, 8), .6, 18) + edificio(292, 62, 128, 3) + edificio(366, 50, 176, 2) + edificio(596, 58, 150, 3) + edificio(664, 46, 104, 2) + edificio(1262, 54, 92, 2)
      + h.svg + pino(-920, y(-920, 2), .8, 9) + pino(-1110, y(-1110, 14), 1.12, 31) + banco(380, 1.14) + obra(985, .98) + camion('a', -40));
  };
  const VINETAS = { petroleo, mina, ruta, economia };
  const vineta = tipo => {
    if (VINETAS[tipo]) return VINETAS[tipo]();
    const h = relieve([[-2700, -30], [-2200, -66], [-1700, -34], [-1150, -108], [-700, -70], [-200, -28], [320, -62], [800, -150], [1180, -104], [1640, -40], [2150, -88], [2700, -36]], { n: 6, sem: 41, gap: 11, ruido: 2, k: 1, manchas: [[-1480, -960, 1, 4], [560, 1060, 1, 5], [1900, 2360, 1, 4]] }), y = (x, d = 0) => h.y(x) + d;
    const aspa = a => `<g transform="rotate(${a})">${P('p', 'M4 -8H20V-74H4Z') + P('l f', 'M4 -24H20M4 -40H20M4 -56H20M12 -8V-74') + P('k', 'M-2 0H3V-78H-2Z')}</g>`;
    const molino = g(800, y(800, 6), 1, P('p', 'M-27 2L-20 -84H20L27 2Z') + P('t', 'M8 2L6 -84H20L27 2Z') + P('k', 'M-26 -84C-20 -112 20 -112 26 -84ZM-7 2V-24A7 7 0 0 1 7 -24V2ZM-5 -62h10v14h-10z') + `<g transform="translate(0 -88)"><g class="aspas">${[0, 90, 180, 270].map(aspa).join('')}<circle r="6" class="k"/></g></g>`);
    const camino = []; for (let x = -2600; x <= 2600; x += 40) camino.push([x, y(x, -1)]);
    const tractor = `<g class="tractor" style="offset-path:path('${curva(camino)}')">${g(0, 0, .82, P('a', 'M-4 -18V-36H34V-18Z') + P('p', 'M-30 -18L-26 -58H2V-18Z') + P('t', 'M-20 -50H-4V-34H-22Z') + P('k', 'M-32 -58H6V-64H-32ZM22 -36V-54H27V-36Z') + P('k', 'M-18 -17m-17 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0') + P('p0', 'M-18 -17m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0') + P('k', 'M25 -10m-10 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0') + P('p0', 'M25 -10m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0'))}</g>`;
    return `<svg viewBox="-1900 -290 3800 300" preserveAspectRatio="xMidYMax slice">${h.svg}${cipres(-1262, y(-1262, 8), .62)}${cipres(-1240, y(-1240, 8), .76)}${masia(-1170, y(-1170, 8), .74)}${pino(-960, y(-960, 8), .62, 31)}${[-620, -550, -480, -410].map(x => olivo(x, y(x, 6), .8)).join('')}${pino(470, y(470, 8), .56, 9)}${molino}${[1080, 1150, 1220].map(x => olivo(x, y(x, 6), .8)).join('')}${cipres(2080, y(2080, 8), .7)}${pino(2200, y(2200, 8), .7, 18)}${pino(-2120, y(-2120, 8), .7, 16)}${gaviota(120, -250, .5)}${gaviota(200, -222, .36)}${tractor}</svg>`;
  };
  return { dibujar, PARADAS, vineta };
})();
