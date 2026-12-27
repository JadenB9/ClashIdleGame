/* ============================================================
   Building painters, part 1: Town Hall, economy, camp and walls.
   Each painter draws one building around (0,0), the center of its
   footprint on the ground. tier is 1-4: logs and thatch, field stone,
   slate and copper, basalt and brass. Every step adds a part to the
   building as well as a new material, so the level reads from the shape.
   ============================================================ */
(function (K) {
    'use strict';
    const A = K.art;
    const { shade } = K.util;
    const { rng, cached, mk } = A;
    const { M, win, door, arch } = A.kit;
    const P = A.painters;

    const GREEN = '#4fb06a', GREEN_LIGHT = '#a6ecae';      // elixir
    const GEM = '#4fc3e6';

    // A leafy blob: trees and bushes
    const leafBlob = (g, x, y, r, base, seed = 1) => {
        const rn = rng(seed), n = 11;
        const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.1);
        gr.addColorStop(0, shade(base, 1.38)); gr.addColorStop(0.5, base); gr.addColorStop(1, shade(base, 0.55));
        g.fillStyle = gr; g.beginPath();
        for (let i = 0; i < n; i++) {
            const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, m = (a + b) / 2, k = r * (0.9 + rn() * 0.16);
            if (!i) g.moveTo(x + Math.cos(a) * k * 0.94, y + Math.sin(a) * k * 0.84);
            g.quadraticCurveTo(x + Math.cos(m) * k * 1.22, y + Math.sin(m) * k * 1.08, x + Math.cos(b) * k * 0.94, y + Math.sin(b) * k * 0.84);
        }
        g.closePath(); g.fill(); g.strokeStyle = 'rgba(20,34,14,0.4)'; g.lineWidth = 0.9; g.stroke();
    };
    A.h = { leafBlob };

    // =========================================================
    // TOWN HALL: a hall with a hearth. The smoke never stops.
    // =========================================================
    P.townhall = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s, glass = { frame: shade(C.trim, 0.7) };
        s.shadow(1.6, 0.95); s.yard(0.99);
        // a watch tower at the back joins at tier 3, its twin at tier 4
        const tower = (u, v, h) => {
            s.block(u - 0.17, u + 0.17, v - 0.17, v + 0.17, 2, h);
            const at = s.on('L', v + 0.17, u - 0.17, u + 0.17, 2, h, (c, W, H) => { for (const k of [0.42, 0.78]) arch(c, W / 2, H * k, 4, 9, '#ffcf74', shade(C.trim, 0.9), 1.2); });
            s.lamp(at(6, h * 0.38), 9); s.lamp(at(6, h * 0.72), 9);
            s.on('R', u + 0.17, v - 0.17, v + 0.17, 2, h, (c, W, H) => arch(c, W / 2, H * 0.5, 4, 9, '#e8a64a', shade(C.trim, 0.7), 1.2));
            if (tier === 4) {
                s.block(u - 0.22, u + 0.22, v - 0.22, v + 0.22, 2 + h, 5, { L: shade(C.trim, 0.95), top: '#3a2c34' });
                s.brazier(u, v, 7 + h, 7, 1.7);
            } else {
                const t = s.hip(u - 0.17, u + 0.17, v - 0.17, v + 0.17, 2 + h, 24, { over: 0.07 });
                s.post(u, v, 26 + h, 9, 1.6); geo.anchor('flag', t.x, t.y - s.H(9), { color: C.cloth, w: 15 });
            }
        };
        if (tier >= 3) tower(-0.5, -0.62, 74);
        if (tier === 4) tower(0.62, -0.62, 62);

        // great hall, ridge running down-right
        const stoneFoot = tier > 1 ? 5 : 0, h1 = tier === 1 ? 20 : 26, zb = 2 + stoneFoot, zt = zb + h1, rise = tier === 1 ? 26 : 30;
        const u0 = -0.8, u1 = 0.62, v0 = -0.42, v1 = 0.34;
        if (stoneFoot) s.block(u0 - 0.03, u1 + 0.03, v0 - 0.03, v1 + 0.03, 2, 5, { L: M.ashlar(shade(C.stone, 0.92), 2, 14) });
        s.block(u0, u1, v0, v1, zb, h1);
        const lw = s.on('L', v1, u0, u1, zb, h1, (c, W, H) => { for (const k of [0.11, 0.3]) win(c, W * k, H * 0.28, 5.4, 9, { ...glass, shutter: tier < 3 ? C.cloth : null }); });
        s.lamp(lw(5.5, h1 * 0.5), 10); s.lamp(lw(15, h1 * 0.5), 10);
        const rw = s.on('R', u1, v0, v1, zb, h1, (c, W, H) => { win(c, W * 0.28, H * 0.3, 5, 9, glass); win(c, W * 0.72, H * 0.3, 5, 9, glass); });
        s.lamp(rw(8, h1 * 0.5), 10); s.lamp(rw(19, h1 * 0.5), 10);
        s.chimney(-0.34, -0.22, zt, rise + 15, 0.1);
        s.gable(u0, u1, v0, v1, zt, rise, 'u', { over: 0.09, tw: 2.6, drop: 3, inGable: (c, W, H) => arch(c, W / 2, H * 0.78, 6, 10, '#ffcf74', shade(C.trim, 0.8), 1.3) });
        s.lamp(p(u1, (v0 + v1) / 2, zt + 10), 10);

        // front wing with the door, ridge running down-left
        const a0 = -0.24, a1 = 0.36, b1 = 0.78, h2 = (tier === 1 ? 18 : 24) + stoneFoot, zw = 2 + h2;
        s.block(a0, a1, v1 - 0.06, b1, 2, h2);
        s.on('L', b1, a0, a1, 2, h2, (c, W, H) => {
            door(c, W / 2, H, 9, 15, { frame: tier === 1 ? '#4a2f1a' : shade(C.stone, 1.12), fw: 2, wood: tier === 4 ? '#8a3a24' : '#7a4d29' });
            win(c, W * 0.15, H * 0.36, 3.6, 7, glass); win(c, W * 0.85, H * 0.36, 3.6, 7, glass);
        });
        s.on('R', a1, v1, b1, 2, h2, (c, W, H) => win(c, W * 0.5, H * 0.34, 5, 8, glass));
        s.lamp(p(a1, 0.58, zw * 0.55), 9);
        s.gable(a0, a1, v1 - 0.3, b1, zw, tier === 1 ? 20 : 23, 'v', { over: 0.08, tw: 2.6, drop: 3, inGable: (c, W, H) => s.mark(W / 2, H * 0.62, tier === 1 ? 3 : 3.8, tier === 1 ? '#7a3a1c' : C.cloth) });
        // steps and lanterns at the door
        if (stoneFoot) for (let i = 0; i < 2; i++) s.block(-0.08 - i * 0.04, 0.2 + i * 0.04, b1, b1 + 0.13 - i * 0.05, 2, 1.6 + i * 1.6, { L: shade(C.stone, 1.05), top: shade(C.stone, 1.25) }, { ao: false });
        for (const u of [a0 + 0.02, a1 - 0.02]) s.lantern(p(u, b1 + 0.03, 15 + stoneFoot), 2.2);
        if (tier === 1) { s.barrel(-0.5, 0.66, 0, 5, 11); s.barrel(-0.66, 0.54, 0, 5, 11); s.crate(0.7, 0.68, 0, 0.09, 9); }
        else if (tier === 2) { s.barrel(-0.62, 0.6, 0, 5, 11); s.banner(p(0.62, 0.32, zt - 1), 8, 17); }
        else for (const [u, v] of [[-0.62, 0.72], [0.78, 0.66]]) s.brazier(u, v, 2, 15, 1.5);
        if (tier < 3) { const q = p(u1 + 0.05, (v0 + v1) / 2, zt + rise), y = q.y - s.H(22); s.beam(q, { x: q.x, y }, 1.8); geo.anchor('flag', q.x, y, { color: C.cloth, w: 19 }); }
    };
    P.townhall.up = 210;

    // =========================================================
    // GOLD MINE: a headframe over a shaft, and carts on rails
    // =========================================================
    P.goldmine = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s;
        s.shadow(1.4); s.yard();
        s.rocks([[-0.72, -0.3, 8, 3], [-0.42, -0.72, 9.5, 8], [0.1, -0.84, 7, 5]], tier === 4 ? '#6c6276' : '#948b7c');
        for (const [u, v, k] of [[-0.66, -0.3, 5], [-0.36, -0.7, 7], [0.12, -0.82, 4]]) {      // gold in the rock
            const q = p(u, v); g.strokeStyle = '#f0b732'; g.lineWidth = 1.7;
            g.beginPath(); g.moveTo(q.x - 3, q.y - k); g.lineTo(q.x + 1, q.y - k + 2); g.lineTo(q.x + 4, q.y - k + 1); g.stroke();
            geo.anchor('sparkle', q.x, q.y - k, { color: '#fff3a8' });
        }
        if (tier >= 3) {                         // winding house
            s.block(-0.86, -0.4, 0.02, 0.62, 1, 12); s.on('L', 0.62, -0.86, -0.4, 1, 12, (c, W, H) => door(c, W / 2, H, 4, 8));
            if (tier === 4) s.chimney(-0.72, 0.14, 13, 17, 0.08);
            s.gable(-0.86, -0.4, 0.02, 0.62, 13, 9, 'v', { over: 0.06, tw: 1.4 });
        }
        // shaft collar
        s.block(-0.28, 0.42, -0.46, 0.22, 0, 5, tier === 1 ? { L: M.logs('#8d5f35', 2, 6), top: shade(C.stone, 1.1) } : { top: shade(C.stone, 1.1) });
        s.face([p(-0.18, 0.12, 5), p(0.32, 0.12, 5), p(0.32, -0.36, 5), p(-0.18, -0.36, 5)], '#150e0c', 0, { ao: false });
        // headframe: four legs drawn in to a wheel at the top
        const H = [27, 33, 42, 47][tier - 1], cu = 0.07, cv = -0.12, wood = tier < 3 ? '#8a5a31' : C.trim, w = tier < 3 ? 2.4 : 2;
        const BL = [cu - 0.42, cv], BR = [cu, cv - 0.42], FL = [cu, cv + 0.42], FR = [cu + 0.42, cv];
        const at = ([u, v], k) => p(cu + (u - cu) * (1 - k * 0.76), cv + (v - cv) * (1 - k * 0.76), 5 + H * k);
        s.beam(at(BL, 0), at(BL, 1), w, shade(wood, 0.8)); s.beam(at(BR, 0), at(BR, 1), w, shade(wood, 0.85));
        const head = p(cu, cv, 5 + H * 0.96); s.rope(head, p(cu, cv, 5));
        s.beam(at(FL, 0.42), at(FR, 0.42), 1.6, wood); s.beam(at(FR, 0.42), at(BR, 0.42), 1.6, shade(wood, 0.8));
        if (tier >= 2) { s.beam(at(FL, 0), at(FR, 0.42), 1.2, wood); s.beam(at(FR, 0), at(BR, 0.42), 1.2, shade(wood, 0.8)); }
        s.beam(at(FL, 0), at(FL, 1), w, wood); s.beam(at(FR, 0), at(FR, 1), w, wood);
        const wheel = (dx, r) => {
            const x = head.x + dx, y = head.y - r * 0.7, col = tier < 3 ? '#a87443' : C.metal;
            g.strokeStyle = 'rgba(30,14,8,0.9)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.strokeStyle = col; g.lineWidth = 1.7; g.stroke();
            geo.anchor('gear', x, y, { r: r - 0.6, color: shade(col, 0.8) });
        };
        if (tier === 1) s.drum({ x: head.x, y: head.y + 1 }, 3, 4, '#a87443');
        else if (tier < 4) wheel(0, tier === 2 ? 5 : 7);
        else { wheel(-5, 7); wheel(5.4, 7); }
        if (tier === 2) s.hip(cu - 0.2, cu + 0.2, cv - 0.2, cv + 0.2, 14 + H, 8, { over: 0.08 });
        // rails and the cart, always heaped with ore
        s.rails([0.07, 0.3], [0.07, 0.94]);
        s.cart(0.07, 0.66, (x, y) => s.coins(x, y + 1, 9 + tier * 2, 5, 2.3, 13), tier >= 3 ? 1.08 : 0.94);
        const heap = p(0.66, 0.42); s.coins(heap.x, heap.y, 5 + tier * 6, 9, 2.2, 9 + tier * 3); geo.anchor('sparkle', heap.x, heap.y - 4, { color: '#fff3a8' });
        if (tier === 1) {                        // pickaxe left standing
            const q = p(-0.44, 0.44, 11); s.beam(p(-0.62, 0.6), q, 1.5, '#8a5a31');
            g.strokeStyle = '#6e6b6b'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(q.x - 4.6, q.y + 1.6); g.quadraticCurveTo(q.x, q.y - 3, q.x + 4.6, q.y + 2.2); g.stroke();
        }
        if (tier === 2) s.barrel(-0.62, 0.46);
        s.lantern(at(FR, 0.42), 1.5);
    };
    P.goldmine.up = 118;

    // =========================================================
    // ELIXIR WELL: a green spring, later drawn off through copper
    // =========================================================
    P.elixirwell = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C, fw, fh } = s, k = fh / fw;
        s.shadow(1.35); s.yard();
        const pool = (x, y, r) => {
            const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.2, 1, x, y, r); gr.addColorStop(0, '#d8ffcf'); gr.addColorStop(0.45, '#7be08a'); gr.addColorStop(1, '#2d8a55');
            g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * k, 0, 0, 7); g.fill(); g.strokeStyle = '#1d5a3a'; g.lineWidth = 0.9; g.stroke();
            geo.anchor('liquid', x, y, { rx: r, ry: r * k }); geo.light(x, y, r * 1.5, '#7ff0a0');
        };
        const bottle = (u, v, z = 0) => {
            const q = p(u, v, z); g.fillStyle = GREEN; g.strokeStyle = '#163d28'; g.lineWidth = 0.8; g.beginPath(); g.arc(q.x, q.y - 2.6, 2.6, 0, 7); g.fill(); g.stroke();
            g.fillStyle = '#cfe9d2'; g.fillRect(q.x - 0.9, q.y - 7, 1.8, 2.4); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(q.x - 1.5, q.y - 4, 0.9, 1.6);
        };
        const bucket = (z) => s.drum(p(0, 0, z), 2.6, 5, '#a87443', { r2: 3.2, bands: [0.7], top: '#7be08a' });
        if (tier <= 2) {
            const r = tier === 1 ? 12 : 13, rim = s.tower(p(0, 0), r, tier === 1 ? 6 : 9, { color: C.stone, seed: 4 });
            pool(rim.x, rim.y + 0.4, r * 0.76);
            if (tier === 1) {                    // tripod and bucket
                const t = p(0, 0, 31); s.beam(p(0.1, -0.7), t, 2, '#7a4f2c'); s.beam(p(-0.62, 0.32), t, 2.2, '#8a5a31'); s.beam(p(0.62, 0.32), t, 2.2, '#8a5a31');
                s.rope(t, p(0, 0, 14)); bucket(9);
            } else {                             // well house
                for (const [u, v] of [[-0.5, 0], [0, -0.5], [0, 0.5], [0.5, 0]]) s.post(u, v, 0, 28);
                s.beam(p(-0.46, 0, 24), p(0.46, 0, 24), 2.6, '#8a5a31'); s.rope(p(0, 0, 26), p(0, 0, 15)); bucket(11);
                s.hip(-0.48, 0.48, -0.48, 0.48, 29, 15, { over: 0.12 }); s.barrel(0.76, 0.1); bottle(-0.74, 0.62);
            }
            bottle(0.5, 0.74); bottle(0.68, 0.62);
            return;
        }
        // a copper still (tier 3), then two glass columns in brass (tier 4)
        const glass = (q, r, h) => {
            s.drum(q, r + 0.8, 3, C.metal);
            const t = s.drum({ x: q.x, y: q.y - s.H(3) }, r, h, GREEN, { top: GREEN_LIGHT, bands: [0.33, 0.68] });
            g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(q.x - r * 0.62, t.y + r * k, r * 0.26, s.H(h) - r * 0.6);
            geo.anchor('bubbles', q.x, q.y - s.H(6), { rx: r, h: s.H(h - 4) }); geo.light(q.x, q.y - s.H(h * 0.6), r * 2.4, '#7ff0a0');
            return s.cap(t, r + 1, 7, { color: C.metal, trim: shade(C.metal, 0.8), rows: 2 });
        };
        const pipe = (a, b, c) => { g.lineCap = 'round'; for (const [col, w] of [['rgba(30,14,8,0.9)', 4.2], [C.metal, 2.8], ['rgba(255,240,205,0.5)', 0.8]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(b.x, b.y, c.x, c.y); g.stroke(); } };
        if (tier === 3) {
            const q = p(-0.28, -0.2, 2.4), b = s.tower(q, 13, 8, { color: C.stone });
            g.fillStyle = '#ff8a35'; g.beginPath(); g.ellipse(b.x + 3, b.y + 12, 3.2, 2.4, 0, 0, 7); g.fill(); geo.light(b.x + 3, b.y + 12, 9, '#ff8a35');
            s.ball(b.x, b.y - 8, 12, C.metal); g.strokeStyle = 'rgba(80,34,10,0.6)'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(b.x, b.y - 8, 12, 4.4, 0, 0, Math.PI); g.stroke();
            const t = glass(p(0.52, 0.12, 2.4), 6.2, 17); pipe({ x: b.x + 1, y: b.y - 19 }, { x: b.x + 7, y: b.y - 34 }, { x: t.x, y: t.y + 1 });
            geo.anchor('steam', b.x - 6, b.y - 20); for (const [u, v] of [[-0.5, 0.76], [-0.34, 0.8], [0.1, 0.8]]) bottle(u, v, 2.4);
        } else {
            const a = glass(p(-0.44, -0.44, 2.4), 8.6, 34), b = glass(p(0.56, -0.1, 2.4), 7.4, 25), rim = s.tower(p(-0.16, 0.42, 2.4), 12.5, 8);
            pipe({ x: a.x, y: a.y + 2 }, { x: (a.x + b.x) / 2 + 3, y: a.y - 9 }, { x: b.x, y: b.y + 1 });
            pipe({ x: b.x + 2, y: b.y + 26 }, { x: b.x - 4, y: b.y + 38 }, { x: rim.x + 9, y: rim.y - 3 }); pool(rim.x, rim.y + 0.4, 9.4);
            bottle(0.66, 0.62, 2.4); bottle(0.5, 0.74, 2.4);
        }
    };
    P.elixirwell.up = 96;

    // =========================================================
    // EMBER DRILL (id: darkdrill): a derrick over a burning seam
    // =========================================================
    P.darkdrill = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s, wood = tier < 3 ? '#7d5330' : C.trim, H = [30, 37, 46, 52][tier - 1];
        s.shadow(1.35); s.yard();
        s.fissure([[-0.86, 0.34], [-0.5, 0.2], [-0.3, 0.38], [-0.02, 0.06], [0.3, 0.22], [0.48, 0], [0.88, -0.2]], 3.4 + tier * 0.7);
        s.fissure([[-0.3, 0.38], [-0.34, 0.62], [-0.16, 0.84]], 2 + tier * 0.4); s.fissure([[0.3, 0.22], [0.42, 0.5]], 1.8 + tier * 0.4);
        if (tier >= 2) {                         // stone ring round the hole
            const r = s.tower(p(-0.02, 0.04), 11, 4, { color: tier === 4 ? C.stone : shade(C.stone, 0.86) });
            g.fillStyle = '#ff7a24'; g.beginPath(); g.ellipse(r.x, r.y, 7.6, 5, 0, 0, 7); g.fill(); g.fillStyle = '#ffd67a'; g.beginPath(); g.ellipse(r.x, r.y, 4, 2.5, 0, 0, 7); g.fill();
        }
        if (tier >= 3) {                         // boiler
            const q = p(-0.66, -0.4, 2.4), c = s.drum(q, 7.6, 17, tier === 3 ? '#6e737d' : '#57505f', { bands: [0.16, 0.55, 0.9] });
            g.fillStyle = '#ff8a35'; g.fillRect(q.x - 2.4, q.y - s.H(5) + 2, 4.8, 4); geo.light(q.x, q.y - 2, 10, '#ff8a35');
            s.beam({ x: c.x - 2, y: c.y }, { x: c.x - 2, y: c.y - s.H(13) }, 3, '#3c363c'); geo.anchor('smoke', c.x - 2, c.y - s.H(15));
        }
        const at = ([u, v], k) => p(u * (1 - k * 0.82), v * (1 - k * 0.82), H * k), w = tier < 3 ? 2.4 : 2.1, FL = [0, 0.56], FR = [0.56, 0], BR = [0, -0.56];
        const back = tier === 1 ? [[-0.44, -0.44]] : [[-0.56, 0], BR], front = tier === 1 ? [[-0.1, 0.62], [0.62, -0.1]] : [FL, FR];
        for (const l of back) s.beam(at(l, 0), at(l, 1), w, shade(wood, 0.8));
        const a = p(0, 0, H * 0.96), b = p(0, 0.04, 3);
        s.beam(a, b, 2.4, '#8a8d96'); g.strokeStyle = 'rgba(20,14,20,0.65)'; g.lineWidth = 0.9;
        for (let i = 0; i < 9; i++) { const y = a.y + (b.y - a.y) * (0.36 + i * 0.07); g.beginPath(); g.moveTo(a.x - 2.4, y + 1.4); g.lineTo(a.x + 2.4, y - 1.4); g.stroke(); }
        if (tier > 1) for (const k of tier > 2 ? [0.3, 0.6] : [0.4]) { s.beam(at(FL, k), at(FR, k), 1.5, wood); s.beam(at(FR, k), at(BR, k), 1.5, shade(wood, 0.8)); }
        if (tier > 2) { s.beam(at(FL, 0), at(FR, 0.3), 1.1, wood); s.beam(at(FL, 0.3), at(FR, 0.6), 1.1, wood); s.beam(at(FR, 0), at(BR, 0.3), 1.1, shade(wood, 0.8)); }
        for (const l of front) s.beam(at(l, 0), at(l, 1), w, wood);
        const t = p(0, 0, H);
        if (tier === 1) { const m = p(0, 0, 13); s.beam({ x: m.x - 10, y: m.y + 2 }, { x: m.x + 10, y: m.y - 2 }, 1.8, '#a87443'); }     // hand crank
        else {
            g.fillStyle = '#4a4550'; g.strokeStyle = 'rgba(30,14,8,0.9)'; g.lineWidth = 0.9; g.beginPath(); g.arc(t.x, t.y - 3, tier + 2.2, 0, 7); g.fill(); g.stroke();
            geo.anchor('gear', t.x, t.y - 3, { r: tier + 1.4, color: tier < 3 ? '#a87443' : C.metal });
        }
        // what comes up: glowing coals
        const coals = (u, v, z, n) => {
            const q = p(u, v, z), r = rng(n + 3);
            for (let i = 0; i < n; i++) {
                const x = q.x + (r() - 0.5) * (6 + n * 0.8), y = q.y - r() * 3.4;
                g.fillStyle = r() < 0.55 ? '#ff7a2a' : '#4a2a2e'; g.strokeStyle = 'rgba(40,8,4,0.9)'; g.lineWidth = 0.7;
                s.path([{ x: x - 2, y }, { x: x - 0.8, y: y - 2.2 }, { x: x + 1.6, y: y - 1.6 }, { x: x + 2, y: y + 0.8 }, { x: x - 0.6, y: y + 1.4 }]); g.fill(); g.stroke();
            }
            geo.light(q.x, q.y, 9, '#ff8a35'); geo.anchor('sparkle', q.x, q.y - 3, { color: '#ffd08a' });
        };
        if (tier < 3) coals(0.66, 0.58, 0, 6 + tier * 3);
        else {
            s.cart(0.62, 0.56, (x, y) => { g.fillStyle = '#ff7a2a'; g.beginPath(); g.ellipse(x, y, 7.4, 3, 0, 0, 7); g.fill(); g.fillStyle = '#ffd27a'; g.beginPath(); g.ellipse(x - 1, y - 0.6, 3.6, 1.4, 0, 0, 7); g.fill(); geo.light(x, y, 10, '#ff8a35'); }, 0.95);
            if (tier === 4) coals(-0.3, 0.82, 2.4, 11);
        }
        if (tier === 1) s.barrel(-0.74, -0.2);
    };
    P.darkdrill.up = 106;

    // =========================================================
    // GEM QUARRY: a stepped pit with the crystals left standing
    // =========================================================
    P.gemquarry = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s, rock = ['#978c7c', '#a39a86', '#8b97a6', '#625a6c'][tier - 1];
        s.shadow(1.3, 0.7); s.yard();
        const square = (k, z) => s.path([p(-k, k, z), p(k, k, z), p(k, -k, z), p(-k, -k, z)]);
        const ledge = (k, z, f) => { square(k, z); g.fillStyle = shade(rock, f); g.fill(); g.strokeStyle = 'rgba(20,12,20,0.6)'; g.lineWidth = 0.9; g.stroke(); };
        const walls = (k, z, d, f) => {          // the two far sides of a step down
            s.face([p(-k, k, z - d), p(-k, -k, z - d), p(-k, -k, z), p(-k, k, z)], M.field(shade(rock, f), 9), 0.12, { ao: false });
            s.face([p(-k, -k, z - d), p(k, -k, z - d), p(k, -k, z), p(-k, -k, z)], M.field(shade(rock, f), 8), 0.34, { ao: false });
        };
        ledge(0.86, 0, 1.08);
        g.save(); square(0.68, 0); g.clip(); walls(0.68, 0, 5, 0.9); ledge(0.68, -5, 0.92);
        g.save(); square(0.44, -5); g.clip(); walls(0.44, -5, 5, 0.7); ledge(0.44, -10, 0.62); g.restore(); g.restore();
        // ladder down the back wall
        const rung = (t, v) => p(-0.68 + 0.24 * t, v - 0.06 * t, 2 - 11 * t);
        s.beam(rung(0, 0.36), rung(1, 0.36), 1, '#8a5a31'); s.beam(rung(0, 0.24), rung(1, 0.24), 1, '#8a5a31');
        for (const t of [0.2, 0.4, 0.6, 0.8]) s.beam(rung(t, 0.36), rung(t, 0.24), 0.8, '#a87443');
        const beds = [
            [[-0.24, -0.2, 3.2, 14, -3], [0.12, -0.02, 3.8, 19, 2]],
            [[-0.3, -0.24, 3.6, 18, -4], [0.02, -0.1, 4.6, 25, 1], [0.3, 0.12, 3, 13, 4]],
            [[-0.34, -0.26, 4, 22, -5], [0, -0.12, 5.4, 32, 1], [0.32, 0.1, 3.6, 18, 5], [-0.08, 0.3, 2.6, 11, -2]],
            [[-0.36, -0.3, 4.6, 27, -6], [0, -0.1, 7, 42, 0], [0.34, 0.08, 4.2, 23, 6], [-0.1, 0.32, 3, 13, -3]],
        ];
        for (const [u, v, w, h, lean] of beds[tier - 1]) {
            const q = p(u, v, -9); s.crystal(q, w, h, GEM, lean);
            geo.anchor('sparkle', q.x + lean, q.y - s.H(h * 0.8), { color: '#e6fbff' }); geo.light(q.x, q.y - s.H(h * 0.5), w * 3, '#7fe0ff');
        }
        if (tier === 4) for (const z of [-3, 11]) { const q = p(0, -0.1, z); g.strokeStyle = 'rgba(30,14,8,0.9)'; g.lineWidth = 3.2; g.beginPath(); g.ellipse(q.x, q.y, 7.6, 3.4, 0, 0, Math.PI); g.stroke(); g.strokeStyle = C.metal; g.lineWidth = 2; g.stroke(); }
        // near lip of the pit
        s.path([p(-0.68, 0.68), p(0.68, 0.68), p(0.68, -0.68), p(0.8, -0.8), p(0.8, 0.8), p(-0.8, 0.8)]); g.fillStyle = shade(rock, 1.12); g.fill(); g.strokeStyle = 'rgba(20,12,20,0.55)'; g.lineWidth = 0.8; g.stroke();
        if (tier === 1) {
            const q = p(0.74, 0.3); s.beam(q, { x: q.x + 2, y: q.y - 11 }, 1.5, '#8a5a31');
            g.strokeStyle = '#6e6b6b'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(q.x - 3, q.y - 9); g.quadraticCurveTo(q.x + 2, q.y - 14, q.x + 7, q.y - 9); g.stroke();
            return;
        }
        // crane with a stone on the hook
        const w = tier < 3 ? '#8a5a31' : C.trim, h = 22 + tier * 4, m = p(0.78, -0.62, h), j = p(-0.1, -0.5, h + 7), hook = { x: j.x, y: j.y + 13 };
        s.post(0.78, -0.62, 0, h, 2.6, w); s.beam(p(0.78, -0.62, h * 0.55), { x: (m.x + j.x) / 2, y: (m.y + j.y) / 2 }, 1.4, shade(w, 0.85)); s.beam({ x: m.x + 5, y: m.y + 2 }, j, 2.2, w);
        s.rope(j, hook); s.crystal({ x: hook.x, y: hook.y + 7 }, 2.6, 9, GEM);
        s.crate(0.74, 0.36, 0, 0.12, 5); const q = p(0.74, 0.36, 5); s.crystal({ x: q.x - 2, y: q.y + 1 }, 1.7, 6, GEM, -1); s.crystal({ x: q.x + 2, y: q.y + 1.4 }, 1.7, 5, GEM, 1);
        if (tier >= 3) s.lantern(p(-0.76, 0.74, 5), 1.7);
    };
    P.gemquarry.up = 86;

    // =========================================================
    // VAULT (id: storage)
    // =========================================================
    P.storage = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s;
        const hoard = (u, v, z, n, seed, spread) => { const q = p(u, v, z); s.coins(q.x, q.y, n, seed, 2.2, spread); geo.anchor('sparkle', q.x, q.y - 5, { color: '#fff3a8' }); };
        s.shadow(1.4); s.yard();
        if (tier === 1) {                        // log store raised on stones
            for (const [u, v] of [[-0.62, 0.52], [0.56, 0.52], [0.56, -0.5]]) { const q = p(u, v); g.fillStyle = '#8d8474'; g.strokeStyle = 'rgba(30,14,8,0.8)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(q.x, q.y - 1.6, 4, 3, 0, 0, 7); g.fill(); g.stroke(); }
            s.block(-0.66, 0.6, -0.54, 0.56, 3, 15);
            s.on('L', 0.56, -0.66, 0.6, 3, 15, (c, W, H) => { c.fillStyle = '#2a1a10'; c.fillRect(W * 0.3, 2.6, W * 0.4, H - 2.6); c.strokeStyle = '#5e3e23'; c.lineWidth = 1.6; c.strokeRect(W * 0.3, 2.6, W * 0.4, H - 2.6); });
            hoard(-0.03, 0.62, 4, 16, 5, 13);
            s.gable(-0.66, 0.6, -0.54, 0.56, 18, 17, 'u');
            s.barrel(0.8, 0.72); s.crate(-0.8, 0.8, 0, 0.1, 5);
        } else if (tier === 2) {                 // stone storehouse with a hoist
            s.block(-0.66, 0.6, -0.56, 0.56, 0, 19);
            s.on('L', 0.56, -0.66, 0.6, 0, 19, (c, W, H) => { door(c, W * 0.5, H, 8, 13, { frame: '#d8caa8', fw: 1.8 }); win(c, W * 0.17, 5, 3.4, 5); win(c, W * 0.83, 5, 3.4, 5); });
            s.lamp(p(-0.45, 0.56, 12), 7); s.lamp(p(0.4, 0.56, 12), 7);
            s.on('R', 0.6, -0.56, 0.56, 0, 19, (c, W) => win(c, W / 2, 5, 4, 6));
            s.gable(-0.66, 0.6, -0.56, 0.56, 19, 18, 'v', { over: 0.09, inGable: (c, W, H) => { c.fillStyle = '#3c2818'; c.fillRect(W / 2 - 2.6, H * 0.46, 5.2, H * 0.48); } });
            const e = p(-0.03, 0.98, 38); s.beam(p(-0.03, 0.68, 38), e, 1.8); s.rope(e, { x: e.x, y: e.y + 14 }); s.drum({ x: e.x, y: e.y + 20 }, 3, 6, '#94613a', { bands: [0.5] });
            s.barrel(0.8, 0.44); s.barrel(0.84, 0.2); hoard(0.6, 0.84, 0, 9, 7, 12);
        } else {                                 // barrel-roofed strongroom with a round door
            const h = tier === 3 ? 17 : 21, r = tier === 3 ? 7 : 8.6;
            s.block(-0.72, 0.6, -0.56, 0.56, 2, h);
            s.on('L', 0.56, -0.72, 0.6, 2, h, (c, W, H) => { c.fillStyle = shade(C.stone, 1.12); for (const k of [0.18, 0.5, 0.82]) c.fillRect(W * k - 1.4, 0, 2.8, H); win(c, W * 0.34, 5, 3.4, 6); win(c, W * 0.66, 5, 3.4, 6); });
            s.lamp(p(-0.27, 0.56, h - 6), 8); s.lamp(p(0.15, 0.56, h - 6), 8);
            if (tier === 4) s.chimney(-0.5, -0.3, 26, 17, 0.08);
            s.vault(-0.72, 0.6, -0.56, 0.56, 2 + h, tier === 3 ? 13 : 16);
            s.on('R', 0.6, -0.56, 0.56, 2, h, (c, W, H) => {
                const x = W / 2, y = H - r - 0.6;
                for (const [rr, col] of [[r + 1.6, '#2c2228'], [r + 0.8, shade(C.metal, 0.75)], [r - 1, C.metal], [r - 2.4, shade(C.metal, 0.8)]]) { c.fillStyle = col; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); }
                c.strokeStyle = '#3a2620'; c.lineWidth = 1.2;
                for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, dx = Math.cos(a) * r * 0.55, dy = Math.sin(a) * r * 0.55; c.beginPath(); c.moveTo(x - dx, y - dy); c.lineTo(x + dx, y + dy); c.stroke(); }
                c.fillStyle = '#fff0c0'; c.beginPath(); c.arc(x, y, 1.5, 0, 7); c.fill();
            });
            hoard(0.86, 0.5, 2.4, tier === 3 ? 10 : 20, 11, tier === 3 ? 11 : 16);
            if (tier === 4) { s.brazier(-0.62, 0.8, 2.4, 9, 0.8); s.brazier(0.36, 0.84, 2.4, 9, 0.8); }
        }
    };
    P.storage.up = 92;

    // =========================================================
    // WORKSHOP (id: builderhut): logs in, planks out
    // =========================================================
    P.builderhut = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s;
        s.shadow(1.35); s.yard();
        const logs = (u, v, n) => {
            for (let row = 0, k = n; k > 0; row++, k--) for (let i = 0; i < k; i++) {
                const vv = v + (i - (k - 1) / 2) * 0.19, z = 2.4 + row * 4.4, b = p(u + 0.22, vv, z);
                s.beam(p(u - 0.22, vv, z), b, 4.2, '#9a6a3c');
                g.fillStyle = '#e0b880'; g.strokeStyle = 'rgba(60,30,10,0.9)'; g.lineWidth = 0.7; g.beginPath(); g.arc(b.x, b.y, 2.2, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(b.x, b.y, 1, 0, 7); g.stroke();
            }
        };
        const saw = (q, r) => {
            g.fillStyle = '#d3d7dc'; g.strokeStyle = 'rgba(30,20,20,0.9)'; g.lineWidth = 0.8; g.beginPath();
            for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, k = i % 2 ? r : r * 0.82; g.lineTo(q.x + Math.cos(a) * k, q.y + Math.sin(a) * k); }
            g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#6a6468'; g.beginPath(); g.arc(q.x, q.y, r * 0.24, 0, 7); g.fill();
        };
        const bench = (u, v) => {
            s.post(u - 0.16, v, 0, 5, 1.4, '#8a5a31'); s.post(u + 0.16, v, 0, 5, 1.4, '#8a5a31');
            s.block(u - 0.22, u + 0.22, v - 0.1, v + 0.1, 5, 1.8, { L: '#c1905a', top: '#dcb27c' }, { ao: false });
            const q = p(u, v, 7); s.beam({ x: q.x + 1, y: q.y - 1 }, { x: q.x + 6, y: q.y - 3 }, 1.2, '#b4b8bf');
        };
        if (tier === 1) {                        // open lean-to
            for (const u of [-0.62, 0.5]) s.post(u, -0.6, 0, 20, 2.2, '#7a4f2c');
            const m = M.boards('#a87a48'); s.block(-0.7, -0.6, -0.6, 0.3, 0, 12, { L: m });
            logs(-0.28, -0.26, 3); for (const u of [-0.62, 0.5]) s.post(u, 0.34, 0, 13, 2.2, '#7a4f2c');
            s.face([p(-0.76, 0.46, 12), p(0.64, 0.46, 12), p(0.64, -0.7, 21), p(-0.76, -0.7, 21)], M.thatch(C.roof), 0, { ao: false });
            s.face([p(0.64, 0.46, 10), p(0.64, -0.7, 19), p(0.64, -0.7, 21), p(0.64, 0.46, 12)], '#7a5a2c', 0, { ao: false });
            bench(0.02, 0.72);
            const q = p(0.76, 0.5); s.drum(q, 4, 4, '#94613a', { top: '#e0b880' }); s.beam({ x: q.x - 1, y: q.y - 4 }, { x: q.x + 5, y: q.y - 12 }, 1.4, '#8a5a31');   // axe in the block
            g.fillStyle = '#c4c8ce'; g.strokeStyle = 'rgba(30,20,20,0.9)'; g.lineWidth = 0.7; s.path([{ x: q.x - 3, y: q.y - 6 }, { x: q.x + 2, y: q.y - 6.4 }, { x: q.x + 1, y: q.y - 2.6 }]); g.fill(); g.stroke();
            return;
        }
        // from tier 2 a real shop: a saw on the wall, then a drive wheel, then a forge
        const h = [0, 15, 18, 20][tier - 1], z = tier > 2 ? 2.4 : 0;
        s.block(-0.74, 0.34, -0.62, 0.3, z, h);
        s.on('L', 0.3, -0.74, 0.34, z, h, (c, W, H) => {
            if (tier === 4) {
                arch(c, W * 0.36, H, 9, 13, '#3a1210', shade(C.stone, 1.25), 1.6);
                c.fillStyle = '#ff7a24'; c.beginPath(); c.ellipse(W * 0.36, H - 2.4, 4, 3.4, 0, 0, 7); c.fill(); c.fillStyle = '#ffe08a'; c.beginPath(); c.ellipse(W * 0.36, H - 1.6, 2.2, 1.8, 0, 0, 7); c.fill();
            } else door(c, W * 0.32, H, 6.4, 11);
            win(c, W * 0.78, H * 0.3, 4.4, 5.4);
        });
        if (tier === 4) s.lamp(p(-0.35, 0.3, 5), 16, '#ff7a24');
        s.lamp(p(0.1, 0.3, h * 0.6), 8);
        s.chimney(-0.52, -0.34, z + h, tier === 2 ? 17 : 22, 0.09); if (tier === 4) s.chimney(-0.2, -0.34, z + h, 20, 0.08);
        s.gable(-0.74, 0.34, -0.62, 0.3, z + h, 14, 'u', { over: 0.09 });
        const hub = s.on('R', 0.34, -0.62, 0.3, z, h, () => {})(6, h * 0.42);
        if (tier === 2) saw(hub, 5.6);
        else {
            const r = tier === 3 ? 8 : 9; g.strokeStyle = 'rgba(30,14,8,0.9)'; g.lineWidth = 4; g.beginPath(); g.ellipse(hub.x, hub.y, r * 0.86, r, 0, 0, 7); g.stroke(); g.strokeStyle = C.metal; g.lineWidth = 2.4; g.stroke();
            geo.anchor('gear', hub.x, hub.y, { r: r - 1.6, color: shade(C.metal, 0.85) });
        }
        logs(0.66, -0.12, tier === 2 ? 2 : 3);
        bench(-0.3, 0.7);
        if (tier > 2) saw(p(0.28, 0.7, 9), 6); else s.crate(0.36, 0.76, 0, 0.11, 5);
        if (tier === 4) {                        // anvil
            const q = p(0.7, 0.66, 2.4), o = (x, y) => ({ x: q.x + x, y: q.y + y }); g.fillStyle = '#3e3a44'; g.strokeStyle = 'rgba(16,10,14,0.9)'; g.lineWidth = 0.9;
            s.path([o(-7, -9), o(5, -9), o(3, -5), o(1.6, -4), o(3, 0), o(-3, 0), o(-1.6, -4)]); g.fill(); g.stroke(); geo.anchor('sparkle', q.x, q.y - 10, { color: '#ffd08a' });
        }
    };
    P.builderhut.up = 92;

    // =========================================================
    // LABORATORY: a cabin with a cauldron that ends as an observatory
    // =========================================================
    P.lab = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s, pane = '#8fe8ea';
        s.shadow(1.35); s.yard();
        const cauldron = (u, v, z, r) => {
            const q = p(u, v, z);
            for (const d of [-0.6, 0.6]) s.beam({ x: q.x + d * r, y: q.y - 1 }, { x: q.x + d * r * 1.2, y: q.y + 2 }, 1.2, '#2c282e');
            g.fillStyle = '#ff8a35'; g.beginPath(); g.ellipse(q.x, q.y + 1.4, r * 0.7, 1.6, 0, 0, 7); g.fill();
            s.ball(q.x, q.y - r * 0.8, r, '#4a4650');
            g.fillStyle = '#56c2c9'; g.strokeStyle = '#1c2a30'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(q.x, q.y - r * 1.46, r * 0.86, r * 0.34, 0, 0, 7); g.fill(); g.stroke();
            geo.anchor('bubbles', q.x, q.y - r * 1.5, { rx: r * 0.9, h: 12 }); geo.light(q.x, q.y, 9, '#ff8a35');
        };
        const flask = (u, v, z, col) => {
            const q = p(u, v, z), o = (x, y) => ({ x: q.x + x, y: q.y + y }); g.fillStyle = col; g.strokeStyle = 'rgba(20,20,30,0.85)'; g.lineWidth = 0.7;
            s.path([o(-0.9, -7), o(0.9, -7), o(0.9, -4.6), o(3, 0), o(-3, 0), o(-0.9, -4.6)]); g.fill(); g.stroke();
        };
        if (tier <= 2) {
            const h = tier === 1 ? 14 : 19, stack = tier === 1 ? 17 : 21;
            s.block(-0.7, 0.34, -0.62, 0.24, 0, h);
            const at = s.on('L', 0.24, -0.7, 0.34, 0, h, (c, W, H) => {
                door(c, W * 0.3, H, 5.6, 10.4, { wood: '#3f7d80' });
                const x = W * 0.72, y = H * 0.46; c.fillStyle = '#4a3220'; c.beginPath(); c.arc(x, y, 4.3, 0, 7); c.fill(); c.fillStyle = pane; c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill();
                c.fillStyle = '#4a3220'; c.fillRect(x - 3.2, y - 0.35, 6.4, 0.7); c.fillRect(x - 0.35, y - 3.2, 0.7, 6.4);
            });
            s.lamp(at(13, h * 0.46), 10, pane);
            const c = s.chimney(-0.5, -0.36, h, stack, 0.09, { smoke: false }); geo.anchor('smoke', c.x, c.y, { green: true });
            s.gable(-0.7, 0.34, -0.62, 0.24, h, tier === 1 ? 14 : 16, 'u', { over: 0.09 });
            if (tier === 2) {                    // glasshouse against the end wall
                const a = 'rgba(170,226,222,0.9)', b = 'rgba(120,190,192,0.92)', u0 = 0.36, u1 = 0.84, v0 = -0.52, v1 = 0.12;
                s.block(u0, u1, v0, v1, 0, 9, { L: a, R: b, top: null }, { ao: false, dark: 0 });
                for (const v of [0, -0.3]) { const q = p(0.6, v, 2); g.fillStyle = 'rgba(60,140,70,0.8)'; g.beginPath(); g.ellipse(q.x, q.y - 3, 3.4, 4, 0, 0, 7); g.fill(); }
                s.face([p(u0, v1, 9), p(u1, v1, 9), p(u0, v1, 16)], a, 0, { ao: false }); s.face([p(u1, v1, 9), p(u1, v0, 9), p(u0, v0, 16), p(u0, v1, 16)], 'rgba(196,240,236,0.94)', 0, { ao: false });
                for (const f of [0, 0.5, 1]) { const v = v1 + (v0 - v1) * f; s.beam(p(u1, v), p(u1, v, 9), 1); s.beam(p(u1, v, 9), p(u0, v, 16), 1); }
                s.lamp(p(0.7, -0.2, 6), 14, '#a8f0e0'); s.barrel(-0.74, 0.56, 0, 3, 7);
            }
            cauldron(0.26, 0.8, 0, tier === 1 ? 5.6 : 6.2); flask(0.68, 0.62, 0, '#e8b23a'); flask(0.8, 0.5, 0, '#c4513a');
            return;
        }
        // observatory: round tower, a dome with an open slit, a telescope
        const h = tier === 3 ? 28 : 34, q = p(-0.2, -0.2, 2.4), lens = tier === 3 ? '#b8703c' : '#d99e3c';
        const t = s.tower(q, 14, h);
        for (const [dx, dy] of [[-6, 0.4], [5, 0.62]]) { const y = q.y - s.H(h * dy) + 7; arch(g, q.x + dx, y, 4, 8, pane, shade(C.trim, 0.9), 1.1); geo.light(q.x + dx, y - 4, 9, pane); }
        door(g, q.x - 1, q.y + 9.6, 6, 10, { frame: shade(C.trim, 0.9), wood: '#3f7d80' });
        g.strokeStyle = 'rgba(30,14,8,0.8)'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(t.x, t.y, 14.6, 10, 0, 0, Math.PI); g.stroke(); g.strokeStyle = C.trim; g.lineWidth = 2; g.stroke();
        const r = 13.6, gr = g.createRadialGradient(t.x - 5, t.y - 9, 1, t.x, t.y - 2, 17); gr.addColorStop(0, shade(C.roof, 1.5)); gr.addColorStop(0.5, C.roof); gr.addColorStop(1, shade(C.roof, 0.5));
        g.fillStyle = gr; g.strokeStyle = 'rgba(30,14,8,0.85)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(t.x - r, t.y); g.bezierCurveTo(t.x - r, t.y - 19, t.x + r, t.y - 19, t.x + r, t.y); g.ellipse(t.x, t.y, r, r * 0.68, 0, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(30,10,8,0.3)'; for (const k of [-0.55, 0.62]) { g.beginPath(); g.moveTo(t.x + r * k, t.y + 6); g.quadraticCurveTo(t.x + r * k * 1.1, t.y - 9, t.x, t.y - 14); g.stroke(); }
        g.fillStyle = '#1a2230'; g.beginPath(); g.moveTo(t.x + 0.6, t.y - 14); g.quadraticCurveTo(t.x + 6, t.y - 9, t.x + 6.4, t.y + 4); g.lineTo(t.x + 1.4, t.y + 6); g.quadraticCurveTo(t.x + 2.4, t.y - 6, t.x + 0.6, t.y - 14); g.fill();
        s.beam({ x: t.x + 2, y: t.y - 2 }, { x: t.x + 15, y: t.y - 14 }, 3.6, lens); s.beam({ x: t.x + 13, y: t.y - 12.2 }, { x: t.x + 18, y: t.y - 16.8 }, 4.6, shade(lens, 1.15));
        // study in front of the tower
        s.block(0.2, 0.86, -0.3, 0.32, 2.4, 11); s.on('L', 0.32, 0.2, 0.86, 2.4, 11, (c, W) => win(c, W * 0.5, 3, 4.6, 5)); s.lamp(p(0.53, 0.32, 8), 8); s.vault(0.2, 0.86, -0.3, 0.32, 13.4, 7);
        if (tier === 4) {                        // rings of the planets on the dome
            const a = { x: t.x - 2, y: t.y - 26 }; s.beam({ x: t.x - 1, y: t.y - 14 }, a, 1.6, C.metal);
            for (const [rx, ry, rot] of [[9, 3.4, 0.3], [9, 3.4, -0.9], [8.6, 8.6, 0]]) { g.strokeStyle = 'rgba(30,14,8,0.85)'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(a.x, a.y, rx, ry, rot, 0, 7); g.stroke(); g.strokeStyle = '#f0c465'; g.lineWidth = 1.2; g.stroke(); }
            s.ball(a.x, a.y, 2.8, '#ff9a45'); geo.light(a.x, a.y, 12, '#ffb057'); geo.anchor('sparkle', a.x + 6, a.y - 5, { color: '#ffe9b0' });
        }
        cauldron(0.02, 0.76, 2.4, 6.4); flask(0.5, 0.72, 2.4, '#e8b23a'); flask(0.66, 0.6, 2.4, '#c4513a'); flask(0.78, 0.7, 2.4, '#7a62c4');
    };
    P.lab.up = 108;

    // =========================================================
    // ARMY CAMP: tents and a fire, then a barrack hall
    // =========================================================
    P.armycamp = (g, geo, tier) => {
        const s = A.site(g, geo), { p, C } = s;
        s.shadow(1.3, 0.8); s.yard();
        const tent = (u, v, k, a, b) => {        // ridge tent, open at the front
            const w = 0.46 * k, d = 0.42 * k, h = 17 * k, f = p(u, v + d, h), e = p(u, v - d, h);
            s.face([p(u + w, v + d), p(u + w, v - d), e, f], a, 0.26, { ao: false });
            for (const t of [0.33, 0.66]) { const m = v - d + 2 * d * t, x = p(u + w, m), y = p(u, m, h); g.strokeStyle = b; g.lineWidth = 2.4 * k; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x.x, x.y); g.lineTo(y.x, y.y); g.stroke(); }
            s.face([p(u - w, v + d), p(u + w, v + d), f], shade(a, 1.08), 0, { ao: false });
            s.path([p(u - w * 0.36, v + d), p(u + w * 0.36, v + d), p(u, v + d, h * 0.72)]); g.fillStyle = '#2c1c18'; g.fill();
            s.beam(f, { x: f.x, y: f.y - 3 }, 1.3, '#7a4f2c');
        };
        const fire = (u, v, z) => {
            const q = p(u, v, z); g.strokeStyle = 'rgba(30,14,8,0.8)'; g.lineWidth = 0.7;
            for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; g.fillStyle = '#8f8678'; g.strokeStyle = 'rgba(30,14,8,0.8)'; g.lineWidth = 0.7; g.beginPath(); g.ellipse(q.x + Math.cos(a) * 6.4, q.y + Math.sin(a) * 4.2, 1.9, 1.5, 0, 0, 7); g.fill(); g.stroke(); }
            s.beam({ x: q.x - 4, y: q.y + 1 }, { x: q.x + 4, y: q.y - 2 }, 1.8, '#6b4326'); s.beam({ x: q.x - 4, y: q.y - 2 }, { x: q.x + 4, y: q.y + 1 }, 1.8, '#7a4f2c'); s.fire({ x: q.x, y: q.y - 0.6 }, 0.95);
        };
        const rack = (u, v, z) => {
            const a = p(u - 0.18, v, z), b = p(u + 0.18, v, z), up = (q, d) => ({ x: q.x, y: q.y - d });
            s.beam(a, up(a, 10), 1.6, '#7a4f2c'); s.beam(b, up(b, 10), 1.6, '#7a4f2c'); s.beam(up(a, 8), up(b, 8), 1.4, '#8a5a31');
            for (const t of [0.24, 0.52, 0.8]) {
                const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t; s.beam({ x: x - 1.6, y: y + 0.6 }, { x: x + 1, y: y - 14 }, 1.1, '#a87443');
                g.fillStyle = '#dfe3e8'; g.strokeStyle = 'rgba(30,20,20,0.9)'; g.lineWidth = 0.6; s.path([{ x: x + 1.8, y: y - 19 }, { x: x + 2.6, y: y - 14 }, { x: x - 0.4, y: y - 14 }]); g.fill(); g.stroke();
            }
        };
        const dummy = (u, v, z) => {
            const q = p(u, v, z); s.beam(q, { x: q.x, y: q.y - 14 }, 1.8, '#7a4f2c'); s.beam({ x: q.x - 6, y: q.y - 10 }, { x: q.x + 6, y: q.y - 10 }, 1.6, '#7a4f2c');
            g.fillStyle = '#d3b064'; g.strokeStyle = 'rgba(60,34,8,0.9)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(q.x, q.y - 8.4, 3.4, 5, 0, 0, 7); g.fill(); g.stroke(); s.ball(q.x, q.y - 15.4, 2.6, '#d3b064');
        };
        const shield = (q, col) => { g.fillStyle = col; g.strokeStyle = 'rgba(30,14,8,0.9)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(q.x, q.y, 2.7, 3.4, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f0d49a'; g.beginPath(); g.arc(q.x, q.y, 0.9, 0, 7); g.fill(); };
        const seat = (u, v) => { const b = p(u + 0.2, v, 1.6); s.beam(p(u - 0.2, v, 1.6), b, 3.8, '#8a5a31'); g.fillStyle = '#e0b880'; g.beginPath(); g.arc(b.x, b.y, 1.9, 0, 7); g.fill(); };
        if (tier === 1) { tent(-0.3, -0.3, 1.08, '#cbb487', '#a98f60'); s.barrel(0.72, -0.42); fire(0.36, 0.36, 0); seat(-0.1, 0.76); return; }
        if (tier === 2) { tent(-0.48, -0.46, 0.94, '#e2d3ac', C.cloth); tent(0.42, -0.46, 0.94, '#e2d3ac', C.cloth); rack(-0.62, 0.56, 0); fire(0.28, 0.5, 0); seat(0.1, 0.84); return; }
        // barrack hall with shields on the wall
        const h = tier === 3 ? 13 : 17, z = 2.4; s.block(-0.8, 0.74, -0.72, -0.06, z, h);
        const at = s.on('L', -0.06, -0.8, 0.74, z, h, (c, W, H) => { door(c, W * 0.5, H, 6.4, 10.6, { frame: shade(C.stone, 1.2) }); win(c, W * 0.18, 4, 3.6, 5); win(c, W * 0.82, 4, 3.6, 5); });
        s.lamp(at(5, 6), 8); s.lamp(at(22, 6), 8);
        if (tier === 4) s.chimney(-0.5, -0.5, z + h, 21, 0.08);
        s.gable(-0.8, 0.74, -0.72, -0.06, z + h, 14, 'u', { over: 0.08 });
        shield(at(8.8, h * 0.44), '#3f6f8a'); shield(at(18.6, h * 0.44), C.cloth);
        if (tier === 3) tent(-0.52, 0.5, 0.72, '#dfe3e2', C.cloth);
        else { for (const u of [-0.62, 0.56]) { s.post(u, 0.04, z, 21, 1.5, C.metal); s.banner(p(u, 0.02, z + 20), 7, 13); } rack(-0.56, 0.56, z); }
        fire(0.16, 0.5, z); dummy(0.72, 0.46, z);
    };
    P.armycamp.up = 84;

    // =========================================================
    // WALL (1x1 tile). variant is a 4-bit mask of connected neighbours:
    //   1 = +x (down-right), 2 = +y (down-left), 4 = -x (up-left), 8 = -y (up-right)
    // Six looks: sharpened stakes, dry stone, stone laced with timber,
    // slate under copper, basalt under brass, and basalt with a live seam.
    // =========================================================
    const WALL = [
        { base: '#a5774a', top: '#c79a68', cap: '#7a5230', ph: 10, pw: 13 },
        { base: '#b3a78f', top: '#cfc5ae', cap: '#9a8f79', ph: 9, pw: 12 },
        { base: '#c4b79a', top: '#ddd2b8', cap: '#6b4628', ph: 12, pw: 16 },
        { base: '#8f9cac', top: '#b4c0cd', cap: '#3f9085', ph: 13, pw: 18 },
        { base: '#665c71', top: '#8b8098', cap: '#e2ad4c', ph: 14, pw: 20 },
        { base: '#564c60', top: '#7a6c84', cap: '#e2ad4c', ph: 15, pw: 21 },
    ];
    // a prism along the tile axes; a, b are half extents in tiles
    const prism = (g, tw, th, cx, cy, a, b, z, h, L, R, top) => {
        const pt = (i, j, y) => ({ x: cx + (i * a - j * b) * tw / 2, y: cy + (i * a + j * b) * th / 2 - y });
        const outline = (pts) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.closePath(); };
        const side = (p0, p1, mat, dark) => {
            const pts = [p0, p1, { x: p1.x, y: p1.y - h }, { x: p0.x, y: p0.y - h }];
            outline(pts);
            if (typeof mat === 'string') { g.fillStyle = mat; g.fill(); }
            else { g.save(); g.clip(); g.transform((p1.x - p0.x) / mat.width, (p1.y - p0.y) / mat.width, 0, h / mat.height, p0.x, p0.y - h); g.drawImage(mat, 0, 0); g.restore(); outline(pts); }
            if (dark) { g.fillStyle = 'rgba(22,10,44,0.32)'; g.fill(); }
            g.strokeStyle = A.EDGE; g.lineWidth = 0.6; g.stroke();
        };
        side(pt(-1, 1, z), pt(1, 1, z), L, false); side(pt(1, 1, z), pt(1, -1, z), R, true);
        outline([pt(-1, 1, z + h), pt(1, 1, z + h), pt(1, -1, z + h), pt(-1, -1, z + h)]); g.fillStyle = top; g.fill(); g.strokeStyle = A.EDGE; g.lineWidth = 0.6; g.stroke();
    };
    // a crop of the material, so the stones stay readable on such small faces
    const wallMat = (t, k) => cached(`k-wall|${t}|${k}`, () => {
        const base = WALL[t].base, src = t < 3 ? M.field(base, 60 + k) : t === 3 ? M.ashlar(base, 3, 60 + k) : M.basalt(base, t === 5, 60 + k), c = mk(48, 48);
        c.getContext('2d').drawImage(src, k * 30, 0, 60, 72, 0, 0, 48, 48);
        return c;
    });
    const stake = (g, x, y, w, h, col) => {
        const gr = g.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, shade(col, 0.95)); gr.addColorStop(0.35, shade(col, 1.2)); gr.addColorStop(1, shade(col, 0.56));
        g.fillStyle = gr; g.strokeStyle = 'rgba(50,26,10,0.9)'; g.lineWidth = 0.6;
        g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w, y - h); g.lineTo(x, y - h - w * 1.9); g.lineTo(x + w, y - h); g.lineTo(x + w, y); g.quadraticCurveTo(x, y + w * 0.7, x - w, y); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#e8c794'; g.beginPath(); g.moveTo(x - w, y - h); g.lineTo(x, y - h - w * 1.9); g.lineTo(x + w * 0.2, y - h + w * 0.3); g.closePath(); g.fill();
    };
    P.wall = (g, geo, tier, mask = 0) => {
        const { hk } = geo, t = Math.min(5, tier - 1), W = WALL[t], tw = K.data.CFG.tileW, th = K.data.CFG.tileH;       // drawn at the real tile size
        const hw = W.pw * hk, ha = W.ph * hk;                      // heights of post and arm
        geo.shadowAt(2, 2, tw * 0.7, th * 0.7, 0.7);
        const dir = (sx, sy, k) => ({ x: (sx - sy) * tw / 2 * k, y: (sx + sy) * th / 2 * k });
        if (t === 0) {                           // stakes of uneven height, lashed with rope
            const run = (sx, sy, ks) => {
                for (const k of ks) { const q = dir(sx, sy, k); stake(g, q.x, q.y + 1, 2.05, ha * (0.88 + 0.22 * A.hash2(sx * 7 + k * 40, sy * 5 + 3)), W.base); }
                const a = dir(sx, sy, ks[0]), b = dir(sx, sy, ks[1]), y = 1.4 - ha * 0.52; g.strokeStyle = '#e6d6a8'; g.lineWidth = 1; g.beginPath(); g.moveTo(a.x, a.y + y); g.lineTo(b.x, b.y + y); g.stroke();
            };
            if (mask & 4) run(-1, 0, [0.5, 0.34]);
            if (mask & 8) run(0, -1, [0.5, 0.34]);
            stake(g, 0, 1.6, 3.1, hw, shade(W.base, 0.92));
            g.strokeStyle = '#e6d6a8'; g.lineWidth = 1.2; for (const k of [0.42, 0.54]) { g.beginPath(); g.moveTo(-3, 1.4 - hw * k); g.quadraticCurveTo(0, 3 - hw * k, 3, 1.4 - hw * k); g.stroke(); }
            if (mask & 1) run(1, 0, [0.34, 0.5]);
            if (mask & 2) run(0, 1, [0.34, 0.5]);
            return;
        }
        const texL = wallMat(t, 0), texR = wallMat(t, 1), lip = 1.8 * hk;
        const arm = (sx, sy) => {
            const c = dir(sx, sy, 0.26), a = sx ? 0.27 : 0.17, b = sx ? 0.17 : 0.27;
            prism(g, tw, th, c.x, c.y, a, b, 0, ha, texL, texR, W.top);
            if (t === 1) {                       // loose stones along the top
                for (const k of [0.16, 0.36]) { const q = dir(sx, sy, k); g.fillStyle = shade(W.top, 0.96 + k * 0.3); g.strokeStyle = A.EDGE; g.lineWidth = 0.6; g.beginPath(); g.ellipse(q.x, q.y - ha - 0.6, 3, 2, 0, 0, 7); g.fill(); g.stroke(); }
                return;
            }
            if (t === 2) prism(g, tw, th, c.x, c.y, a + (sx ? 0 : 0.02), b + (sx ? 0.02 : 0), ha * 0.42, 2 * hk, W.cap, shade(W.cap, 0.8), W.cap);     // the timber course
            prism(g, tw, th, c.x, c.y, a + (sx ? 0 : 0.035), b + (sx ? 0.035 : 0), ha, lip, shade(W.cap, 1.05), shade(W.cap, 0.8), shade(W.cap, 1.22));
        };
        if (mask & 4) arm(-1, 0);
        if (mask & 8) arm(0, -1);
        const e = t >= 3 ? 0.29 : 0.27;
        prism(g, tw, th, 0, 0, e, e, 0, hw, texL, texR, W.top);
        if (t === 1) {                           // a boulder sits on each dry-stone post
            g.fillStyle = W.top; g.strokeStyle = 'rgba(40,28,20,0.85)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(0, -hw - 1.4, 4.6, 3.4, 0, 0, 7); g.fill(); g.stroke();
            g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(-1.4, -hw - 2.6, 1.8, 0.9, 0, 0, 7); g.fill();
            g.fillStyle = 'rgba(104,128,58,0.85)'; g.beginPath(); g.ellipse(2, -hw * 0.3, 1.7, 1, 0, 0, 7); g.fill();
        } else {
            if (t === 2) for (const k of [0.3, 0.68]) prism(g, tw, th, 0, 0, e + 0.015, e + 0.015, hw * k, 1.9 * hk, W.cap, shade(W.cap, 0.8), W.cap);
            prism(g, tw, th, 0, 0, e + 0.05, e + 0.05, hw, lip, shade(W.cap, 1.08), shade(W.cap, 0.8), shade(W.cap, 1.2));
            const y = -hw - lip;
            if (t < 4) {                         // little hipped caps: shingle, then copper
                const sx = (e + 0.03) * tw, sy = (e + 0.03) * th, tip = y - (t === 2 ? 4.6 : 7) * hk, col = t === 2 ? '#7f8c49' : W.cap; g.lineWidth = 0.6; g.strokeStyle = A.EDGE;
                g.fillStyle = shade(col, 1.12); g.beginPath(); g.moveTo(-sx, y); g.lineTo(0, y + sy); g.lineTo(0, tip); g.closePath(); g.fill(); g.stroke();
                g.fillStyle = shade(col, 0.7); g.beginPath(); g.moveTo(sx, y); g.lineTo(0, y + sy); g.lineTo(0, tip); g.closePath(); g.fill(); g.stroke();
                if (t === 3) { g.fillStyle = '#c47b42'; g.beginPath(); g.arc(0, tip, 1.2, 0, 7); g.fill(); }
            } else if (t === 4) {                // a lit lantern
                g.fillStyle = '#2b2226'; g.fillRect(-2, y - 4.6, 4, 5); g.fillStyle = '#ffb657'; g.fillRect(-1.2, y - 3.8, 2.4, 3.2);
                g.fillStyle = W.cap; g.beginPath(); g.moveTo(-2.8, y - 4.4); g.lineTo(0, y - 7.4); g.lineTo(2.8, y - 4.4); g.closePath(); g.fill(); geo.light(0, y - 3, 6, '#ffb657');
            } else {                             // an open fire basket
                g.fillStyle = '#241a1e'; g.strokeStyle = 'rgba(0,0,0,0.9)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-3.6, y - 1.4); g.lineTo(3.6, y - 1.4); g.lineTo(2.2, y + 1.2); g.lineTo(-2.2, y + 1.2); g.closePath(); g.fill(); g.stroke();
                geo.anchor('fire', 0, y - 1.2, { s: 0.36 }); geo.light(0, y - 4, 7, '#ff7a30');
            }
        }
        if (mask & 1) arm(1, 0);
        if (mask & 2) arm(0, 1);
    };
    P.wall.up = 44;
})(window.KOE = window.KOE || {});
