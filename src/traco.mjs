// A logo da Aucar em desenho vetorial e a linha do topo, que contorna a Dra. Rafaela e termina na ampulheta.
// logo.json foi vetorizado a partir da logo enviada pela clínica (400 x 400).
import { readFileSync } from "node:fs";
const l = JSON.parse(readFileSync(new URL("logo.json", import.meta.url)));
const [base, areiaBaixo, copo, areiaCima] = l.ampulheta;

export const simbolos = `<svg class="simbolos" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<path id="a-copo" d="${copo}${base}"/><path id="a-cima" d="${areiaCima}"/><path id="a-baixo" d="${areiaBaixo}"/><path id="a-nome" fill-rule="evenodd" d="${l.nome.join("")}"/><path id="a-sub" fill-rule="evenodd" d="${l.sub.join("")}"/>
<path id="i-zap" fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.500-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.300-.8.800-1 1.700-.7 2.700.6 2.200 2.700 4.500 5.400 5.500 1.900.7 2.700.6 3.500.1.500-.3 1-.9 1.100-1.300.1-.500.1-.8 0-.9l-.5-.2Z"/>
<path id="i-seta" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-5-5 5 5-5 5"/>
</defs></svg>`;

export const icone = (id) => `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;

// Ampulheta parada (menu) e viva (areia caindo)
const viva = `<use class="copo" href="#a-copo"/><g class="cai-cima"><use href="#a-cima"/></g><g class="cai-baixo"><use href="#a-baixo"/></g><path class="cai-fio" d="M208.600 134V198"/>`;
export const marca = `<svg class="marca-svg" viewBox="0 0 520 218" aria-hidden="true" focusable="false"><g transform="translate(-134 -26)"><use href="#a-copo"/><use href="#a-cima"/><use href="#a-baixo"/></g><use href="#a-nome" transform="translate(126 -199) scale(1.08)"/></svg>`;
export const ampulheta = `<svg class="ampulheta" viewBox="132 22 136 226" aria-hidden="true" focusable="false">${viva}</svg>`;
export const logoCompleta = `<svg class="logo-svg" viewBox="34 22 332 358" role="img" aria-label="Aucar Odontologia &amp; Saúde"><use href="#a-copo"/><use href="#a-cima"/><use href="#a-baixo"/><use href="#a-nome"/><use href="#a-sub"/></svg>`;

// Caneta: junta curvas e arcos em pontos seguidos e devolve uma fita que afina, como o traço da logo
const f1 = (n) => +n.toFixed(1);
const curva = (p0, p1, p2, p3, n = 26) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [0, 1].map((k) => u ** 3 * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t ** 3 * p3[k]);
});
const arco = (cx, cy, r, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => {
  const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
});
const une = (...t) => t.flat().filter((p, i, v) => !i || Math.hypot(p[0] - v[i - 1][0], p[1] - v[i - 1][1]) > 0.5);
const centro = (pts) => "M" + pts.map((p) => p.map(f1).join(" ")).join("L");
const fita = (pts, largura) => {
  const soma = [0];
  pts.forEach((p, i) => { if (i) soma.push(soma[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])); });
  const total = soma[soma.length - 1];
  const lado = (s) => pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (largura(soma[i] / total) / 2) * s;
    return [f1(p[0] - ((b[1] - a[1]) / d) * w), f1(p[1] + ((b[0] - a[0]) / d) * w)].join(" ");
  });
  return "M" + lado(1).join("L") + "L" + lado(-1).reverse().join("L") + "Z";
};
const perfil = (...v) => (t) => {
  const x = t * (v.length - 1), i = Math.min(v.length - 2, Math.floor(x)), k = x - i, s = k * k * (3 - 2 * k);
  return v[i] + (v[i + 1] - v[i]) * s;
};

// Sobe ao lado do arco, passa por trás da cabeça, desce em onda e vira a base da ampulheta
const E = 0.8, X = 742, Y = 116; // tamanho e lugar da ampulheta no desenho do topo
const pe = [X + (141 - 134) * E, Y + (243.5 - 24) * E];
const pontos = une(
  curva([-92, 1010], [-50, 960], [-28, 890], [-27, 800]),
  curva([-27, 800], [-27, 700], [-26, 590], [-26, 483.5], 12),
  arco(363.5, 483.5, 389.5, 180, 40),
  curva([661.9, 233.1], [690, 266], [706, pe[1]], [pe[0] + 6, pe[1]]),
);
export const linhaTopo = `<svg class="traco" viewBox="0 0 727 955" aria-hidden="true" focusable="false"><defs><mask id="m-topo" maskUnits="userSpaceOnUse" x="-400" y="-400" width="2400" height="2400"><path class="risca" d="${centro(pontos)}" pathLength="1" fill="none" stroke="#fff" stroke-width="40"/></mask></defs><path mask="url(#m-topo)" d="${fita(pontos, perfil(1, 9, 9, 7, 5, 3.4, 2.2))}"/><g class="traco-ampulheta" transform="translate(${X} ${Y}) scale(${E}) translate(-134 -24)">${viva}</g></svg>`;
