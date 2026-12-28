// Each character is one solid pixel. Keep the arcade icons crisp at every size.
const ink: Record<string, string> = {
  k: "#392044",
  r: "#f83653",
  p: "#be184f",
  w: "#fff9dd",
  f: "#ff98a0",
  y: "#ffd446",
  o: "#ff9333",
  c: "#ed5725",
  m: "#9cf04e",
  g: "#34bb69",
  d: "#16635c",
  b: "#574296",
  v: "#9354ed",
  l: "#e69dff",
  a: "#46d5ff",
};

export const fruits = [
  "cherries",
  "grapes",
  "lemon",
  "melon",
  "orange",
  "strawberry",
] as const;
const sprites = {
  cherries: [
    "        kkkkkk  ",
    "       kgmmggk  ",
    "      kkkkkkk   ",
    "     kk   kk    ",
    "    kk     k    ",
    "   kk      k    ",
    "  kkkk    kkkk  ",
    " kffrrk  kffrrk ",
    "kfwwrrrkkrwwrrrk",
    "kwrrrrrkkwrrrrrk",
    "krrrrrpkkrrrrrpk",
    " krrppk  krrppk ",
    "  kkkk    kkkk  ",
  ],
  grapes: [
    "        k kkkk  ",
    "       kkkgmmk  ",
    "    kkkkgmgkk   ",
    "   klvvkkgkk    ",
    "  klvvvbkkvvk   ",
    "  kvvvbklvvvbk  ",
    "   kbbklvvvbk   ",
    "  klvvvkkbbkk   ",
    "  kvvvbklvvvbk  ",
    "   kbbkkvvvbk   ",
    "    klvvkkbk    ",
    "    kvvvbk      ",
    "     kbbk       ",
    "      kk        ",
  ],
  lemon: [
    "          kkk  ",
    "       kkkymykk",
    "     kkwwyyyyyk",
    "   kkwwwyyyyyok",
    "  kywwyyyyyyook",
    " kywyyyyyyyyok ",
    " kyyyyyyyyyyok ",
    " kyyyyyyyyook  ",
    " kyyyyyyyook   ",
    "kyyyyyyyook    ",
    "kyooooookk     ",
    " kkkkook       ",
    "     kk        ",
  ],
  melon: [
    "       kk       ",
    "      krrk      ",
    "     krrrrk     ",
    "    krkrrrrk    ",
    "   krrrrrkrrk   ",
    "  krrrkrrrrrrk  ",
    " krrkrrrrrkrrrk ",
    "kwrrrrrkrrrrrrwk",
    "kmwwrrrrrrrrwwmk",
    "kgmmwwwwwwwwmmgk",
    " kggmmmmmmmmggk ",
    "  kkggggggggkk  ",
    "    kkkkkkkk    ",
  ],
  orange: [
    "        kkkkk   ",
    "      kkggmmk   ",
    "      kkggkk    ",
    "    kkkgkkk     ",
    "   kyyoooookk   ",
    "  kywyyyyooock  ",
    " kywwyoooooock  ",
    " kywyoooooooock ",
    " kyyooooocooock ",
    " koooooooooccck ",
    "  kooococoocck  ",
    "  kcooooocccck  ",
    "   kkcccccckk   ",
    "     kkkkkk     ",
  ],
  strawberry: [
    "      kk        ",
    "   kkkmgkkkk    ",
    "   kgmmmmggk    ",
    "  kkgmgkggkkk   ",
    " kffkgrrkkrrrk  ",
    "krwwrryrrryrrpk ",
    "kwyrrrrryrrrrpk ",
    "krrryrrrrrryrpk ",
    " krrrrryrrrrpk  ",
    " krryrrrryrppk  ",
    "  krrryrrrppk   ",
    "   krrrrrppk    ",
    "    krryppk     ",
    "     krppk      ",
    "      kkk       ",
  ],
  bug: [
    "    kk          kk    ",
    "   krrk        krrk   ",
    "    kk   kkkk   kk    ",
    "     kkkkrrrrkkkk     ",
    "     kfrrrrrrrppk     ",
    "    krwrrkkrrkkrrk    ",
    "   krrrkkkkkkkkkrpk   ",
    "   krkkbkkkkkkkbkkk   ",
    "  krkkwwwwkkwwwwkkpk  ",
    "  krkwwwkwkkwkwwwkpk  ",
    "  krkwwwkkwwkkwwwkpk  ",
    "  kpkwwwkkkkkkwwwkpk  ",
    "   kkkwwwkwrwwwwkkk   ",
    "   kwwkkkkkkkkkkwwk   ",
    "  kwwwwk      kwwwwk  ",
    "   kkkk        kkkk   ",
  ],
};

const paths = Object.fromEntries(
  Object.entries(sprites).map(([name, rows]) => {
    const fills: Record<string, string> = {};
    rows.forEach((row, y) =>
      [...row].forEach((color, x) => {
        if (ink[color])
          fills[color] = (fills[color] ?? "") + `M${x} ${y}h1v1h-1z`;
      }),
    );
    return [
      name,
      {
        fills,
        width: Math.max(...rows.map((r) => r.length)),
        height: rows.length,
      },
    ];
  }),
);

export function PixelIcon({ name }: { name: keyof typeof sprites }) {
  const { width, height, fills } = paths[name];
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
    >
      {Object.entries(fills).map(([color, d]) => (
        <path key={color} d={d} fill={ink[color]} />
      ))}
    </svg>
  );
}
