// Gera os fundos (papel, fitas, molduras e campos) da "Ficha Oficial".
// Coordenadas no mesmo espaço da folha em styles/ficha-oficial.css: 1600 x 2263.
// Uso: node tools/build-ficha-bg.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const TINTA = "#3f2b40";
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const j = a => (rnd() - 0.5) * 2 * a;

/** Polígono com bordas irregulares (papel rasgado, fitas). */
function rasgado(pontos, amp, passo = 16) {
  const out = [];
  pontos.forEach(([x1, y1], i) => {
    const [x2, y2] = pontos[(i + 1) % pontos.length];
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / passo));
    for (let k = 0; k < n; k++) {
      out.push(`${(x1 + (x2 - x1) * k / n + j(amp)).toFixed(1)},${(y1 + (y2 - y1) * k / n + j(amp)).toFixed(1)}`);
    }
  });
  return out.join(" ");
}

const poly = (pts, amp, fill, passo) => `<polygon points="${rasgado(pts, amp, passo)}" fill="${fill}"/>`;
const ret = (x, y, w, h, amp, fill, passo) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], amp, fill, passo);
const traco = (d, w = 5) => `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const campo = (x, y, w, h) => ret(x, y, w, h, 1.6, "#f1ecf4", 22);

const papel = () =>
  `<rect width="1600" height="2263" fill="#fffefd"/>` +
  poly([[75, 135], [330, 92], [900, 104], [1275, 80], [1540, 90], [1555, 700], [1565, 1700], [1535, 2170], [82, 2170], [95, 1500], [88, 1100], [70, 480], [95, 420]], 4.5, "#e9e2ee", 13) +
  ret(20, 78, 323, 69, 2.5, "#1d1d1d", 20) +
  ret(1243, 2117, 322, 71, 2.5, "#1d1d1d", 20);

const svg = corpo =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 2263" width="1600" height="2263">${corpo}</svg>`;

const pagina1 = () => [
  papel(),
  campo(546, 333, 912, 55), campo(613, 418, 845, 54),
  ...[418, 661, 907, 1382].map(x => campo(x, 525, 80, 55)),
  // Atributos
  traco("M196 648 C180 646 174 652 174 668 L176 962 Q176 979 192 978 L594 977 Q607 978 606 962 L605 662 Q606 648 590 649 L430 649"),
  traco("M470 652 L585 651", 3),
  // Estados de Fadiga
  traco("M650 648 Q640 652 642 668 L642 960 Q642 976 650 978", 4),
  traco("M785 800 V789 H982 V800", 3), traco("M1182 800 V789 H1250 V800", 3),
  traco("M1030 857 V869 H1133 V857", 3), traco("M729 855 V866", 3),
  // Ferimentos e Estresse
  campo(176, 1082, 96, 55), campo(301, 1082, 96, 55), campo(176, 1205, 96, 55), campo(301, 1205, 96, 55),
  traco("M287 1083 V1136", 4), traco("M287 1206 V1259", 4),
  // Complexidade Máxima
  traco("M1180 1022 L660 1021 Q640 1022 640 1040 L642 1253 Q642 1270 660 1269 L1446 1268 Q1461 1269 1460 1252 L1460 1095"),
  traco("M809 1106 V1117", 3), traco("M956 1117 V1106 H1006 V1117", 3),
  traco("M751 1170 V1181", 3), traco("M857 1170 V1181 H908 V1170", 3), traco("M1055 1170 V1181", 3),
  // Marcos de Crescimento
  traco("M194 1313 Q173 1312 173 1332 L175 1462 Q175 1479 192 1478 L1447 1476 Q1464 1477 1463 1460 L1462 1332 Q1463 1313 1445 1314 L690 1312"),
  traco("M790 1315 L1430 1316", 3),
  // Quadros
  ...[[178, 1550], [849, 1550], [178, 1862], [849, 1862]].map(([x, y]) => ret(x, y, 612, 228, 3, "#f1ecf4", 24))
].join("");

const pagina2 = () => [
  papel(),
  campo(173, 392, 635, 96), campo(173, 561, 635, 97), campo(173, 732, 635, 142),
  campo(834, 392, 635, 264), campo(834, 732, 635, 142),
  // Setas dos eixos
  ...[784, 830].map(y => traco(`M374 ${y} H607 M390 ${y - 11} L374 ${y} L390 ${y + 11} M591 ${y - 11} L607 ${y} L591 ${y + 11}`, 3)),
  // Linhas do título Grimório
  traco("M76 946 L138 944", 6), traco("M515 946 C800 943 1200 949 1540 944", 4),
  // Complementos
  traco("M192 1791 Q173 1790 173 1810 L175 2070 Q175 2089 192 2088 L1455 2087 Q1473 2088 1472 2070 L1471 1810 Q1472 1792 1455 1793 L490 1791")
].join("");

const dir = fileURLToPath(new URL("../assets/ficha/", import.meta.url));
mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}pagina1.svg`, svg(pagina1()));
seed = 11;
writeFileSync(`${dir}pagina2.svg`, svg(pagina2()));
