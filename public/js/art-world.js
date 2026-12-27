/* ============================================================
   World art: a slate plateau in autumn moorland. The plateau is baked
   once; the moor around it is an endless pattern with scenery on top
   (pines, birches, standing stones, tarns). Rebuilt whenever the
   camera tilt preset changes.
   ============================================================ */
(function (K) {
    'use strict';
    const A = K.art;
    const { CFG } = K.data;
    const U = K.util;
    const { mk, rng, hash2, makeFbm, T, SS, box, shade } = Object.assign({}, A, { shade: U.shade });
    const { leafBlob } = A.h;

    const TD = CFG.tileDiv;               // tiles per old building tile: ground art is laid out in old units and scaled by this
    const G = 2;                          // island bake resolution
    const world = { ready: false };

    const iso = (tx, ty) => ({ x: (tx - ty) * CFG.tileW / 2, y: (tx + ty) * CFG.tileH / 2 });

    // ---------- seamless ground textures ----------
    const lerpRGB = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const grassTex = (key, seed, dark, light, blades) => A.cached('grass|' + key, () => {
        const N = 256;
        const c = mk(N, N), g = c.getContext('2d');
        const f = makeFbm(seed, 4, 4), f2 = makeFbm(seed + 77, 3, 8);
        const img = g.createImageData(N, N);
        const d0 = U.hexToRgb(dark), l0 = U.hexToRgb(light);
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const n = f(x / N, y / N) * 0.75 + f2(x / N, y / N) * 0.25;
            const k = Math.min(1, Math.max(0, (n - 0.3) * 1.9));
            const col = lerpRGB(d0, l0, k);
            const j = (hash2(x, y + seed) - 0.5) * 14;
            const i = (y * N + x) * 4;
            img.data[i] = col[0] + j; img.data[i + 1] = col[1] + j; img.data[i + 2] = col[2] + j * 0.6; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        const r = rng(seed + 5);
        const blade = (x, y, h, col) => {
            g.strokeStyle = col; g.lineWidth = 1.1; g.lineCap = 'round';
            g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 3, y - h * 0.6, x + (r() - 0.5) * 4, y - h); g.stroke();
        };
        for (let i = 0; i < blades; i++) {
            const x = r() * N, y = r() * N, h = 3 + r() * 5;
            const col = r() < 0.5 ? shade(light, 0.95 + r() * 0.25) : shade(dark, 0.8 + r() * 0.3);
            for (const ox of [0, N, -N]) for (const oy of [0, N, -N]) {
                const px = x + ox, py = y + oy;
                if (px > -8 && px < N + 8 && py > -8 && py < N + 8) blade(px, py, h, col);
            }
        }
        return c;
    });
    const dirtTex = () => A.cached('dirt', () => {
        const N = 128;
        const c = mk(N, N), g = c.getContext('2d');
        const f = makeFbm(909, 4, 4);
        const img = g.createImageData(N, N);
        const a = U.hexToRgb('#7d6649'), b = U.hexToRgb('#a68d68');
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const col = lerpRGB(a, b, Math.min(1, Math.max(0, (f(x / N, y / N) - 0.25) * 2)));
            const j = (hash2(x, y) - 0.5) * 16;
            const i = (y * N + x) * 4;
            img.data[i] = col[0] + j; img.data[i + 1] = col[1] + j; img.data[i + 2] = col[2] + j; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        const r = rng(4);
        for (let i = 0; i < 90; i++) {
            g.fillStyle = r() < 0.5 ? 'rgba(60,40,20,0.35)' : 'rgba(230,200,150,0.35)';
            const x = r() * N, y = r() * N;
            g.beginPath(); g.ellipse(x, y, 0.8 + r() * 1.6, 0.6 + r(), 0, 0, 7); g.fill();
        }
        return c;
    });
    // slate: slabs split along slanting beds, with moss at the lip
    const cliffTex = (dark) => A.cached('cliff|' + dark, () => {
        const W = 256, H = 64, c = mk(W, H), g = c.getContext('2d'), r = rng(88), k = dark ? 0.74 : 1;
        g.fillStyle = shade('#6d717a', k); g.fillRect(0, 0, W, H);
        const lean = 14;
        for (let y = -lean; y < H; ) {
            const h = 6 + r() * 9; let x = -30 - r() * 20;
            while (x < W + 30) {
                const w = 18 + r() * 40, tone = ['#6d717a', '#7b7f86', '#5f636d', '#747469', '#83868b'][Math.floor(r() * 5)];
                const slab = (dx) => { g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x + dx + w, y + lean * w / 120); g.lineTo(x + dx + w - 2, y + h + lean * w / 120); g.lineTo(x + dx - 2, y + h); g.closePath(); };
                for (const dx of [-W, 0, W]) { slab(dx); g.fillStyle = shade(tone, k * (0.92 + r() * 0.14)); g.fill(); g.strokeStyle = 'rgba(24,20,28,0.5)'; g.lineWidth = 1; g.stroke(); g.strokeStyle = 'rgba(255,248,230,0.14)'; g.beginPath(); g.moveTo(x + dx + 1, y + 1.2); g.lineTo(x + dx + w - 1, y + 1.2 + lean * w / 120); g.stroke(); }
                x += w;
            }
            y += h;
        }
        for (let i = 0; i < 26; i++) { const x = r() * W, w = 6 + r() * 16, h = 4 + r() * 11; g.fillStyle = shade(r() < 0.5 ? '#7c8440' : '#666f36', k); g.beginPath(); g.moveTo(x - w, 0); g.quadraticCurveTo(x - w * 0.4, h * 0.5, x, h); g.quadraticCurveTo(x + w * 0.5, h * 0.4, x + w, 0); g.fill(); }
        const sh = g.createLinearGradient(0, H * 0.35, 0, H); sh.addColorStop(0, 'rgba(20,16,30,0)'); sh.addColorStop(1, 'rgba(20,16,30,0.42)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
        return c;
    });

    const patternIso = (g, tex, tilesAcross) => {
        const pat = g.createPattern(tex, 'repeat');
        const k = tilesAcross * TD / 2 / tex.width;
        if (pat.setTransform) pat.setTransform(new DOMMatrix([k * CFG.tileW, k * CFG.tileH, -k * CFG.tileW, k * CFG.tileH, 0, 0]));
        return pat;
    };

    // ---------- scenery sprites ----------
    const simple = (w, h, ox, oy, paint, outline = 'rgba(24,36,16,0.85)') => {
        const raw = mk(w * SS, h * SS), g = raw.getContext('2d');
        g.scale(SS, SS); g.translate(ox, oy);
        const shadows = [];
        paint(g, shadows);
        const canvas = outline ? A.outlined(raw, outline, 1.1 * SS) : raw;
        return { canvas, ox, oy, w, h, shadows, lights: [], anchors: [] };
    };
    // a wind-thinned pine: ragged boughs with gaps between them
    const pine = (s, seed, c1, c2) => simple(70 * s, 116 * s, 35 * s, 102 * s, (g, sh) => {
        sh.push({ x: 5, y: 3, rx: 24 * s, ry: 9 * s, a: 0.8 });
        const r = rng(seed * 31), H = 92;
        g.fillStyle = '#5a4030'; g.beginPath(); g.moveTo(-3.4 * s, 0); g.lineTo(-1.2 * s, -H * s); g.lineTo(1.2 * s, -H * s); g.lineTo(3.4 * s, 0); g.closePath(); g.fill();
        for (let i = 0; i < 8; i++) {
            const k = i / 7, y = -(12 + k * 70) * s, w = (27 - k * 21) * (0.85 + r() * 0.3) * s, h = (17 - k * 5) * s, col = i % 2 ? c1 : c2, off = (r() - 0.5) * 5 * s, n = 5;
            const bough = () => { g.beginPath(); g.moveTo(off * 0.3, y - h); g.quadraticCurveTo(w * 0.4 + off, y - h * 0.45, w + off, y); for (let j = 1; j <= n * 2; j++) { const u = 1 - j / n; g.lineTo(u * w + off, y + (j % 2 ? 4.4 * s : 0.6 * s) * (1 - Math.abs(u) * 0.35)); } g.quadraticCurveTo(-w * 0.4 + off, y - h * 0.45, off * 0.3, y - h); g.closePath(); };
            bough(); g.fillStyle = col; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(14,16,34,0.3)'; g.fillRect(off + w * 0.12, y - h, w, h + 8 * s); g.fillStyle = 'rgba(226,226,150,0.16)'; g.fillRect(-w + off, y - h, w * 0.55, h + 8 * s); g.restore(); g.strokeStyle = 'rgba(16,24,18,0.45)'; g.lineWidth = 0.8; g.stroke();
        }
    });
    // birch: white bark, thin crown
    const birch = (s, c1, c2, c3, seed) => simple(84 * s, 116 * s, 42 * s, 102 * s, (g, sh) => {
        sh.push({ x: 6, y: 3, rx: 25 * s, ry: 9 * s, a: 0.7 });
        const r = rng(seed * 17), trunk = (x0, lean, top, w) => {
            g.fillStyle = '#e4dfd0'; g.beginPath(); g.moveTo((x0 - w) * s, 1); g.quadraticCurveTo((x0 - w * 0.6) * s, -top * 0.5 * s, (x0 + lean - 1) * s, -top * s); g.lineTo((x0 + lean + 1) * s, -top * s); g.quadraticCurveTo((x0 + w * 0.7) * s, -top * 0.5 * s, (x0 + w) * s, 1); g.closePath(); g.fill();
            g.fillStyle = 'rgba(60,46,70,0.28)'; g.beginPath(); g.moveTo(x0 * s, 1); g.lineTo((x0 + lean) * s, -top * s); g.lineTo((x0 + lean + 1) * s, -top * s); g.lineTo((x0 + w) * s, 1); g.closePath(); g.fill();
            g.fillStyle = '#4a3f3c'; for (let i = 0; i < 7; i++) { const k = 0.05 + i * 0.12 + r() * 0.04; g.fillRect((x0 + lean * k - w * (0.8 - k * 0.5)) * s, -top * k * s, (1.6 + r() * 2.4) * s, 1.2 * s); }
        };
        trunk(-3, -9, 62, 3); trunk(3, 8, 70, 3.4);
        for (const [x, y, R, c] of [[-16, 46, 11, c1], [15, 48, 12, c1], [-4, 54, 13, c1], [-14, 64, 11, c2], [11, 66, 13, c2], [-2, 76, 12, c2], [-8, 82, 8, c3], [8, 80, 8, c3]]) leafBlob(g, x * s, -y * s, R * s, c, seed + x + 40);
        g.fillStyle = c3; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse((r() - 0.5) * 40 * s, (r() - 0.4) * 8 * s, 1.6, 0.9, r() * 3, 0, 7); g.fill(); }
    });
    const rockSpr = (s, seed, base) => simple(60 * s, 50 * s, 30 * s, 40 * s, (g, sh) => {
        sh.push({ x: 4, y: 2, rx: 22 * s, ry: 8 * s, a: 0.8 });
        const f = (pts, col) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * s, y * s) : g.moveTo(x * s, y * s))); g.closePath(); g.fillStyle = col; g.fill(); }, j = seed * 2;
        f([[-22, 0], [-21, -13], [-9, -25 - j], [5, -28 - j], [19, -17], [22, -4], [14, 3], [-10, 4]], base);
        f([[-21, -13], [-9, -25 - j], [5, -28 - j], [0, -15], [-12, -9]], shade(base, 1.2)); f([[5, -28 - j], [19, -17], [22, -4], [14, 3], [6, -6], [0, -15]], shade(base, 0.68)); f([[-12, -9], [0, -15], [6, -6], [14, 3], [-10, 4]], shade(base, 0.86));
        g.fillStyle = '#c0a24a'; const r = rng(seed); for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse((-14 + r() * 16) * s, (-20 + r() * 12) * s, (1 + r() * 1.8) * s, (0.8 + r()) * s, 0, 0, 7); g.fill(); }
        g.fillStyle = '#7c8440'; g.beginPath(); g.ellipse(-15 * s, 0, 8 * s, 3 * s, 0, 0, 7); g.fill();
    });
    // a standing stone with the kingdom's flame cut into it
    const menhir = (seed) => simple(50, 74, 25, 62, (g, sh) => {
        sh.push({ x: 4, y: 2, rx: 15, ry: 6, a: 0.8 });
        const w = 9 + seed; g.fillStyle = '#85878a'; g.beginPath(); g.moveTo(-w, 2); g.lineTo(-w + 1, -34); g.lineTo(-w * 0.3, -48 - seed * 2); g.lineTo(w * 0.7, -44); g.lineTo(w, -26); g.lineTo(w - 1, 2); g.closePath(); g.fill();
        g.fillStyle = '#55575f'; g.beginPath(); g.moveTo(w * 0.7, -44); g.lineTo(w, -26); g.lineTo(w - 1, 2); g.lineTo(w * 0.4, 3); g.lineTo(w * 0.35, -36); g.closePath(); g.fill();
        g.strokeStyle = '#46484f'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-4, -14); g.quadraticCurveTo(-9, -22, -2, -32); g.quadraticCurveTo(-1, -26, 2, -24); g.quadraticCurveTo(4, -17, -1, -14); g.stroke();
        g.fillStyle = '#7c8440'; g.beginPath(); g.ellipse(-3, 1, w + 1, 3.4, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-w + 1, -34); g.lineTo(-w * 0.3, -48 - seed * 2); g.lineTo(0, -45); g.lineTo(-5, -38); g.closePath(); g.fill();
    });
    // heather in bloom, or a tussock of pale grass
    const heather = (c, seed) => simple(60, 40, 30, 30, (g, sh) => {
        sh.push({ x: 3, y: 2, rx: 19, ry: 6, a: 0.55 }); const r = rng(seed);
        g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const u = (r() - 0.5) * 2, x = u * 17, h = (1 - u * u) * 15 + 4; g.strokeStyle = r() < 0.4 ? '#5c6336' : '#6f7640'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x * 0.7, 1 + r() * 3); g.lineTo(x, -h); g.stroke(); g.strokeStyle = shade(c, 0.8 + r() * 0.5); g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, -h); g.lineTo(x + (r() - 0.5) * 2, -h - 4 - r() * 3); g.stroke(); }
    });
    const tussock = () => simple(50, 40, 25, 32, (g, sh) => {
        sh.push({ x: 2, y: 1, rx: 14, ry: 5, a: 0.5 }); const r = rng(12); g.lineCap = 'round';
        for (let i = 0; i < 34; i++) { const u = (r() - 0.5) * 2; g.strokeStyle = shade('#c2b06a', 0.7 + r() * 0.5); g.lineWidth = 1.3; g.beginPath(); g.moveTo(u * 6, 1 + r() * 2); g.quadraticCurveTo(u * 10, -14, u * 19, -12 - (1 - Math.abs(u)) * 14 + r() * 4); g.stroke(); }
    });
    const stumpSpr = () => simple(40, 30, 20, 22, (g, sh) => {
        sh.push({ x: 2, y: 1, rx: 14, ry: 5, a: 0.6 });
        g.fillStyle = '#6a4d38'; g.beginPath(); g.moveTo(-10, 2); g.lineTo(-7, -9); g.lineTo(7, -9); g.lineTo(11, 2); g.lineTo(3, 0); g.closePath(); g.fill();
        g.fillStyle = '#d8b583'; g.beginPath(); g.ellipse(0, -9, 7, 3, 0, 0, 7); g.fill(); g.strokeStyle = '#8a6a44'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(0, -9, 3.6, 1.5, 0, 0, 7); g.stroke();
        g.fillStyle = '#d9822f'; for (const [x, y] of [[-8, -4], [-10, -1.4], [-6.6, -1]]) { g.beginPath(); g.ellipse(x, y, 2.4, 1.2, 0, Math.PI, 0); g.fill(); }
    });
    // a peat tarn: dark water, a stony edge, reeds
    const lakeSpr = (rx, ry) => simple(rx * 2 + 40, ry * 2 + 50, rx + 20, ry + 20, (g) => {
        const r = rng(rx), rim = (k, dy) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, w = 1 + Math.sin(a * 3 + rx) * 0.05 + Math.sin(a * 5) * 0.03; g.lineTo(Math.cos(a) * (rx + k) * w, Math.sin(a) * (ry + k * 0.6) * w + dy); } g.closePath(); };
        g.fillStyle = '#6f6440'; rim(11, 5); g.fill(); g.fillStyle = '#93885c'; rim(9, 2); g.fill(); g.fillStyle = '#25424a'; rim(1, 0); g.fill(); g.fillStyle = '#35606a'; rim(-9, 2); g.fill(); g.fillStyle = '#457680'; rim(-26, 5); g.fill();
        g.strokeStyle = 'rgba(224,240,232,0.4)'; g.lineWidth = 1.2; rim(-2, 0); g.stroke();
        for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, x = Math.cos(a) * (rx + 5), y = Math.sin(a) * (ry + 3) + 2, R = 2 + r() * 4; g.fillStyle = 'rgba(20,20,30,0.35)'; g.beginPath(); g.ellipse(x + 1, y + 1.4, R, R * 0.6, 0, 0, 7); g.fill(); g.fillStyle = shade('#8b8d8e', 0.8 + r() * 0.35); g.beginPath(); g.ellipse(x, y, R, R * 0.62, 0, 0, 7); g.fill(); }
        for (let i = 0; i < 11; i++) { const a = r() * Math.PI * 2, x = Math.cos(a) * (rx - 2), y = Math.sin(a) * (ry - 1); g.lineWidth = 1.3; for (let k = 0; k < 4; k++) { g.strokeStyle = k % 2 ? '#8f8f4a' : '#6c7338'; g.beginPath(); g.moveTo(x + k * 2.2, y + 2); g.lineTo(x + k * 2.6 - 1, y - 9 - (k % 3) * 3); g.stroke(); } g.fillStyle = '#6b452a'; g.fillRect(x + 1.4, y - 14, 2, 5); }
    }, 'rgba(30,34,24,0.45)');

    // ---------- build ----------
    world.build = () => {
        const gw = CFG.gridW, gh = CFG.gridH, tw = CFG.tileW, th = CFG.tileH;
        const btw = tw * TD, bth = th * TD;                 // the width of one building-sized block
        const cliff = 36;
        const N = iso(0, 0), E = iso(gw, 0), S = iso(gw, gh), W = iso(0, gh);
        // island bake
        const pad = 60;
        const minX = W.x - pad, maxX = E.x + pad, minY = N.y - pad, maxY = S.y + cliff + pad;
        const cv = mk((maxX - minX) * G, (maxY - minY) * G), g = cv.getContext('2d');
        g.scale(G, G); g.translate(-minX, -minY);
        const poly = (p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.closePath(); };
        // soft shadow of the plateau on the meadow
        g.save(); g.shadowColor = 'rgba(22,16,20,0.55)'; g.shadowBlur = 26 * G; g.shadowOffsetY = 10 * G; g.fillStyle = '#000';
        poly([W, S, { x: S.x, y: S.y + cliff }, { x: W.x, y: W.y + cliff }]); g.fill();
        poly([S, E, { x: E.x, y: E.y + cliff }, { x: S.x, y: S.y + cliff }]); g.fill();
        g.restore();
        // rock walls (the two faces we can see)
        const cx = 0, cy = (N.y + S.y) / 2, fw = gw * tw / 2, fh = gh * th / 2;
        box(g, { x: cx, y: cy, fw, fh, h: cliff, lift: -cliff, L: cliffTex(false), R: cliffTex(true) });
        // grass top
        poly([N, E, S, W]);
        g.fillStyle = patternIso(g, grassTex('island', 31, '#7e8440', '#a5a558', 1300), 8);
        g.fill();
        g.save(); poly([N, E, S, W]); g.clip();
        // drifts of bracken, heather and dry grass
        const rn = rng(1234), drift = ['rgba(98,104,46,0.5)', 'rgba(186,176,98,0.42)', 'rgba(126,92,104,0.34)', 'rgba(154,112,58,0.3)'];
        for (let i = 0; i < 64; i++) {
            const c = iso(rn() * gw, rn() * gh), R = 26 + rn() * 70, a0 = rn() * 6; g.fillStyle = drift[Math.floor(rn() * rn() * 4)];
            g.beginPath(); for (let j = 0; j <= 26; j++) { const a = j / 26 * Math.PI * 2, w = R * (0.72 + 0.2 * Math.sin(a * 3 + a0) + 0.12 * Math.sin(a * 7 + a0 * 2)); g.lineTo(c.x + Math.cos(a) * w, c.y + Math.sin(a) * w * th / tw); } g.closePath(); g.fill();
        }
        // winding dirt roads out from the middle
        const roads = [
            [[12, 12], [10, 15], [8, 19], [6, 24.5]],
            [[12, 12], [15, 11], [19, 8], [24.5, 6]],
            [[12, 12], [14, 15], [18, 17], [24.5, 18]],
            [[12, 12], [9, 10], [6, 6], [1, -0.5]],
        ].map(rd => rd.map(([a, b]) => [a * TD, b * TD]));
        const dirt = patternIso(g, dirtTex(), 4);
        const road = (w, style, off) => {
            g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = style;
            for (const rd of roads) {
                const p = rd.map(([a, b]) => iso(a, b));
                g.beginPath(); g.moveTo(p[0].x, p[0].y + off);
                g.bezierCurveTo(p[1].x, p[1].y + off, p[2].x, p[2].y + off, p[3].x, p[3].y + off); g.stroke();
            }
        };
        road(29, 'rgba(74,62,34,0.45)', 1.2);
        road(24, dirt, 0);
        road(13, 'rgba(70,52,36,0.28)', 0); road(8, dirt, 0);          // two wheel ruts
        // flagstone plaza around the Town Hall
        g.beginPath(); { const c = iso(12 * TD, 12 * TD); g.ellipse(c.x, c.y, btw * 1.25, bth * 1.25, 0, 0, 7); }
        g.fillStyle = 'rgba(74,62,34,0.45)'; g.fill();
        g.beginPath(); { const c = iso(12 * TD, 12 * TD); g.ellipse(c.x, c.y, btw * 1.15, bth * 1.15, 0, 0, 7); }
        g.fillStyle = patternIso(g, T.stone(128, 128, '#a49b86', { rows: 9, aspect: 1.1, seed: 19 }), 5); g.fill();
        g.strokeStyle = 'rgba(40,30,20,0.4)'; g.lineWidth = 1.2; g.stroke();
        // scattered detail: heather sprigs, stones, dry tufts, birch leaves
        const rd = rng(777);
        for (let i = 0; i < 1300; i++) {
            const c = iso(rd() * gw, rd() * gh), k = rd();
            if (k < 0.24) { for (let b = -1; b <= 1; b++) { g.strokeStyle = '#6f7640'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(c.x + b, c.y); g.lineTo(c.x + b * 2, c.y - 4); g.stroke(); g.fillStyle = b ? '#a0708e' : '#b98aa2'; g.fillRect(c.x + b * 2 - 0.8, c.y - 6.4, 1.6, 2.8); } }
            else if (k < 0.38) { const R = 1.6 + rd() * 1.8; g.fillStyle = 'rgba(30,20,30,0.28)'; g.beginPath(); g.ellipse(c.x + 0.7, c.y + 0.9, R + 0.4, R * 0.6, 0, 0, 7); g.fill(); g.fillStyle = shade('#96979a', 0.85 + rd() * 0.3); g.beginPath(); g.ellipse(c.x, c.y, R, R * 0.62, 0, 0, 7); g.fill(); }
            else if (k < 0.9) { g.strokeStyle = shade(rd() < 0.5 ? '#8f9348' : '#c0ae66', 0.8 + rd() * 0.35); g.lineWidth = 1; for (let b = -1; b <= 1; b++) { g.beginPath(); g.moveTo(c.x + b * 1.2, c.y); g.lineTo(c.x + b * 2.6, c.y - 4 - rd() * 4); g.stroke(); } }
            else { g.fillStyle = rd() < 0.5 ? '#d8a238' : '#bb6a34'; g.beginPath(); g.ellipse(c.x, c.y, 1.7, 0.9, rd() * 3, 0, 7); g.fill(); }
        }
        g.restore();
        // rim: darker edge line with a bright lip so the plateau reads as raised
        poly([N, E, S, W]);
        g.strokeStyle = 'rgba(50,48,26,0.7)'; g.lineWidth = 3; g.stroke();
        g.strokeStyle = 'rgba(226,216,146,0.6)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(W.x, W.y + 0.5); g.lineTo(S.x, S.y + 0.5); g.lineTo(E.x, E.y + 0.5); g.stroke();
        world.island = { canvas: cv, minX, minY };

        // outskirts pattern
        world.meadow = grassTex('meadow', 61, '#5f6436', '#817d48', 1100);
        world.meadowTilt = null;

        // scenery list
        world.sprites = {
            pines: [pine(0.9, 1, '#3a5a48', '#466a52'), pine(1.15, 2, '#37564a', '#426450'), pine(1.4, 3, '#334f45', '#3f5f4e'), pine(1.0, 4, '#43634a', '#50745a')],
            birches: [birch(0.9, '#b5822e', '#d3a23c', '#ecc862', 5), birch(1.15, '#a8772c', '#c99638', '#e5bd58', 6), birch(1.0, '#9c4e28', '#bd6a30', '#dc9446', 7), birch(1.2, '#7f8538', '#a3a344', '#c9c062', 8)],
            rocks: [rockSpr(0.8, 1, '#8b8c8e'), rockSpr(1.1, 2, '#7f8188'), rockSpr(1.5, 3, '#8d8b88')],
            menhirs: [menhir(0), menhir(2), menhir(4)],
            low: [heather('#a87a96', 1), heather('#96688a', 2), tussock()],
            stump: stumpSpr(),
            lakes: [lakeSpr(130, 60), lakeSpr(92, 46)],
        };
        const fb = makeFbm(222, 3, 4);
        const items = [];
        const m = 26 * TD;
        for (let i = 0; i < 1900 && items.length < 720; i++) {
            const tx = -m + hash2(i, 5) * (gw + 2 * m), ty = -m + hash2(i, 9) * (gh + 2 * m);
            if (tx > -2.5 * TD && tx < gw + 2.5 * TD && ty > -2.5 * TD && ty < gh + 2.5 * TD) continue;
            const dens = fb((tx + m) / (gw + 2 * m), (ty + m) / (gh + 2 * m));
            const k = hash2(i, 13);
            let spr;
            if (dens > 0.5 && k < 0.8) spr = k < 0.45 ? world.sprites.pines[i % 4] : world.sprites.birches[i % 4];
            else if (k < 0.015) spr = world.sprites.menhirs[i % 3];
            else if (k < 0.1) spr = world.sprites.rocks[i % 3];
            else if (k < 0.3) spr = world.sprites.low[i % 3];
            else if (k < 0.34) spr = world.sprites.stump;
            else if (dens > 0.38 && k < 0.5) spr = world.sprites.pines[i % 4];
            else continue;
            const p = iso(tx, ty);
            items.push({ spr, x: p.x, y: p.y, depth: tx + ty, flip: hash2(i, 3) < 0.5 });
        }
        // two tarns
        const l1 = iso(gw + 12 * TD, -6 * TD), l2 = iso(-10 * TD, gh + 9 * TD);
        items.push({ spr: world.sprites.lakes[0], x: l1.x, y: l1.y, depth: gw + 6 * TD - 40 * TD, lake: true, shadowless: true });
        items.push({ spr: world.sprites.lakes[1], x: l2.x, y: l2.y, depth: gh - TD - 40 * TD, lake: true, shadowless: true });
        items.sort((a, b) => a.depth - b.depth);
        world.scenery = items;
        world.ready = true;
        A.worldDirty = false;
    };

    // Meadow behind everything: an endless iso-projected pattern fill. Called with the
    // world transform already applied; vx0..vy1 is the visible world rectangle.
    world.drawMeadow = (g, vx0, vy0, vx1, vy1) => {
        if (!world.meadowPat || world.meadowPatFor !== CFG.tileW + '|' + CFG.tileH) {
            world.meadowPat = patternIso(g, world.meadow, 8);
            world.meadowPatFor = CFG.tileW + '|' + CFG.tileH;
        }
        g.fillStyle = world.meadowPat;
        g.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
    };
    world.drawIsland = (g) => {
        const I = world.island;
        g.drawImage(I.canvas, I.minX, I.minY, I.canvas.width / G, I.canvas.height / G);
    };
    // Scenery index range visible in a world rectangle
    world.sceneryIn = (vx0, vy0, vx1, vy1, out) => {
        out.length = 0;
        for (const it of world.scenery) {
            if (it.x < vx0 - 160 || it.x > vx1 + 160 || it.y < vy0 - 60 || it.y > vy1 + 260) continue;
            out.push(it);
        }
        return out;
    };
    world.drawSceneryItem = (g, it, t) => {
        const sp = it.spr;
        if (it.flip) {
            g.save(); g.translate(it.x, it.y); g.scale(-1, 1);
            A.drawSprite(g, sp, 0, 0, 1, !it.shadowless);
            g.restore();
        } else A.drawSprite(g, sp, it.x, it.y, 1, !it.shadowless);
        if (it.lake) {      // drifting highlights on the water
            g.save(); g.globalAlpha = 0.34; g.strokeStyle = '#e6f2ea'; g.lineWidth = 1.1; g.lineCap = 'round';
            const rx = sp.w / 2 - 28, ry = sp.h / 2 - 28;
            for (let i = 0; i < 5; i++) {
                const ph = t * 0.4 + i * 1.7;
                const x = it.x + Math.sin(ph) * rx * 0.55, y = it.y + Math.cos(ph * 0.8 + i) * ry * 0.5;
                g.beginPath(); g.moveTo(x - 9, y); g.quadraticCurveTo(x, y - 2.4, x + 9, y); g.stroke();
            }
            g.restore();
        }
    };

    // Big soft cloud shadows crossing the land
    const cloudSpr = () => A.cached('cloud', () => {
        const c = mk(256, 128), g = c.getContext('2d');
        for (let i = 0; i < 9; i++) {
            const x = 50 + i * 20, y = 64 + Math.sin(i * 1.7) * 18, r = 34 + (i % 3) * 8;
            const gr = g.createRadialGradient(x, y, 0, x, y, r);
            gr.addColorStop(0, 'rgba(10,20,40,0.5)'); gr.addColorStop(1, 'rgba(10,20,40,0)');
            g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        return c;
    });
    world.drawClouds = (g, t, cam, vw, vh, strength) => {
        if (strength <= 0) return;
        const spr = cloudSpr();
        g.save(); g.globalAlpha = 0.20 * strength;
        for (let i = 0; i < 6; i++) {
            const sp = 14 + i * 3;
            const x = ((t * sp + i * 1100) % 4600) - 1800 + i * 90;
            const y = -500 + i * 330 + Math.sin(t * 0.05 + i) * 80;
            const w = 900 + (i % 3) * 300;
            g.drawImage(spr, x, y, w, w * 0.5);
        }
        g.restore();
    };

    A.world = world;
    A.iso = iso;
})(window.KOE = window.KOE || {});
