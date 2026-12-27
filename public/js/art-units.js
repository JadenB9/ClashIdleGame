/* ============================================================
   Moving parts: the turrets that aim, and the small animations that
   hang off buildings (flags, fire, smoke, sparkles, window glow).
   Everything here draws straight to the canvas every frame.
   Loads after art-raiders.js, whose pens it borrows.
   ============================================================ */
(function (K) {
    'use strict';
    const A = K.art;
    const U = K.util;
    const { shade } = U;
    const TAU = Math.PI * 2;

    const flame = (g, x, y, s, t, seed = 0) => {
        const f = (k) => 1 + Math.sin(t * 9 + seed + k) * 0.14;
        const layers = [['#e8381a', 1], ['#ff8a1c', 0.72], ['#ffd84a', 0.42]];
        for (const [col, k] of layers) {
            const h = 15 * s * k * f(k * 4), w = 6.5 * s * k;
            g.fillStyle = col;
            g.beginPath();
            g.moveTo(x, y - h);
            g.quadraticCurveTo(x + w * 1.1, y - h * 0.35, x + w * 0.7, y);
            g.quadraticCurveTo(x, y + w * 0.35, x - w * 0.7, y);
            g.quadraticCurveTo(x - w * 1.1, y - h * 0.35, x, y - h);
            g.fill();
        }
    };

    // a soft round light, drawn once per color
    const glowSprite = (col) => A.cached('glow|' + col, () => {
        const c = A.mk(64, 64), g = c.getContext('2d');
        const [r, gg, b] = U.hexToRgb(col);
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, `rgba(${r},${gg},${b},0.9)`); gr.addColorStop(0.35, `rgba(${r},${gg},${b},0.35)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        return c;
    });

    // ======================================================
    // TURRET PARTS (origin at the sprite's 'mount' anchor)
    // st: { ang, rec, fl, t, tier, hasTarget }
    // ======================================================
    const dyn = {};
    const { cut, bone, line } = A.pens;
    const INK = 'rgba(30,15,12,0.92)', GLINT = 'rgba(255,240,210,0.36)';
    // Lay a part flat on its deck: turned on the ground plane, then seen from above at an angle.
    // Everything drawn after this points along +x at the target.
    const FLAT = 0.7;
    const flat = (g, ang) => { const c = Math.cos(ang); g.scale(1, FLAT); g.rotate(Math.atan2(Math.sin(ang) / FLAT, c)); if (c < 0) g.scale(1, -1); };
    const burst = (g, x, y, r, f) => { g.fillStyle = `rgba(255,150,50,${f})`; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, k = (i % 2 ? 0.45 : 1) * r * (0.7 + f * 0.6); g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fill(); g.fillStyle = `rgba(255,240,190,${f})`; g.beginPath(); g.arc(x, y, r * 0.34 * f + 1, 0, TAU); g.fill(); };

    // hooped wood, iron, a copper pair, a black and brass pair
    const GUN = [{ body: '#8a5f38', band: '#8b8f9a' }, { body: '#5b5f6a', band: '#8b8f9a' }, { body: '#b8703c', band: '#7a4526' }, { body: '#3a363e', band: '#d9a441' }];
    dyn.cannon = (g, st) => {
        const m = GUN[st.tier - 1];
        g.fillStyle = 'rgba(20,10,20,0.3)'; g.beginPath(); g.ellipse(0, 7, 12, 7, 0, 0, TAU); g.fill();
        g.save(); g.translate(0, 4); flat(g, st.ang); cut(g, 'M-13 -7 L7 -6 L7 -3 L-13 -3Z M-13 7 L7 6 L7 3 L-13 3Z M-4 -3 L-1 -3 L-1 3 L-4 3Z', '#7a4f2c', null, 1.1); g.restore();
        flat(g, st.ang);
        const barrel = (off, s) => {
            g.save(); g.translate(-st.rec * 5, off); g.scale(1, s);
            cut(g, 'M-9 -6.4 Q-13 -5 -13 0 Q-13 5 -9 6.4 L6 5 L15 4.6 L16 6 L19 6 L19 -6 L16 -6 L15 -4.6 L6 -5Z', m.body, 'M-12.6 1.4 Q-12.4 5 -9 6.4 L6 5 L15 4.6 L16 6 L19 6 L19 1.6Z', 1.3);
            line(g, 'M-9 -3.8 L14 -2.8', GLINT, 1.5); line(g, 'M-8 -6.2 L-8 6.2 M0 -5.6 L0 5.6 M7.6 -4.8 L7.6 4.8', m.band, 2);
            cut(g, 'M-12.4 0 A2.2 2.2 0 1 1 -16.8 0 A2.2 2.2 0 1 1 -12.4 0Z', m.band, null, 1); cut(g, 'M22 0 A3 6 0 1 1 16 0 A3 6 0 1 1 22 0Z', shade(m.body, 1.2), null, 1.2); cut(g, 'M21.2 0 A2 4.2 0 1 1 17.2 0 A2 4.2 0 1 1 21.2 0Z', '#17100f', null, 0);
            if (st.tier === 4) cut(g, 'M20.4 0 A1.1 2.7 0 1 1 18.2 0 A1.1 2.7 0 1 1 20.4 0Z', '#ff8a35', null, 0);
            g.restore();
        };
        if (st.tier >= 3) { barrel(-5.6, 0.92); barrel(5.6, 0.92); } else barrel(0, 1.3);
        if (st.fl > 0) burst(g, 24, 0, 12, st.fl);
    };
    dyn.archer = (g, st) => {
        const a = st.ang, cloth = A.kit.AGE[st.tier - 1].cloth, d = st.rec * 6;
        g.scale(Math.cos(a) >= 0 ? 1.12 : -1.12, 1.12);
        cut(g, 'M-3 -6 L-2.6 0 L-0.4 0 L0 -5 L0.8 0 L3 0 L3 -6Z', '#5a4630', null, 0.9);
        cut(g, 'M-3 -12 Q-7 -8 -6 -2 L-2 -4Z', shade(cloth, 0.75), null, 1); cut(g, 'M-3.8 -4 L-3.2 -12 Q0 -13.4 3.2 -12 L3.8 -4Z', cloth, 'M-3.8 -4 L-3.2 -12 L-1 -12.8 L-1.4 -4Z', 1); g.fillStyle = '#4a2f1c'; g.fillRect(-3.4, -7, 6.9, 1.4);
        g.fillStyle = '#e0ae84'; g.beginPath(); g.arc(0.8, -15.4, 3, 0, TAU); g.fill(); g.fillStyle = '#22110e'; g.fillRect(1.2, -16, 0.9, 1.1); g.fillRect(2.8, -16, 0.8, 1.1);
        cut(g, 'M2.6 -18.4 Q-0.6 -17.6 -0.2 -14.4 Q0 -12.6 1.4 -11.8 Q-3 -11.2 -4 -13.6 Q-4.6 -18 -6.4 -19.4 Q0 -21.4 2.6 -18.4Z', shade(cloth, 0.86), null, 1);
        g.translate(1.6, -10); g.rotate(Math.atan2(Math.sin(a), Math.abs(Math.cos(a))));
        line(g, 'M1 -10 Q8 -5 7 0 Q8 5 1 10', INK, 3); line(g, 'M1 -10 Q8 -5 7 0 Q8 5 1 10', '#a87443', 1.6); g.strokeStyle = '#efe6cf'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(1, -10); g.lineTo(1 - d, 0); g.lineTo(1, 10); g.stroke();
        bone(g, [[-1, 0.6], [1 - d, 0]], 1.6, cloth); bone(g, [[0, 1], [6.4, 0]], 1.7, cloth);
        if (st.hasTarget || d > 0) { bone(g, [[1 - d, 0], [13, 0]], 0.7, '#d9c79a'); cut(g, 'M16.4 0 L12.4 -1.9 L12.4 1.9Z', '#dfe3e8', null, 0.6); }
    };
    // a squat pot, not a tube
    dyn.mortar = (g, st) => {
        const m = GUN[st.tier - 1];
        g.rotate(Math.max(-0.42, Math.min(0.42, Math.cos(st.ang) * 0.38))); g.translate(0, st.rec * 4);
        cut(g, 'M-6 2 Q-10.6 -2 -8.6 -8 L-8 -13 L-10.4 -15 L-10.4 -18 L10.4 -18 L10.4 -15 L8 -13 L8.6 -8 Q10.6 -2 6 2 Q0 4 -6 2Z', m.body, 'M2 -18 L10.4 -18 L10.4 -15 L8 -13 L8.6 -8 Q10.6 -2 6 2 Q3 3 1 3 Q6 -6 2 -18Z', 1.3); line(g, 'M-6.4 -13 L-6.8 -6', GLINT, 1.6); line(g, 'M-8.6 -7 Q0 -4.6 8.6 -7', m.band, 2.2); line(g, 'M-10 -15.4 Q0 -12.4 10 -15.4', m.band, 1.8);
        cut(g, 'M10.4 -18 A10.4 4.6 0 1 1 -10.4 -18 A10.4 4.6 0 1 1 10.4 -18Z', shade(m.body, 1.12), null, 1.2); cut(g, 'M7.4 -17.8 A7.4 3 0 1 1 -7.4 -17.8 A7.4 3 0 1 1 7.4 -17.8Z', '#17100f', null, 0); if (st.tier === 4) cut(g, 'M5.2 -17 A5.2 1.8 0 1 1 -5.2 -17 A5.2 1.8 0 1 1 5.2 -17Z', 'rgba(255,122,36,0.7)', null, 0);
        if (st.fl > 0) burst(g, 0, -23, 11, st.fl);
    };
    // rockets on a tilted rack, always pointing up at the sky; one more with every age
    dyn.airdef = (g, st) => {
        const n = st.tier + 1, C = A.kit.AGE[st.tier - 1], w = 4.6, h = (n - 1) * w;
        g.scale(Math.cos(st.ang) < 0 ? -1 : 1, 1); g.rotate(-0.92 + Math.max(-0.45, Math.min(0.45, Math.sin(st.ang) * 0.5))); g.translate(-st.rec * 4, -h / 2);
        cut(g, `M-10 -4 L5 -4 L5 ${h + 4} L-10 ${h + 4}Z`, st.tier < 3 ? '#8f5f35' : C.metal, `M-10 ${h} L5 ${h} L5 ${h + 4} L-10 ${h + 4}Z`, 1.2);
        for (let i = 0; i < n; i++) {
            g.save(); g.translate(0, i * w); g.fillStyle = '#2a1a16'; g.fillRect(-9, -1.8, 14, 3.6); const tip = i % 2 ? '#e0a93a' : '#b8402c';
            if (i || st.rec <= 0.35) { cut(g, 'M-8 -1.7 L9 -1.7 L9 1.7 L-8 1.7Z', '#e9dcc0', 'M-8 0.4 L9 0.4 L9 1.7 L-8 1.7Z', 0.8); cut(g, 'M9 -2.5 L15 0 L9 2.5Z', tip, null, 0.8); g.fillStyle = tip; g.fillRect(-1, -1.7, 1.8, 3.4); }
            g.restore();
        }
        const straps = `M-6 -4.4 L-6 ${h + 4.4} M3 -4.4 L3 ${h + 4.4}`; line(g, straps, INK, 2.6); line(g, straps, C.trim, 1.4);
        if (st.fl > 0) burst(g, -14, 0, 9, st.fl);
    };
    // a light the size of an apple, kept in the air by the claws
    dyn.wizard = (g, st) => {
        const t = st.t, k = 1 + st.fl * 0.6;
        g.translate(0, Math.sin(t * 2) * 1.8);
        g.globalAlpha = 0.55 + 0.1 * Math.sin(t * 3); g.drawImage(glowSprite('#8fd4ff'), -17 * k, -17 * k, 34 * k, 34 * k); g.globalAlpha = 1; g.scale(k, k);
        cut(g, 'M5.6 0 A5.6 5.6 0 1 1 -5.6 0 A5.6 5.6 0 1 1 5.6 0Z', '#4f9fd0', null, 1.1);
        g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.clip(); g.fillStyle = '#a9dcf4'; for (let i = 0; i < 3; i++) { const a = t * 1.4 + i * 2.1; g.beginPath(); g.ellipse(Math.cos(a) * 3.4, Math.sin(a * 0.8) * 2.4, 3.4, 1.5, a * 0.5, 0, TAU); g.fill(); } g.fillStyle = '#f4fcff'; g.beginPath(); g.arc(-1.4, -1.6, 1.7, 0, TAU); g.fill();
    };
    dyn.frost = (g, st) => {
        const t = st.t;
        g.globalAlpha = Math.min(1, 0.26 + 0.08 * Math.sin(t * 2.4) + st.fl * 0.4); g.drawImage(glowSprite('#bfe9f8'), -26, -18, 52, 52); g.globalAlpha = 1;
        if (st.fl > 0) { const r = 10 + (1 - st.fl) * 90; g.strokeStyle = `rgba(214,242,250,${st.fl})`; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 30, r, r * 0.6, 0, 0, TAU); g.stroke(); }
        for (let i = 0; i < 6; i++) { const k = (t * 0.32 + i / 6) % 1; g.fillStyle = `rgba(240,250,253,${1 - k})`; g.fillRect(Math.sin(i * 2.4 + k * 3) * 15 - 1, -6 + k * 38, 2, 2); }      // snow, falling
    };
    dyn.tesla = (g, st) => {
        const t = st.t, n = st.hasTarget ? 5 : 2;
        g.globalAlpha = Math.min(1, (st.hasTarget ? 0.5 : 0.22) + st.fl * 0.4); g.drawImage(glowSprite('#b4cdf4'), -22, -22, 44, 44); g.globalAlpha = 1; g.lineCap = g.lineJoin = 'round';
        for (let i = 0; i < n; i++) {
            const a = st.hasTarget && i === 0 ? st.ang : Math.sin(t * 7 + i * 3.1) * TAU, L = 9 + (Math.sin(t * 13 + i * 5.7) + 1) * 6;
            g.beginPath(); g.moveTo(0, 0); for (let k = 1; k <= 4; k++) g.lineTo(Math.cos(a) * L * k / 4 + Math.sin(t * 40 + k + i) * 2.4, Math.sin(a) * L * k / 4 * 0.8 + Math.cos(t * 37 + k * 2 + i) * 2.4);
            g.strokeStyle = 'rgba(60,84,150,0.7)'; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = '#f0f6ff'; g.lineWidth = 1.1; g.stroke();
        }
    };
    dyn.xbow = (g, st) => {
        const C = A.kit.AGE[st.tier - 1], pull = st.rec * 7, k = 1 + st.tier * 0.05, arms = 'M7 -2 Q13 -9 6 -20 M7 2 Q13 9 6 20';
        g.fillStyle = 'rgba(20,10,20,0.28)'; g.beginPath(); g.ellipse(0, 6, 15, 8, 0, 0, TAU); g.fill();
        flat(g, st.ang); g.scale(k, k);
        line(g, arms, INK, 6.4); line(g, arms, st.tier < 3 ? '#a87443' : C.metal, 4.2); line(g, 'M9 -7 Q11.4 -11 8.6 -16 M9 7 Q11.4 11 8.6 16', GLINT, 1);
        cut(g, 'M-17 -3.4 L-12 -3 L16 -2.6 L18 0 L16 2.6 L-12 3 L-17 3.4 L-19 0Z', '#8a5a33', 'M-18.6 0.8 L17.4 0.8 L16 2.6 L-12 3 L-17 3.4Z', 1.2); line(g, 'M-9 -5 L-9 5 M8 -4 L8 4', C.trim, 2.4); line(g, 'M-13 -5.4 L-13 5.4', INK, 2.6); line(g, 'M-13 -5 L-13 5', '#8b8f9a', 1.3);
        g.strokeStyle = '#efe6cf'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(6, -20); g.lineTo(2 - pull, 0); g.lineTo(6, 20); g.stroke();
        bone(g, [[2 - pull, 0], [21, 0]], 1, '#d9c79a'); cut(g, 'M27 0 L20 -3 L21.6 0 L20 3Z', '#dfe3e8', null, 0.8); if (st.tier === 4) { g.fillStyle = '#ff8a35'; g.beginPath(); g.arc(21.6, 0, 1.5, 0, TAU); g.fill(); }
    };
    dyn.inferno = (g, st) => {
        const act = st.hasTarget ? 1 : 0.62, w = 3.4 + st.tier * 0.45;
        g.globalAlpha = 0.5 * act; g.drawImage(glowSprite('#ff9a3c'), -26, -32, 52, 52); g.globalAlpha = 1;
        for (const i of [-2, 2, -1, 1, 0]) flame(g, i * w, 1 - Math.abs(i) * 0.6, (1.42 - Math.abs(i) * 0.26) * act + st.fl * 0.3, st.t, i * 1.7);
    };

    // draw a turret's moving part. mount: sprite anchor, in world coords relative to building origin.
    A.drawTurret = (g, type, x, y, st) => {
        const fn = dyn[type];
        if (!fn) return;
        g.save(); g.translate(x, y);
        fn(g, st);
        g.restore();
    };
    A.hasTurret = (type) => !!dyn[type];

    // ======================================================
    // ANCHORS: flags, fire, smoke, sparkles, water...
    // ======================================================
    A.drawFlag = (g, x, y, w, col, t, seed = 0) => {
        const h = w * 0.62;
        g.save(); g.translate(x, y);
        g.fillStyle = col; g.strokeStyle = 'rgba(20,10,10,0.8)'; g.lineWidth = 0.9;
        g.beginPath(); g.moveTo(0, 0);
        const seg = 5;
        for (let i = 1; i <= seg; i++) g.lineTo(i / seg * w, Math.sin(t * 5 + seed + i * 0.9) * 1.8 * (i / seg));
        for (let i = seg; i >= 0; i--) g.lineTo(i / seg * w * (i === seg ? 0.78 : 1), h + Math.sin(t * 5 + seed + i * 0.9) * 1.8 * (i / seg));
        g.closePath(); g.fill(); g.stroke();
        g.restore();
    };
    const smokePuffs = (g, x, y, t, seed, green) => {
        for (let i = 0; i < 3; i++) {
            const k = ((t * 0.35 + i / 3 + seed * 0.13) % 1);
            const a = (1 - k) * 0.5;
            g.fillStyle = green ? `rgba(150,230,170,${a})` : `rgba(215,215,222,${a})`;
            g.beginPath(); g.arc(x + k * 9 + Math.sin(t + i) * 1.5, y - k * 26, 2.6 + k * 5, 0, TAU); g.fill();
        }
    };
    // Animated extras for a placed building. x,y = building origin on the ground.
    A.drawAnchors = (g, sp, x, y, t, seed) => {
        for (const a of sp.anchors) {
            const ax = x + a.x, ay = y + a.y;
            switch (a.name) {
                case 'flag': A.drawFlag(g, ax, ay, a.w || 14, a.color || '#c73535', t, seed); break;
                case 'smoke': smokePuffs(g, ax, ay, t, seed, a.green); break;
                case 'steam': smokePuffs(g, ax, ay, t * 1.6, seed + 2, false); break;
                case 'fire': flame(g, ax, ay, a.s || 1, t, seed); break;
                case 'crown': {          // a ring of light turning over a fully evolved building
                    g.save(); g.globalCompositeOperation = 'lighter';
                    const spr = glowSprite('#ffd86a');
                    g.globalAlpha = 0.5 + 0.2 * Math.sin(t * 2 + seed);
                    g.drawImage(spr, ax - a.r * 1.6, ay - a.r * 1.1, a.r * 3.2, a.r * 2.2);
                    g.globalAlpha = 1;
                    for (let i = 0; i < 5; i++) {
                        const ang = t * 1.3 + i / 5 * TAU, px = ax + Math.cos(ang) * a.r * 1.5, py = ay + Math.sin(ang) * a.r * 0.45;
                        g.fillStyle = i % 2 ? '#fff0b0' : '#ffd34a';
                        g.beginPath(); g.moveTo(px, py - 3); g.lineTo(px + 1.7, py); g.lineTo(px, py + 3); g.lineTo(px - 1.7, py); g.closePath(); g.fill();
                    }
                    g.restore();
                    break;
                }
                case 'sparkle': {
                    const k = (Math.sin(t * 3 + seed * 5 + a.x * 0.7) + 1) / 2;
                    if (k > 0.82) {
                        const s = (k - 0.82) / 0.18 * 3.4;
                        g.strokeStyle = a.color || '#fff'; g.lineWidth = 1;
                        g.beginPath(); g.moveTo(ax - s, ay); g.lineTo(ax + s, ay); g.moveTo(ax, ay - s); g.lineTo(ax, ay + s); g.stroke();
                    }
                    break;
                }
                case 'liquid': {
                    g.save(); g.globalAlpha = 0.55; g.strokeStyle = '#eaffd8'; g.lineWidth = 1; g.lineCap = 'round';
                    for (let i = 0; i < 3; i++) {
                        const ph = t * 1.1 + i * 2.1;
                        const px = ax + Math.sin(ph) * a.rx * 0.5, py = ay + Math.cos(ph * 1.3) * a.ry * 0.45;
                        g.beginPath(); g.moveTo(px - 3.5, py); g.quadraticCurveTo(px, py - 1.4, px + 3.5, py); g.stroke();
                    }
                    for (let i = 0; i < 3; i++) {
                        const k = ((t * 0.45 + i / 3 + seed) % 1);
                        g.globalAlpha = (1 - k) * 0.8; g.fillStyle = '#eaffd8';
                        g.beginPath(); g.arc(ax + (i - 1) * 6, ay - k * 18, 1.4 - k * 0.5, 0, TAU); g.fill();
                    }
                    g.restore();
                    break;
                }
                case 'gear': {
                    g.save(); g.translate(ax, ay); g.rotate(t * 3);
                    g.strokeStyle = a.color || '#8a7a68'; g.lineWidth = 1.4;
                    for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(1, 0); g.lineTo(a.r, 0); g.stroke(); }
                    g.restore();
                    break;
                }
                case 'bubbles':
                    g.save(); g.fillStyle = 'rgba(210,255,235,0.8)';
                    for (let i = 0; i < 4; i++) {
                        const k = ((t * 0.5 + i / 4 + seed) % 1);
                        g.globalAlpha = (1 - k) * 0.85;
                        g.beginPath(); g.arc(ax + Math.sin(i * 2.7 + t) * a.rx * 0.5, ay - k * a.h, 1.2 + (i % 2), 0, TAU); g.fill();
                    }
                    g.restore();
                    break;
                case 'ripple':
                    g.save(); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1;
                    for (let i = 0; i < 2; i++) { const k = ((t * 0.6 + i * 0.5) % 1); g.globalAlpha = 1 - k; g.beginPath(); g.ellipse(ax, ay, a.rx * (0.15 + k * 0.7), a.ry * (0.15 + k * 0.7), 0, 0, TAU); g.stroke(); }
                    g.restore();
                    break;
                case 'fountain':
                    g.save(); g.strokeStyle = 'rgba(190,240,255,0.9)'; g.fillStyle = 'rgba(190,240,255,0.9)'; g.lineWidth = 1.2; g.lineCap = 'round';
                    for (let i = 0; i < 6; i++) {
                        const dir = i / 6 * TAU, k = ((t * 0.9 + i * 0.17) % 1);
                        const r = k * 22, up = Math.sin(k * Math.PI) * 14;
                        g.globalAlpha = 1 - k * 0.5;
                        g.beginPath(); g.arc(ax + Math.cos(dir) * r, ay + a.bowl * 0 + 10 + Math.sin(dir) * r * 0.5 - up, 1.3, 0, TAU); g.fill();
                    }
                    g.globalAlpha = 0.8; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax, ay - 8 - Math.sin(t * 6) * 2); g.stroke();
                    g.restore();
                    break;
            }
        }
    };
    // Warm glow behind lit windows and fires at night. amount 0..1
    A.drawLights = (g, sp, x, y, amount) => {
        if (amount <= 0 || !sp.lights.length) return;
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, amount);
        for (const l of sp.lights) {
            const spr = glowSprite(l.color);
            const r = l.r * 1.7;
            g.drawImage(spr, x + l.x - r, y + l.y - r, r * 2, r * 2);
        }
        g.restore();
    };

    A.flame = flame;
    A.dyn = dyn;
    A.glowSprite = glowSprite;
})(window.KOE = window.KOE || {});
