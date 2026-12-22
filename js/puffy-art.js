// Puffy character: a cartoon grey poodle drawn as SVG.
// All look parameters live in PUFFY_LOOK so the character can be tuned to match the real dog.
const PUFFY_LOOK = {
  // colours measured from Puffy's photos (neutral-light samples)
  coat: '#8c8681',      // body
  back: '#77726f',      // darker back
  neck: '#5a5553',      // darkest: neck / upper chest
  head: '#b5b0ac',      // pale head dome
  coatLight: '#c9c5c1', // curl highlights
  ear: '#857e79', earStrand: '#5f5854', earInner: '#c98f80',
  muzzle: '#c9b8a4', chin: '#c9a27c',
  leg: '#a2968a', paw: '#67605a', tail: '#a09c98',
  eye: '#17171c', nose: '#17181c', noseHi: '#5a5e66',
  tongue: '#e0707f', tongueLine: '#983238',
  vest: '#f6f2e5', leash: '#f2b9c4',
  curl: 8,
};

const PuffyArt = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  // deterministic pseudo random so curls are stable
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // A fluffy blob: filled ellipse plus a ring of curls on its outline and a few inner curls.
  function fluff(g, cx, cy, rx, ry, L, opts = {}) {
    const r = opts.r || L.curl;
    const fill = opts.fill || L.coat;
    const light = opts.light || L.coatLight;
    el('ellipse', { cx, cy, rx, ry, fill }, g);
    const perim = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    const n = Math.max(6, Math.round(perim / (r * 1.35)));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const jr = r * (0.85 + rnd() * 0.35);
      el('circle', { cx: cx + Math.cos(a) * rx, cy: cy + Math.sin(a) * ry, r: jr, fill }, g);
    }
    const inner = Math.round((rx * ry) / (r * r * 6));
    for (let i = 0; i < inner; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 0.8;
      el('circle', {
        cx: cx + Math.cos(a) * rx * d, cy: cy + Math.sin(a) * ry * d,
        r: r * (0.5 + rnd() * 0.3), fill: light, opacity: 0.22,
      }, g);
    }
  }

  function build(L = PUFFY_LOOK) {
    seed = 7;
    const svg = el('svg', { viewBox: '0 0 320 270', class: 'puffy-svg' });
    const defs = el('defs', {}, svg);
    const root = el('g', { class: 'p-root' }, svg);
    el('ellipse', { cx: 155, cy: 252, rx: 92, ry: 9, fill: 'rgba(0,0,0,.12)', class: 'p-shadow' }, root);

    // leash (only shown on walks)
    el('path', { d: 'M214 146 Q250 40 330 -60', stroke: L.leash, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', class: 'p-leash' }, root);

    const legY = 184, legH = 62;
    const mkLeg = (x, cls, far) => {
      const g = el('g', { class: 'p-leg ' + cls }, root);
      g.style.transformOrigin = `${x}px ${legY}px`;
      const fill = far ? shade(L.leg, -18) : L.leg;
      el('rect', { x: x - 15, y: legY - 6, width: 30, height: legH - 4, rx: 14, fill }, g);
      fluff(g, x, legY + 16, 13, 18, L, { r: 6, fill, light: L.coatLight });
      fluff(g, x + 2, legY + legH - 5, 13, 6, L, { r: 5, fill: far ? shade(L.paw, -10) : L.paw });
      return g;
    };
    mkLeg(110, 'p-leg-bl', true);
    mkLeg(206, 'p-leg-fl', true);

    // tail: short, up and back, round pom
    const tail = el('g', { class: 'p-tail' }, root);
    tail.style.transformOrigin = '88px 146px';
    el('path', { d: 'M92 148 Q74 136 70 118', stroke: L.back, 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' }, tail);
    fluff(tail, 66, 108, 13, 13, L, { r: 7, fill: L.tail });

    // body with darker back
    const body = el('g', { class: 'p-body' }, root);
    fluff(body, 152, 164, 70, 36, L, { r: 9 });
    fluff(body, 150, 142, 58, 13, L, { r: 8, fill: L.back, light: L.coat });
    // cream fleece vest (walks)
    // ----- body clothes (wardrobe) -----
    const uid = 'c' + Math.random().toString(36).slice(2, 8);
    const clip = el('clipPath', { id: uid }, defs);
    el('ellipse', { cx: 170, cy: 160, rx: 50, ry: 38 }, clip);
    const wear = (tags, parent = root) => el('g', { 'data-wear': tags, class: 'p-wear' }, parent);
    // cream fleece vest (from her album)
    let g = wear('body:fleece');
    fluff(g, 170, 160, 44, 31, L, { r: 7, fill: '#f6f2e5', light: '#ffffff' });
    el('path', { d: 'M150 134 Q170 128 196 140', stroke: '#e6dfcc', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, g);
    // pastel-yellow little skirt (keeps the old 'fleececollar' id so saves still work)
    g = wear('body:fleececollar');
    el('ellipse', { cx: 172, cy: 152, rx: 44, ry: 25, fill: '#fff3b0' }, g);
    el('path', { d: 'M128 160 Q172 170 216 160 L232 196 Q224 204 216 196 Q208 204 200 196 Q192 204 184 196 Q176 204 168 196 Q160 204 152 196 Q144 204 136 196 Q128 204 120 196 L112 196 Z', fill: '#ffe48a', stroke: '#f4cf5c', 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
    for (const x of [140, 156, 172, 188, 204]) el('path', { d: `M${x - 2} 168 L${x - 4} 194`, stroke: '#f4cf5c', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    for (let x = 120; x <= 224; x += 8) el('circle', { cx: x, cy: 199, r: 1.8, fill: '#fff' }, g);
    el('path', { d: 'M128 160 Q172 170 216 160', stroke: '#ffb3c8', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M160 166 l-11 -8 l1 15 z M160 166 l11 -8 l-1 15 z', fill: '#ff9fbe' }, g);
    el('circle', { cx: 160, cy: 166, r: 3.5, fill: '#ff86ad' }, g);
    // navy top (from her album)
    g = wear('body:navy');
    el('ellipse', { cx: 170, cy: 160, rx: 47, ry: 34, fill: '#2b3a5c' }, g);
    el('path', { d: 'M126 150 Q122 165 128 182', stroke: '#e9edf5', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M140 140 Q170 132 205 140', stroke: '#3c4f78', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, g);
    // Christmas knit sweater
    g = wear('body:sweater');
    el('ellipse', { cx: 170, cy: 160, rx: 47, ry: 34, fill: '#2f7d4f' }, g);
    const band = el('g', { 'clip-path': `url(#${uid})` }, g);
    el('rect', { x: 110, y: 152, width: 120, height: 16, fill: '#d23b3b' }, band);
    for (let x = 128; x < 220; x += 14) el('path', { d: `M${x} 160 l4 -4 l4 4 l-4 4 z`, fill: '#fff' }, band);
    for (let x = 132; x < 215; x += 18) { el('circle', { cx: x, cy: 141, r: 2, fill: '#fff' }, band); el('circle', { cx: x + 9, cy: 181, r: 2, fill: '#fff' }, band); }
    // Soft ribbing and tiny snowflake stitches give the knit a handmade finish.
    el('path', { d: 'M129 139 Q170 128 211 139 M129 181 Q170 192 211 181', stroke: '#8fbd91', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round', opacity: .8 }, band);
    for (const [x, y] of [[145,145],[196,176]]) {
      el('path', { d: `M${x} ${y - 4}v8 M${x - 4} ${y}h8 M${x - 3} ${y - 3}l6 6 M${x + 3} ${y - 3}l-6 6`, stroke: '#fff4d8', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, band);
    }
    el('path', { d: 'M126 146 Q120 165 128 186', stroke: '#24653f', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', 'stroke-dasharray': '2 4' }, g);
    // Santa suit
    g = wear('body:santa');
    el('ellipse', { cx: 170, cy: 160, rx: 47, ry: 34, fill: '#d23b3b' }, g);
    const belt = el('g', { 'clip-path': `url(#${uid})` }, g);
    el('rect', { x: 110, y: 160, width: 120, height: 10, fill: '#222' }, belt);
    el('rect', { x: 182, y: 158, width: 14, height: 14, rx: 2, fill: 'none', stroke: '#ffd34d', 'stroke-width': 3 }, belt);
    for (let a = 0.15; a < Math.PI - 0.1; a += 0.2) el('circle', { cx: 170 + Math.cos(a) * 46, cy: 162 + Math.sin(a) * 31, r: 6.5, fill: '#fff' }, g);
    for (let a = 2.4; a < 4.2; a += 0.22) el('circle', { cx: 170 + Math.cos(a) * 46, cy: 160 + Math.sin(a) * 33, r: 6, fill: '#fff' }, g);

    // ----- shop clothes -----
    // yellow raincoat
    g = wear('body:rain');
    el('ellipse', { cx: 170, cy: 160, rx: 47, ry: 34, fill: '#ffd23f' }, g);
    const rb = el('g', { 'clip-path': `url(#${uid})` }, g);
    el('rect', { x: 110, y: 178, width: 120, height: 6, fill: '#f2f2f2', opacity: .9 }, rb);
    el('path', { d: 'M180 150 Q186 166 182 186', stroke: '#e8b500', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, g);
    for (const [x, y] of [[189, 156], [191, 170]]) el('circle', { cx: x, cy: y, r: 3.2, fill: '#3a7bd5' }, g);
    el('rect', { x: 138, y: 160, width: 20, height: 14, rx: 3, fill: '#f0c020' }, g);
    // pink hoodie
    g = wear('body:hoodie');
    el('ellipse', { cx: 170, cy: 160, rx: 47, ry: 34, fill: '#ff9ec0' }, g);
    el('path', { d: 'M148 172 Q170 166 192 172 L196 190 L144 190 Z', fill: '#f57fa8' }, g);
    el('path', { d: 'M150 132 Q168 118 186 132 Q168 140 150 132 Z', fill: '#f57fa8' }, g);
    el('path', { d: 'M178 146 l-2 14 M186 146 l1 13', stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    // sailor top
    g = wear('body:sailor');
    el('ellipse', { cx: 170, cy: 160, rx: 47, ry: 34, fill: '#ffffff' }, g);
    const sb = el('g', { 'clip-path': `url(#${uid})` }, g);
    for (let y = 142; y < 196; y += 11) el('rect', { x: 110, y, width: 120, height: 4, fill: '#3a5bd9' }, sb);
    el('path', { d: 'M182 134 L216 142 L200 162 Z', fill: '#2b3a8c' }, g);
    el('path', { d: 'M200 158 l8 12 l-10 3 z', fill: '#d23b3b' }, g);
    // dinosaur costume
    g = wear('body:dino');
    el('ellipse', { cx: 170, cy: 160, rx: 47, ry: 34, fill: '#6fcf6a' }, g);
    for (let a = 3.45; a < 6.0; a += 0.36) {
      const x = 170 + Math.cos(a) * 46, y = 160 + Math.sin(a) * 33, nx = Math.cos(a), ny = Math.sin(a);
      el('path', { d: `M${x - ny * 7} ${y + nx * 7} L${x + nx * 13} ${y + ny * 13} L${x + ny * 7} ${y - nx * 7} Z`, fill: '#ffb03a' }, g);
    }
    for (const [x, y, r] of [[150, 160, 6], [172, 172, 5], [190, 156, 4], [138, 176, 4]]) el('circle', { cx: x, cy: y, r, fill: '#55b451' }, g);

    mkLeg(92, 'p-leg-br', false);
    mkLeg(190, 'p-leg-fr', false);

    // head
    const head = el('g', { class: 'p-head' }, root);
    head.style.transformOrigin = '222px 150px';
    // dark neck under the pale head
    fluff(head, 214, 140, 26, 24, L, { r: 8, fill: L.neck, light: L.back });
    // far ear
    const earB = el('g', { class: 'p-ear p-ear-b' }, head);
    earB.style.transformOrigin = '272px 96px';
    fluff(earB, 280, 120, 14, 25, L, { r: 7, fill: shade(L.ear, -12), light: L.ear });
    // head dome
    fluff(head, 236, 98, 44, 41, L, { r: 9, fill: L.head, light: '#d8d4d0' });
    // muzzle + apricot chin
    fluff(head, 240, 136, 14, 7, L, { r: 6, fill: L.chin, light: L.muzzle });
    fluff(head, 240, 122, 22, 13, L, { r: 7, fill: L.muzzle, light: '#ddd2c4' });
    // eyes: big, round, almost all black
    const eyes = el('g', { class: 'p-eyes' }, head);
    eyes.style.transformOrigin = '238px 98px';
    for (const [x, y] of [[219, 99], [259, 99]]) {
      el('ellipse', { cx: x, cy: y, rx: 9, ry: 9.5, fill: L.eye }, eyes);
      el('circle', { cx: x + 3, cy: y - 3.5, r: 3.2, fill: '#fff' }, eyes);
      el('circle', { cx: x - 2.5, cy: y + 3.5, r: 1.4, fill: '#fff', opacity: .75 }, eyes);
    }
    const shut = el('g', { class: 'p-eyes-shut' }, head);
    for (const [x, y] of [[219, 101], [259, 101]]) {
      el('path', { d: `M${x - 9} ${y} Q${x} ${y + 8} ${x + 9} ${y}`, stroke: L.eye, 'stroke-width': 3.2, fill: 'none', 'stroke-linecap': 'round' }, shut);
    }
    el('ellipse', { cx: 210, cy: 116, rx: 8, ry: 4.5, fill: '#ff9db0', opacity: .45, class: 'p-blush' }, head);
    el('ellipse', { cx: 270, cy: 116, rx: 8, ry: 4.5, fill: '#ff9db0', opacity: .45, class: 'p-blush' }, head);
    // big black button nose
    el('ellipse', { cx: 240, cy: 117, rx: 10, ry: 7.5, fill: L.nose }, head);
    el('ellipse', { cx: 236.5, cy: 114.5, rx: 3.6, ry: 2.2, fill: L.noseHi }, head);
    // mouth, tongue, sad mouth
    el('path', { d: 'M230 127 Q235 133 240 126 Q245 133 250 127', stroke: L.nose, 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round', class: 'p-mouth' }, head);
    const tongue = el('g', { class: 'p-tongue' }, head);
    el('path', { d: 'M233 129 Q240 152 247 129 Z', fill: L.tongue }, tongue);
    el('path', { d: 'M240 132 L240 142', stroke: L.tongueLine, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, tongue);
    el('path', { d: 'M231 131 Q240 124 249 131', stroke: L.nose, 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round', class: 'p-sad' }, head);
    // near ear: wavy, hangs from just above eye level to about nose level
    const earF = el('g', { class: 'p-ear p-ear-f' }, head);
    earF.style.transformOrigin = '200px 92px';
    fluff(earF, 194, 118, 16, 27, L, { r: 7, fill: L.ear, light: L.head });
    el('path', { d: 'M190 101 Q184 117 190 134 Q194 140 198 132 Q202 116 196 102 Z', fill: L.earInner, opacity: .42 }, earF);
    for (let i = 0; i < 3; i++) {
      const x = 187 + i * 7;
      el('path', { d: `M${x} 100 q-4 10 0 20 q4 10 0 20`, stroke: L.earStrand, 'stroke-width': 1.6, fill: 'none', opacity: .55, 'stroke-linecap': 'round' }, earF);
    }
    // A few loose curls catch the light across the rounded teddy-bear crown.
    for (const [x, y, r] of [[226,68,4],[239,63,3],[252,70,4],[231,82,3],[246,84,3]]) {
      el('path', { d: `M${x-r} ${y} Q${x-r} ${y-r} ${x} ${y-r} Q${x+r} ${y-r} ${x+r} ${y}`, stroke: '#d8d4d0', 'stroke-width': 1.7, fill: 'none', opacity: .68, 'stroke-linecap': 'round' }, head);
    }
    // ----- neck & head accessories -----
    g = wear('head:santahat', head);
    el('path', { d: 'M200 64 Q214 10 262 18 Q300 24 306 60 Q290 40 270 46 Q256 56 272 62 Z', fill: '#d23b3b' }, g);
    fluff(g, 236, 62, 38, 7, L, { r: 6, fill: '#ffffff', light: '#f1f1f1' });
    fluff(g, 306, 62, 9, 9, L, { r: 5, fill: '#ffffff', light: '#f1f1f1' });
    g = wear('head:antlers', head);
    el('path', { d: 'M200 70 Q236 48 274 70', stroke: '#8a5a3b', 'stroke-width': 5, fill: 'none' }, g);
    for (const [x, d] of [[214, -1], [258, 1]]) {
      el('path', { d: `M${x} 62 Q${x + d * 6} 40 ${x + d * 2} 22 M${x + d * 3} 42 Q${x + d * 14} 38 ${x + d * 18} 26 M${x + d * 1} 30 Q${x - d * 10} 24 ${x - d * 12} 14`, stroke: '#a56b45', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, g);
    }
    for (const [x, y, c] of [[226, 66, '#ff5a5a'], [244, 63, '#ffd34d'], [260, 66, '#5ad17a']]) el('circle', { cx: x, cy: y, r: 3.5, fill: c }, g);
    for (const [tag, col, dk] of [['head:bow', '#d23b3b', '#a82a2a'], ['head:pinkbow', '#f6a6c1', '#e07fa1']]) {
      g = wear(tag, head);
      el('path', { d: 'M206 66 L186 52 L188 80 Z', fill: col }, g);
      el('path', { d: 'M206 66 L226 52 L224 80 Z', fill: col }, g);
      el('circle', { cx: 206, cy: 66, r: 6, fill: dk }, g);
    }
    // ----- shop hats -----
    g = wear('head:party', head);
    el('path', { d: 'M214 66 L264 60 L244 4 Z', fill: '#5aa9ff' }, g);
    for (const [x, y, c] of [[236, 50, '#ffd34d'], [248, 38, '#ff8fd0'], [228, 60, '#ff5a5a'], [252, 56, '#5ad17a'], [242, 22, '#fff']]) el('circle', { cx: x, cy: y, r: 3, fill: c }, g);
    fluff(g, 244, 4, 6, 6, L, { r: 4, fill: '#ffd34d', light: '#fff2b0' });
    g = wear('head:flower', head);
    for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; el('circle', { cx: 210 + Math.cos(a) * 8, cy: 64 + Math.sin(a) * 8, r: 7, fill: '#ff8fb1' }, g); }
    el('circle', { cx: 210, cy: 64, r: 5.5, fill: '#ffd34d' }, g);
    el('path', { d: 'M218 72 Q230 74 232 64 Q222 62 218 72 Z', fill: '#5ad17a' }, g);
    g = wear('head:beanie', head);
    el('path', { d: 'M196 70 Q200 26 238 24 Q278 26 282 66 Z', fill: '#e0607e' }, g);
    for (let x = 212; x < 272; x += 12) el('path', { d: `M${x} 64 Q${x + 2} 44 ${x + 6} 30`, stroke: '#c94a6a', 'stroke-width': 2, fill: 'none', opacity: .7 }, g);
    el('path', { d: 'M194 70 Q238 56 284 66', stroke: '#f5d0da', 'stroke-width': 11, fill: 'none', 'stroke-linecap': 'round' }, g);
    fluff(g, 238, 20, 9, 9, L, { r: 5, fill: '#ffffff', light: '#f1f1f1' });
    g = wear('head:shades', head);
    for (const x of [207, 247]) { el('rect', { x, y: 89, width: 25, height: 18, rx: 7, fill: '#1b1b22' }, g); el('path', { d: `M${x + 5} ${93} l6 0`, stroke: '#6b6f80', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g); }
    el('path', { d: 'M232 96 Q240 92 247 96', stroke: '#1b1b22', 'stroke-width': 3, fill: 'none' }, g);
    g = wear('head:crown', head);
    el('path', { d: 'M208 66 L210 34 L224 50 L238 28 L252 50 L266 34 L268 66 Z', fill: '#ffd34d', stroke: '#e6b400', 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
    for (const [x, c] of [[224, '#ff5a5a'], [238, '#5aa9ff'], [252, '#5ad17a']]) el('circle', { cx: x, cy: 58, r: 3.5, fill: c }, g);
    return svg;
  }

  function setOutfit(svg, o = {}) {
    svg.querySelectorAll('[data-wear]').forEach((g) => {
      const tags = g.getAttribute('data-wear').split(' ');
      g.style.display = tags.includes('body:' + (o.body || 'none')) || tags.includes('head:' + (o.head || 'none')) ? '' : 'none';
    });
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const c = (v) => Math.max(0, Math.min(255, v + amt));
    return '#' + [c(n >> 16), c((n >> 8) & 255), c(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  return { build, setOutfit };
})();
