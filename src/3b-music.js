// ---------- The farm band: old nursery tunes, played by the page itself ----------
let ac = null;
const TUNES = [ // notes are name+octave, "/" gives beats (default 1), "-" rests; chords change every `per` beats
  { name: 'Old MacDonald', beat: .43, per: 2, bar: 4,
    tune: 'g4 g4 g4 d4 e4 e4 d4/2 b4 b4 a4 a4 g4/3 d4 g4 g4 g4 d4 e4 e4 d4/2 b4 b4 a4 a4 g4/3 d4/.5 d4/.5 g4 g4 g4 d4/.5 d4/.5 g4 g4 g4/2 g4/.5 g4/.5 g4 g4/.5 g4/.5 g4 g4/.5 g4/.5 g4/.5 g4/.5 g4 g4 g4 g4 g4 d4 e4 e4 d4/2 b4 b4 a4 a4 g4/4',
    chords: 'G G C G G D G G G G C G G D G G G G G G G G G G G G C G G D G G' },
  { name: 'Mary Had a Little Lamb', beat: .45, per: 4, bar: 4,
    tune: 'e4 d4 c4 d4 e4 e4 e4/2 d4 d4 d4/2 e4 g4 g4/2 e4 d4 c4 d4 e4 e4 e4 e4 d4 d4 e4 d4 c4/4', chords: 'C C G C C C G C' },
  { name: 'The Farmer in the Dell', beat: .2, per: 6, bar: 6,
    tune: '-/5 c4 f4/2 f4 f4/2 f4 f4/5 g4 a4/2 a4 a4/2 a4 a4/6 c5/3 c5/2 d5 c5/2 a4 f4/2 g4 a4/2 a4 g4/2 g4 f4/6', chords: 'F F F F F F F C F' },
  { name: 'Baa Baa Black Sheep', beat: .47, per: 2, bar: 4,
    tune: 'c4 c4 g4 g4 a4/.5 b4/.5 c5/.5 a4/.5 g4/2 f4 f4 e4 e4 d4 d4 c4/2 g4 g4/.5 g4/.5 f4 f4 e4 e4/.5 e4/.5 d4/2 g4 g4/.5 g4/.5 f4/.5 g4/.5 a4/.5 f4/.5 e4 d4/.5 d4/.5 c4/2', chords: 'C C F C F C G C C F C G C F G C' },
];
const HZ = n => 440 * Math.pow(2, ('c d ef g a b'.indexOf(n[0]) - 9) / 12 + (+n[1] - 4));
const CH = { C: ['c3', 'g2', 'e4', 'g4'], G: ['g2', 'd3', 'd4', 'b4'], F: ['f2', 'c3', 'f4', 'a4'], D: ['d3', 'a2', 'd4', 'a4'] };
class Band {
  constructor(ctx) {
    this.ctx = ctx; this.out = ctx.createGain(); this.out.gain.value = .85;
    const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 6500; this.out.connect(soft).connect(ctx.destination);
    const echo = ctx.createDelay(.5), wet = ctx.createGain(); echo.delayTime.value = .19; wet.gain.value = .16; soft.connect(echo).connect(wet).connect(ctx.destination);
    const n = this.hiss = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.at = ctx.currentTime + .15; this.n = 0; this.queue = [];
  }
  tone(type, f, t, len, vol, attack = .005) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(g).connect(this.out); o.start(t); o.stop(t + len + .02);
  }
  shake(t, vol) { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.hiss; f.type = 'highpass'; f.frequency.value = 5200; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + .06); s.connect(f).connect(g).connect(this.out); s.start(t); s.stop(t + .08); }
  lead(f, t, len, flute) {
    if (flute) { this.tone('triangle', f, t, Math.max(.22, len * 1.05), .2, .035); this.tone('sine', f * 2, t, Math.max(.2, len), .05, .04); }
    else { this.tone('sine', f * 2, t, .75, .22); this.tone('sine', f * 8, t, .12, .035); this.tone('triangle', f, t, .4, .1); } // toy glockenspiel
  }
  verse(T, start, flute) { // write one verse into the queue
    let b = 0; const q = this.queue, S = T.beat;
    for (const w of T.tune.split(' ')) { const [n, l = 1] = w.split('/'), t = start + b * S, len = l * S; if (n !== '-') q.push([t, () => this.lead(HZ(n), t, len, flute)]); b += +l; }
    T.chords.split(' ').forEach((name, i) => {
      const [lo, alt, x, y] = CH[name].map(HZ), six = T.bar === 6;
      for (const [k, kind] of six ? [[0, 0], [2, 1], [3, 2], [5, 1]] : T.per === 4 ? [[0, 0], [1, 1], [2, 2], [3, 1]] : [[0, i % 2 ? 2 : 0], [1, 1]]) {
        const t = start + (i * T.per + k) * S;
        q.push([t, () => { if (kind === 1) { this.tone('triangle', x, t, .16, .07); this.tone('triangle', y, t + .012, .16, .06); this.shake(t, .05); } else { const f = kind ? alt : lo; this.tone('triangle', f, t, .3, .26); this.tone('sine', f * 2, t, .16, .07); } }]);
      }
    });
    return b * S;
  }
  tick(ahead = .5) { // keep a little music written ahead of the clock
    const now = this.ctx.currentTime;
    if (this.at < now + 1) { const T = TUNES[(this.n >> 1) % TUNES.length], second = this.n % 2; this.at = Math.max(this.at, now + .1); this.at += this.verse(T, this.at, second) + (second ? T.beat * T.bar * .5 : 0); this.n++; this.queue.sort((a, b) => a[0] - b[0]); }
    while (this.queue.length && this.queue[0][0] < now + ahead) { const [t, f] = this.queue.shift(); if (t > now - .05) f(); }
  }
}
