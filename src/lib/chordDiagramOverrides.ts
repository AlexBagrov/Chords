import type { ChordPosition } from './chordDiagramLookup'

/**
 * Аппликатуры, которых нет в @tombatossals/chords-db.
 * Ключ = formatChord (канон после normalizeQuality).
 * Слэш не упрощаем до обычного мажора/минора.
 */
export const CHORD_DIAGRAM_OVERRIDES: Record<string, ChordPosition[]> = {
  // —— E: правки поверх chords-db ——
  // Esus2: в db первой идёт инверсия с басом F#
  Esus2: [
    {
      // 024400
      frets: [0, 2, 4, 4, 0, 0],
      fingers: [0, 1, 3, 4, 0, 0],
      baseFret: 1,
      barres: [],
    },
    {
      // 079977 — корень в басу
      frets: [0, 1, 3, 3, 1, 1],
      fingers: [0, 1, 3, 4, 1, 1],
      baseFret: 7,
      barres: [1],
      capo: true,
    },
  ],
  // Emadd9: в db неверный baseFret, звучит F G# C G
  Emadd9: [
    {
      // 022002
      frets: [0, 2, 2, 0, 0, 2],
      fingers: [0, 1, 2, 0, 0, 3],
      baseFret: 1,
      barres: [],
    },
    {
      // 024002
      frets: [0, 2, 4, 0, 0, 2],
      fingers: [0, 1, 3, 0, 0, 2],
      baseFret: 1,
      barres: [],
    },
  ],
  // add11 нет в chords-db
  Eadd11: [
    {
      // 002100 — E A E G# B E
      frets: [0, 0, 2, 1, 0, 0],
      fingers: [0, 0, 2, 1, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],

  // —— open E7: chords-db ставит 020100 первым; распространённее E+мизинец ——
  E7: [
    {
      // 022130 — как E, 7-я на 2-й струне
      frets: [0, 2, 2, 1, 3, 0],
      fingers: [0, 2, 3, 1, 4, 0],
      baseFret: 1,
      barres: [],
    },
    {
      // 020100 — упрощённый двухпальцевый
      frets: [0, 2, 0, 1, 0, 0],
      fingers: [0, 2, 0, 1, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],

  // —— major/minor slash ——
  // x22010 — C с басом B (walkdown)
  'C/B': [
    {
      frets: [-1, 2, 2, 0, 1, 0],
      fingers: [0, 2, 3, 0, 1, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  // x32000 — Em с басом C (≈ Cmaj7)
  'Em/C': [
    {
      frets: [-1, 3, 2, 0, 0, 0],
      fingers: [0, 3, 2, 0, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  // x3x201 — Am7 с басом C
  'Am7/C': [
    {
      frets: [-1, 3, -1, 2, 1, 0],
      fingers: [0, 3, 0, 2, 1, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  // x02020 — A7 с басом E
  'A7/E': [
    {
      frets: [0, 0, 2, 0, 2, 0],
      fingers: [0, 0, 2, 0, 3, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  // x30231 — Dm с басом C
  'Dm/C': [
    {
      frets: [-1, 3, 0, 2, 3, 1],
      fingers: [0, 3, 0, 2, 4, 1],
      baseFret: 1,
      barres: [],
    },
  ],
  // x20231 — Dm6 с басом B
  'Dm6/B': [
    {
      frets: [-1, 2, 0, 2, 3, 1],
      fingers: [0, 2, 0, 3, 4, 1],
      baseFret: 1,
      barres: [],
    },
  ],
  // x1322x — A#m/C# (Bbm/Db)
  'A#m/C#': [
    {
      frets: [-1, 1, 3, 3, 2, 1],
      fingers: [0, 1, 3, 4, 2, 1],
      baseFret: 1,
      barres: [1],
    },
  ],
  // x1212x — F#7/A#
  'F#7/A#': [
    {
      frets: [-1, 1, 2, 1, 2, -1],
      fingers: [0, 1, 3, 2, 4, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  // xx121x — F(b5)/G (в файлах как Fb5/G)
  'Fb5/G': [
    {
      frets: [3, -1, 3, 4, 0, -1],
      fingers: [1, 0, 2, 3, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  // x6444x — B с басом D#; окно с 2-го лада, иначе лад 6 вне сетки
  'B/D#': [
    {
      frets: [-1, 5, 3, 3, 3, -1],
      fingers: [0, 3, 1, 1, 1, 0],
      baseFret: 2,
      barres: [3],
    },
  ],
  // x44222 — F#m с басом C#
  'F#m/C#': [
    {
      frets: [-1, 4, 4, 2, 2, 2],
      fingers: [0, 3, 4, 1, 1, 1],
      baseFret: 1,
      barres: [2],
    },
  ],
  // x10033 — Gm с басом Bb
  'Gm/Bb': [
    {
      frets: [-1, 1, 0, 0, 3, 3],
      fingers: [0, 1, 0, 0, 3, 4],
      baseFret: 1,
      barres: [],
    },
  ],
  // 1x0231 — Dm с басом F
  'Dm/F': [
    {
      frets: [1, -1, 0, 2, 3, 1],
      fingers: [1, 0, 0, 3, 4, 2],
      baseFret: 1,
      barres: [],
    },
  ],
  // xx0111 — Fm с басом D
  'Fm/D': [
    {
      frets: [-1, -1, 0, 1, 1, 1],
      fingers: [0, 0, 0, 1, 1, 1],
      baseFret: 1,
      barres: [1],
      capo: true,
    },
  ],
  // Hammer to Fall: x06454 (E triad over open A)
  'E/A': [
    {
      frets: [-1, 0, 3, 1, 2, 1],
      fingers: [0, 0, 4, 1, 3, 2],
      baseFret: 4,
      barres: [],
    },
  ],
  // x40232
  'D/C#': [
    {
      frets: [-1, 4, 0, 2, 3, 2],
      fingers: [0, 4, 0, 1, 3, 2],
      baseFret: 1,
      barres: [],
    },
  ],
  // 3x0232
  'D/G': [
    {
      frets: [3, -1, 0, 2, 3, 2],
      fingers: [2, 0, 0, 1, 3, 4],
      baseFret: 1,
      barres: [],
    },
  ],
  // x14322 (F# over A#/Bb)
  'F#/A#': [
    {
      frets: [-1, 1, 4, 3, 2, 2],
      fingers: [0, 1, 4, 3, 1, 1],
      baseFret: 1,
      barres: [2],
    },
  ],

  // —— complex quality + bass ——
  // x00212
  'D7/A': [
    {
      frets: [-1, 0, 0, 2, 1, 2],
      fingers: [0, 0, 0, 2, 1, 3],
      baseFret: 1,
      barres: [],
    },
  ],
  // 2x0212
  'D7/F#': [
    {
      frets: [2, -1, 0, 2, 1, 2],
      fingers: [2, 0, 0, 3, 1, 4],
      baseFret: 1,
      barres: [],
    },
  ],
  // 420100
  'E7/G#': [
    {
      frets: [4, 2, 0, 1, 0, 0],
      fingers: [4, 2, 0, 1, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  // 302000
  'Em7/G': [
    {
      frets: [3, 0, 2, 0, 0, 0],
      fingers: [3, 0, 2, 0, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  // x44320
  'F#7/C#': [
    {
      frets: [-1, 4, 4, 3, 2, 0],
      fingers: [0, 3, 4, 2, 1, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  // 022222
  'F#m7/E': [
    {
      frets: [0, 2, 2, 2, 2, 2],
      fingers: [0, 1, 1, 1, 1, 1],
      baseFret: 1,
      barres: [2],
      capo: true,
    },
  ],
  // x20001
  'G7/B': [
    {
      frets: [-1, 2, 0, 0, 0, 1],
      fingers: [0, 2, 0, 0, 0, 1],
      baseFret: 1,
      barres: [],
    },
  ],
  // x123x3 — Edim over A#(=Bb)
  'Edim/A#': [
    {
      frets: [-1, 1, 2, 3, -1, 3],
      fingers: [0, 1, 2, 3, 0, 4],
      baseFret: 1,
      barres: [],
    },
  ],

  // —— major slash (нет в chords-db) ——
  // x03331
  'Bb/A': [
    {
      frets: [-1, 0, 3, 3, 3, 1],
      fingers: [0, 0, 2, 3, 4, 1],
      baseFret: 1,
      barres: [],
    },
  ],
  // 3x1343
  'Eb/G': [
    {
      frets: [3, -1, 1, 3, 4, 3],
      fingers: [2, 0, 1, 3, 4, 3],
      baseFret: 1,
      barres: [],
    },
  ],

  // —— power chords (5) ——
  A5: [
    {
      frets: [-1, 0, 2, 2, -1, -1],
      fingers: [0, 0, 1, 2, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  B5: [
    {
      frets: [-1, 2, 4, 4, -1, -1],
      fingers: [0, 1, 3, 4, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  C5: [
    {
      frets: [-1, 3, 5, 5, -1, -1],
      fingers: [0, 1, 3, 4, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  D5: [
    {
      frets: [-1, 1, 3, 3, -1, -1],
      fingers: [0, 1, 3, 4, 0, 0],
      baseFret: 5,
      barres: [],
    },
  ],
  E5: [
    {
      frets: [0, 2, 2, -1, -1, -1],
      fingers: [0, 1, 2, 0, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  G5: [
    {
      frets: [3, 5, 5, -1, -1, -1],
      fingers: [1, 3, 4, 0, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  F5: [
    {
      frets: [1, 3, 3, -1, -1, -1],
      fingers: [1, 3, 4, 0, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  'F#5': [
    {
      frets: [2, 4, 4, -1, -1, -1],
      fingers: [1, 3, 4, 0, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  'G#5': [
    {
      frets: [4, 6, 6, -1, -1, -1],
      fingers: [1, 3, 4, 0, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],

  // —— прочие слэши / сложные (корпус) ——
  'A/B': [
    {
      frets: [-1, 2, 2, 2, 2, 0],
      fingers: [0, 1, 1, 1, 1, 0],
      baseFret: 1,
      barres: [2],
      capo: true,
    },
  ],
  'A7/C#': [
    {
      frets: [-1, 4, 2, 0, 2, 0],
      fingers: [0, 4, 2, 0, 3, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  'A#/D': [
    {
      frets: [-1, -1, 0, 3, 3, 1],
      fingers: [0, 0, 0, 2, 3, 1],
      baseFret: 1,
      barres: [],
    },
  ],
  'A#/F': [
    {
      frets: [1, 1, 3, 3, 3, 1],
      fingers: [1, 1, 2, 3, 4, 1],
      baseFret: 1,
      barres: [1],
      capo: true,
    },
  ],
  'Ab/D#': [
    {
      frets: [-1, 6, 5, 5, 4, -1],
      fingers: [0, 4, 2, 3, 1, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  'Bb/Ab': [
    {
      frets: [4, -1, 3, 3, 3, -1],
      fingers: [2, 0, 1, 1, 1, 0],
      baseFret: 1,
      barres: [3],
    },
  ],
  'Bb/D': [
    {
      frets: [-1, -1, 0, 3, 3, 1],
      fingers: [0, 0, 0, 2, 3, 1],
      baseFret: 1,
      barres: [],
    },
  ],
  'Bb/F': [
    {
      frets: [1, 1, 3, 3, 3, 1],
      fingers: [1, 1, 2, 3, 4, 1],
      baseFret: 1,
      barres: [1],
      capo: true,
    },
  ],
  'Bbm/Db': [
    {
      frets: [-1, 1, 3, 3, 2, 1],
      fingers: [0, 1, 3, 4, 2, 1],
      baseFret: 1,
      barres: [1],
    },
  ],
  'Cm/A#': [
    {
      frets: [-1, 1, 1, 0, 1, -1],
      fingers: [0, 1, 2, 0, 3, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  'D#/A#': [
    {
      frets: [-1, 1, 1, 3, 4, 3],
      fingers: [0, 1, 1, 2, 4, 3],
      baseFret: 1,
      barres: [1],
    },
  ],
  'D#/G': [
    {
      frets: [3, -1, 1, 3, 4, 3],
      fingers: [2, 0, 1, 3, 4, 3],
      baseFret: 1,
      barres: [],
    },
  ],
  'Eb6/G': [
    {
      frets: [3, -1, 1, 3, 1, 3],
      fingers: [2, 0, 1, 3, 1, 4],
      baseFret: 1,
      barres: [],
    },
  ],
  'F7/Eb': [
    {
      frets: [-1, -1, 1, 2, 1, 1],
      fingers: [0, 0, 1, 2, 1, 1],
      baseFret: 1,
      barres: [1],
    },
  ],
  // Fm6/C: прежняя форма x3x111 без сексты D
  'Fm6/C': [
    {
      // x3313x — C F G# D
      frets: [-1, 3, 3, 1, 3, -1],
      fingers: [0, 2, 3, 1, 4, 0],
      baseFret: 1,
      barres: [],
    },
    {
      // x30111 — C D G# C F
      frets: [-1, 3, 0, 1, 1, 1],
      fingers: [0, 3, 0, 1, 1, 1],
      baseFret: 1,
      barres: [1],
    },
  ],
  'Fmaj7/A': [
    {
      frets: [-1, 0, 3, 2, 1, 0],
      fingers: [0, 0, 3, 2, 1, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  'G11/F': [
    {
      frets: [1, -1, 0, 0, 1, 1],
      fingers: [1, 0, 0, 0, 2, 3],
      baseFret: 1,
      barres: [],
    },
  ],
  Gadd11: [
    {
      frets: [3, 2, 0, 0, 1, 3],
      fingers: [3, 2, 0, 0, 1, 4],
      baseFret: 1,
      barres: [],
    },
  ],

  // —— E-слэши со сложным качеством (после транспонирования песен) ——
  'E7/B': [
    {
      // x22130
      frets: [-1, 2, 2, 1, 3, 0],
      fingers: [0, 2, 3, 1, 4, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  'E7/D': [
    {
      // xx0100 — D G# B E
      frets: [-1, -1, 0, 1, 0, 0],
      fingers: [0, 0, 0, 1, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  'E11/D': [
    {
      // xx0202 — D A B F#
      frets: [-1, -1, 0, 2, 0, 2],
      fingers: [0, 0, 0, 1, 0, 2],
      baseFret: 1,
      barres: [],
    },
  ],
  'E6/Ab': [
    {
      // 422120 — G# B E G# C# E
      frets: [4, 2, 2, 1, 2, 0],
      fingers: [4, 2, 3, 1, 2, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  'Em6/B': [
    {
      // x22020
      frets: [-1, 2, 2, 0, 2, 0],
      fingers: [0, 1, 2, 0, 3, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  'Em6/C#': [
    {
      // x42000 — C# в басу закрывает сексту Em6
      frets: [-1, 4, 2, 0, 0, 0],
      fingers: [0, 3, 1, 0, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  'Em7/D': [
    {
      // xx0000
      frets: [-1, -1, 0, 0, 0, 0],
      fingers: [0, 0, 0, 0, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],
  'Emaj7/G#': [
    {
      // 4x1100
      frets: [4, -1, 1, 1, 0, 0],
      fingers: [3, 0, 1, 2, 0, 0],
      baseFret: 1,
      barres: [],
    },
  ],

  // —— D: правки поверх chords-db ——
  // Dmaj9: вторая форма базы x5464x звучит D F# C# D#, без ноны E
  Dmaj9: [
    {
      // x54222, base 2 — D E A C# F#
      frets: [-1, 4, 1, 1, 1, 1],
      fingers: [0, 4, 1, 1, 1, 1],
      baseFret: 2,
      barres: [1],
      capo: true,
    },
    {
      // base 10 — D C# F# A E
      frets: [1, -1, 2, 2, 1, 3],
      fingers: [1, 0, 2, 3, 1, 4],
      baseFret: 10,
      barres: [1],
      capo: true,
    },
  ],
  // D9: первые две формы базы — инверсии с басом A и E
  D9: [
    {
      // x54555 — D F# C E A
      frets: [-1, 2, 1, 2, 2, 2],
      fingers: [0, 2, 1, 3, 4, 4],
      baseFret: 4,
      barres: [],
    },
    {
      // base 10 — D A C F# A E
      frets: [1, 3, 1, 2, 1, 3],
      fingers: [1, 3, 1, 2, 1, 4],
      baseFret: 10,
      barres: [1],
      capo: true,
    },
  ],
  // D9#11: первая форма базы xx0112 без ноны E
  'D9#11': [
    {
      // x54554, base 4 — D F# C E G#
      frets: [-1, 2, 1, 2, 2, 1],
      fingers: [0, 2, 1, 3, 4, 1],
      baseFret: 4,
      barres: [1],
      capo: true,
    },
    {
      // base 9 — D F# C E G# D
      frets: [2, 1, 2, 1, 1, 2],
      fingers: [2, 1, 3, 1, 1, 4],
      baseFret: 9,
      barres: [1],
      capo: true,
    },
  ],

  // —— G: правки поверх chords-db ——
  // Gadd9: вторая форма базы xx3214 звучит F A C G#
  Gadd9: [
    {
      // 300203 — G A D A B G
      frets: [3, 0, 0, 2, 0, 3],
      fingers: [2, 0, 0, 1, 0, 3],
      baseFret: 1,
      barres: [],
    },
    {
      // base 7 — G B D A B
      frets: [-1, 4, 3, 1, 4, 1],
      fingers: [0, 3, 2, 1, 4, 1],
      baseFret: 7,
      barres: [1],
      capo: true,
    },
  ],
  // Gmaj9: третья форма базы xx4435 без корня G; показываем две верные
  Gmaj9: [
    {
      // 300002 — G A D G B F#
      frets: [3, 0, 0, 0, 0, 2],
      fingers: [2, 0, 0, 0, 0, 1],
      baseFret: 1,
      barres: [],
    },
    {
      // 324232 — G B F# A D F#
      frets: [3, 2, 4, 2, 3, 2],
      fingers: [2, 1, 4, 1, 3, 1],
      baseFret: 1,
      barres: [2],
      capo: true,
    },
  ],
  // G9#11: вторая форма базы xx5667 без ноны A
  'G9#11': [
    {
      // 323223 — G B F A C# G
      frets: [3, 2, 3, 2, 2, 3],
      fingers: [2, 1, 3, 1, 1, 4],
      baseFret: 1,
      barres: [2],
      capo: true,
    },
    {
      // base 9 — G B F A C#
      frets: [-1, 2, 1, 2, 2, 1],
      fingers: [0, 2, 1, 3, 4, 1],
      baseFret: 9,
      barres: [1],
      capo: true,
    },
  ],

  // —— F: правки поверх chords-db ——
  // Fmaj9: вторая форма базы xx2213 без корня F
  Fmaj9: [
    {
      // 102010 — F A E G C E
      frets: [1, 0, 2, 0, 1, 0],
      fingers: [1, 0, 3, 0, 2, 0],
      baseFret: 1,
      barres: [],
    },
    {
      // base 7 — F A E G
      frets: [-1, 2, 1, 3, 2, -1],
      fingers: [0, 2, 1, 4, 3, 0],
      baseFret: 7,
      barres: [],
    },
  ],
  // F13: вторая форма базы 111233 с лишней A#
  F13: [
    {
      // 131231 — F C D# A D F
      frets: [1, 3, 1, 2, 3, 1],
      fingers: [1, 3, 1, 2, 4, 1],
      baseFret: 1,
      barres: [1],
      capo: true,
    },
    {
      // base 7 — F A D# A D; barres [] чтобы не рисовать баррэ поверх точек
      frets: [-1, 2, 1, 2, 4, 4],
      fingers: [0, 2, 1, 3, 4, 4],
      baseFret: 7,
      barres: [],
    },
  ],
  // F9#11: вторая форма базы xx3445 без ноны G
  'F9#11': [
    {
      // 101001 — F A D# G B F
      frets: [1, 0, 1, 0, 0, 1],
      fingers: [1, 0, 2, 0, 0, 3],
      baseFret: 1,
      barres: [],
    },
    {
      // base 7 — F A D# G B
      frets: [-1, 2, 1, 2, 2, 1],
      fingers: [0, 2, 1, 3, 4, 1],
      baseFret: 7,
      barres: [1],
      capo: true,
    },
  ],

  // —— C: правки поверх chords-db ——
  // C13: вторая форма базы 333355 с лишней F; barres [] чтобы не рисовать баррэ поверх точек
  C13: [
    {
      // base 2 — C E A# E A
      frets: [-1, 2, 1, 2, 4, 4],
      fingers: [0, 2, 1, 3, 4, 4],
      baseFret: 2,
      barres: [],
    },
    {
      // base 6 — C E A D G A#
      frets: [3, 2, 2, 2, 3, 1],
      fingers: [3, 2, 2, 2, 4, 1],
      baseFret: 6,
      barres: [],
    },
  ],
  // C9: первая форма базы 032030 без септимы A#
  C9: [
    {
      // 332333 — G C E A# D G
      frets: [3, 3, 2, 3, 3, 3],
      fingers: [1, 1, 2, 1, 1, 1],
      baseFret: 1,
      barres: [3],
    },
    {
      // base 7 — C E A# D G C
      frets: [2, 1, 2, 1, 2, 2],
      fingers: [2, 1, 3, 1, 4, 4],
      baseFret: 7,
      barres: [1],
      capo: true,
    },
  ],
  // C9#11: вторая форма базы x34353 без ноны D
  'C9#11': [
    {
      // x32332 — C E A# D F#
      frets: [-1, 3, 2, 3, 3, 2],
      fingers: [0, 2, 1, 3, 4, 1],
      baseFret: 1,
      barres: [],
    },
    {
      // base 7 — C E A# D F# C
      frets: [2, 1, 2, 1, 1, 2],
      fingers: [2, 1, 3, 1, 1, 4],
      baseFret: 7,
      barres: [1],
      capo: true,
    },
  ],

  // —— B: правки поверх chords-db ——
  // B13: вторая форма базы 222244 с лишней E; barres [] чтобы не рисовать баррэ поверх точек
  B13: [
    {
      // x21244 — B D# A B G#
      frets: [-1, 2, 1, 2, 4, 4],
      fingers: [0, 2, 1, 3, 4, 4],
      baseFret: 1,
      barres: [],
    },
    {
      // base 4 — B C# G# B D# A
      frets: [4, 1, 3, 1, 1, 2],
      fingers: [4, 1, 3, 1, 1, 2],
      baseFret: 4,
      barres: [1],
      capo: true,
    },
  ],
  // Bmaj9: вторая форма базы xx4646 без корня B
  Bmaj9: [
    {
      // 22132x — F# B D# A# C#
      frets: [2, 2, 1, 3, 2, -1],
      fingers: [2, 2, 1, 4, 3, 0],
      baseFret: 1,
      barres: [2],
    },
    {
      // base 6 — B D# A# C# F#
      frets: [2, 1, 3, 1, 2, -1],
      fingers: [2, 1, 4, 1, 3, 0],
      baseFret: 6,
      barres: [1],
      capo: true,
    },
  ],
  // B9#11: вторая форма базы x23242 без ноны C#
  'B9#11': [
    {
      // x21221 — B D# A C# F
      frets: [-1, 2, 1, 2, 2, 1],
      fingers: [0, 2, 1, 3, 4, 1],
      baseFret: 1,
      barres: [1],
      capo: true,
    },
    {
      // base 6 — B D# A C# F B
      frets: [2, 1, 2, 1, 1, 2],
      fingers: [2, 1, 3, 1, 1, 4],
      baseFret: 6,
      barres: [1],
      capo: true,
    },
  ],
}

export function lookupChordDiagramOverride(
  label: string,
): ChordPosition[] | null {
  const positions = CHORD_DIAGRAM_OVERRIDES[label]
  return positions?.length ? positions : null
}
