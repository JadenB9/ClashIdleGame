/* ============================================================
   Building painters, part 2: defenses and decorations.
   A defense leaves a 'mount' anchor where its moving part goes; the
   part itself (barrel, archer, orb) is drawn each frame by art-units.js.
   ============================================================ */
(function (K) {
    'use strict';
    const A = K.art;
    const { shade } = K.util;
    const { rng } = A;
    const { M, win, door, arch } = A.kit;
    const { leafBlob } = A.h;
    const P = A.painters;

    // glowing slots round the foot of a tower, on the last age only
    const embers = (s, q, r, z, n = 3) => {
        const { g, fw, fh } = s;
        for (let i = 0; i < n; i++) {
            const a = (0.24 + 0.52 * i / Math.max(1, n - 1)) * Math.PI, x = q.x - Math.cos(a) * r, y = q.y - s.H(z) + Math.sin(a) * r * fh / fw;
            g.fillStyle = '#2a1214'; g.fillRect(x - 1.7, y - 5.4, 3.4, 6.8); g.fillStyle = '#ff7a24'; g.fillRect(x - 1.1, y - 4.8, 2.2, 5.6); g.fillStyle = '#ffdf8a'; g.fillRect(x - 0.5, y - 3, 1, 3.4);
            s.geo.light(x, y - 2, 7, '#ff8a35');
        }
    };
    const hoop = (s, x, y, r, w = 1.9, col = s.C.trim) => {
        const { g, fw, fh } = s;
        g.strokeStyle = 'rgba(30,14,8,0.85)'; g.lineWidth = w + 1.4; g.beginPath(); g.ellipse(x, y, r, r * fh / fw, 0, 0, Math.PI); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke();
    };
    const mount = (s, x, y) => s.geo.anchor('mount', x, y, { rx: 8, ry: 5 });

    // =========================================================
    // CANNON: a round gun platform
    // =========================================================
    P.cannon = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s, q = p(-0.04, -0.04), h = [8, 11, 15, 19][tier - 1], r = [14, 14, 14.5, 14][tier - 1];
        s.shadow(1.25); s.yard();
        const t = tier === 1 ? s.drum(q, r, h, '#9a6a3c', { staves: 13, bands: [0.55], band: '#6e6b67', top: '#c0915c' }) : s.tower(q, r + (tier > 2 ? 1.5 : 0), h, { r2: r, top: shade(C.stone, 1.12) });
        if (tier > 1) hoop(s, t.x, t.y + 0.6, r + 0.6, tier === 2 ? 1.6 : 2.4);
        if (tier === 4) embers(s, q, r + 1, 7);
        // deck boards under the gun
        g.save(); g.beginPath(); g.ellipse(t.x, t.y, r * 0.86, r * 0.86 * s.fh / s.fw, 0, 0, 7); g.clip(); g.strokeStyle = 'rgba(40,20,10,0.28)'; g.lineWidth = 0.8; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(t.x + i * 4 - 10, t.y + 8); g.lineTo(t.x + i * 4 + 10, t.y - 6); g.stroke(); } g.restore();
        // round shot stacked by the platform
        const b = p(0.62, 0.52); for (const [x, y] of [[-3, 0], [3, 0], [0, 1.4], [0, -3]].slice(0, tier === 1 ? 3 : 4)) s.ball(b.x + x, b.y + y - 2, 2.7, '#4a4852');
        if (tier >= 2) s.barrel(-0.62, 0.66, 0, 3, 7, tier > 2 ? '#7a4030' : '#94613a');
        else s.crate(-0.62, 0.68, 0, 0.11, 5);
        if (tier >= 3) for (let i = 0; i < 3; i++) s.block(0.42, 0.62 - i * 0.05, -0.1 - 0, 0.18, 2.4 + i * 3.4, 3.4, { L: shade(C.stone, 1), top: shade(C.stone, 1.22) }, { ao: false });
        mount(s, t.x, t.y - 5);
    };
    P.cannon.up = 72;

    // =========================================================
    // ARCHER TOWER: a lookout under half a roof
    // =========================================================
    P.archer = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s, zp = [32, 38, 46, 54][tier - 1], a = 0.43;
        s.shadow(1.2); s.yard();
        if (tier === 1) {                        // four raking legs and a ladder
            const at = (u, v, k) => p(u * (1 - 0.34 * k), v * (1 - 0.34 * k), zp * k), L = [[-0.56, 0], [0, -0.56], [0, 0.56], [0.56, 0]];
            s.beam(at(...L[0], 0), at(...L[0], 1), 2.6, '#7a4f2c'); s.beam(at(...L[1], 0), at(...L[1], 1), 2.6, '#7a4f2c');
            for (const k of [0.36, 0.7]) { s.beam(at(...L[2], k), at(...L[3], k), 1.7, '#8a5a31'); s.beam(at(...L[2], k), at(...L[0], k), 1.5, '#7a4f2c'); s.beam(at(...L[3], k), at(...L[1], k), 1.5, '#7a4f2c'); }
            s.beam(at(...L[2], 0), at(...L[3], 0.36), 1.3, '#8a5a31'); s.beam(at(...L[2], 0), at(...L[2], 1), 2.8, '#8f5f35'); s.beam(at(...L[3], 0), at(...L[3], 1), 2.8, '#8f5f35');
            const f = p(0.5, 0.62), t = p(0.34, 0.44, zp); for (const d of [-2.2, 2.2]) s.beam({ x: f.x + d, y: f.y }, { x: t.x + d, y: t.y }, 1.2, '#a87443');
            for (let i = 1; i < 8; i++) { const y = f.y + (t.y - f.y) * i / 8, x = f.x + (t.x - f.x) * i / 8; s.beam({ x: x - 2.2, y }, { x: x + 2.2, y }, 0.9, '#c0915c'); }
        } else {
            const q = p(0, 0, tier > 2 ? 2.4 : 0), foot = tier === 2 ? 18 : zp - 3;
            if (tier === 2) { s.block(-0.4, 0.4, -0.4, 0.4, 0, foot); s.block(-0.34, 0.34, -0.34, 0.34, foot, zp - foot, { L: M.boards('#a87a48', 6, 4) }); s.on('L', 0.34, -0.34, 0.34, foot, zp - foot, (c, W, H) => win(c, W / 2, 5, 3.4, 5)); s.lamp(p(0, 0.34, foot + 10), 8); }
            else s.tower(q, 12.4, foot, { r2: 10 });
            if (tier > 2) { for (const k of [0.36, 0.68]) { arch(g, q.x - 3, q.y - s.H(foot * k) + 8, 3, 8, '#ffcf74', shade(C.trim, 0.9), 1); s.lamp({ x: q.x - 3, y: q.y - s.H(foot * k) + 4 }, 8); } hoop(s, q.x, q.y - s.H(foot * 0.5), 11.3, 1.6); }
            door(g, q.x - 3, q.y + (tier === 2 ? 4 : 8), 5.4, 9, { frame: shade(C.stone, 1.2) });
            if (tier === 4) embers(s, q, 12, 5, 2);
        }
        // platform with a low rail
        const deck = tier === 1 ? '#b98a55' : shade(C.wall, 1.02), z1 = zp - 3;
        if (tier > 1) for (const [u, v] of [[a, 0.2], [0.2, a]]) s.beam(p(u * 0.66, v * 0.66, z1 - 8), p(u, v, z1), 1.6, C.trim);
        s.block(-a, a, -a, a, z1, 3, { L: tier === 1 ? M.logs('#94613a', 1) : shade(C.trim, 0.95), top: deck }, { ao: false });
        const zr = zp + 28;
        s.post(-a, -a, zp, 36, 2); s.post(-a, a, zp, 28, 2); s.post(a, -a, zp, 28, 2);
        // half roof: two slopes that meet over the back corner, open to the front
        const ov = 0.13, apex = p(-0.3, -0.3, zr + [15, 18, 21, 26][tier - 1]), l = p(-a - ov, a + ov, zr - 2), r = p(a + ov, -a - ov, zr - 2), m = p(0.16, 0.16, zr + 1);
        s.face([l, m, apex], s.roofMat('L'), -0.02, { ao: false }); s.face([m, r, apex], s.roofMat('R'), 0.26, { ao: false });
        s.beam(l, m, 1.7, C.trim); s.beam(m, r, 1.7, shade(C.trim, 0.85)); s.beam(m, apex, 1.4, shade(C.trim, 1.1));
        // rail in front of the archer's feet
        for (const [u, v] of [[-a, a], [0, a], [a, a], [a, 0], [a, -a]]) s.post(u, v, zp, 6.4, 1.5); s.beam(p(-a, a, zp + 6), p(a, a, zp + 6), 1.5); s.beam(p(a, a, zp + 6), p(a, -a, zp + 6), 1.5, shade(C.trim, 0.85));
        if (tier === 2) s.banner(p(a + 0.02, 0.06, z1), 6.4, 12); else if (tier > 2) { s.banner(p(0.02, a + 0.02, z1), 7, 14); s.lantern(p(a, a, zp + 9), 1.7); }
        if (tier === 4) { s.beam(apex, { x: apex.x, y: apex.y - 9 }, 1.5, C.metal); geo.anchor('flag', apex.x, apex.y - 9, { color: C.cloth, w: 12 }); }
        const c = p(0.02, 0.02, zp); mount(s, c.x, c.y);
    };
    P.archer.up = 116;

    // =========================================================
    // MORTAR: dug in behind baskets of earth
    // =========================================================
    P.mortar = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s, q = p(-0.02, -0.02);
        s.shadow(1.25, 0.8); s.yard();
        const gabion = (u, v, k = 1) => {
            const c = p(u, v), t = s.drum(c, 4.9 * k, 10 * k, '#c39a5e', { r2: 5.5 * k, top: '#6b4a2c' }); g.strokeStyle = 'rgba(80,46,14,0.6)'; g.lineWidth = 0.8;
            for (let i = 1; i < 5; i++) { g.beginPath(); g.ellipse(c.x, c.y - (c.y - t.y) * i / 5, 5.1 * k, 3.4 * k, 0, 0, Math.PI); g.stroke(); }
            for (let i = 1; i < 5; i++) { const x = Math.cos(i / 5 * Math.PI) * 5 * k; g.beginPath(); g.moveTo(c.x + x, c.y + 2.4 * k); g.lineTo(c.x + x * 1.08, t.y + 2.6 * k); g.stroke(); }
        };
        if (tier === 1) {
            g.fillStyle = '#4e3820'; g.beginPath(); g.ellipse(q.x, q.y, 15, 10, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,14,8,0.7)'; g.lineWidth = 1; g.stroke();
            for (const [u, v] of [[-0.62, -0.1], [-0.42, -0.5], [0, -0.66], [0.44, -0.5]]) gabion(u, v);
            s.block(-0.3, 0.3, -0.26, 0.3, 0, 4, { L: M.logs('#8d5f35', 1), top: '#a87a48' }, { ao: false }); mount(s, q.x, q.y - s.H(4));
            for (const [u, v] of [[-0.6, 0.42], [0.6, -0.02], [-0.16, 0.68]]) gabion(u, v, 0.94);
        } else {
            const h = [0, 8, 11, 14][tier - 1], r = 15.5, t = s.tower(q, r + 1, h, { r2: r, top: shade(C.stone, 1.16) });
            if (tier > 2) hoop(s, t.x, t.y + 0.5, r + 0.5, 2.2);
            g.fillStyle = '#231820'; g.beginPath(); g.ellipse(t.x, t.y, r * 0.72, r * 0.5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,14,8,0.8)'; g.lineWidth = 0.9; g.stroke();
            if (tier === 4) embers(s, q, r + 0.6, 6, 4);
            mount(s, t.x, t.y + 2); if (tier === 2) { gabion(-0.72, 0.3, 0.86); gabion(0.7, 0.06, 0.86); }
        }
        const b = p(0.5, 0.66); for (const [x, y] of [[-4, 0], [4, 0.4], [0, 1.6], [0, -4.4]].slice(0, tier === 1 ? 2 : 4)) { s.ball(b.x + x, b.y + y - 3, 3.6, tier === 4 ? '#6b3a34' : '#4a4852'); if (tier > 2) { g.fillStyle = C.metal; g.fillRect(b.x + x - 1, b.y + y - 7.6, 2, 1.4); } }
    };
    P.mortar.up = 66;

    // =========================================================
    // AIR DEFENSE: a rack of sky rockets on a turning deck
    // =========================================================
    P.airdef = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s, h = [7, 11, 15, 19][tier - 1], z = tier > 2 ? 2.4 : 0, a = 0.5;
        s.shadow(1.25, 0.8); s.yard();
        const rocket = (q, k = 1, col = '#c23a2c') => { s.beam({ x: q.x, y: q.y + 1 }, { x: q.x, y: q.y - 6 * k }, 1, '#a87443'); g.fillStyle = '#e9dcc0'; g.strokeStyle = 'rgba(30,14,8,0.9)'; g.lineWidth = 0.7; g.fillRect(q.x - 1.7 * k, q.y - 12 * k, 3.4 * k, 7 * k); g.strokeRect(q.x - 1.7 * k, q.y - 12 * k, 3.4 * k, 7 * k); g.fillStyle = col; g.beginPath(); g.moveTo(q.x - 2.3 * k, q.y - 12 * k); g.lineTo(q.x, q.y - 16.6 * k); g.lineTo(q.x + 2.3 * k, q.y - 12 * k); g.closePath(); g.fill(); g.stroke(); };
        if (tier > 2) for (const u of [-0.74, 0.1]) rocket(p(u, -0.78, z + 1), 0.9, C.cloth);
        s.block(-a, a, -a, a, z, h, tier === 1 ? { top: '#c0915c' } : { top: tier === 2 ? '#b98a55' : shade(C.stone, 1.1) });
        if (tier > 1) { s.on('L', a, -a, a, z, h, (c, W, H) => { c.fillStyle = shade(C.stone, 1.16); c.fillRect(0, 0, 2.6, H); c.fillRect(W - 2.6, 0, 2.6, H); if (tier > 2) arch(c, W / 2, H, 6, 8, tier === 4 ? '#ff8a35' : '#2c2226', shade(C.trim, 0.95), 1.2); }); s.on('R', a, -a, a, z, h, (c, W, H) => { c.fillStyle = shade(C.stone, 0.8); c.fillRect(0, 0, 2.6, H); c.fillRect(W - 2.6, 0, 2.6, H); }); if (tier === 4) s.lamp(p(0, a, z + 5), 12, '#ff8a35'); }
        const e = a + 0.06, zt = z + h; s.beam(p(-e, e, zt), p(e, e, zt), 2, C.trim); s.beam(p(e, e, zt), p(e, -e, zt), 2, shade(C.trim, 0.82));
        // turntable
        const t = s.drum(p(0, 0, zt), 8.6, 3, C.metal, { top: shade(C.metal, 1.1) }); g.fillStyle = shade(C.metal, 0.7); g.beginPath(); g.ellipse(t.x, t.y, 4, 2.7, 0, 0, 7); g.fill();
        if (tier > 1) s.post(0, 0, zt + 3, 4, 3.6, shade(C.metal, 0.9));
        // spare rockets in crates
        const box = (u, v, n) => { const q = p(u, v, z); for (let i = 0; i < n; i++) rocket({ x: q.x - (n - 1) * 1.9 + i * 3.8, y: q.y - 4 }, 0.8, i % 2 ? '#e0a93a' : '#c23a2c'); s.crate(u, v, z, 0.13 + n * 0.012, 5); };
        box(0.76, 0.3, 2); if (tier > 1) box(-0.3, 0.76, 3); else s.barrel(-0.7, 0.62, 0, 3, 6.6);
        mount(s, t.x, t.y - 6 - (tier > 1 ? 3 : 0));
    };
    P.airdef.up = 74;

    // =========================================================
    // WIZARD TOWER: a leaning hat of a roof with the light held above it
    // =========================================================
    P.wizard = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C, fw, fh } = s, z = tier > 2 ? 2.4 : 0, q = p(0, 0, z), h = [27, 34, 42, 50][tier - 1];
        const hat = ['#5a6fae', '#4f5fa8', '#4a4f9e', '#5a3f8a'][tier - 1], star = '#ffd98a';
        s.shadow(1.2); s.yard();
        if (tier >= 3) {                         // stair turret
            const o = p(0.52, -0.34, z), t = s.tower(o, 5.6, h * 0.62); s.cap(t, 7, 17, { color: hat, bend: 2 }); arch(g, o.x + 0.6, o.y - s.H(h * 0.36), 2.6, 6, '#ffcf74', shade(C.trim, 0.9), 0.9); s.lamp({ x: o.x + 0.6, y: o.y - s.H(h * 0.4) }, 7);
        }
        const t = s.tower(q, 13.4, h, { r2: 9.6 });
        if (tier === 1) for (const d of [-1, 1]) s.beam({ x: q.x + d * 12.6, y: q.y + 2 }, { x: q.x + d * 9.6, y: t.y + 3 }, 2, C.trim);
        door(g, q.x - 2, q.y + 9, 6, 10, { wood: '#4c4a86', frame: shade(C.trim, 0.9) });
        for (const [dx, k] of [[4, 0.44], [-4, 0.72]].slice(0, tier === 1 ? 1 : 2)) { const y = q.y - s.H(h * k) + 6; arch(g, q.x + dx, y, 4, 8, '#ffcf74', shade(C.trim, 0.9), 1); s.lamp({ x: q.x + dx, y: y - 4 }, 9); }
        if (tier === 4) embers(s, q, 13, 4, 2);
        if (tier >= 2) {                         // gallery
            for (const d of [-9, 0, 9]) s.beam({ x: t.x + d * 0.86, y: t.y + 9 }, { x: t.x + d * 1.2, y: t.y + 3 }, 1.4, C.trim);
            s.drum({ x: t.x, y: t.y + 1.6 }, 13, 2.6, shade(C.trim, 0.95), { top: '#b98a55' });
        }
        // the hat: a wide brim that narrows to a ring of claws
        const by = t.y - (tier > 1 ? 5 : 1), br = [14, 15, 15.6, 16.4][tier - 1], hh = [15, 18, 20, 24][tier - 1], tr = 4.4, ty = by - s.H(hh);
        if (tier > 1) for (const d of [-7, 0, 7]) s.beam({ x: t.x + d, y: t.y + 1 }, { x: t.x + d, y: by }, 1.3, C.trim);
        const gr = g.createLinearGradient(t.x - br, 0, t.x + br, 0); gr.addColorStop(0, hat); gr.addColorStop(0.3, shade(hat, 1.35)); gr.addColorStop(0.65, shade(hat, 0.86)); gr.addColorStop(1, shade(hat, 0.5));
        g.fillStyle = gr; g.strokeStyle = 'rgba(16,10,30,0.85)'; g.lineWidth = 0.9;
        g.beginPath(); g.moveTo(t.x - br, by); g.quadraticCurveTo(t.x - tr - 2.4, by - hh * 0.36, t.x - tr, ty); g.lineTo(t.x + tr, ty); g.quadraticCurveTo(t.x + tr + 2.4, by - hh * 0.36, t.x + br, by); g.ellipse(t.x, by, br, br * fh / fw, 0, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = star; for (const [x, y, r] of [[-6, 2, 1.3], [1, 5, 1], [6.4, 0.6, 1.2], [-2, -6, 1], [3, -9, 0.9]]) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, k = i % 2 ? r * 0.45 : r * 1.5; g.lineTo(t.x + x + Math.cos(a) * k, by + y + Math.sin(a) * k); } g.closePath(); g.fill(); }
        hoop(s, t.x, by, br, 1.7);
        // claws round the light
        const claw = [C.metal, C.metal, C.metal, C.metal][tier - 1], oy = ty - 9; hoop(s, t.x, ty, tr + 0.6, 1.8, claw);
        g.lineCap = 'round'; for (const d of [-1, 1]) for (const [col, w] of [['rgba(30,14,8,0.9)', 3], [claw, 1.7]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(t.x + d * tr, ty); g.bezierCurveTo(t.x + d * 13, ty - 4, t.x + d * 11, ty - 15, t.x + d * 6.4, ty - 18); g.stroke(); }
        s.lamp({ x: t.x, y: oy }, 20, '#8fd4ff'); if (tier === 1) s.barrel(0.7, 0.5, 0, 3, 6.6); if (tier > 1) for (let i = 0; i < 3; i++) { const b = p(-0.66, 0.6, z); g.fillStyle = ['#a43c2e', '#3f7d80', '#c79a3c'][i]; g.strokeStyle = 'rgba(30,14,8,0.9)'; g.lineWidth = 0.7; g.fillRect(b.x - 4 + i * 0.7, b.y - 2.4 - i * 2.2, 8 - i, 2.2); g.strokeRect(b.x - 4 + i * 0.7, b.y - 2.4 - i * 2.2, 8 - i, 2.2); }
        mount(s, t.x, oy);
    };
    P.wizard.up = 124;

    // =========================================================
    // FROST SPIRE
    // =========================================================
    P.frost = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s, ICE = '#8fd6ee', q = p(0, 0);
        s.shadow(1.15, 0.8); s.yard();
        g.fillStyle = 'rgba(236,248,252,0.9)'; g.beginPath(); g.ellipse(q.x, q.y + 1, 23, 14.6, 0, 0, 7); g.fill();       // rime on the ground
        const base = s.tower(q, 16, [4, 7, 9, 11][tier - 1], { color: tier === 1 ? C.stone : C.wall, top: '#dff2f8' }), y = base.y;
        if (tier > 2) hoop(s, base.x, base.y + 0.5, 16.4, 2);
        const at = (x, dy) => ({ x: q.x + x, y: y + dy });
        const sets = [
            [[-6, -2, 3.4, 20, -4], [6, -2, 3.2, 16, 4], [0, 1, 5.2, 34, 0]],
            [[-8, -2, 4, 27, -6], [8, -2, 3.8, 22, 6], [0, 0, 6.2, 47, 1], [-5, 5, 2.8, 14, -3]],
            [[-9, -2, 4.4, 34, -7], [9, -2, 4.4, 29, 7], [0, 0, 7, 60, 0], [-6, 5, 3.2, 18, -4], [6, 5, 3, 15, 4]],
            [[-9.6, -3, 5, 44, -9], [9.6, -3, 5, 38, 9], [0, 0, 8, 74, 0], [-7, 5, 3.8, 24, -6], [7, 5, 3.8, 20, 6]],
        ][tier - 1];
        for (const [x, dy, w, h, lean] of sets) { const c = at(x, dy); s.crystal(c, w, h, ICE, lean); geo.anchor('sparkle', c.x + lean, c.y - s.H(h * 0.84), { color: '#ffffff' }); }
        geo.light(q.x, y - 24, 30, '#a8e8ff');
        if (tier >= 2) for (const d of [-1, 1]) { const c = p(d * 0.66, -d * 0.66); s.crystal({ x: c.x, y: c.y }, 2, 9, ICE, d * 1.4); }
        if (tier === 4) { const c = at(0, -s.H(30)); for (const [ry, k] of [[4.6, 0]]) { g.strokeStyle = 'rgba(30,14,8,0.85)'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(c.x, c.y + k, 12, ry, -0.12, 0, Math.PI); g.stroke(); g.strokeStyle = C.metal; g.lineWidth = 2.1; g.stroke(); } }
        geo.anchor('mount', q.x, q.y - 30, { rx: 8, ry: 5 });
    };
    P.frost.up = 104;

    // =========================================================
    // STORM COIL (id: tesla): a mast that catches lightning
    // =========================================================
    P.tesla = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C, fw, fh } = s, z = tier > 2 ? 2.4 : 0, h = [38, 44, 52, 60][tier - 1], copper = '#c87a3e', mast = tier === 1 ? '#8a5a31' : tier === 2 ? '#6b4628' : C.metal;
        s.shadow(1.15, 0.8); s.yard();
        const jar = (u, v) => { const q = p(u, v, z), t = s.drum(q, 3.6, 9, '#7fa8c9', { top: copper }); g.fillStyle = 'rgba(214,236,255,0.6)'; g.fillRect(q.x - 2.2, q.y - 6.4, 1.1, 5); g.fillStyle = '#ffe9a0'; g.fillRect(q.x - 0.4, q.y - 5.6, 1, 4); s.beam({ x: t.x, y: t.y }, { x: t.x, y: t.y - 3.4 }, 1, copper); geo.light(q.x, q.y - 4, 7, '#9fc4ff'); return { x: t.x, y: t.y - 3.4 }; };
        const foot = [5, 9, 12, 15][tier - 1], zt = z + foot;
        if (tier > 1) for (const [u, v] of tier === 2 ? [[-0.72, 0]] : [[-0.72, 0], [0, -0.74]]) s.rope(jar(u, v), p(0, 0, zt + 12), 4, copper, 1.1);
        if (tier === 1) s.block(-0.34, 0.34, -0.34, 0.34, 0, foot, { L: M.logs('#8d5f35', 2, 9), top: '#a87a48' }); else s.tower(p(0, 0, z), 11.6, foot, { r2: 9 });
        if (tier === 4) embers(s, p(0, 0, z), 11, 4, 3);
        const a = p(0, 0, zt), b = p(0, 0, zt + h - foot); s.beam(a, b, tier === 1 ? 3.2 : 3.8, mast);
        // windings, widest at the foot
        const n = [4, 6, 8, 9][tier - 1]; for (let i = 0; i < n; i++) { const y = a.y - 3 - i * 3.1, r = (tier === 1 ? 5 : 7.6) - i * (tier === 1 ? 0.5 : 0.42); g.strokeStyle = 'rgba(40,16,6,0.9)'; g.lineWidth = 3.2; g.beginPath(); g.ellipse(a.x, y, r, r * fh / fw * 0.8, 0, 0, Math.PI); g.stroke(); g.strokeStyle = i % 2 ? copper : shade(copper, 1.22); g.lineWidth = 2; g.stroke(); }
        // cross-arms with glazed insulators, one more pair at every age
        for (let i = 0; i < Math.min(3, tier); i++) {
            const y = b.y + 6 + i * 7, w = 7 + i * 2.6; s.beam({ x: b.x - w, y: y + 1.4 }, { x: b.x + w, y: y - 1.4 }, 1.6, shade(mast, 0.92));
            for (const d of [-1, 1]) { const x = b.x + d * w, yy = y - d * 1.4; for (const [k, ww] of [[0, 2.3], [-2.2, 1.8]]) { g.fillStyle = '#e8ecef'; g.strokeStyle = 'rgba(30,20,30,0.9)'; g.lineWidth = 0.7; g.beginPath(); g.ellipse(x, yy - 1.4 + k, ww, 1.3, 0, 0, 7); g.fill(); g.stroke(); } }
        }
        if (tier > 1) for (const [u, v] of tier === 2 ? [[0.66, 0.2]] : [[0.72, 0], [0, 0.72]]) s.rope(jar(u, v), p(0, 0, zt + 12), 4, copper, 1.1);
        else for (const [u, v] of [[-0.8, 0.3], [0.8, -0.1], [0.3, 0.84]]) { s.rope(p(0, 0, zt + h - foot - 6), p(u, v), 0, '#d9c79a', 0.8); s.post(u, v, 0, 3, 1.4, '#7a4f2c'); }
        // the ball on top, then a ring round it
        const r = [3.6, 4.4, 5, 6][tier - 1], o = { x: b.x, y: b.y - r + 0.6 }; s.ball(o.x, o.y, r, tier === 4 ? '#f0c465' : copper);
        if (tier > 2) { g.strokeStyle = 'rgba(30,14,8,0.85)'; g.lineWidth = 2.8; g.beginPath(); g.ellipse(o.x, o.y + 1, r + 4.6, (r + 4.6) * 0.42, 0, 0, Math.PI); g.stroke(); g.strokeStyle = C.metal; g.lineWidth = 1.6; g.stroke(); }
        geo.light(o.x, o.y, 16, '#a9c8ff'); mount(s, o.x, o.y);
    };
    P.tesla.up = 96;

    // =========================================================
    // BALLISTA (id: xbow)
    // =========================================================
    P.xbow = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s, z = tier > 2 ? 2.4 : 0, h = [15, 20, 26, 32][tier - 1], a = 0.46, b = 0.54;
        s.shadow(1.25); s.yard();
        if (tier === 1) {                        // braced timber stand
            for (const [u, v] of [[-0.56, 0], [0, -0.56]]) s.beam(p(u, v), p(u * 0.7, v * 0.7, h), 2.6, '#7a4f2c');
            s.block(-0.2, 0.2, -0.2, 0.2, 0, h, { L: M.logs('#94613a', 3, 5), top: null }); s.beam(p(0, 0.6), p(0, 0.4, h), 2.8, '#8f5f35'); s.beam(p(0.6, 0), p(0.4, 0, h), 2.8, '#8f5f35'); s.beam(p(0, 0.5, 7), p(0.5, 0, 7), 1.7, '#8a5a31');
        } else {                                 // a tower with a battered foot
            s.block(-a - 0.08, a + 0.08, -a - 0.08, a + 0.08, z, 6, { L: M.ashlar(shade(C.stone, 0.95), 2, 24), top: shade(C.stone, 1.12) }); s.block(-a, a, -a, a, z + 6, h - 6);
            s.on('L', a, -a, a, z, h, (c, W, H) => { door(c, W / 2, H - 1, 6, 10, { frame: shade(C.stone, 1.2) }); if (tier > 2) for (const k of [0.24, 0.76]) win(c, W * k, H * 0.24, 2.6, 6); });
            s.on('R', a, -a, a, z, h, (c, W, H) => { c.fillStyle = '#241a20'; for (const k of [0.3, 0.7]) c.fillRect(W * k - 0.8, H * 0.3, 1.6, 6); });
            if (tier > 2) s.lamp(p(0, a, z + h * 0.7), 9);
            for (const u of [-0.3, 0.3]) { s.beam(p(u, a, z + h - 6), p(u, b, z + h), 1.6, C.trim); s.beam(p(a, u, z + h - 6), p(b, u, z + h), 1.6, shade(C.trim, 0.85)); }
        }
        const zt = z + h; s.block(-b, b, -b, b, zt, 3, { L: tier === 1 ? M.logs('#94613a', 1) : shade(C.trim, 0.95), top: tier < 3 ? '#c0915c' : shade(C.stone, 1.08) }, { ao: false });
        if (tier > 1) for (let i = -1; i <= 1; i++) { s.block(i * 0.4 - 0.1, i * 0.4 + 0.1, b - 0.1, b, zt + 3, 4, { L: shade(C.wall, 1.04), top: shade(C.wall, 1.22) }, { ao: false }); s.block(b - 0.1, b, i * 0.4 - 0.1, i * 0.4 + 0.1, zt + 3, 4, { L: shade(C.wall, 1.04), top: shade(C.wall, 1.22) }, { ao: false }); }
        if (tier === 4) for (const [u, v] of [[-b, -b + 0.1], [b, -b]]) s.brazier(u * 0.9, v * 0.9, zt + 3, 7, 0.7);
        const t = s.drum(p(-0.02, -0.02, zt + 3), 6.4, 3.4, C.metal, {});
        // bolts leaning by the foot
        const q = p(0.7, 0.6, z); for (const d of [-3, 0, 3]) { s.beam({ x: q.x + d, y: q.y }, { x: q.x + d * 0.4 + 3, y: q.y - 13 }, 1.2, '#a87443'); g.fillStyle = '#dfe3e8'; g.strokeStyle = 'rgba(30,20,20,0.9)'; g.lineWidth = 0.6; s.path([{ x: q.x + d * 0.4 + 3.8, y: q.y - 18 }, { x: q.x + d * 0.4 + 5, y: q.y - 13 }, { x: q.x + d * 0.4 + 1.4, y: q.y - 13.4 }]); g.fill(); g.stroke(); }
        mount(s, t.x, t.y - 5);
    };
    P.xbow.up = 86;

    // =========================================================
    // EMBER BEACON (id: inferno): the watch fire that bites
    // =========================================================
    P.inferno = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s, z = tier > 2 ? 2.4 : 0, h = [18, 26, 34, 42][tier - 1], q = p(0, 0, z);
        s.shadow(1.2); s.yard();
        let top;
        if (tier === 1) {                        // logs stacked crosswise round a clay chimney
            for (let i = 0; i < 5; i++) { const zz = i * 3.7, k = 0.42 - i * 0.035; for (const d of [-1, 1]) if (i % 2) s.beam(p(-k, d * k * 0.8, zz + 2), p(k, d * k * 0.8, zz + 2), 3.4, d < 0 ? '#7a4f2c' : '#9a6a3c'); else s.beam(p(d * k * 0.8, -k, zz + 2), p(d * k * 0.8, k, zz + 2), 3.4, d < 0 ? '#7a4f2c' : '#8f5f35'); }
            top = p(0, 0, h + 2);
        } else {
            const t = s.tower(q, 13.6, h, { r2: 9 }); top = { x: t.x, y: t.y };
            for (const [dx, k] of [[-4, 0.3], [4.6, 0.56]].slice(0, tier - 1)) { const y = q.y - s.H(h * k) + 7; arch(g, q.x + dx, y, 3.6, 8.4, '#ff8a35', shade(C.trim, 0.9), 1.1); g.fillStyle = '#ffe08a'; g.fillRect(q.x + dx - 0.8, y - 4, 1.6, 4); s.lamp({ x: q.x + dx, y: y - 4 }, 11, '#ff8a35'); }
            if (tier > 2) hoop(s, q.x, q.y - s.H(h * 0.46), 11.4, 2);
            if (tier === 4) embers(s, q, 13.4, 3, 4);
        }
        // the basket
        const r = [9, 10, 11, 12.6][tier - 1], bh = [7, 8, 9, 10][tier - 1], by = top.y - 1;
        g.fillStyle = '#2a2024'; g.strokeStyle = 'rgba(16,8,10,0.95)'; g.lineWidth = 1; g.beginPath(); g.moveTo(top.x - r, by - bh); g.lineTo(top.x - r * 0.56, by + 1.4); g.ellipse(top.x, by + 1.4, r * 0.56, r * 0.34, 0, Math.PI, 0, true); g.lineTo(top.x + r, by - bh); g.closePath(); g.fill(); g.stroke();
        for (let i = -2; i <= 2; i++) { const x = i * r * 0.36; g.fillStyle = i % 2 ? '#ff7a24' : '#ffb040'; s.path([{ x: top.x + x - 1.5, y: by - bh + 2.4 }, { x: top.x + x + 1.5, y: by - bh + 2.4 }, { x: top.x + x * 0.66 + 1, y: by }, { x: top.x + x * 0.66 - 1, y: by }]); g.fill(); }
        g.fillStyle = '#ff7a24'; g.beginPath(); g.ellipse(top.x, by - bh, r - 0.6, (r - 0.6) * 0.42, 0, 0, 7); g.fill(); g.fillStyle = '#ffd67a'; g.beginPath(); g.ellipse(top.x, by - bh + 0.4, r * 0.55, r * 0.22, 0, 0, 7); g.fill();
        hoop(s, top.x, by - bh, r, tier === 1 ? 2 : 2.4, tier === 1 ? '#6e6b67' : C.metal);
        if (tier > 2) { g.lineCap = 'round'; for (const d of [-1, 1]) for (const [col, w] of [['rgba(30,14,8,0.9)', 3.2], [C.metal, 1.9]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(top.x + d * r, by - bh + 0.6); g.quadraticCurveTo(top.x + d * (r + 5), by - bh - 5, top.x + d * (r + 1), by - bh - (tier === 4 ? 15 : 10)); g.stroke(); } }
        geo.light(top.x, by - bh - 4, 30, '#ff8a35');
        if (tier === 1) { const b = p(0.62, 0.5); for (const [x, y] of [[-4, 0], [2, 1], [-1, -3]]) s.beam({ x: b.x + x - 4, y: b.y + y }, { x: b.x + x + 4, y: b.y + y - 2 }, 2.6, '#8f5f35'); }
        else { s.crate(0.7, 0.5, z, 0.13, 5); const b = p(0.7, 0.5, z + 5); g.fillStyle = '#3a2a2e'; g.beginPath(); g.ellipse(b.x, b.y, 3.6, 2.2, 0, 0, 7); g.fill(); g.fillStyle = '#ff7a24'; g.fillRect(b.x - 1.6, b.y - 1, 1.6, 1.2); }
        if (tier === 4) for (const [u, v] of [[-0.76, 0.5], [0.44, 0.84]]) s.brazier(u, v, z, 8, 0.75);
        mount(s, top.x, by - bh - 1);
    };
    P.inferno.up = 96;

    // =========================================================
    // STRONGHOLD (id: clancastle): a keep with a timber gallery round
    // its head, behind a gate. Corner towers join as it grows.
    // =========================================================
    P.clancastle = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s, z = tier > 2 ? 2.4 : 0, logs = tier === 1;
        s.shadow(1.6, 0.95); s.yard(0.99);
        const cw = 0.8, wh = [17, 19, 22, 24][tier - 1], th = [0, 34, 40, 46][tier - 1];
        const stakes = (a, b, n, h) => { for (let i = 0; i <= n; i++) { const t = i / n, q = p(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), w = 3.1, hh = s.H(h) * (0.94 + 0.1 * A.hash2(i, n)); const gr = g.createLinearGradient(q.x - w, 0, q.x + w, 0); gr.addColorStop(0, '#96683c'); gr.addColorStop(0.35, '#b98650'); gr.addColorStop(1, '#5f3f22'); g.fillStyle = gr; g.strokeStyle = 'rgba(40,20,8,0.9)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(q.x - w, q.y); g.lineTo(q.x - w, q.y - hh); g.lineTo(q.x, q.y - hh - 5.4); g.lineTo(q.x + w, q.y - hh); g.lineTo(q.x + w, q.y); g.closePath(); g.fill(); g.stroke(); } };
        const teeth = (side, at, h) => { for (let i = 0; i < 8; i++) { const k = -cw + 0.1 + i * (cw * 2 - 0.2) / 7, e = 0.055, m = { L: shade(C.wall, 1.02), top: shade(C.wall, 1.2) }; if (side === 'L') s.block(k - e, k + e, at - 0.07, at, z + h, 5, m, { ao: false }); else s.block(at - 0.07, at, k - e, k + e, z + h, 5, m, { ao: false }); } };
        const corner = (u, v, r = 11) => {
            const q = p(u, v, z), t = s.tower(q, r + 1, th, { r2: r });
            arch(g, q.x - 2, q.y - s.H(th * 0.56), 3.6, 9, '#ffcf74', shade(C.trim, 0.9), 1.1); s.lamp({ x: q.x - 2, y: q.y - s.H(th * 0.6) }, 9);
            for (const d of [-0.8, 0, 0.8]) s.beam({ x: t.x + d * r, y: t.y + 9 }, { x: t.x + d * (r + 2), y: t.y + 3 }, 1.5, C.trim);
            const o = s.drum({ x: t.x, y: t.y + 3 }, r + 2.6, 9, tier === 2 ? '#a5764a' : shade(C.trim, 0.78), { staves: 9, top: null });
            const tip = s.cap({ x: o.x, y: o.y }, r + 4.6, 24 + tier * 3); return tip;
        };
        // back wall and back towers
        if (logs) { stakes([-cw, -cw + 0.06], [-cw, cw], 13, wh); stakes([-cw, -cw], [cw, -cw], 13, wh); }
        else { s.block(-cw, -cw + 0.1, -cw, cw, z, wh, {}); s.block(-cw, cw, -cw, -cw + 0.1, z, wh, {}); }
        if (tier === 4) corner(-cw + 0.02, -cw + 0.02, 10);
        if (tier >= 3) corner(cw - 0.02, -cw + 0.02);

        // the keep
        const k = 0.4, kh = [32, 44, 54, 64][tier - 1], ku = -0.16, kv = -0.16, f = 0.09, gz = z + kh;
        s.block(ku - k, ku + k, kv - k, kv + k, z, kh);
        const kl = s.on('L', kv + k, ku - k, ku + k, z, kh, (c, W, H) => { for (const i of [0.24, 0.76]) arch(c, W * i, H * 0.46, 3.4, 9, '#ffcf74', shade(C.trim, 0.9), 1.1); if (tier > 2) arch(c, W * 0.5, H * 0.7, 3.4, 9, '#ffcf74', shade(C.trim, 0.9), 1.1); }); s.lamp(kl(7, kh * 0.4), 10); s.lamp(kl(21, kh * 0.4), 10);
        s.on('R', ku + k, kv - k, kv + k, z, kh, (c, W, H) => { arch(c, W * 0.5, H * 0.46, 3.4, 9, '#e8a64a', shade(C.trim, 0.7), 1.1); });
        // hoarding: boards on brackets, wider than the stone below
        const gh = [13, 14, 15, 17][tier - 1], e = k + f, bl = M.boards(tier < 3 ? '#a5764a' : tier === 3 ? '#8a5f3f' : '#5b3a34', 9, 21);
        for (const i of [-0.8, -0.3, 0.3, 0.8]) { s.beam(p(ku + i * k, kv + k, gz - 9), p(ku + i * k, kv + e, gz), 2.2, C.trim); s.beam(p(ku + k, kv + i * k, gz - 9), p(ku + e, kv + i * k, gz), 2.2, shade(C.trim, 0.8)); }
        s.block(ku - e, ku + e, kv - e, kv + e, gz, gh, { L: bl, top: '#4a3022' });
        s.on('L', kv + e, ku - e, ku + e, gz, gh, (c, W, H) => { c.fillStyle = '#21161a'; for (const i of [0.16, 0.39, 0.62, 0.85]) c.fillRect(W * i - 2.2, 3.4, 4.4, 4.4); c.fillStyle = shade(C.trim, 0.9); c.fillRect(0, 0, W, 1.8); c.fillRect(0, H - 1.8, W, 1.8); });
        s.on('R', ku + e, kv - e, kv + e, gz, gh, (c, W, H) => { c.fillStyle = '#170f14'; for (const i of [0.16, 0.39, 0.62, 0.85]) c.fillRect(W * i - 2.2, 3.4, 4.4, 4.4); c.fillStyle = shade(C.trim, 0.65); c.fillRect(0, 0, W, 1.8); c.fillRect(0, H - 1.8, W, 1.8); });
        const top = s.hip(ku - e, ku + e, kv - e, kv + e, gz + gh, [20, 24, 26, 26][tier - 1], { over: 0.06, k: tier === 4 ? 0.42 : 0.16, tw: 2.4 });
        if (tier === 4) { s.brazier(ku, kv, gz + gh + 24, 7, 2); }
        else { s.beam(top, { x: top.x, y: top.y - 20 }, 1.9); geo.anchor('flag', top.x, top.y - 20, { color: C.cloth, w: 20 }); }
        s.banner(kl(kh > 40 ? 14.4 : 14.4, 3), 9, tier === 1 ? 15 : 19);

        // front wall, gate and front towers
        if (logs) { stakes([-cw, cw], [-0.22, cw], 6, wh); stakes([0.3, cw], [cw, cw], 5, wh); stakes([cw, cw - 0.07], [cw, -cw], 13, wh); }
        else { s.block(cw - 0.1, cw, -cw, cw, z, wh, {}); teeth('R', cw, wh); s.block(-cw, cw, cw - 0.1, cw, z, wh, {}); teeth('L', cw, wh); }
        const g0 = -0.24, g1 = 0.32, gg = [21, 27, 31, 35][tier - 1];
        s.block(g0, g1, cw - 0.16, cw + 0.08, z, gg, logs ? { L: M.boards('#94613a', 6, 31), top: '#7a4f2c' } : {});
        const gt = s.on('L', cw + 0.08, g0, g1, z, gg, (c, W, H) => {
            arch(c, W / 2, H, 11, 16, '#1d1216', logs ? '#5e3e23' : shade(C.stone, 1.2), 2);
            c.save(); c.beginPath(); c.rect(W / 2 - 5.5, H - 16, 11, 9); c.clip(); c.strokeStyle = tier > 2 ? C.metal : '#8a8078'; c.lineWidth = 1; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(W / 2 + i * 2.5, H - 17); c.lineTo(W / 2 + i * 2.5, H - 8); c.stroke(); } c.beginPath(); c.moveTo(W / 2 - 6, H - 11); c.lineTo(W / 2 + 6, H - 11); c.stroke(); c.restore();
        });
        s.gable(g0, g1, cw - 0.16, cw + 0.08, z + gg, 12, 'v', { over: 0.05, tw: 2 });
        for (const x of [2.4, 17.6]) s.lantern(gt(x, gg - 12), 2);
        if (tier >= 2) corner(-cw + 0.02, cw - 0.02);
        if (tier >= 3) { const t = corner(cw - 0.02, cw - 0.02); if (tier === 4) geo.anchor('flag', t.x, t.y, { color: C.cloth, w: 15 }); }
        if (tier === 1) s.barrel(0.62, 0.95, 0, 4, 9);
    };
    P.clancastle.up = 178;

    // =========================================================
    // DECORATIONS
    // =========================================================
    P.oak = (g, geo) => {
        const s = A.site(g, geo), { p } = s, H = s.H;
        geo.shadowAt(8, 5, 40, 24, 0.85);
        g.fillStyle = '#6b4a2a'; g.strokeStyle = 'rgba(40,20,8,0.9)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(-10, 4); g.quadraticCurveTo(-4, 0, -4.6, -H(14)); g.quadraticCurveTo(-6, -H(24), -14, -H(30)); g.lineTo(-11, -H(33)); g.quadraticCurveTo(-3, -H(29), 0, -H(22)); g.quadraticCurveTo(4, -H(30), 13, -H(34)); g.lineTo(15, -H(31)); g.quadraticCurveTo(6, -H(24), 5, -H(12)); g.quadraticCurveTo(5, 0, 11, 4); g.quadraticCurveTo(4, 3, 0, 6); g.quadraticCurveTo(-4, 3, -10, 4); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,220,170,0.3)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-2.6, 0); g.quadraticCurveTo(-1.6, -H(10), -2.4, -H(20)); g.stroke(); g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(1, -H(11), 1.8, 2.6, 0, 0, 7); g.fill();
        const dark = '#5d7a2f', mid = '#7c9a3a', light = '#a9b84a';
        leafBlob(g, -17, -H(38), 13, dark, 3); leafBlob(g, 18, -H(38), 12.6, dark, 5); leafBlob(g, 0, -H(42), 15, dark, 12);
        leafBlob(g, -10, -H(50), 13, mid, 7); leafBlob(g, 11, -H(51), 12.6, mid, 8); leafBlob(g, 1, -H(60), 12, light, 9); leafBlob(g, -15, -H(46), 7, light, 10);
        g.fillStyle = '#c98a35'; for (const [x, y] of [[-18, 34], [7, 41], [19, 42], [-4, 52], [12, 56]]) { g.beginPath(); g.ellipse(x, -H(y), 1.2, 1.7, 0, 0, 7); g.fill(); }
        // a bench in the shade
        s.block(0.2, 0.7, 0.56, 0.68, 0, 4, { L: '#a87443', top: '#c99a5e' }, { ao: false }); void p;
    };
    P.oak.up = 78;

    P.garden = (g, geo) => {
        const s = A.site(g, geo), { p } = s, r = rng(33);
        geo.shadowAt(4, 3, 35, 22, 0.5);
        s.block(-0.9, 0.9, -0.9, 0.9, 0, 2, { L: M.field('#a89c82', 71), top: '#c9b98f' });
        const bed = (u0, u1, v0, v1, paint) => { s.block(u0, u1, v0, v1, 2, 3, { L: M.logs('#94613a', 1), top: '#5a4028' }, { ao: false }); const pts = []; for (let i = 0; i < 26; i++) pts.push([u0 + 0.07 + r() * (u1 - u0 - 0.14), v0 + 0.07 + r() * (v1 - v0 - 0.14)]); pts.sort((a, b) => a[0] + a[1] - b[0] - b[1]); for (const [u, v] of pts) paint(p(u, v, 5), 0.85 + r() * 0.4); };
        const lavender = (q, k) => { g.strokeStyle = '#6f8a4a'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x, q.y - 4 * k); g.stroke(); g.fillStyle = r() < 0.5 ? '#8f76c4' : '#a78fd6'; g.beginPath(); g.ellipse(q.x, q.y - 6 * k, 1.1, 2.6 * k, 0, 0, 7); g.fill(); };
        const rose = (q, k) => { g.fillStyle = '#5d7a2f'; g.beginPath(); g.arc(q.x, q.y - 1.6 * k, 2.4 * k, 0, 7); g.fill(); g.fillStyle = r() < 0.6 ? '#c9463a' : '#e88a6a'; g.beginPath(); g.arc(q.x, q.y - 3.6 * k, 1.8 * k, 0, 7); g.fill(); g.fillStyle = 'rgba(255,235,220,0.6)'; g.fillRect(q.x - 0.7, q.y - 4.6 * k, 1.1, 0.8); };
        const marigold = (q, k) => { g.fillStyle = '#7c9a3a'; g.beginPath(); g.arc(q.x, q.y - 1.2, 1.9 * k, 0, 7); g.fill(); g.fillStyle = r() < 0.5 ? '#efb13a' : '#f3cf5e'; g.beginPath(); g.arc(q.x, q.y - 3 * k, 1.7 * k, 0, 7); g.fill(); };
        const cabbage = (q, k) => { if (r() < 0.45) return; g.fillStyle = '#6f9a5a'; g.beginPath(); g.arc(q.x, q.y - 1.6, 2.9 * k, 0, 7); g.fill(); g.fillStyle = '#b5d49a'; g.beginPath(); g.arc(q.x - 0.3, q.y - 2.2, 1.5 * k, 0, 7); g.fill(); };
        bed(-0.8, -0.1, -0.8, -0.1, lavender); bed(0.1, 0.8, -0.8, -0.1, marigold); bed(-0.8, -0.1, 0.1, 0.8, rose);
        s.barrel(0, 0, 2, 3.2, 6, '#7f93a0'); bed(0.1, 0.8, 0.1, 0.8, cabbage);
    };
    P.garden.up = 44;

    P.fountain = (g, geo) => {
        const s = A.site(g, geo), { p, fw, fh } = s, k = fh / fw, col = '#b9ad95';
        s.shadow(1.6, 0.8);
        s.block(-0.97, 0.97, -0.97, 0.97, 0, 3, { L: M.ashlar('#a89c82', 1, 61), top: '#bfb397' });
        const t = s.tower(p(0, 0, 3), 47, 11, { color: col, top: '#d6ccb4', seed: 4 }), w = (x, y, r) => { const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.2, 2, x, y, r); gr.addColorStop(0, '#bfeaf2'); gr.addColorStop(0.6, '#5fb2cc'); gr.addColorStop(1, '#2f7d9c'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * k, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,50,70,0.6)'; g.lineWidth = 1; g.stroke(); };
        w(t.x, t.y + 0.6, 39); geo.anchor('ripple', t.x, t.y + 0.6, { rx: 37, ry: 37 * k });
        const a = s.tower({ x: t.x, y: t.y + 4 }, 9, 18, { color: col, top: null, r2: 6 }), b = s.drum({ x: a.x, y: a.y + 3 }, 9, 7, col, { r2: 24, top: '#d6ccb4' }); w(b.x, b.y, 20);
        // a stone flame, the mark of the kingdom, where the water comes out
        const f = s.tower({ x: b.x, y: b.y + 1 }, 5, 9, { color: col, r2: 4 }); s.mark(f.x, f.y - 9, 8.6, '#2a2024'); s.mark(f.x, f.y - 8.6, 7.4, '#d99e3c'); s.mark(f.x - 0.4, f.y - 6.4, 4, '#f6dc92');
        geo.anchor('fountain', f.x, f.y - 14, { bowl: 0 });
    };
    P.fountain.up = 104;

    // Hero Statue: one of the first defenders, lantern up, hammer down
    P.statue = (g, geo) => {
        const s = A.site(g, geo), { p } = s, H = s.H, bronze = '#5f9184', deep = '#2f5a52', hi = '#a8d0bd';
        s.shadow(1.1, 0.8);
        s.block(-0.72, 0.72, -0.72, 0.72, 0, 3, { L: M.ashlar('#a89c82', 1, 81), top: '#c3b79b' }); s.block(-0.44, 0.44, -0.44, 0.44, 3, 15, { L: M.ashlar('#b9ad95', 2, 82), top: '#d6ccb4' });
        s.on('L', 0.44, -0.44, 0.44, 3, 15, (c, W, h) => { c.fillStyle = '#8a6a34'; c.fillRect(W * 0.2, h * 0.28, W * 0.6, h * 0.42); c.fillStyle = 'rgba(255,236,180,0.85)'; c.fillRect(W * 0.28, h * 0.38, W * 0.44, 0.9); c.fillRect(W * 0.28, h * 0.52, W * 0.3, 0.9); });
        const o = p(0, 0, 18), y = (n) => o.y - H(n), fill = (pts, col = bronze) => { s.path(pts.map(([x, n]) => ({ x: o.x + x, y: y(n) }))); const gr = g.createLinearGradient(o.x - 9, 0, o.x + 10, 0); gr.addColorStop(0, shade(col, 1.2)); gr.addColorStop(0.4, col); gr.addColorStop(1, shade(col, 0.6)); g.fillStyle = gr; g.fill(); g.strokeStyle = deep; g.lineWidth = 0.9; g.stroke(); };
        fill([[-6, 0], [-5, 12], [-0.6, 13], [-1, 0]]); fill([[1.4, 0], [0.8, 13], [5.4, 12], [7, 0]]);
        fill([[-8, 6], [-6.6, 27], [6.4, 27], [8.6, 6], [3, 9], [0, 6.4], [-4, 9]]);          // long coat
        g.strokeStyle = hi; g.lineWidth = 1; g.beginPath(); g.moveTo(o.x - 5, y(10)); g.lineTo(o.x - 4.4, y(24)); g.stroke(); fill([[-7.4, 15], [-7.2, 17.4], [7.4, 17.4], [7.6, 15]], '#8a6a34');
        s.beam({ x: o.x + 6, y: y(25) }, { x: o.x + 10.4, y: y(16) }, 3.4, bronze); s.beam({ x: o.x + 10.4, y: y(19) }, { x: o.x + 10.4, y: y(1) }, 1.7, '#8a6a34'); fill([[6, 0], [6, 6], [15, 6], [15, 0]], '#6f7f7c');   // hammer on the plinth
        s.ball(o.x, y(31.4), 4.6, bronze, deep); fill([[-5.6, 32], [-3, 37.4], [3, 37.4], [5.6, 32], [0, 34]], shade(bronze, 0.9)); fill([[-3.4, 30], [0, 24], [3.4, 30], [0, 28.8]], hi);         // hood and beard
        s.beam({ x: o.x - 6, y: y(25) }, { x: o.x - 12, y: y(38) }, 3.2, bronze); s.beam({ x: o.x - 12, y: y(38) }, { x: o.x - 12, y: y(42) }, 1, '#8a6a34'); s.lantern({ x: o.x - 12, y: y(47) }, 3, '#ffc45e'); geo.light(o.x - 12, y(47), 16, '#ffc45e');
    };
    P.statue.up = 82;
})(window.KOE = window.KOE || {});
