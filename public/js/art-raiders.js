/* ============================================================
   Raiders. Everyone stands with their feet at (0,0) and faces right;
   A.drawEnemy flips them. Drawn straight to the canvas every frame, so
   shapes are flat fills with one shadow tone and no gradients.
   ============================================================ */
(function (K) {
    'use strict';
    const A = K.art;
    const { shade } = K.util;
    const TAU = Math.PI * 2, INK = 'rgba(30,15,12,0.92)', DUSK = 'rgba(34,12,26,0.26)', IRON = '#7f828c', WOOD = '#8f5f35';

    // ---------- pens ----------
    const paths = new Map();
    const P = (d) => { let p = paths.get(d); if (!p) paths.set(d, p = new Path2D(d)); return p; };
    // a shape from an SVG path, with an optional second path for its shaded side
    const cut = (g, d, col, dark, lw = 1.1) => {
        const p = P(d); g.fillStyle = col; g.fill(p);
        if (dark) { g.fillStyle = DUSK; g.fill(P(dark)); }
        if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(p); }
    };
    const oval = (g, x, y, rx, ry, col, lw = 1) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } };
    const bone = (g, pts, w, col) => {
        g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.strokeStyle = INK; g.lineWidth = w + 1.7; g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke();
    };
    const line = (g, d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke(P(d)); };
    const at = (g, x, y, fn, r = 0) => { g.save(); g.translate(x, y); if (r) g.rotate(r); fn(); g.restore(); };

    // ---------- heads ----------
    // o: nose, ear ('point' or null for none), eye color, tusks, beard (no mouth)
    const face = (g, x, y, r, skin, o = {}) => {
        if (o.ear === 'point') at(g, x, y, () => { g.scale(r / 5, r / 5); cut(g, 'M-1.5 -1.75 L-10.5 -3.75 L-1.75 2Z', shade(skin, 0.86)); });
        oval(g, x, y, r, r * 0.96, skin);
        g.fillStyle = DUSK; g.beginPath(); g.arc(x, y, r - 0.4, 0.5, 2.7); g.quadraticCurveTo(x, y + r * 0.34, x + r * 0.86, y + r * 0.44); g.fill();
        if (o.ear === undefined) oval(g, x - r * 0.46, y + r * 0.1, r * 0.2, r * 0.28, shade(skin, 0.86), 0.7);
        const n = o.nose || 1; oval(g, x + r * (0.86 + n * 0.1), y + r * 0.14, r * 0.24 * n, r * 0.2 * Math.sqrt(n), shade(skin, 0.95), 0.8);
        for (const ex of [0.14, 0.62]) { if (o.eye) oval(g, x + r * ex, y - r * 0.12, r * 0.24, r * 0.2, o.eye, 0.5); g.fillStyle = '#22110e'; g.beginPath(); g.arc(x + r * (ex + (o.eye ? 0.06 : 0)), y - r * 0.12, r * (o.eye ? 0.1 : 0.15), 0, TAU); g.fill(); }
        g.strokeStyle = '#22110e'; g.lineWidth = r * 0.17; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r * 0.12, y - r * 0.5); g.lineTo(x + r * 0.3, y - r * 0.36); g.moveTo(x + r * 0.5, y - r * 0.36); g.lineTo(x + r * 0.84, y - r * 0.48); g.stroke();
        if (o.beard) return;
        g.lineWidth = r * 0.13; g.beginPath(); g.moveTo(x + r * 0.16, y + r * 0.52); g.lineTo(x + r * 0.76, y + r * 0.5); g.stroke();
        if (o.tusks) { g.fillStyle = '#f1e8d2'; for (const tx of [0.16, 0.64]) { g.beginPath(); g.moveTo(x + r * tx, y + r * 0.56); g.lineTo(x + r * (tx + 0.1), y + r * 0.02); g.lineTo(x + r * (tx + 0.24), y + r * 0.56); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.5; g.stroke(); } }
    };
    const skull = (g, x, y, r) => at(g, x, y, () => {
        g.scale(r / 5, r / 5);
        cut(g, 'M-5 -1 Q-5 -5.4 0 -5.4 Q5.4 -5.4 5.2 -0.4 L4.4 1.6 L4.4 4.4 L-0.4 4.6 L-1 2.2 Q-5 2.4 -5 -1Z', '#e9dfc6', 'M-5 -1 Q-4 1 -0.6 1 L4.6 1.2 L4.4 4.4 L-0.4 4.6 L-1 2.2 Q-5 2.4 -5 -1Z');
        oval(g, 0.4, -0.8, 1.3, 1.6, '#1d1210', 0); oval(g, 3.8, -0.8, 1, 1.5, '#1d1210', 0); line(g, 'M0.8 3 L4 3 M1.8 2.2 L1.8 4 M3 2.2 L3 4', '#1d1210', 0.5);
    });

    // ---------- tools and weapons, held at (0,0) and pointing along +x ----------
    const TOOL = {
        axe: (g) => { bone(g, [[-4, 0], [9, 0]], 1.5, WOOD); cut(g, 'M6 -1 L5 -6 Q10.6 -6.4 11.4 -0.6 Q10 1 6 1Z', '#b9bec8', 'M9 -5.6 Q11 -4 11.4 -0.6 Q10 1 8.4 1Z'); },
        knife: (g) => { cut(g, 'M0 -1.2 L7 -1.2 L9.4 0.6 L0 1.2Z', '#b9bec8', null, 0.9); cut(g, 'M-2.6 -1.2 L0.4 -1.2 L0.4 1.2 L-2.6 1.2Z', '#5c3a22', null, 0.8); },
        cleaver: (g) => { bone(g, [[-3, 0], [3, 0]], 1.7, '#5c3a22'); cut(g, 'M2 -3.4 L12 -4 Q13.4 -1 12 1.6 L2 1.8Z', '#a3a8b2', 'M2 -0.4 L12.8 -1 L12 1.6 L2 1.8Z'); },
        maul: (g) => { bone(g, [[-4, 0], [12, 0]], 2.3, WOOD); cut(g, 'M8 -6 L14 -7 L18 -3 L17.4 3.6 L13 6.6 L8.4 5Z', '#9a958c', 'M14 -7 L18 -3 L17.4 3.6 L13 6.6 L12 1Z'); line(g, 'M9 -5 L13 5.6 M13 -6.4 L9 4.8', '#d9c79a', 1.1); },
        club: (g) => { cut(g, 'M-3 -1.2 L4 -1.8 Q12 -5 16 -3 Q18 0 16 3.2 Q12 4.8 4 1.8 L-3 1.2Z', '#7a5230', 'M4 0.4 Q12 1.4 17 0 Q17.4 2 16 3.2 Q12 4.8 4 1.8Z'); line(g, 'M8 -1.6 L12 -2.4 M10 1 L14 1.6', '#4c3018', 0.8); },
        spiked: (g) => { TOOL.club(g); for (const d of ['M7.8 -3.4 L8.4 -7 L10.2 -3.4Z', 'M12.8 -3.6 L15 -7 L15.2 -3.6Z', 'M16.4 -1.2 L20.6 0 L16.4 1.2Z', 'M12.8 3.8 L15 7.2 L15.2 3.8Z', 'M7.8 3.2 L8.4 6.6 L10.2 3.2Z']) cut(g, d, '#c9ced6', null, 0.7); },
        bow: (g, ph, atk) => { line(g, 'M2 -9 Q8.4 -4 7 0 Q8.4 4 2 9', INK, 3); line(g, 'M2 -9 Q8.4 -4 7 0 Q8.4 4 2 9', '#9a6a3c', 1.6); g.strokeStyle = '#efe6cf'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(2, -9); g.lineTo(2 - atk * 5, 0); g.lineTo(2, 9); g.stroke(); bone(g, [[2 - atk * 5, 0], [11, 0]], 0.6, '#d9c79a'); cut(g, 'M14 0 L10.4 -1.7 L10.4 1.7Z', '#c9ced6', null, 0.6); },
        none: () => {},
    };

    // ---------- the walking body ----------
    // w, hip: half widths at shoulder and hem; robe: the hem hides the legs; hold: a fixed arm angle
    const figure = (g, k, ph, atk) => {
        g.save(); g.scale(k.s, k.s);
        const sw = Math.sin(ph) * 3.2, bob = Math.abs(Math.cos(ph)) * 1.1, w = k.w, hip = k.hip || w, aw = k.arm || 2.7, lw = k.leg || 3, top = k.top || -16.6, sl = k.sleeve || k.coat;
        const leg = (x, d) => { bone(g, [[x, -8], [x + d * 0.6 + 0.6, -4.2], [x + d, -1]], lw, d > 0 === x > 0 ? k.pants : shade(k.pants, 0.82)); at(g, x + d, 0, () => cut(g, 'M-2 -2.2 L1.6 -2.2 Q4.2 -1.6 4 0.7 L-2 0.7Z', k.boots || '#4a2f1c', null, 0.9)); };
        if (!k.robe) { leg(-w * 0.45, -sw); leg(w * 0.45, sw); }
        g.translate(0, -bob);
        if (k.behind) k.behind(g, ph, atk);
        if (k.hold == null) bone(g, [[-w * 0.6, top + 2], [-w - 1 + sw * 0.4, top + 6], [-w * 0.7 + sw * 0.7, top + 9.4]], aw, shade(sl, 0.8));
        if (k.bony) {
            bone(g, [[0, top + 1], [0.4, -8]], 1.3, '#cfc3a4');
            for (let i = 0; i < 3; i++) { g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, top + 2 + i * 2.3, w - i * 0.5, 1.5, 0, -0.3, Math.PI + 0.3); g.stroke(); g.strokeStyle = '#e9dfc6'; g.lineWidth = 1.2; g.stroke(); }
            cut(g, 'M-3 -9 L3.4 -9 L2.4 -6.4 L-2 -6.4Z', '#d9cdb0', null, 0.9);
        } else {
            const hem = k.robe ? 0.2 : -6.4, f = k.robe ? sw * 0.5 : 0;
            g.beginPath(); g.moveTo(-w + 0.8, top); g.quadraticCurveTo(0, top - 1.6, w - 0.8, top); g.quadraticCurveTo(w + (k.belly || 0.4), top + 5, hip + f, hem);
            if (k.ragged) for (let i = 1; i < 6; i++) g.lineTo(hip + f - i * hip / 3, hem + (i % 2 ? -1.8 : 0.4)); else g.quadraticCurveTo(0, hem + 1.2, -hip + f, hem);
            g.lineTo(-hip + f * 0.6, hem); g.quadraticCurveTo(-w - 0.4, top + 5, -w + 0.8, top); g.closePath();
            g.fillStyle = k.coat; g.fill(); g.save(); g.clip(); g.fillStyle = DUSK; g.fillRect(-w - 6, top - 2, w * 0.9 + 5, 24); if (k.hem) { g.fillStyle = k.hem; g.fillRect(-w - 6, hem - 2, w * 2 + 14, 4); } if (k.cloth) { g.save(); k.cloth(g); g.restore(); } g.restore();
            g.strokeStyle = INK; g.lineWidth = 1.1; g.lineJoin = 'round'; g.stroke();
            if (k.belt) { g.fillStyle = k.belt; g.fillRect(-w + 0.2, -9.8, w * 2 - 0.2, 1.9); g.fillStyle = '#d9b05a'; g.fillRect(1, -10, 2, 2.3); }
        }
        if (k.over) k.over(g);
        at(g, k.hx || 0.6, k.hy || top - 3.4, () => k.head(g));
        if (k.after) k.after(g, ph);
        const held = k.hold != null, a = held ? k.hold + Math.sin(ph) * 0.05 + atk * (k.swing || 0.4) : 0.34 + atk * 0.3 + Math.sin(ph) * 0.12, L = k.reach || 7, ax = w * 0.62, ay = top + 2, X = ax + Math.cos(a) * L, Y = ay + Math.sin(a) * L;
        bone(g, [[ax, ay], [ax + Math.cos(a + 0.4) * L * 0.55, ay + Math.sin(a + 0.4) * L * 0.55], [X, Y]], aw, sl); oval(g, X, Y, aw * 0.66, aw * 0.66, k.skin, 0.8);
        at(g, X, Y, () => (typeof k.tool === 'function' ? k.tool : TOOL[k.tool || 'none'])(g, ph, atk), held ? (k.toolAng || 0) + atk * 0.3 : -1.12 + atk * 1.9 + Math.sin(ph) * 0.1);
        g.restore();
    };
    const mushroom = (g, x, y, s) => { bone(g, [[x, y], [x, y - 2 * s]], 0.9 * s, '#e9dfc6'); at(g, x, y - 2 * s, () => { g.scale(s, s); cut(g, 'M-2.4 0 Q-2 -3 0 -3 Q2 -3 2.4 0Z', '#c9682f', null, 0.8); }); };

    // ---------- the cast (heads are drawn round their own middle) ----------
    const CAST = {
        // red braids, a round shield on the back, a bearded axe
        barbarian: { s: 1, w: 5, hip: 5.6, skin: '#dfa87c', coat: '#5f7f7d', sleeve: '#dfa87c', pants: '#6b4a30', hem: '#c9a05c', belt: '#4a2f1c', arm: 3, tool: 'axe',
            behind: (g) => { oval(g, -6, -12.4, 5.6, 6.6, '#a8472f', 1.2); line(g, 'M-6 -18.6 L-6 -6.4 M-11 -12.4 L-1 -12.4', '#e2bd6e', 1.4); oval(g, -6, -12.4, 1.8, 2, IRON, 0.9); },
            over: (g) => cut(g, 'M-6 -13.4 L-5.6 -17.4 Q0 -19.4 5.6 -17.2 L6.2 -13.4 L3.8 -14.6 L2 -12.8 L0 -14.6 L-2 -12.8 L-4 -14.8Z', '#8a6a4c', 'M-6 -13.4 L-5.6 -17.4 L-1 -18.4 L-2 -12.8 L-4 -14.8Z', 0.9),
            head: (g) => { cut(g, 'M2 -5.6 Q-6.4 -7 -6.4 1 Q-6.8 5 -8.4 6 L-3 5.4Z', '#b8481f'); face(g, 0, 0, 5, '#dfa87c', { beard: true, nose: 1.1 }); cut(g, 'M-3.6 1.4 Q-1 2.6 1 1.8 Q3 1 5.2 2.2 L4.8 5 L3.6 9.6 L2.4 6.8 L0.6 10.4 L-0.8 6.4 Q-3 5 -3.6 1.4Z', '#c9562a', 'M-3.6 1.4 L-0.4 3 L0.6 10.4 L-0.8 6.4 Q-3 5 -3.6 1.4Z', 0.9); line(g, 'M2.9 8 L4.2 7.4 M-0.2 8 L1.4 7.8', '#f0c465', 1.1); cut(g, 'M-4.9 -1.8 Q-4 -6 0.4 -5.6 Q4.4 -5.4 5 -2.2 Q0 -3.8 -4.9 -1.8Z', '#c9562a', null, 0.9); line(g, 'M-4.8 -1.9 Q0 -3.6 4.9 -2.1', '#5c3a22', 1.1); } },
        // a poacher in a rust hood
        archer: { s: 0.96, w: 4, hip: 4.9, skin: '#e0ae84', coat: '#9c5a34', pants: '#5a4630', belt: '#3a2616', tool: 'bow', hold: -0.12, swing: -0.1, reach: 6.4,
            behind: (g) => { cut(g, 'M-3 -17 Q-8.4 -12 -7.6 -4 L-1 -6Z', '#7c4226'); bone(g, [[-6, -19], [-2.4, -9]], 2.6, '#5c3a22'); for (const x of [-8, -6.4, -4.9]) { bone(g, [[x, -23.4], [x + 0.9, -19.4]], 0.6, '#d9c79a'); g.fillStyle = '#e9dfc6'; g.fillRect(x - 1, -24.2, 1.9, 2.3); } },
            head: (g) => { face(g, 0.6, 0.4, 4.5, '#e0ae84', { ear: null }); cut(g, 'M2.4 -4.6 Q-0.6 -3 -0.4 1 Q-0.4 4 1.4 5.4 Q-4 6.6 -5.8 3.4 Q-7.4 -5 -9 -6.2 Q-1 -8.6 2.4 -4.6Z', '#8a4b2b', 'M-5.8 3.4 Q-7.4 -5 -9 -6.2 Q-5 -6 -3 -1 Q-3 4 1.4 5.4 Q-4 6.6 -5.8 3.4Z'); } },
        // sackcloth, gray beard and a boulder lashed to a log
        giant: { s: 1.52, w: 8.4, hip: 8.2, belly: 3, skin: '#d59d74', coat: '#a08a5c', sleeve: '#d59d74', pants: '#5a4630', belt: '#8a6a3c', arm: 4.4, leg: 4.8, tool: 'maul', reach: 8, top: -17.4, hx: 2.2, hy: -20.4,
            cloth: (g) => { g.fillStyle = '#7f8f63'; g.fillRect(2.4, -9, 5, 4); g.fillStyle = '#b5673f'; g.fillRect(-5, -14.6, 4.6, 4); line(g, 'M2.4 -8 L1.4 -8 M2.4 -6.4 L1.4 -6.4 M-5 -14 L-6 -14 M-5 -12 L-6 -12 M-3.6 -10.6 L-3.6 -9.6', '#4a3620', 0.6); },
            head: (g) => { face(g, 0, 0, 5.4, '#d59d74', { beard: true, nose: 1.7 }); cut(g, 'M-4.6 1 Q-1 3 2.4 1.6 Q5 1.2 6 2.4 Q6.4 8.6 1.4 9 Q-4.2 8.6 -4.6 1Z', '#b9b1a2', 'M-4.6 1 L-1.6 2.4 Q-1 7 1.4 9 Q-4.2 8.6 -4.6 1Z', 0.9); line(g, 'M-4.8 -1.6 Q-5.8 0.2 -4.8 2', '#b9b1a2', 1.6); } },
        // Sapper: a miner with a cap lamp, hugging a powder keg
        wallbreaker: { s: 0.94, w: 4.4, hip: 4.8, skin: '#d9a47c', coat: '#54565e', pants: '#4a3a2c', belt: '#2e2018', hold: 0.75, swing: 0.1, reach: 5.6,
            behind: (g) => { bone(g, [[-9.4, -19], [-2, -7]], 1.4, WOOD); line(g, 'M-13.4 -17 Q-10.6 -21.6 -5 -21.4', INK, 3.2); line(g, 'M-13.4 -17 Q-10.6 -21.6 -5 -21.4', '#b9bec8', 1.8); },
            head: (g) => { face(g, 0, 0, 4.6, '#d9a47c', { beard: true, nose: 1.3 }); cut(g, 'M-1 1.6 Q3 0.4 5.4 2 Q4 4.4 2 3.4 Q0 4 -1 1.6Z', '#3a2a22', null, 0.8); cut(g, 'M-5 -0.6 Q-5.4 -6.6 0 -6.4 Q5 -6 5.2 -2 L6.4 -1.2 Q0 -3 -5 -0.6Z', '#b5813f', 'M-5 -0.6 Q-5.4 -6.6 -1.4 -6.4 Q-3 -4 -2.4 -1.6Z'); g.fillStyle = 'rgba(255,226,140,0.22)'; g.fill(P('M5 -5.6 L17 -8 L17 0 L5 -3Z')); oval(g, 4.2, -4.4, 1.6, 1.8, '#ffe39a', 0.9); },
            after: (g, ph) => at(g, 5.4, -9.6, () => { cut(g, 'M-3.4 -5 Q0 -6 3.4 -5 Q5 0 3.4 5 Q0 6 -3.4 5 Q-5 0 -3.4 -5Z', '#a5683a', 'M-3.4 -5 Q-5 0 -3.4 5 Q-1.8 5.6 -1 5.6 Q-2.4 0 -1 -5.6 Q-1.8 -5.6 -3.4 -5Z'); line(g, 'M-4.2 -2.6 Q0 -1.6 4.2 -2.6 M-4.2 2.8 Q0 3.8 4.2 2.8', '#4a4d56', 1.3); line(g, 'M0 -5.6 Q1 -9 3.6 -8.6', '#e9dfc6', 0.9); const f = 1.2 + Math.abs(Math.sin(ph * 3)) * 1.4; oval(g, 3.8, -8.8, f, f, '#ff8a2a', 0); oval(g, 3.8, -8.8, f * 0.45, f * 0.45, '#ffe9a0', 0); }, 0.16) },
        // mustard robe, long gray beard, a flame in a lantern
        wizard: { s: 1.02, w: 4.4, hip: 6, robe: true, skin: '#e0b48e', coat: '#c1892f', hem: '#6b3f24', belt: '#6b3f24', hold: -0.1, swing: -0.5, toolAng: -1.42, reach: 7,
            tool: (g, ph) => { bone(g, [[-11, 0], [12, 0]], 1.3, WOOD); at(g, 13, 0, () => { cut(g, 'M-3 -4 L3 -4 L2.4 3 L-2.4 3Z', '#4a3a2c', null, 0.9); oval(g, 0, -0.6, 1.9, 2.6 + Math.sin(ph * 4) * 0.6, '#ff8a2a', 0); oval(g, 0, 0, 0.9, 1.5, '#ffe9a0', 0); cut(g, 'M-3.6 -4 L0 -6.6 L3.6 -4Z', '#8a6a34', null, 0.8); }, 1.42); },
            head: (g) => { face(g, 0, 0, 4.6, '#e0b48e', { beard: true, nose: 1.4 }); cut(g, 'M-3.4 1 Q0 2.6 2 1.6 Q4 1 5.2 2 Q5.4 8 2.6 13.4 Q-1 9 -3.4 1Z', '#d6d0c4', 'M-3.4 1 L-0.6 2.2 Q0 8 2.6 13.4 Q-1 9 -3.4 1Z', 0.9); cut(g, 'M-8 -1.6 Q-5 -3.6 -4 -4 Q-3.6 -9.6 -7.6 -13 Q0 -12.6 3.8 -4.2 Q6 -3.8 8.4 -2.2 Q0 -4 -8 -1.6Z', '#6b4a34', 'M-8 -1.6 Q-5 -3.6 -4 -4 Q-3.6 -9.6 -7.6 -13 Q-2.4 -10 -1 -4.6 L-1 -3Z'); line(g, 'M-4 -4.3 Q0 -5.4 3.8 -4.4', '#e2a93f', 1.3); } },
        // moss shawl, straw hair, a twig crown and a green lamp on a crook
        witch: { s: 1.06, w: 4.6, hip: 6.4, robe: true, ragged: true, skin: '#c4c79a', coat: '#59683f', hem: '#43502f', hold: 0.1, swing: -0.6, toolAng: -1.35, reach: 6.8, top: -15.8, hx: 2,
            tool: (g, ph) => { bone(g, [[-10, 0], [11, 0], [14, 2.4], [13.4, 5.6]], 1.4, '#6b4a30'); oval(g, 12.6, 7.8, 2.9, 2.9, '#8fe07a', 1); oval(g, 12.6 + Math.sin(ph * 2) * 0.4, 7.8, 1.3, 1.3, '#f1ffd8', 0); },
            behind: (g) => cut(g, 'M-1 -17 Q-8 -14 -8.4 -4 L-6.4 -5.4 L-5 -3 L-3 -5Z', '#6e5a3a'),
            over: (g) => { cut(g, 'M-6 -11 Q-6 -16 -2 -17 Q4 -17.6 5.6 -14 L4 -10.4 L2 -12 L0 -9.4 L-2 -11.8 L-4 -9Z', '#7d8f50', 'M-6 -11 Q-6 -16 -2 -17 L-1 -10.6 L-2 -11.8 L-4 -9Z', 0.9); mushroom(g, -4.6, -15, 0.8); },
            head: (g) => { const twigs = 'M-3.6 -4 Q-6 -8 -4.6 -11.4 M-5.2 -8.4 L-8 -9.6 M0 -5 Q-0.8 -9.4 1.4 -12 M0 -8.6 L3 -9.4 M3 -4.4 Q5.4 -7 5.2 -10'; cut(g, 'M1 -5 Q-6.6 -6 -6.6 1 L-9 6.6 L-5.6 5.4 L-4.6 8.6 L-1 4Z', '#d3b368'); face(g, 0, 0, 4.6, '#c4c79a', { nose: 2, eye: '#f4e27a' }); line(g, twigs, INK, 2.3); line(g, twigs, '#8a6a44', 1.1); cut(g, 'M-4.6 -0.6 Q-3 -5.6 2 -5 L4.4 -3 Q0 -3.4 -4.6 -0.6Z', '#d3b368', null, 0.8); } },
        minion: { s: 0.76, w: 3.6, bony: true, skin: '#e9dfc6', coat: '#e9dfc6', pants: '#e9dfc6', boots: '#cfc3a4', arm: 1.6, leg: 1.7, tool: 'knife', head: (g) => skull(g, 0, 0, 4.8) },
        // bones under a dented cooking pot
        skeleton: { s: 1, w: 3.9, bony: true, skin: '#e9dfc6', coat: '#e9dfc6', pants: '#e9dfc6', boots: '#cfc3a4', arm: 1.7, leg: 1.8, tool: 'bow', hold: -0.12, swing: -0.1, reach: 6.4,
            behind: (g) => cut(g, 'M-2 -16.6 Q-7.6 -12 -6.8 -5 L-5 -6.6 L-3.6 -4.6 L-1.4 -7Z', '#7a4a3a'),
            head: (g) => { skull(g, 0, 0, 4.8); cut(g, 'M-5.2 -1.8 Q-5.4 -7 0 -7 Q5.6 -7 5.4 -1.8 Q0 -3.4 -5.2 -1.8Z', '#8a7a68', 'M-5.2 -1.8 Q-5.4 -7 -1 -7 Q-3 -4 -2.4 -2.6Z'); line(g, 'M-5.4 -1.9 Q0 -3.6 5.6 -1.9', '#5c5046', 1.5); } },
        // a nose, two ears and somebody else's hood
        goblin: { s: 0.9, w: 4.2, hip: 4.9, ragged: true, skin: '#8a9a3e', coat: '#7a5a3a', sleeve: '#8a9a3e', pants: '#4f3d28', belt: '#2e2018', arm: 2.3, leg: 2.5, tool: 'knife', hx: 1.6, hy: -19.4,
            head: (g) => { face(g, 0, 0, 4.8, '#8a9a3e', { ear: 'point', nose: 2.1, eye: '#ffe37a' }); cut(g, 'M-5 0.4 Q-5.6 -6 0.4 -5.8 Q4 -5.6 4.8 -3 Q0 -4 -1.6 -0.6 L-3 3Z', '#8a6540', 'M-5 0.4 Q-5.6 -6 -1.6 -5.6 Q-3.6 -2 -3 3Z'); } },
        // boar hide on the shoulders, tusks, a topknot
        orc: { s: 1.16, w: 6, hip: 5.6, skin: '#7f8b69', coat: '#5c4a3c', sleeve: '#7f8b69', pants: '#43362c', belt: '#8a6a3c', arm: 3.3, leg: 3.4, tool: 'cleaver', hx: 1.4,
            over: (g) => cut(g, 'M-7 -12.6 L-6.8 -17 Q0 -20 6.6 -16.8 L7 -13 L4.6 -14.2 L3 -12 L0.6 -14 L-1.4 -12 L-3.4 -14.2 L-5 -11.8Z', '#4a3a32', 'M-7 -12.6 L-6.8 -17 L-1 -18.6 L-1.4 -12 L-3.4 -14.2 L-5 -11.8Z', 0.9),
            head: (g) => { cut(g, 'M-1.6 -4.4 Q-3 -10 -7.4 -9.6 Q-6.4 -7 -4.4 -3Z', '#2a201c'); face(g, 0, 0, 5.1, '#7f8b69', { ear: 'point', tusks: true, eye: '#ffd98a', nose: 0.9 }); line(g, 'M-2.4 -4.6 L0.4 -5.2', '#b5813f', 1.6); } },
        // long nose, long arms, things growing on its back
        troll: { s: 1.36, w: 7, hip: 6.4, belly: 1.4, ragged: true, skin: '#7d948d', coat: '#6b5a44', sleeve: '#7d948d', pants: '#4a4034', arm: 3.8, leg: 4, tool: 'club', reach: 9, hx: 5, hy: -16.6,
            behind: (g) => { cut(g, 'M4 -18 Q-6 -22 -9 -13 Q-9 -8 -6 -7 L4 -9Z', '#64796f'); cut(g, 'M1 -18.8 Q-6 -21 -8.6 -14.6 Q-6 -16 -4.6 -14.4 Q-3 -17 -1 -15.6Z', '#7f9a45', null, 0.8); mushroom(g, -5.6, -18, 1.1); mushroom(g, -2.4, -19.6, 0.8); },
            head: (g) => { face(g, 0, 0, 5, '#7d948d', { ear: 'point', nose: 2.6, eye: '#ffe37a', tusks: true }); cut(g, 'M-4.6 -1.6 L-6.4 -6 L-2.8 -4.8 L-1.4 -8 L0.6 -5 L3.6 -6.6 L3.4 -3.2 Q-1 -4.6 -4.6 -1.6Z', '#4f5d3a', null, 0.8); } },
        // somebody's cook: apron, soup pot for a helmet, nails in the club
        ogre: { s: 1.6, w: 8.6, hip: 8.2, belly: 3.4, skin: '#b98a56', coat: '#6b4a3c', sleeve: '#b98a56', pants: '#43332a', arm: 4.3, leg: 4.6, tool: 'spiked', reach: 8, top: -17.2, hx: 1.6,
            cloth: (g) => { g.fillStyle = '#e2d3b4'; g.fill(P('M-1.4 -18 L8 -18 L13 -5 L-3 -5Z')); oval(g, 4, -10, 1.7, 1.1, 'rgba(150,60,34,0.7)', 0); oval(g, 6.6, -12.6, 0.8, 1, 'rgba(150,60,34,0.7)', 0); },
            head: (g) => { face(g, 0, 0, 5.5, '#b98a56', { nose: 1.5, tusks: true }); cut(g, 'M-6 -1.8 L-5.6 -7.6 Q0 -9.4 5.6 -7.6 L6 -1.8 Q0 -4.2 -6 -1.8Z', '#6c6f79', 'M-6 -1.8 L-5.6 -7.6 L-2 -8.6 L-2.4 -3Z'); line(g, 'M-6.4 -1.8 Q0 -4.4 6.4 -1.8', '#4a4d56', 1.6); line(g, 'M-6 -5.6 L-9 -5 L-8.6 -3 L-6 -3', INK, 1.4); } },
    };
    const THIEF = { ...CAST.goblin, s: 1.02, w: 5, hip: 6, belly: 1.6, coat: '#b5873a', skin: '#93a544', sleeve: '#93a544', tool: 'none', hold: -2.5, reach: 6, belt: '#4a2f1c',
        behind: (g) => { cut(g, 'M-4 -22 Q-2 -24 0 -21.6 Q-2 -20 -2.6 -19 Q1 -13 -3 -7.6 Q-10 -4.6 -15.4 -9 Q-17.6 -15 -10 -19.4 Q-6 -19.6 -4 -22Z', '#c9a46a', 'M-10 -19.4 Q-17.6 -15 -15.4 -9 Q-10 -4.6 -3 -7.6 Q-10 -8 -11 -13 Q-11 -17 -10 -19.4Z', 1.2); line(g, 'M-6.4 -19.6 L-1.4 -19.4', '#5c3a22', 1.5); for (const [x, y] of [[-5, -23], [-2.4, -24], [-0.4, -22.6]]) oval(g, x, y, 1.9, 1.5, '#f0c040', 0.8); cut(g, 'M-9.6 -14 L-6.4 -14.4 L-6 -11 L-9.4 -10.6Z', '#8f6f40', null, 0.6); },
        head: (g) => { face(g, 0, 0, 4.9, '#93a544', { ear: 'point', nose: 2.1, eye: '#fff0a8' }); cut(g, 'M-3 -5.4 Q-8 -9 -11 -5 Q-7.6 -5.4 -5 -2Z', '#a8472f', null, 0.9); cut(g, 'M-5 -1 Q-5 -6.4 0 -6.2 Q4.6 -6 5 -2.4 Q0 -4 -5 -1Z', '#a8472f', null, 0.9); oval(g, -11, -4.6, 1.4, 1.4, '#e9dfc6', 0.7); } };

    // ---------- Ironclad (id: pekka): a walking stove ----------
    const ironclad = (g, ph, atk) => {
        g.save(); g.scale(1.72, 1.72);
        const sw = Math.sin(ph) * 2.8, bob = Math.abs(Math.cos(ph)) * 0.8, glow = 0.75 + 0.25 * Math.sin(ph * 3), iron = '#6a6e79', rust = '#9a5a38';
        for (const [x, d, c] of [[-3.6, -sw, 0.8], [3.6, sw, 1]]) { bone(g, [[x, -7], [x + d, -2.4]], 4, shade(iron, c * 0.86)); at(g, x + d, 0, () => cut(g, 'M-3 -3.4 L2.4 -3.4 L5 -0.6 L5 0.8 L-3 0.8Z', shade(iron, c), null, 1)); }
        g.translate(0, -bob);
        bone(g, [[-5.4, -17], [-5.6, -27.6]], 2.4, '#54575f'); cut(g, 'M-8 -28 L-3.2 -28 L-3.8 -30 L-7.4 -30Z', '#43464e', null, 0.9);
        for (let i = 0; i < 3; i++) { const k = (ph * 0.12 + i / 3) % 1; oval(g, -5.6 - k * 7, -31 - k * 10, 1.4 + k * 2.6, 1.4 + k * 2.6, `rgba(90,84,88,${0.5 * (1 - k)})`, 0); }
        bone(g, [[-7, -15], [-9.4 + sw * 0.3, -9], [-7.6 + sw * 0.4, -5.4]], 3.6, shade(iron, 0.75));
        // boiler with riveted hoops and a fire door
        cut(g, 'M-7.6 -16.4 Q0 -19 7.6 -16.4 Q10.4 -11 7.6 -5 Q0 -2.6 -7.6 -5 Q-10.4 -11 -7.6 -16.4Z', iron, 'M-7.6 -16.4 Q-10.4 -11 -7.6 -5 Q-5 -4 -3 -3.8 Q-6 -11 -3.2 -17.4 Q-5.6 -17 -7.6 -16.4Z', 1.2);
        line(g, 'M-8.6 -13.6 Q0 -11.4 8.8 -13.6 M-8.8 -7.6 Q0 -5 8.8 -7.6', rust, 1.5);
        cut(g, 'M-1.6 -13 Q2.6 -14.6 6.8 -13 L7 -7 Q2.6 -5.6 -1.8 -7Z', '#2c2226', null, 1); g.fillStyle = `rgba(255,${120 + glow * 50 | 0},36,${glow})`; for (let i = 0; i < 4; i++) g.fillRect(-0.8 + i * 1.9, -12.4, 1.2, 4.8);
        g.fillStyle = '#c9ced6'; for (const [x, y] of [[-6.6, -14.6], [-7.6, -11], [-6.8, -6.4], [8.2, -10.6]]) g.fillRect(x, y, 1, 1);
        // bucket helm
        cut(g, 'M-4.4 -17 L-4 -24.6 Q0.8 -26 5.6 -24.6 L6.2 -17 Q1 -15.6 -4.4 -17Z', '#7f838f', 'M-4.4 -17 L-4 -24.6 L-1.4 -25.2 L-1.4 -16.2Z', 1.1); line(g, 'M-4.2 -23 Q1 -24.4 5.8 -23', rust, 1.2); g.fillStyle = '#1d1416'; g.fillRect(-0.4, -21.4, 6.2, 2); g.fillStyle = `rgba(255,170,60,${glow})`; g.fillRect(0.8, -21, 1.6, 1.2); g.fillRect(3.8, -21, 1.6, 1.2); line(g, 'M2.6 -19 L2.6 -17', '#1d1416', 0.8);
        oval(g, -6.4, -15.6, 3.4, 3, shade(iron, 0.9), 1);
        const a = -1.05 + atk * 2.2 + Math.sin(ph) * 0.08, X = 6 + Math.cos(a) * 8, Y = -14.6 + Math.sin(a) * 8; bone(g, [[6, -14.6], [X, Y]], 3.6, iron); oval(g, 6.4, -15.4, 3.8, 3.4, '#7f838f', 1.1); oval(g, 6.4, -15.4, 1, 1, rust, 0.6);
        at(g, X, Y, () => { bone(g, [[-5, 0], [10, 0]], 1.9, WOOD); cut(g, 'M8 -7 L15 -7 L15 7 L8 7Z', '#8b8f9a', 'M8 1 L15 1 L15 7 L8 7Z', 1.2); line(g, 'M8 -4.6 L15 -4.6 M8 4.6 L15 4.6', rust, 1.3); oval(g, 0, 0, 2.3, 2.3, iron, 0.9); }, a + 0.2);
        g.restore();
    };

    // ---------- beasts ----------
    const wolf = (g, e, ph, atk) => {
        g.save(); g.scale(e.size / 10, e.size / 10);
        const r = ph * 1.4, a = Math.sin(r) * 5, b = Math.cos(r) * 5, fur = '#5f5a5e', far = '#454146', bite = atk > 0.25;
        bone(g, [[-9, -8], [-11 - a * 0.4, -4.4], [-9 - a, 0]], 2.3, far); bone(g, [[8, -8], [8 + b * 0.4, -4], [8 + b, 0]], 2.2, far);
        g.translate(0, -Math.abs(Math.sin(r)) * 1.8);
        cut(g, 'M-12 -12 Q-20 -14 -26 -9 Q-22 -7.4 -18 -8.4 Q-14 -7.6 -11 -8.4Z', '#6d676b', 'M-26 -9 Q-22 -7.4 -18 -8.4 Q-14 -7.6 -11 -8.4 L-12 -10Z');
        cut(g, 'M-14 -10 Q-13 -14 -5 -14 L-1 -16.6 L0.6 -14.8 L4 -18 L5.4 -15.4 L9 -18.6 L11 -15 Q15 -14 14 -9 Q12 -5.4 8 -5.6 Q0 -4.4 -5 -6.8 Q-12 -4.8 -14 -10Z', fur, 'M-14 -10 Q-12 -4.8 -5 -6.8 Q0 -4.4 8 -5.6 Q12 -5.4 14 -9 Q8 -7 0 -8.6 Q-8 -7.4 -14 -10Z', 1.2);
        bone(g, [[-9, -8], [-11 + b * 0.4, -4], [-9 + b, 0.4]], 2.6, fur); bone(g, [[9, -8], [9 - a * 0.4, -4], [9 - a, 0.4]], 2.5, fur);
        if (bite) cut(g, 'M15 -11 L23 -7.4 L20 -6.4 L14 -9Z', '#4a3a3c', null, 0.9);
        cut(g, 'M9 -15 L10 -21 L13 -17.6 L15.4 -20.6 L16.4 -16.4 L24.6 -13.2 L24.8 -11.4 L17 -10 Q11 -9.4 9 -15Z', '#6d676b', 'M9 -15 Q11 -9.4 17 -10 L24.8 -11.4 L17 -12.4 Q12 -12 9 -15Z', 1.1);
        oval(g, 24.4, -12.6, 1.1, 1.1, '#1d1210', 0); oval(g, 16.8, -14.2, 1.3, 0.9, '#f0b040', 0); if (bite) cut(g, 'M18.6 -10.6 L19.3 -8.4 L20 -10.8Z M21 -10.8 L21.7 -8.6 L22.4 -11Z', '#f1e8d2', null, 0);
        g.restore();
    };

    const golem = (g, e, ph, atk) => {
        g.save(); g.scale(e.size / 26, e.size / 26);
        const sw = Math.sin(ph) * 3.2, rock = '#8d877c', glow = 0.7 + 0.3 * Math.sin(ph * 2);
        const foot = (x, c) => at(g, x, 0, () => cut(g, 'M-7 -13 L4 -14 L8 -6 L9 0.6 L-8 0.6 L-9 -6Z', shade(rock, c), 'M-7 -13 L-9 -6 L-8 0.6 L-1 0.6 L-3 -13.4Z', 1.3));
        foot(-9 - sw, 0.82); foot(9 + sw, 0.95);
        g.translate(0, -Math.abs(Math.cos(ph)) * 1.4);
        at(g, -19, -27 - atk * 5, () => cut(g, 'M-6 -7 L3 -8 L6 0 L3 8 L6 16 L-3 20 L-8 13 L-7 4Z', shade(rock, 0.8), 'M-6 -7 L-7 4 L-8 13 L-3 20 L-1 6 L-2 -7.6Z', 1.3));
        // the standing stone it was made from, with the seam that wakes it
        cut(g, 'M-14 -12 L-17 -26 L-12 -39 L-3 -43 L8 -41 L16 -32 L15 -18 L9 -10Z', rock, 'M-14 -12 L-17 -26 L-12 -39 L-6 -41.6 L-8 -28 L-4 -11Z', 1.5); line(g, 'M-3 -43 L2 -33 L16 -32 M2 -33 L-1 -22 L9 -10 M-1 -22 L-17 -26', 'rgba(40,20,20,0.4)', 1);
        const seam = 'M3 -38 L-1 -32 L4 -28 L0 -22 L5 -18 L2 -13 M4 -28 L10 -26 M0 -22 L-6 -19'; line(g, seam, '#4a1a10', 3.4); line(g, seam, '#e0561c', 2); line(g, seam, `rgba(255,214,120,${glow})`, 0.8);
        cut(g, 'M-12 -39 L-3 -43 L3 -42 L-2 -38.6 L-5 -34.6 L-8 -37.4 L-13 -34Z', '#7f9a45', null, 0.8); mushroom(g, -9, -39, 1.3);
        at(g, 3, -42, () => { cut(g, 'M-7 1 L-8 -8 L-3 -14 L6 -14 L10 -7 L8 1 L1 4Z', shade(rock, 1.08), 'M-7 1 L-8 -8 L-3 -14 L-1 -14 L-3 -4 L1 4Z', 1.3); g.fillStyle = '#2a1512'; g.fillRect(-2, -8, 10, 3.4); g.fillStyle = `rgba(255,170,60,${glow})`; g.fillRect(-0.4, -7.4, 2.6, 2.1); g.fillRect(4.6, -7.4, 2.6, 2.1); line(g, 'M0 -1 L7 -1.4', '#3a2420', 1.2); });
        at(g, 19 + atk * 5, -28 - atk * 8, () => { cut(g, 'M-5 -8 L5 -8 L8 1 L5 9 L9 16 L4 23 L-5 21 L-7 12 L-4 3Z', shade(rock, 0.98), 'M-5 -8 L-4 3 L-7 12 L-5 21 L0 22 L0 8 L-1 -8Z', 1.3); line(g, 'M-4 3 L5 9 M-7 12 L9 16', 'rgba(40,20,20,0.4)', 1); });
        g.restore();
    };

    const bat = (g, e, ph) => {
        g.save(); g.scale(e.size / 8, e.size / 8); const f = Math.sin(ph * 2.6);
        for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.transform(1, -0.12 - f * 0.42, 0, 1, 0, 0); cut(g, 'M1.4 -2.6 Q7 -9 16 -6.4 Q14.4 -3.6 14.6 -0.6 Q12 -2.4 10.4 1.4 Q8 -1 6.4 2.6 Q4.4 0.4 1.4 2.6Z', d < 0 ? '#5a3a30' : '#6e4839', null, 1); line(g, 'M1.6 -2 Q7 -7 15.4 -6 M7.6 -5.6 L10.4 1 M4.6 -4.6 L6.4 2', 'rgba(30,14,10,0.6)', 0.8); g.restore(); }
        cut(g, 'M-3.4 -2 L-3.8 -8 L-1 -4.8 L1 -4.8 L3.8 -8 L3.4 -2 Q4 4 0 5.6 Q-4 4 -3.4 -2Z', '#4a302a', 'M-3.4 -2 L-3.8 -8 L-1.6 -5 Q-2.4 1 0 5.6 Q-4 4 -3.4 -2Z', 1); oval(g, -1.2, -2, 0.9, 0.9, '#ffcf5e', 0); oval(g, 1.6, -2, 0.9, 0.9, '#ffcf5e', 0); g.fillStyle = '#f1e8d2'; g.fillRect(-0.9, 0.4, 0.7, 1.5); g.fillRect(0.7, 0.4, 0.7, 1.5); g.restore();
    };

    // coal-black wyrm with embers between its scales
    const dragon = (g, e, ph, atk) => {
        g.save(); g.scale(e.size / 16, e.size / 16); g.translate(0, Math.sin(ph * 1.5 + 1) * 1.2);
        const f = Math.sin(ph * 1.5), coal = '#4b444c';
        const wing = (x, col) => { g.save(); g.translate(x, -6); g.rotate(f * 0.3); g.scale(1, 1.02 + 0.28 * f); cut(g, 'M3 1 Q2 -14 -9 -23 Q-10 -17 -15 -15 Q-14 -10 -18 -7 Q-13 -5 -12 -0.6 Q-7 -3 -4 2Z', col, null, 1.1); line(g, 'M2 0 Q1 -12 -8.6 -22 M1.6 -2 Q-4 -10 -14.6 -14.6 M1 -0.6 Q-6 -5 -17 -7', 'rgba(30,14,16,0.75)', 1); g.restore(); };
        wing(1, '#8a3a22');
        at(g, -7, -6, () => cut(g, 'M1 2 Q-9 -3 -15 3 Q-20 7 -24 3 L-20 1 L-25 -2 L-17 -2 Q-9 -8 1 -4Z', coal, 'M1 2 Q-9 -3 -15 3 Q-20 7 -24 3 L-21 2.6 Q-17 4 -14 0.6 Q-8 -5 1 -1Z', 1.1), f * 0.1);
        cut(g, 'M-11 -5 Q-8 -12 2 -11 Q8 -11 10 -15 Q12 -19 17 -18.6 L18 -12.6 Q15 -5 8 -1.6 Q-2 3.4 -9 0 Q-12 -2 -11 -5Z', coal, 'M-11 -5 Q-12 -2 -9 0 Q-2 3.4 8 -1.6 Q15 -5 18 -12.6 L15.6 -13 Q12 -6 4 -3.4 Q-4 -1 -11 -5Z', 1.2);
        cut(g, 'M17 -13 Q13 -5 6 -1.2 Q-1 2.4 -7 0.6 Q0 -0.6 5 -4 Q11 -8 13.6 -14Z', '#d9a552', null, 0.7); line(g, 'M14 -9.4 L11.8 -10.4 M10.6 -5 L8.4 -6.6 M6 -1.6 L4 -3.6 M1 0.6 L-0.4 -1.4', 'rgba(60,24,14,0.6)', 0.9);
        line(g, 'M-7 -7 L-5 -9 M-2 -7.4 L0 -9.6 M3.6 -8 L5.4 -10 M9 -11 L11 -12.6', '#ff8a2a', 1.3);
        for (const [x, y] of [[-6, -11], [-1, -12.4], [4, -12.6], [8.6, -14.6]]) at(g, x, y, () => cut(g, 'M-1.8 1.4 L-1.6 -2.6 L1.8 1Z', '#2e282e', null, 0.7));
        if (atk > 0.2) at(g, 29, -13, () => A.flame(g, 0, 0, 0.9 + atk * 0.6, ph, 1), 1.75);
        cut(g, 'M13 -19 L7.6 -25.4 L15 -22.4 L15 -27 L19 -21.6 L28.6 -17 L28.4 -14.4 L19 -12.4 Q12 -13 13 -19Z', '#5a525a', 'M13 -19 Q12 -13 19 -12.4 L28.4 -14.4 L20 -15.4 Q15 -15 13 -19Z', 1.1); oval(g, 20, -18.4, 1.6, 1, '#ffcf5e', 0); g.fillStyle = '#1d1210'; g.fillRect(19.9, -19.2, 0.7, 1.7); g.fillStyle = '#ff8a2a'; g.fillRect(26, -16.8, 1.2, 0.9);
        wing(4, '#b5522c');
        g.restore();
    };

    // Elk Rider (id: hogrider): clears walls in a bound
    const elk = (g, e, ph, atk) => {
        g.save(); g.scale(e.size / 14, e.size / 14);
        const r = ph * 1.5, a = Math.sin(r), b = Math.cos(r), hide = '#9a6b42', dark = '#5c3f2a';
        const leg = (x, k, front, c) => { const X = x + k * 6.6, Y = -Math.max(0, front ? k : -k) * 3; bone(g, [[x, -12], [x + k * 2.6 + (front ? 1.4 : -1.8), -6.4], [X, Y - 0.8]], 2.1, c); g.fillStyle = '#2a1a14'; g.fillRect(X - 1.5, Y - 1.3, 3.4, 2.1); };
        leg(-8, -a, false, shade(dark, 0.85)); leg(8, b, true, shade(dark, 0.85));
        g.translate(0, -Math.abs(a) * 2);
        cut(g, 'M-13 -13 Q-13 -18.6 -6 -18.4 L5 -18.6 Q8 -19 11 -25 Q14 -30.4 18 -29 L17 -20 Q15 -11.6 9 -10 Q0 -8.4 -8 -10.4 Q-13 -10.6 -13 -13Z', hide, 'M-13 -13 Q-13 -10.6 -8 -10.4 Q0 -8.4 9 -10 Q15 -11.6 17 -20 L15 -19 Q12 -13.6 4 -13 Q-6 -12.4 -13 -13Z', 1.2);
        cut(g, 'M-13 -13 Q-13.4 -17.4 -9.6 -18.2 Q-9 -14 -11 -11.2 Q-13 -11.4 -13 -13Z', '#ead9b4', null, 0.8); cut(g, 'M8.6 -21 Q12 -30.4 18 -29 L17 -20 Q15.6 -14 12 -11.6 L11 -15 L9 -13.4 L9.6 -17Z', dark, null, 0.9);
        leg(-7, b, false, dark); leg(9, -a, true, dark);
        const rack = 'M15 -31.6 Q9 -36 9.6 -44 M11 -37.6 L5 -39.6 M10 -41 L14 -45.6 M16.6 -32 Q17.4 -38 23 -42.6 M18.4 -37 L15.4 -41.4 M20.4 -40 L25.4 -38.4'; line(g, rack, INK, 3.3); line(g, rack, '#e6d3a8', 1.8);
        cut(g, 'M13 -31 L10.4 -33.6 L15 -33 Q18 -33.4 20 -31 L26 -26.6 Q26.4 -24 23.6 -23.8 L17.6 -25.4 Q13 -26 13 -31Z', '#a87749', 'M13 -31 Q13 -26 17.6 -25.4 L23.6 -23.8 Q26 -24 26 -25.4 L18.6 -27.4 Q14.6 -28 13 -31Z', 1); oval(g, 19, -29.4, 0.9, 0.9, '#1d1210', 0); oval(g, 25, -25.6, 0.8, 0.8, '#1d1210', 0);
        cut(g, 'M-5 -19 L4 -19 L5 -12.6 L-5.4 -12.6Z', '#3f7d80', null, 1); line(g, 'M-5.2 -14.2 L4.8 -14.2', '#e2bd6e', 1.2);
        // the rider, low over the neck with a lance
        g.translate(-0.6, -14); g.scale(0.72, 0.72); bone(g, [[0, -8], [4.6, -4], [3, 2]], 3, '#5a4630');
        cut(g, 'M-4.4 -7 L-3.6 -16 Q0 -18 4 -16 L4.6 -7Z', '#8c3d2c', 'M-4.4 -7 L-3.6 -16 L-0.6 -17 L-1.2 -7Z'); cut(g, 'M-3 -16.6 Q-10 -13 -13 -7 L-9 -7.6 L-7.6 -4.6 L-3.6 -7.6Z', '#5f7f4a', null, 1); face(g, 1.4, -20, 4.4, '#d9a47c', { nose: 1.1 }); cut(g, 'M-3.4 -18.6 Q-4 -25.6 1.6 -25.2 Q6 -25 6 -21.4 Q1.6 -23 0.4 -20 L-1 -16Z', '#5f7f4a', null, 1);
        at(g, 3, -13, () => { bone(g, [[0, 0], [6, 1]], 2.6, '#8c3d2c'); bone(g, [[-12, 2], [22, 0.4]], 1.3, WOOD); cut(g, 'M28 0 L21 -2.6 L21 3.2Z', '#c9ced6', null, 0.9); }, -0.32 + atk * 0.5);
        g.restore();
    };

    // Balloon: a mended sailcloth bag over a coal burner, kegs for cargo
    const balloon = (g, e, ph, atk) => {
        g.save(); g.scale(e.size / 17, e.size / 17); g.translate(Math.sin(ph * 0.8) * 1.2, 0);
        line(g, 'M-9 -24 L-4.6 -5 M9 -24 L4.6 -5 M-3 -20 L-1.8 -5 M3 -20 L1.8 -5', '#5c4024', 1);
        const bag = P('M-4 -18.6 Q-9 -22 -13 -27 Q-19 -35 -13.6 -43.6 Q-8 -50.6 1 -50.4 Q11 -50 15 -42.6 Q19 -34 12.4 -26.4 Q8 -21.6 4 -18.6Z'); g.fillStyle = '#d9c08e'; g.fill(bag); g.save(); g.clip(bag);
        for (const [d, c] of [['M-22 -52 L-8 -52 Q-15 -36 -6 -17 L-22 -17Z', '#b09560'], ['M5 -52 L22 -52 L22 -30 L9 -31 Q10 -42 5 -52Z', '#c77f45'], ['M-10 -33 L-1 -34 L-0.4 -26 L-9 -24.6Z', '#8f9a6a'], ['M-1 -47 L5 -47.4 L5.6 -41 L-0.6 -40.6Z', '#a8563a']]) cut(g, d, c, null, 0.7);
        line(g, 'M-7 -52 Q-14 -36 -5 -17 M5 -52 Q12 -36 5 -17', 'rgba(60,34,14,0.55)', 0.9); line(g, 'M-11 -32 L-9.4 -32.4 M-11 -29 L-9.4 -29.4 M-0.6 -31 L1 -31.2 M-0.4 -28 L1.2 -28.2 M-2 -45 L-0.4 -45.2 M5 -43 L6.6 -43.2', '#5c4024', 0.8); g.fillStyle = DUSK; g.fill(P('M14 -52 L24 -52 L24 -16 L2 -16 Q16 -28 14 -52Z')); g.restore(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(bag);
        cut(g, 'M-4.6 -19 L4.6 -19 L3.6 -16.6 L-3.6 -16.6Z', '#6b4a30', null, 0.9); A.flame(g, 0, -10, 0.55, ph, 2); cut(g, 'M-2.4 -10.4 L2.4 -10.4 L1.8 -7.8 L-1.8 -7.8Z', '#4a4d56', null, 0.9);
        oval(g, -3, -6.4, 2.2, 2.6, '#a5683a', 0.9); oval(g, 2.6, -6.4, 2.2, 2.6, '#a5683a', 0.9);
        cut(g, 'M-6 -5.6 L6 -5.6 L4.8 2 L-4.8 2Z', '#a87a48', 'M-6 -5.6 L-1.8 -5.6 L-1.8 2 L-4.8 2Z', 1.1); line(g, 'M-5.6 -3.4 L5.6 -3.4 M-5.2 -0.8 L5.2 -0.8 M-2.4 -5.4 L-2 1.8 M2.4 -5.4 L2 1.8', 'rgba(60,34,14,0.55)', 0.8); for (const x of [-6.6, 6.6]) at(g, x, 0, () => cut(g, 'M-1.6 -3 Q0 -4.4 1.6 -3 L1.4 1.4 L-1.4 1.4Z', '#c9b58a', null, 0.8));
        if (atk > 0.2) at(g, 0, 5 + (1 - atk) * 12, () => cut(g, 'M-2.2 -2.8 L2.2 -2.8 L2.6 0 L2.2 2.8 L-2.2 2.8 L-2.6 0Z', '#a5683a', null, 0.9), atk * 4);
        g.restore();
    };

    // ---------- entry points ----------
    A.drawEnemy = (g, e) => {
        const ph = e.walk || 0, atk = e.atkAnim || 0, k = e.kind;
        g.save(); g.translate(e.x, e.y);
        oval(g, 0, e.flying ? e.air + 4 : 1, e.size * 0.95, e.size * 0.3, e.flying ? 'rgba(20,10,20,0.24)' : 'rgba(20,10,20,0.3)', 0);
        g.scale(e.dir < 0 ? -1 : 1, 1);
        if (k === 'wolf') wolf(g, e, ph, atk);
        else if (k === 'golem') golem(g, e, ph, atk);
        else if (k === 'bat') bat(g, e, ph);
        else if (k === 'dragon') dragon(g, e, ph, atk);
        else if (k === 'hogrider') elk(g, e, ph, atk);
        else if (k === 'balloon') balloon(g, e, ph, atk);
        else if (k === 'pekka') ironclad(g, ph, atk);
        else figure(g, CAST[k], ph, atk);
        if (e.slow > 0) {            // rime round the feet and a cold cast over the rest
            oval(g, 0, -e.size * 1.1, e.size * 0.8, e.size * 1.2, 'rgba(150,215,240,0.24)', 0);
            if (!e.flying) for (const [x, h] of [[-0.8, 5], [-0.3, 7], [0.4, 6], [0.9, 4]]) { const X = x * e.size; g.fillStyle = '#c9ecf6'; g.strokeStyle = 'rgba(40,90,120,0.8)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(X - 2, 2); g.lineTo(X, 2 - h); g.lineTo(X + 2, 2); g.closePath(); g.fill(); g.stroke(); }
        }
        if (e.hit > 0) oval(g, 0, -e.size * 1.1, e.size * 0.8, e.size * 1.2, `rgba(255,246,226,${Math.min(0.55, e.hit)})`, 0);
        g.restore();
    };

    // Health bar above a raider (screen-aligned)
    A.drawEnemyBar = (g, e) => {
        if (e.hp >= e.maxHp) return;
        const bw = Math.max(18, e.size * 2.2), top = e.y - e.size * 2.6 - 2, f = Math.max(0, e.hp / e.maxHp);
        g.fillStyle = '#241512'; g.fillRect(e.x - bw / 2 - 1, top - 1, bw + 2, 5);
        g.fillStyle = f > 0.5 ? '#9cc04a' : f > 0.25 ? '#e8a838' : '#d9503a'; g.fillRect(e.x - bw / 2, top, bw * f, 3);
        if (e.boss) { g.strokeStyle = '#d9b05a'; g.lineWidth = 1; g.strokeRect(e.x - bw / 2 - 1, top - 1, bw + 2, 5); }
    };

    // The thief who runs through with a sack: tap to catch
    A.drawTreasureGoblin = (g, o, t) => {
        g.save(); g.translate(o.x, o.y);
        oval(g, 0, 1, 11, 3.6, 'rgba(20,10,20,0.3)', 0);
        g.strokeStyle = `rgba(255,214,90,${0.55 + 0.35 * Math.sin(t * 6)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 1, 15, 5.4, 0, 0, TAU); g.stroke();     // a ring on the ground so it can be spotted
        g.scale(o.dir < 0 ? -1 : 1, 1); figure(g, THIEF, o.ph, 0); g.restore();
    };
    A.pens = { cut, oval, bone, line };
})(window.KOE = window.KOE || {});
