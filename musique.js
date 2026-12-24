// Début de la Gymnopédie n° 1 d'Erik Satie (1888, domaine public), jouée par un petit piano de synthèse.
function creerMusique(ctx) {
  const T = .86, BOUCLE = 48 * T, sortie = ctx.createGain(), comp = ctx.createDynamicsCompressor(), rev = ctx.createConvolver(), sec = ctx.createGain(), mouille = ctx.createGain();
  const n = Math.floor(ctx.sampleRate * 3), buf = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let p = 0; for (let i = 0; i < n; i++) { p += ((Math.random() * 2 - 1) - p) * .35; d[i] = p * Math.pow(1 - i / n, 3.2); } }
  rev.buffer = buf; sec.gain.value = .8; mouille.gain.value = .5; sortie.gain.value = 0;
  sec.connect(sortie); rev.connect(mouille); mouille.connect(sortie); sortie.connect(comp); comp.connect(ctx.destination);
  const nom = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = s => 440 * Math.pow(2, (nom[s[0]] + (s[1] === '#' ? 1 : 0) + 12 * (+s.slice(-1) + 1) - 69) / 12);
  function note(s, t, dur, v) {
    const f = hz(s), g = ctx.createGain(), lp = ctx.createBiquadFilter(), fin = t + dur + 1.6;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(5200, f * 7), t); lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 2), t + 1.4);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .014); g.gain.exponentialRampToValueAtTime(v * .3, t + Math.min(1.1, dur * .7)); g.gain.exponentialRampToValueAtTime(.0004, fin);
    [[1, 1], [2.002, .3], [3.006, .11], [4.01, .04]].forEach(([k, a]) => { const o = ctx.createOscillator(), h = ctx.createGain(); o.frequency.value = f * k; h.gain.value = a; o.connect(h); h.connect(lp); o.start(t); o.stop(fin); });
    lp.connect(g); g.connect(sec); g.connect(rev);
  }
  const chant = [[4, 1, 'F#5', 1], [4, 2, 'A5', 1], [5, 0, 'G5', 1], [5, 1, 'F#5', 1], [5, 2, 'C#5', 1], [6, 0, 'B4', 1], [6, 1, 'C#5', 1], [6, 2, 'D5', 1], [7, 0, 'A4', 3], [8, 0, 'F#4', 9],
    [12, 1, 'F#5', 1], [12, 2, 'A5', 1], [13, 0, 'G5', 1], [13, 1, 'F#5', 1], [13, 2, 'C#5', 1], [14, 0, 'B4', 1], [14, 1, 'C#5', 1], [14, 2, 'D5', 1], [15, 0, 'A4', 3]];
  function boucle(t0) {
    for (let m = 0; m < 16; m++) {
      const t = t0 + m * 3 * T, g = m % 2 === 0;
      note(g ? 'G2' : 'D2', t, 3 * T, .2);
      (g ? ['B3', 'D4', 'F#4'] : ['A3', 'C#4', 'F#4']).forEach((s, i) => note(s, t + T + i * .012, 2 * T, .075));
    }
    for (const [m, b, s, d] of chant) note(s, t0 + (m * 3 + b) * T, d * T, .2);
  }
  return {
    BOUCLE, sortie, boucle,
    jouer() {
      const t0 = ctx.currentTime + .25; let k = 0;
      sortie.gain.setValueAtTime(0, ctx.currentTime); sortie.gain.linearRampToValueAtTime(.75, ctx.currentTime + 2.5);
      const suite = () => { if (t0 + k * BOUCLE < ctx.currentTime + 4) boucle(t0 + k++ * BOUCLE); }; suite(); setInterval(suite, 1500);
    },
    volume(v) { sortie.gain.cancelScheduledValues(ctx.currentTime); sortie.gain.setTargetAtTime(v, ctx.currentTime, .25); }
  };
}
