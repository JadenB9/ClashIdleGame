/* ============================================================
   Building kit: materials, and the parts every painter is made of
   (walls, gables, towers, beams, windows, barrels, carts).

   A painter asks for a site: K.art.site(g, geo). On a site, places are
   given as (u, v, z). u runs down-right and v runs down-left, both
   -1..1 across the footprint, and z is the height above the ground.
   ============================================================ */
(function (K) {
    'use strict';
    const A = K.art;
    const { cached, mk, rng, rrect, EDGE } = A;
    const { shade, mixColor: mix } = K.util;
    const TAU = Math.PI * 2;

    // The four ages of a building: logs and thatch, field stone and shingle,
    // dressed slate and copper, basalt and brass with live embers in the joints.
    const AGE = [
        { wall: '#ab7d4c', roof: '#cda85e', trim: '#5e3e23', stone: '#9d9380', metal: '#79736b', plaster: '#d9c193', cloth: '#b5512e', glow: '#ffb657' },
        { wall: '#c6b794', roof: '#7f8c49', trim: '#6b4628', stone: '#b5a98f', metal: '#8b9199', plaster: '#ecdcb8', cloth: '#2f6f73', glow: '#ffc35e' },
        { wall: '#9ba7b5', roof: '#3f9085', trim: '#c47b42', stone: '#8c98a8', metal: '#c47b42', plaster: '#dfe3e2', cloth: '#a43c2e', glow: '#ffcf74' },
        { wall: '#6e6479', roof: '#aa432d', trim: '#e2ad4c', stone: '#5b5267', metal: '#e2ad4c', plaster: '#8b7f95', cloth: '#d9732b', glow: '#ff9140' },
    ];

    // ---------- materials (each is a small canvas, drawn once) ----------
    const speck = (g, w, h, r, n, a) => {
        for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${a * r()})` : `rgba(255,255,255,${a * r()})`; g.fillRect(r() * w, r() * h, 1.4, 1.4); }
    };
    const M = {};
    // stacked logs, seen from the side
    M.logs = (base, rows = 4, seed = 1) => cached(`k-logs|${base}|${rows}|${seed}`, () => {
        const w = 120, h = 72, c = mk(w, h), g = c.getContext('2d'), r = rng(seed), rh = h / rows;
        for (let j = 0; j < rows; j++) {
            const f = 0.92 + r() * 0.16, gr = g.createLinearGradient(0, j * rh, 0, (j + 1) * rh);
            gr.addColorStop(0, shade(base, f * 1.12)); gr.addColorStop(0.55, shade(base, f * 0.96)); gr.addColorStop(1, shade(base, f * 0.6));
            g.fillStyle = gr; g.fillRect(0, j * rh, w, rh + 1);
            g.strokeStyle = 'rgba(50,26,8,0.25)'; g.lineWidth = 1.2;
            for (let i = 0; i < 3; i++) { const x = r() * w, y = j * rh + rh * (0.25 + r() * 0.5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14 + r() * 22, y + r() * 2); g.stroke(); }
        }
        speck(g, w, h, r, 120, 0.1);
        return c;
    });
    M.boards = (base, n = 7, seed = 2) => cached(`k-boards|${base}|${n}|${seed}`, () => {
        const w = 112, h = 72, c = mk(w, h), g = c.getContext('2d'), r = rng(seed), bw = w / n;
        for (let i = 0; i < n; i++) {
            g.fillStyle = shade(base, 0.86 + r() * 0.26); g.fillRect(i * bw, 0, bw + 1, h);
            g.fillStyle = 'rgba(30,14,4,0.42)'; g.fillRect(i * bw, 0, 1.8, h);
            g.fillStyle = 'rgba(255,235,200,0.14)'; g.fillRect(i * bw + 2, 0, 1.6, h);
        }
        speck(g, w, h, r, 90, 0.1);
        return c;
    });
    // rounded field stones bedded in mortar
    M.field = (base, seed = 3) => cached(`k-field|${base}|${seed}`, () => {
        const w = 120, h = 72, c = mk(w, h), g = c.getContext('2d'), r = rng(seed);
        g.fillStyle = shade(base, 0.66); g.fillRect(0, 0, w, h);
        const rows = 4, rh = h / rows;
        for (let j = 0; j < rows; j++) {
            let x = -r() * 14;
            while (x < w) {
                const bw = 14 + r() * 15, y = j * rh + (r() - 0.5) * 2;
                g.fillStyle = shade(mix(base, r() < 0.3 ? '#8a7a66' : base, 0.35), 0.9 + r() * 0.26);
                rrect(g, x + 1.2, y + 1.2, bw - 2.4, rh - 2.4, 6); g.fill();
                g.fillStyle = 'rgba(255,250,230,0.22)'; rrect(g, x + 3, y + 2.4, bw - 7, 3, 1.5); g.fill();
                x += bw;
            }
        }
        speck(g, w, h, r, 140, 0.1);
        return c;
    });
    // squared blocks
    M.ashlar = (base, rows = 4, seed = 4) => cached(`k-ashlar|${base}|${rows}|${seed}`, () => {
        const w = 120, h = 72, c = mk(w, h), g = c.getContext('2d'), r = rng(seed), rh = h / rows;
        g.fillStyle = shade(base, 0.68); g.fillRect(0, 0, w, h);
        for (let j = 0; j < rows; j++) {
            let x = -(j % 2) * 13 - r() * 4;
            while (x < w) {
                const bw = 24 + r() * 8;
                g.fillStyle = shade(base, 0.93 + r() * 0.15); g.fillRect(x + 0.9, j * rh + 0.9, bw - 1.8, rh - 1.8);
                g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(x + 1.6, j * rh + 1.4, bw - 3.2, 1.8);
                x += bw;
            }
        }
        speck(g, w, h, r, 120, 0.08);
        return c;
    });
    // columns of basalt; with embers = true the joints glow
    M.basalt = (base, embers = false, seed = 5) => cached(`k-basalt|${base}|${embers}|${seed}`, () => {
        const w = 120, h = 72, c = mk(w, h), g = c.getContext('2d'), r = rng(seed);
        g.fillStyle = shade(base, 0.55); g.fillRect(0, 0, w, h);
        for (let i = 0; i < 8; i++) {
            let y = -r() * 20;
            const x = i * 15;
            while (y < h) {
                const bh = 20 + r() * 18, f = 0.88 + r() * 0.26;
                const gr = g.createLinearGradient(x, 0, x + 15, 0);
                gr.addColorStop(0, shade(base, f * 1.18)); gr.addColorStop(0.35, shade(base, f)); gr.addColorStop(1, shade(base, f * 0.74));
                g.fillStyle = gr; g.fillRect(x + 1, y + 1, 13, bh - 2);
                g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x + 1, y + 1, 13, 1.8);
                y += bh;
            }
        }
        if (embers) {
            g.lineCap = 'round'; g.lineJoin = 'round';
            const seams = [[15, 72, 15, 44, 30, 44, 30, 26], [75, 72, 75, 52, 90, 52, 90, 34], [45, 72, 45, 58]];
            for (const [col, lw] of [['rgba(255,96,24,0.55)', 6], ['#ff7a24', 3], ['#ffd27a', 1.2]]) {
                g.strokeStyle = col; g.lineWidth = lw;
                for (const s of seams) { g.beginPath(); g.moveTo(s[0], s[1]); for (let i = 2; i < s.length; i += 2) g.lineTo(s[i], s[i + 1]); g.stroke(); }
            }
        }
        return c;
    });
    M.plaster = (base, seed = 6) => cached(`k-plaster|${base}|${seed}`, () => {
        const w = 120, h = 72, c = mk(w, h), g = c.getContext('2d'), r = rng(seed);
        g.fillStyle = base; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(110,80,40,${0.04 + r() * 0.06})`; g.beginPath(); g.ellipse(r() * w, r() * h, 8 + r() * 16, 4 + r() * 7, 0, 0, 7); g.fill(); }
        return c;
    });
    // roof coverings: the bottom of the canvas is the eave
    M.thatch = (base, seed = 7) => cached(`k-thatch|${base}|${seed}`, () => {
        const w = 120, h = 72, c = mk(w, h), g = c.getContext('2d'), r = rng(seed);
        g.fillStyle = shade(base, 0.72); g.fillRect(0, 0, w, h);
        for (let j = 0; j < 4; j++) {
            const y = j * 18;
            g.fillStyle = shade(base, 0.98); g.fillRect(0, y, w, 15);
            for (let x = 0; x < w; x += 3) {
                g.strokeStyle = shade(base, 0.72 + r() * 0.62); g.lineWidth = 1.8;
                g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y + 14 + r() * 5); g.stroke();
            }
            g.fillStyle = 'rgba(60,34,8,0.28)'; g.fillRect(0, y + 16, w, 2.4);
        }
        return c;
    });
    M.slates = (base, seed = 8, rows = 6) => cached(`k-slates|${base}|${seed}|${rows}`, () => {
        const w = 120, h = 72, c = mk(w, h), g = c.getContext('2d'), r = rng(seed), rh = h / rows;
        g.fillStyle = shade(base, 0.5); g.fillRect(0, 0, w, h);
        for (let j = 0; j < rows; j++) for (let x = -(j % 2) * 7; x < w; x += 14) {
            const f = 0.86 + r() * 0.3, gr = g.createLinearGradient(0, j * rh, 0, (j + 1) * rh);
            gr.addColorStop(0, shade(base, f * 0.82)); gr.addColorStop(1, shade(base, f * 1.1));
            g.fillStyle = gr; g.fillRect(x + 0.7, j * rh, 12.6, rh - 1.6 + r() * 1.6);
        }
        return c;
    });
    const wallMat = (age, side) => {
        const s = side === 'R' ? 20 : 0, w = AGE[age].wall;
        return age === 0 ? M.logs(w, 4, 1 + s) : age === 1 ? M.field(w, 3 + s) : age === 2 ? M.ashlar(w, 4, 4 + s) : M.basalt(w, false, 5 + s);
    };
    const roofMat = (age, side) => (age === 0 ? M.thatch(AGE[0].roof, side === 'R' ? 17 : 7) : M.slates(AGE[age].roof, side === 'R' ? 18 : 8));

    // ---------- things drawn flat on a wall. x and y in world units, y down from the top of the wall ----------
    const win = (c, x, y, w, h, o = {}) => {
        const lit = o.lit !== false;
        c.fillStyle = o.frame || '#3c2818'; c.fillRect(x - w / 2 - 0.9, y - 0.9, w + 1.8, h + 1.8);
        const gr = c.createLinearGradient(0, y, 0, y + h);
        gr.addColorStop(0, lit ? '#ffe39a' : '#5d7891'); gr.addColorStop(1, lit ? '#f0a03c' : '#2a3a4c');
        c.fillStyle = gr; c.fillRect(x - w / 2, y, w, h);
        c.fillStyle = o.frame || '#3c2818'; c.fillRect(x - 0.35, y, 0.7, h); c.fillRect(x - w / 2, y + h * 0.48, w, 0.7);
        if (o.shutter) { c.fillStyle = o.shutter; c.fillRect(x - w / 2 - 2.9, y - 0.4, 2, h + 0.8); c.fillRect(x + w / 2 + 0.9, y - 0.4, 2, h + 0.8); }
    };
    const archShape = (c, x, yb, w, h) => {
        const r = w / 2;
        c.beginPath(); c.moveTo(x - r, yb); c.lineTo(x - r, yb - h + r); c.arc(x, yb - h + r, r, Math.PI, 0); c.lineTo(x + r, yb); c.closePath();
    };
    const arch = (c, x, yb, w, h, fill, frame, fw = 1.6) => {
        c.fillStyle = frame; archShape(c, x, yb, w + fw * 2, h + fw); c.fill();
        c.fillStyle = fill; archShape(c, x, yb, w, h); c.fill();
    };
    const door = (c, x, yb, w, h, o = {}) => {
        arch(c, x, yb, w, h, o.wood || '#7a4d29', o.frame || '#4a3220', o.fw == null ? 1.3 : o.fw);
        c.save(); archShape(c, x, yb, w, h); c.clip();
        c.fillStyle = 'rgba(30,12,2,0.4)'; for (let i = 1; i < 4; i++) c.fillRect(x - w / 2 + i * w / 4, yb - h, 0.5, h);
        c.fillStyle = o.iron || '#33302f'; c.fillRect(x - w / 2, yb - h * 0.66, w, 0.9); c.fillRect(x - w / 2, yb - h * 0.24, w, 0.9);
        c.restore();
        c.fillStyle = o.knob || '#e2ad4c'; c.beginPath(); c.arc(x + w * 0.24, yb - h * 0.42, 0.7, 0, 7); c.fill();
    };

    // ---------- the site ----------
    const site = (g, geo) => {
        const { fw, fh, hk } = geo, age = Math.min(3, (geo.tier || 1) - 1), C = AGE[age];
        const p = (u, v, z = 0) => ({ x: (u - v) * fw / 2, y: (u + v) * fh / 2 - z * hk });
        const s = { g, geo, fw, fh, hk, age, C, p, M, H: (n) => n * hk, tier: geo.tier || 1 };

        const path = (pts) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.closePath(); };
        // a flat shape: colour or material. pts run bottom-left, bottom-right, top-right, top-left for materials
        const face = (pts, mat, dark = 0, o = {}) => {
            g.save(); path(pts); g.clip();
            const xs = pts.map(q => q.x), ys = pts.map(q => q.y);
            const x0 = Math.min(...xs) - 1, y0 = Math.min(...ys) - 1, w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1;
            if (typeof mat === 'string') { g.fillStyle = mat; g.fillRect(x0, y0, w, h); }
            else {
                const bl = pts[0], br = pts[1], tl = pts[3] || { x: pts[2].x - (br.x - bl.x) / 2, y: pts[2].y - (br.y - bl.y) / 2 };
                g.save();
                g.transform((br.x - bl.x) / mat.width, (br.y - bl.y) / mat.width, (bl.x - tl.x) / mat.height, (bl.y - tl.y) / mat.height, tl.x, tl.y);
                g.drawImage(mat, 0, 0); g.restore();
            }
            if (dark > 0) { g.fillStyle = `rgba(22,10,44,${dark})`; g.fillRect(x0, y0, w, h); }
            else if (dark < 0) { g.fillStyle = `rgba(255,238,196,${-dark})`; g.fillRect(x0, y0, w, h); }
            if (o.ao !== false && pts.length === 4) {
                const gr = g.createLinearGradient(0, y0 + h, 0, y0 + h - Math.min(h, 14));
                gr.addColorStop(0, 'rgba(20,8,24,0.3)'); gr.addColorStop(1, 'rgba(20,8,24,0)');
                g.fillStyle = gr; g.fillRect(x0, y0, w, h);
            }
            g.restore();
            g.strokeStyle = o.line || EDGE; g.lineWidth = o.lw || 0.8; g.lineJoin = 'round'; path(pts); g.stroke();
        };
        s.path = path; s.face = face;

        // ground patch: trodden earth, flagstones, paving, then basalt with a brass edge
        s.yard = (k = 0.97) => {
            const r = rng(40 + age);
            if (age === 0) {
                g.beginPath();
                for (let i = 0; i <= 40; i++) {
                    const a = i / 40 * TAU, m = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
                    const q = p(Math.cos(a) / m * k * (0.93 + r() * 0.09), Math.sin(a) / m * k * (0.93 + r() * 0.09));
                    if (i) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y);
                }
                g.closePath(); g.fillStyle = '#93744a'; g.fill();
                for (let i = 0; i < 26; i++) { const q = p((r() * 2 - 1) * 0.86, (r() * 2 - 1) * 0.86); g.fillStyle = r() < 0.5 ? 'rgba(70,46,20,0.4)' : 'rgba(214,184,130,0.5)'; g.beginPath(); g.ellipse(q.x, q.y, 1 + r() * 2.6, 0.6 + r() * 1.2, 0, 0, 7); g.fill(); }
                return;
            }
            const col = ['', '#a89c82', '#8e99a6', '#574e62'][age], z = age > 1 ? 2.4 : 0;
            if (z) {
                face([p(-k, k), p(k, k), p(k, k, z), p(-k, k, z)], shade(col, 0.8), 0, { ao: false });
                face([p(k, k), p(k, -k), p(k, -k, z), p(k, k, z)], shade(col, 0.56), 0, { ao: false });
            }
            path([p(-k, k, z), p(k, k, z), p(k, -k, z), p(-k, -k, z)]); g.fillStyle = shade(col, 0.72); g.fill();
            g.save(); g.clip();
            const n = age === 1 ? 5 : 6;
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                const a = -k + (i + 0.5) * 2 * k / n, b = -k + (j + 0.5) * 2 * k / n, e = k / n * (age === 1 ? 0.82 + r() * 0.14 : 0.94);
                path([p(a - e, b + e, z), p(a + e, b + e, z), p(a + e, b - e, z), p(a - e, b - e, z)]); g.fillStyle = shade(col, 0.9 + r() * 0.2); g.fill();
            }
            g.restore();
            if (z) {
                g.strokeStyle = age === 3 ? '#e2ad4c' : shade(col, 1.3); g.lineWidth = age === 3 ? 1.7 : 1.2;
                g.beginPath(); [p(-k, k, z), p(k, k, z), p(k, -k, z)].forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.stroke();
            }
        };

        // box between two corners. mat: { L, R, top }
        s.block = (u0, u1, v0, v1, z, h, mat = {}, o = {}) => {
            const L = mat.L || wallMat(age, 'L'), R = mat.R || (mat.L ? mat.L : wallMat(age, 'R'));
            face([p(u0, v1, z), p(u1, v1, z), p(u1, v1, z + h), p(u0, v1, z + h)], L, -0.05, o);
            face([p(u1, v1, z), p(u1, v0, z), p(u1, v0, z + h), p(u1, v1, z + h)], R, o.dark == null ? 0.32 : o.dark, o);
            if (mat.top !== null) face([p(u0, v1, z + h), p(u1, v1, z + h), p(u1, v0, z + h), p(u0, v0, z + h)], mat.top || shade(C.wall, 1.08), 0, { ao: false });
        };
        // draw on a wall. side L is the wall at v = at from u = a to b; side R is the wall at u = at from v = b (near) to a (far).
        s.on = (side, at, a, b, z, h, fn) => {
            const o = side === 'L' ? p(a, at, z + h) : p(at, b, z + h), e = side === 'L' ? p(b, at, z + h) : p(at, a, z + h);
            const W = Math.abs(b - a) * fw / 2 * 1.12, mx = (e.x - o.x) / W, my = (e.y - o.y) / W;
            g.save(); g.transform(mx, my, 0, hk, o.x, o.y); fn(g, W, h); g.restore();
            return (x, y) => ({ x: o.x + mx * x, y: o.y + my * x + hk * y });
        };
        s.lamp = (q, r = 7, col = C.glow) => geo.light(q.x, q.y, r, col);

        // sticks and posts, with their own dark edge so they read over anything
        s.beam = (a, b, w = 2, col = C.trim) => {
            g.lineCap = 'round';
            g.strokeStyle = 'rgba(30,14,8,0.85)'; g.lineWidth = w + 1.1; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
            g.strokeStyle = col; g.lineWidth = w; g.stroke();
            if (w > 1.6) { g.strokeStyle = 'rgba(255,240,205,0.28)'; g.lineWidth = w * 0.28; g.beginPath(); g.moveTo(a.x - w * 0.22, a.y - w * 0.2); g.lineTo(b.x - w * 0.22, b.y - w * 0.2); g.stroke(); }
        };
        s.post = (u, v, z, h, w = 2.2, col = C.trim) => s.beam(p(u, v, z), p(u, v, z + h), w, col);
        s.rope = (a, b, sag = 0, col = '#d9c79a', w = 0.9) => {
            g.strokeStyle = 'rgba(40,24,10,0.7)'; g.lineWidth = w + 0.7;
            g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + sag, b.x, b.y); g.stroke();
            g.strokeStyle = col; g.lineWidth = w; g.stroke();
        };

        // pitched roof over a box. axis is the direction of the ridge
        s.gable = (u0, u1, v0, v1, z, h, axis = 'u', o = {}) => {
            const ov = o.over == null ? 0.1 : o.over, z0 = z - (o.drop == null ? 1.6 : o.drop);
            const roofL = o.roof || roofMat(age, 'L'), roofR = o.roof || roofMat(age, 'R');
            const wall = o.wall || (age === 0 ? M.boards('#b98a55') : M.plaster(C.plaster)), edge = o.trim || C.trim, tw = o.tw || 1.9;
            if (axis === 'u') {
                const m = (v0 + v1) / 2;
                face([p(u1 + ov, v0 - ov, z0), p(u0 - ov, v0 - ov, z0), p(u0 - ov, m, z + h), p(u1 + ov, m, z + h)], roofR, 0.35, { ao: false });
                face([p(u1, v1, z), p(u1, v0, z), p(u1, m, z + h * 0.97)], wall, 0.32);
                if (o.inGable) s.on('R', u1, v0, v1, z, h, o.inGable);
                face([p(u0 - ov, v1 + ov, z0), p(u1 + ov, v1 + ov, z0), p(u1 + ov, m, z + h), p(u0 - ov, m, z + h)], roofL, -0.04, { ao: false });
                s.beam(p(u1 + ov, v1 + ov, z0), p(u1 + ov, m, z + h), tw, edge); s.beam(p(u1 + ov, m, z + h), p(u1 + ov, v0 - ov, z0), tw, shade(edge, 0.8));
                s.beam(p(u0 - ov, m, z + h), p(u1 + ov, m, z + h), tw, shade(edge, 1.15));
                return p((u0 + u1) / 2, m, z + h);
            }
            const m = (u0 + u1) / 2;
            face([p(u0 - ov, v0 - ov, z0), p(u0 - ov, v1 + ov, z0), p(m, v1 + ov, z + h), p(m, v0 - ov, z + h)], roofL, 0, { ao: false });
            face([p(u0, v1, z), p(u1, v1, z), p(m, v1, z + h * 0.97)], wall, -0.05);
            if (o.inGable) s.on('L', v1, u0, u1, z, h, o.inGable);
            face([p(u1 + ov, v1 + ov, z0), p(u1 + ov, v0 - ov, z0), p(m, v0 - ov, z + h), p(m, v1 + ov, z + h)], roofR, 0.3, { ao: false });
            s.beam(p(u0 - ov, v1 + ov, z0), p(m, v1 + ov, z + h), tw, shade(edge, 1.1)); s.beam(p(m, v1 + ov, z + h), p(u1 + ov, v1 + ov, z0), tw, edge);
            s.beam(p(m, v1 + ov, z + h), p(m, v0 - ov, z + h), tw, shade(edge, 1.15));
            return p(m, (v0 + v1) / 2, z + h);
        };
        // four-sided roof, with an optional flat top (k is how much of the plan is left at the top)
        s.hip = (u0, u1, v0, v1, z, h, o = {}) => {
            const ov = o.over == null ? 0.1 : o.over, k = o.k || 0, mu = (u0 + u1) / 2, mv = (v0 + v1) / 2, du = (u1 - u0) / 2, dv = (v1 - v0) / 2, z0 = z - (o.drop == null ? 1.4 : o.drop);
            const roofL = o.roof || roofMat(age, 'L'), roofR = o.roof || roofMat(age, 'R');
            const b = [p(mu - du - ov, mv + dv + ov, z0), p(mu + du + ov, mv + dv + ov, z0), p(mu + du + ov, mv - dv - ov, z0)];
            const t = [p(mu - du * k, mv + dv * k, z + h), p(mu + du * k, mv + dv * k, z + h), p(mu + du * k, mv - dv * k, z + h)];
            face(k ? [b[0], b[1], t[1], t[0]] : [b[0], b[1], t[1]], roofL, -0.04, { ao: false });
            face(k ? [b[1], b[2], t[2], t[1]] : [b[1], b[2], t[1]], roofR, 0.3, { ao: false });
            const e = o.trim || C.trim, tw = o.tw || 1.5;
            s.beam(b[0], b[1], tw, e); s.beam(b[1], b[2], tw, shade(e, 0.8)); s.beam(b[1], t[1], tw, shade(e, 1.1));
            return p(mu, mv, z + h);
        };
        // barrel roof: a gable with a round section
        s.vault = (u0, u1, v0, v1, z, h, o = {}) => {
            const n = 7, m = (v0 + v1) / 2, r = (v1 - v0) / 2, ov = 0.06, col = o.color || C.roof;
            const pt = (i) => { const a = i / n * Math.PI / 2; return [m + (r + ov) * Math.cos(a), z + h * Math.sin(a)]; };
            const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI; pts.push(p(u1, m + r * Math.cos(a), z + h * Math.sin(a))); }
            path(pts); g.fillStyle = shade(o.end || C.wall, 0.72); g.fill(); g.strokeStyle = EDGE; g.lineWidth = 0.8; g.stroke();
            for (let i = 0; i < n; i++) {
                const [va, za] = pt(i), [vb, zb] = pt(i + 1), k = 0.84 + 0.42 * Math.sin((i + 0.5) / n * Math.PI / 1.6);
                face([p(u0 - ov, va, za), p(u1 + ov, va, za), p(u1 + ov, vb, zb), p(u0 - ov, vb, zb)], shade(col, k), 0, { ao: false, line: 'rgba(30,12,8,0.28)', lw: 0.6 });
            }
            for (const u of [u0, (u0 + u1) / 2, u1 + ov]) {
                g.strokeStyle = o.rib || C.trim; g.lineWidth = 1.7; g.beginPath();
                for (let i = 0; i <= n; i++) { const [va, za] = pt(i), q = p(u, va, za + 0.6); if (i) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); }
                g.stroke();
            }
        };

        // smooth round drum (metal, glass, wood). bands: heights 0..1 with a hoop
        s.drum = (q, r, h, col, o = {}) => {
            const k = fh / fw, hh = h * hk, yt = q.y - hh, r2 = o.r2 == null ? r : o.r2;
            const gr = g.createLinearGradient(q.x - r, 0, q.x + r, 0);
            gr.addColorStop(0, shade(col, 0.86)); gr.addColorStop(0.22, shade(col, 1.28)); gr.addColorStop(0.5, col); gr.addColorStop(1, shade(col, 0.5));
            g.fillStyle = gr; g.strokeStyle = 'rgba(30,14,8,0.8)'; g.lineWidth = 0.9;
            g.beginPath(); g.moveTo(q.x - r2, yt); g.lineTo(q.x - r, q.y); g.ellipse(q.x, q.y, r, r * k, 0, Math.PI, 0, true); g.lineTo(q.x + r2, yt); g.closePath(); g.fill(); g.stroke();
            if (o.staves) {
                g.strokeStyle = 'rgba(40,18,6,0.4)'; g.lineWidth = 0.7;
                for (let i = 1; i < o.staves; i++) { const a = i / o.staves * Math.PI, c = -Math.cos(a), d = Math.sin(a) * k; g.beginPath(); g.moveTo(q.x + c * r, q.y + d * r); g.lineTo(q.x + c * r2, yt + d * r2); g.stroke(); }
            }
            for (const b of o.bands || []) {
                const e = r + (r2 - r) * b;
                g.strokeStyle = 'rgba(30,14,8,0.7)'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(q.x, q.y - hh * b, e, e * k, 0, 0, Math.PI); g.stroke();
                g.strokeStyle = o.band || C.metal; g.lineWidth = 1.6; g.stroke();
            }
            if (o.top !== null) { g.fillStyle = o.top || shade(col, 1.16); g.strokeStyle = 'rgba(30,14,8,0.8)'; g.lineWidth = 0.9; g.beginPath(); g.ellipse(q.x, yt, r2, r2 * k, 0, 0, TAU); g.fill(); g.stroke(); }
            return { x: q.x, y: yt, rx: r2, ry: r2 * k };
        };
        // round tower in the masonry of the current age
        s.tower = (q, r, h, o = {}) => {
            const col = o.color || C.wall, k = fh / fw, ry = r * k, hh = h * hk, yt = q.y - hh, r2 = o.r2 == null ? r : o.r2, ry2 = r2 * k, big = Math.max(r, r2);
            const outline = () => { g.beginPath(); g.moveTo(q.x - r2, yt); g.lineTo(q.x - r, q.y); g.ellipse(q.x, q.y, r, ry, 0, Math.PI, 0, true); g.lineTo(q.x + r2, yt); };
            g.save(); outline(); g.ellipse(q.x, yt, r2, ry2, 0, 0, Math.PI); g.closePath(); g.clip();
            g.fillStyle = shade(col, 0.62); g.fillRect(q.x - big - 1, yt - ry2 - 1, big * 2 + 2, hh + ry + ry2 + 2);
            const rn = rng(o.seed || 9), rows = Math.max(2, Math.round(h / 6)), n = Math.max(4, Math.round(r / 2.4));
            const at = (a, f) => { const c = Math.max(0, Math.min(Math.PI, a)), e = r + (r2 - r) * f; return { x: q.x - Math.cos(c) * e, y: q.y - hh * f + Math.sin(c) * e * k }; };
            for (let j = 0; j < rows; j++) for (let i = -1; i <= n; i++) {
                const a0 = (i + (j % 2) * 0.5) / n * Math.PI, a1 = a0 + Math.PI / n, f0 = j / rows, f1 = (j + 1) / rows, m = (a0 + a1) / 2;
                const light = m < 0.9 ? 1.05 + 0.1 * (m / 0.9) : 1.15 - 0.62 * ((m - 0.9) / 2.24);
                path([at(a0 + 0.03, f0 + 0.02), at(a1 - 0.03, f0 + 0.02), at(a1 - 0.03, f1 - 0.02), at(a0 + 0.03, f1 - 0.02)]);
                g.fillStyle = shade(col, Math.max(0.4, light) * (0.93 + rn() * 0.14)); g.fill();
            }
            const ao = g.createLinearGradient(0, q.y + ry - 12, 0, q.y + ry); ao.addColorStop(0, 'rgba(20,8,24,0)'); ao.addColorStop(1, 'rgba(20,8,24,0.35)');
            g.fillStyle = ao; g.fillRect(q.x - r, q.y + ry - 12, r * 2, 12);
            g.restore();
            g.strokeStyle = EDGE; g.lineWidth = 0.9; outline(); g.stroke();
            if (o.top !== null) { g.fillStyle = o.top || shade(col, 1.12); g.beginPath(); g.ellipse(q.x, yt, r2, ry2, 0, 0, TAU); g.fill(); g.stroke(); }
            return { x: q.x, y: yt, rx: r2, ry: ry2 };
        };
        // round pointed roof; bend leans the tip
        s.cap = (q, r, h, o = {}) => {
            const col = o.color || C.roof, ry = r * fh / fw, tip = { x: q.x + (o.bend || 0), y: q.y - h * hk }, rows = o.rows || 5, mid = q.y - h * hk * (o.flare || 0.42);
            g.beginPath(); g.moveTo(q.x - r, q.y); g.quadraticCurveTo(q.x - r * 0.34, mid, tip.x, tip.y); g.quadraticCurveTo(q.x + r * 0.34, mid, q.x + r, q.y); g.ellipse(q.x, q.y, r, ry, 0, 0, Math.PI); g.closePath();
            const gr = g.createLinearGradient(q.x - r, 0, q.x + r, 0);
            gr.addColorStop(0, shade(col, 0.98)); gr.addColorStop(0.3, shade(col, 1.22)); gr.addColorStop(0.6, shade(col, 0.88)); gr.addColorStop(1, shade(col, 0.5));
            g.fillStyle = gr; g.fill();
            g.save(); g.clip(); g.strokeStyle = 'rgba(30,10,8,0.3)'; g.lineWidth = 0.9;
            for (let j = 1; j < rows; j++) { const f = j / rows, e = f * f * 0.5 + f * 0.5; g.beginPath(); g.ellipse(tip.x + (q.x - tip.x) * f, tip.y + (q.y - tip.y) * f, r * e, ry * e, 0, 0, Math.PI); g.stroke(); }
            g.restore();
            g.strokeStyle = EDGE; g.lineWidth = 0.9; g.stroke();
            g.strokeStyle = 'rgba(30,14,8,0.8)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(q.x, q.y, r, ry, 0, 0, Math.PI); g.stroke();
            g.strokeStyle = o.trim || C.trim; g.lineWidth = 1.4; g.stroke();
            return tip;
        };
        s.ball = (x, y, r, col, line = 'rgba(30,14,8,0.85)') => {
            const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
            gr.addColorStop(0, shade(col, 1.5)); gr.addColorStop(0.5, col); gr.addColorStop(1, shade(col, 0.55));
            g.fillStyle = gr; g.strokeStyle = line; g.lineWidth = 0.9; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke();
        };

        // ---------- furniture ----------
        s.chimney = (u, v, z, h, w = 0.11, o = {}) => {
            const col = o.color || (age === 3 ? C.stone : age === 0 ? '#8d8272' : shade(C.stone, 0.92)), m = age === 3 ? M.basalt(col) : M.field(col, 33), e = w * 1.35;
            s.block(u - w, u + w, v - w, v + w, z, h, { L: m, R: m, top: '#2a2024' }, { ao: false });
            s.block(u - e, u + e, v - e, v + e, z + h, 1.8, { L: shade(col, 1.2), R: shade(col, 1.2), top: '#241a1c' }, { ao: false });
            const q = p(u, v, z + h + 2); if (o.smoke !== false) geo.anchor('smoke', q.x, q.y, {});
            return q;
        };
        s.barrel = (u, v, z = 0, r = 3.4, h = 7.5, col = '#94613a') => s.drum(p(u, v, z), r, h, col, { staves: 5, bands: [0.2, 0.78], band: '#5b5754', top: shade(col, 1.3) });
        s.crate = (u, v, z = 0, w = 0.13, h = 6, col = '#a9773f') => { const m = M.boards(col, 4, 12); s.block(u - w, u + w, v - w, v + w, z, h, { L: m, R: m, top: shade(col, 1.18) }, { ao: false }); };
        s.lantern = (q, r = 2, col = C.glow) => {
            g.fillStyle = '#2b2224'; g.fillRect(q.x - r, q.y - r * 1.5, r * 2, r * 3);
            g.fillStyle = col; g.fillRect(q.x - r * 0.62, q.y - r, r * 1.24, r * 2);
            g.fillStyle = '#fff3c4'; g.fillRect(q.x - r * 0.25, q.y - r * 0.4, r * 0.5, r);
            geo.light(q.x, q.y, 9, col);
        };
        s.coins = (x, y, n = 10, seed = 3, r0 = 2.2, spread = 12) => {
            const r = rng(seed);
            for (let i = 0; i < n; i++) {
                const px = x + (r() - 0.5) * spread, py = y - (1 - Math.abs(px - x) / (spread * 0.6)) * r() * r0 * 3;
                g.fillStyle = r() < 0.4 ? '#ffd964' : '#eeb12f'; g.strokeStyle = 'rgba(96,50,0,0.8)'; g.lineWidth = 0.6;
                g.beginPath(); g.ellipse(px, py, r0, r0 * 0.66, 0, 0, 7); g.fill(); g.stroke();
                g.fillStyle = 'rgba(255,250,214,0.8)'; g.fillRect(px - r0 * 0.5, py - r0 * 0.36, r0 * 0.7, 0.6);
            }
        };
        s.rocks = (list, col) => {
            for (const [u, v, r, seed] of list) {
                const q = p(u, v), rn = rng(seed || 5), pts = [];
                for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI, k = r * (0.84 + rn() * 0.3); pts.push({ x: q.x + Math.cos(a) * k * 1.12, y: q.y + Math.sin(a) * k }); }
                pts.push({ x: q.x + r * 0.7, y: q.y + r * 0.34 }, { x: q.x - r * 0.7, y: q.y + r * 0.34 });
                const gr = g.createLinearGradient(q.x - r, q.y - r, q.x + r, q.y); gr.addColorStop(0, shade(col, 1.25)); gr.addColorStop(0.5, col); gr.addColorStop(1, shade(col, 0.6));
                path(pts); g.fillStyle = gr; g.fill(); g.strokeStyle = EDGE; g.lineWidth = 0.8; g.stroke();
                g.strokeStyle = 'rgba(20,10,20,0.3)'; g.beginPath(); g.moveTo(q.x - r * 0.1, q.y - r * 0.9); g.lineTo(q.x + r * 0.16, q.y - r * 0.3); g.lineTo(q.x - r * 0.2, q.y + r * 0.2); g.stroke();
            }
        };
        // cut crystal standing at q
        s.crystal = (q, w, h, col, lean = 0) => {
            const top = { x: q.x + lean, y: q.y - h * hk }, sh = q.y - h * hk * 0.72, l = lean * 0.72;
            const a = { x: q.x - w, y: q.y }, b = { x: q.x - w + l, y: sh }, c = { x: q.x + w + l, y: sh + w * 0.2 }, d = { x: q.x + w, y: q.y }, m = { x: q.x + w * 0.1 + l, y: sh + w * 0.5 }, n = { x: q.x + w * 0.1, y: q.y + w * 0.4 };
            const cut = (pts, f) => { path(pts); g.fillStyle = shade(col, f); g.fill(); };
            cut([a, n, m, b], 1.15); cut([n, d, c, m], 0.72); cut([b, m, top], 1.42); cut([m, c, top], 0.92);
            g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(n.x, n.y); g.lineTo(m.x, m.y); g.lineTo(top.x, top.y); g.moveTo(b.x, b.y); g.lineTo(m.x, m.y); g.lineTo(c.x, c.y); g.stroke();
            path([a, n, d, c, top, b]); g.strokeStyle = shade(col, 0.4); g.lineWidth = 0.9; g.stroke();
        };
        // tub on wheels
        s.cart = (u, v, load, k = 1) => {
            const q = p(u, v, 3 * k), w = 8 * k, h = 6.4 * k * hk;
            for (const d of [-0.55, 0.55]) {
                g.fillStyle = '#4a4648'; g.strokeStyle = '#1c1416'; g.lineWidth = 0.9; g.beginPath(); g.arc(q.x + d * w, q.y + 2.2 * k, 2.2 * k, 0, 7); g.fill(); g.stroke();
                g.fillStyle = '#a7a19b'; g.beginPath(); g.arc(q.x + d * w, q.y + 2.2 * k, 0.7 * k, 0, 7); g.fill();
            }
            if (load) load(q.x, q.y - h);
            g.fillStyle = age > 1 ? C.metal : '#8a5b34'; g.strokeStyle = 'rgba(30,14,8,0.9)';
            g.beginPath(); g.moveTo(q.x - w, q.y - h); g.lineTo(q.x + w, q.y - h); g.lineTo(q.x + w * 0.72, q.y + 1); g.lineTo(q.x - w * 0.72, q.y + 1); g.closePath(); g.fill(); g.stroke();
            g.fillStyle = 'rgba(255,240,205,0.3)'; g.fillRect(q.x - w + 0.6, q.y - h + 0.5, w * 2 - 1.2, 1);
            g.fillStyle = 'rgba(30,10,4,0.35)'; g.fillRect(q.x + 0.4, q.y - h, w * 0.7, h);
        };
        // track from one spot to another, along either axis
        s.rails = (a, b) => {
            const alongU = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]), du = alongU ? 0 : 0.13, dv = alongU ? 0.13 : 0;
            for (let i = 0; i <= 6; i++) { const u = a[0] + (b[0] - a[0]) * i / 6, v = a[1] + (b[1] - a[1]) * i / 6; s.beam(p(u - du, v - dv), p(u + du, v + dv), 1.3, '#6b4628'); }
            for (const k of [-0.7, 0.7]) s.beam(p(a[0] + du * k, a[1] + dv * k, 1), p(b[0] + du * k, b[1] + dv * k, 1), 0.8, '#a9a7a6');
        };
        // the mark of the kingdom: a small flame
        s.mark = (x, y, r, col) => {
            g.fillStyle = col; g.beginPath(); g.moveTo(x, y - r * 1.5);
            g.quadraticCurveTo(x + r * 1.3, y - r * 0.1, x + r * 0.7, y + r * 0.8); g.quadraticCurveTo(x, y + r * 1.4, x - r * 0.7, y + r * 0.8);
            g.quadraticCurveTo(x - r * 1.2, y, x - r * 0.3, y - r * 0.5); g.quadraticCurveTo(x - r * 0.1, y - r * 0.9, x, y - r * 1.5); g.fill();
        };
        s.banner = (q, w, h, col = C.cloth) => {
            g.fillStyle = col; g.strokeStyle = 'rgba(30,14,8,0.85)'; g.lineWidth = 0.8;
            g.beginPath(); g.moveTo(q.x - w / 2, q.y); g.lineTo(q.x + w / 2, q.y); g.lineTo(q.x + w / 2, q.y + h); g.lineTo(q.x, q.y + h * 0.82); g.lineTo(q.x - w / 2, q.y + h); g.closePath(); g.fill(); g.stroke();
            s.mark(q.x, q.y + h * 0.42, w * 0.34, '#ffe2a0');
        };
        s.fire = (q, k = 1, col) => { geo.anchor('fire', q.x, q.y, { s: k }); geo.light(q.x, q.y - 5 * k, 15 * k, col || '#ff9a45'); };
        // iron basket of coals
        s.brazier = (u, v, z, h, k = 1) => {
            const q = p(u, v, z + h); s.post(u, v, z, h, 1.8 * k, '#3a3034');
            g.fillStyle = '#2b2226'; g.strokeStyle = '#120a0c'; g.lineWidth = 0.9;
            g.beginPath(); g.moveTo(q.x - 4.6 * k, q.y - 3.4 * k); g.lineTo(q.x + 4.6 * k, q.y - 3.4 * k); g.lineTo(q.x + 2.6 * k, q.y + 1.4 * k); g.lineTo(q.x - 2.6 * k, q.y + 1.4 * k); g.closePath(); g.fill(); g.stroke();
            g.fillStyle = '#ff8a35'; g.beginPath(); g.ellipse(q.x, q.y - 3.4 * k, 3.8 * k, 1.2 * k, 0, 0, 7); g.fill();
            s.fire({ x: q.x, y: q.y - 3 * k }, 0.62 * k);
        };
        // glowing crack in the ground
        s.fissure = (pts, w = 5) => {
            const q = pts.map(([u, v]) => p(u, v)), n = q.length - 1;
            g.lineCap = 'round'; g.lineJoin = 'round';
            // widest in the middle, thinning toward both ends
            for (const [col, k] of [['#33191a', 1.7], ['#c93a17', 1.1], ['#ff8a2a', 0.64], ['#ffe08a', 0.24]]) {
                g.strokeStyle = col;
                for (let i = 0; i < n; i++) { g.lineWidth = Math.max(0.5, w * k * (0.4 + 0.6 * Math.sin(Math.PI * (i + 0.5) / n))); g.beginPath(); g.moveTo(q[i].x, q[i].y); g.lineTo(q[i + 1].x, q[i + 1].y); g.stroke(); }
            }
            const m = q[q.length >> 1]; geo.light(m.x, m.y, 20, '#ff7a2a');
        };
        s.wallMat = (side) => wallMat(age, side); s.roofMat = (side) => roofMat(age, side);
        s.shadow = (k = 1.5, a = 0.9) => geo.shadowAt(fw * 0.22, fh * 0.2, fw * k, fh * k, a);
        return s;
    };

    A.site = site;
    A.kit = { AGE, M, win, door, arch, archShape };
})(window.KOE = window.KOE || {});
