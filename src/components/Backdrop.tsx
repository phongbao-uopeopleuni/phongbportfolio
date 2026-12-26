/**
 * Hoa van nen kieu bang mach, ve rieng cho trang chu.
 *
 * Chi nam o hai le NGOAI cac section (cac section deu duc mau --color-panel)
 * va quanh anh chan dung, nen khong bao gio nam sau chu cua noi dung.
 * Toan bo la trang tri: aria-hidden, khong bat chuot. Mau nam trong index.css.
 */

/** Chieu rong moi ben le; canh sat noi dung la mep trong. */
const SIDE_W = 400;
const SIDE_H = 1440;

/** Chu "Phong" viet bang ma ASCII nhi phan, moi dong mot ky tu. */
const PHONG_BINARY = Array.from('Phong', (c) =>
  c.charCodeAt(0).toString(2).padStart(8, '0'),
);

type Snippet = {x: number; y: number; lines: string[]};

/* Toi da 17 ky tu moi dong de khong cham vao duong mach. */
const LEFT_CODE: Snippet[] = [
  {x: 196, y: 92, lines: ['$ whoami', 'phongb']},
  {x: 196, y: 440, lines: ['def dat(diem):', '  return diem>=5']},
  {x: 196, y: 720, lines: ['SELECT khoa,', '  AVG(diem)', 'FROM ket_qua', 'GROUP BY khoa;']},
];
const RIGHT_CODE: Snippet[] = [
  {x: 84, y: 110, lines: ['while chua_xong:', '  kien_tri += 1']},
  {x: 84, y: 540, lines: ['# don gian,', '# ro rang']},
  {x: 84, y: 800, lines: ['git commit -m', '"moi ngay 1 chut"']},
];

const Trace = ({d}: {d: string}) => <path d={d} className="trace" />;

/** Tin hieu chay doc duong mach. pathLength=100 de moi duong dung chung nhip. */
const Pulse = ({d, tone, delay = 0}: {d: string; tone: string; delay?: number}) => (
  <path
    d={d}
    pathLength={100}
    className={`trace-pulse ${tone}`}
    style={{animationDelay: `${delay}s`}}
  />
);

const Pads = ({at}: {at: [number, number][]}) => (
  <>
    {at.map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={3.5} className="trace-pad" />
    ))}
  </>
);

const Code = ({items}: {items: Snippet[]}) => (
  <g className="trace-code">
    {items.map((s) => (
      <text key={s.lines[0]} xmlSpace="preserve">
        {s.lines.map((line, i) => (
          <tspan key={line} x={s.x} y={s.y + i * 18}>
            {line}
          </tspan>
        ))}
      </text>
    ))}
  </g>
);

const L1 = 'M372 0V210l-22 22V520l22 22V900l-30 30V1440';
const L2 = 'M356 0V180l-30 30V560l22 22V880l-30 30V1440';
const R1 = 'M30 0V190l44 44V372l-44 44V1440';
const R2 = 'M52 0V176l44 44V386l-44 44V1440';

export const Backdrop = () => (
  <div aria-hidden="true" className="backdrop">
    <svg className="backdrop-left" width={SIDE_W} height={SIDE_H}>
      <Trace d={L1} />
      <Trace d={L2} />
      <Trace d="M290 0V120l-40 40V330" />
      <Trace d="M326 330l-36 36H200" />
      <Trace d="M318 960l-40 40H120" />
      <Trace d="M372 120H400M372 640H400M372 662H400M372 684H400" />
      <Pads at={[[250, 334], [196, 366], [116, 1000], [372, 120], [372, 640], [372, 662], [372, 684], [326, 330], [318, 960]]} />
      <Pulse d={L1} tone="tone-orange" />
      <Pulse d={L2} tone="tone-blue" delay={-5} />
      <Code items={LEFT_CODE} />
    </svg>
    <svg className="backdrop-right" width={SIDE_W} height={SIDE_H}>
      <Trace d={R1} />
      <Trace d={R2} />
      <Trace d="M96 300H150l30 30V420" />
      <Trace d="M52 660l34 34H220" />
      <Trace d="M0 480H30M0 502H30M0 524H30M0 900H30" />
      <rect x={3} y={250} width={65} height={106} rx={7} className="trace" />
      <Pads at={[[180, 424], [224, 694], [96, 300], [52, 660], [30, 480], [30, 502], [30, 524], [30, 900]]} />
      <Pulse d={R1} tone="tone-teal" delay={-3} />
      <Pulse d={R2} tone="tone-orange" delay={-8} />
      <text className="trace-binary">
        {PHONG_BINARY.map((byte, i) => (
          <tspan key={i} x={9} y={271 + i * 18}>
            {byte}
          </tspan>
        ))}
      </text>
      <Code items={RIGHT_CODE} />
    </svg>
  </div>
);

/** Anh chan dung nhu mot con chip: duong mach toa ra mep the hero. */
export const PortraitCircuit = () => (
  <>
    <svg
      aria-hidden="true"
      viewBox="0 0 380 475"
      className="portrait-circuit max-md:hidden"
    >
      <Trace d="M250 0v-26l26-26v-220M276 0v-16l26-26v-230M302 0v-6l26-26v-240M60 0v-34l24-24v-214" />
      <Trace d="M380 84h16l22-22h200M380 110h24l22-22h200M380 136h32l22-22h200M380 330h18l24 24h200" />
      <Trace d="M150 475v26l-26 26v220M176 475v36l-26 26v220M320 475v22l22 22v240" />
      <Pads at={[[276, -52], [302, -42], [328, -32], [84, -58], [418, 62], [426, 88], [434, 114], [422, 354], [124, 527], [150, 537], [342, 519]]} />
      <Pulse d="M276 0v-16l26-26v-230" tone="tone-orange" />
      <Pulse d="M380 110h24l22-22h200" tone="tone-blue" delay={-4} />
      <Pulse d="M176 475v36l-26 26v220" tone="tone-teal" delay={-7} />
    </svg>
    <svg
      aria-hidden="true"
      width={220}
      height={128}
      className="portrait-circuit-sm md:hidden"
    >
      <Trace d="M0 30h26l16-16h178M0 48h46l16-16h158M0 66h110M0 84h46l16 16h70M0 102h26l16 16h178" />
      <Pads at={[[114, 66], [136, 100], [42, 14], [62, 32]]} />
      <Pulse d="M0 48h46l16-16h158" tone="tone-orange" />
      <Pulse d="M0 102h26l16 16h178" tone="tone-blue" delay={-4} />
    </svg>
  </>
);
