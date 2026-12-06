// i9c — Mapa de cobertura: agrupa os ~73 mil pontos de public/assets/municipios.json NO BUILD,
// um agrupamento por nível de zoom (decisão do Fabricio, 30/11/2026). A página só desenha os
// grupos do zoom atual que estão na tela; os pontos um a um só baixam a partir do zoom ZOOM_PONTOS.
// Os grupos ficam fixos até o site ser publicado de novo (aceito).
// Roda sozinho antes do `astro build` (npm "prebuild"). Saída:
// um arquivo por zoom, public/assets/cobertura-grupos/z<N>.json (gerado, fora do git): a página baixa
// só o do zoom em uso (o inicial, z4, tem 1 KiB). Uso manual: node scripts/cobertura-grupos.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENTRADA = path.join(RAIZ, 'public/assets/municipios.json');
const SAIDA = path.join(RAIZ, 'public/assets/cobertura-grupos');

export const ZOOM_MIN = 3;
export const ZOOM_MAX = 12; // último nível com grupos
export const ZOOM_PONTOS = ZOOM_MAX + 1; // daqui em diante, pontos um a um (só os da tela)
const RAIO = 60; // px: tamanho da célula do agrupamento (o MarkerCluster usava 55)

// Web Mercator: coordenada "mundo" no zoom 0 (0..256)
const mundoX = (lng) => ((lng + 180) / 360) * 256;
const mundoY = (lat) => {
  const s = Math.sin((Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI) / 180);
  return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 256;
};
const r4 = (v) => Math.round(v * 1e4) / 1e4;

// Na grade, dois grupos de células vizinhas podem cair a poucos px um do outro e os círculos
// se sobrepõem (alvo de toque, target-size). Junta (média ponderada) grupos a menos de RAIO px,
// do maior para o menor, até não sobrar par próximo: os círculos (até 54 px) nunca se encostam.
function fundirVizinhos(grupos, escalaZoom) {
  let atual = grupos;
  for (let volta = 0; volta < 10; volta++) {
    const xy = atual.map((g) => [mundoX(g.lng) * escalaZoom, mundoY(g.lat) * escalaZoom]);
    const hash = new Map();
    atual.forEach((g, i) => {
      const k = Math.floor(xy[i][0] / RAIO) * 1e6 + Math.floor(xy[i][1] / RAIO);
      if (!hash.has(k)) hash.set(k, []);
      hash.get(k).push(i);
    });
    const ordem = atual.map((_, i) => i).sort((a, b) => atual[b].n - atual[a].n);
    const usado = new Uint8Array(atual.length);
    const saida = [];
    let fundiu = false;
    for (const i of ordem) {
      if (usado[i]) continue;
      usado[i] = 1;
      const g = { lat: atual[i].lat * atual[i].n, lng: atual[i].lng * atual[i].n, n: atual[i].n };
      const cx = Math.floor(xy[i][0] / RAIO), cy = Math.floor(xy[i][1] / RAIO);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        for (const j of hash.get((cx + dx) * 1e6 + cy + dy) || []) {
          if (usado[j] || Math.hypot(xy[j][0] - xy[i][0], xy[j][1] - xy[i][1]) >= RAIO) continue;
          usado[j] = 1;
          fundiu = true;
          g.lat += atual[j].lat * atual[j].n; g.lng += atual[j].lng * atual[j].n; g.n += atual[j].n;
        }
      }
      saida.push({ lat: g.lat / g.n, lng: g.lng / g.n, n: g.n });
    }
    atual = saida;
    if (!fundiu) break;
  }
  return atual;
}

/** pontos: [{lat, lng}] → { niveis: { z: [lat, lng, n, lat, lng, n, ...] }, total } */
export function agrupar(pontos) {
  const validos = pontos.filter((p) => p && typeof p.lat === 'number' && typeof p.lng === 'number');
  const px = validos.map((p) => mundoX(p.lng));
  const py = validos.map((p) => mundoY(p.lat));
  const niveis = {};
  for (let z = ZOOM_MIN; z <= ZOOM_MAX; z++) {
    const escala = 2 ** z / RAIO;
    const celulas = new Map();
    for (let i = 0; i < validos.length; i++) {
      const chave = Math.floor(px[i] * escala) * 1e6 + Math.floor(py[i] * escala);
      let c = celulas.get(chave);
      if (!c) celulas.set(chave, (c = { lat: 0, lng: 0, n: 0 }));
      c.lat += validos[i].lat;
      c.lng += validos[i].lng;
      c.n++;
    }
    const grupos = [...celulas.values()].map((c) => ({ lat: c.lat / c.n, lng: c.lng / c.n, n: c.n }));
    const lista = [];
    for (const c of fundirVizinhos(grupos, 2 ** z)) lista.push(r4(c.lat), r4(c.lng), c.n);
    niveis[z] = lista;
  }
  return { zoomMin: ZOOM_MIN, zoomMax: ZOOM_MAX, zoomPontos: ZOOM_PONTOS, total: validos.length, niveis };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pontos = JSON.parse(fs.readFileSync(ENTRADA, 'utf8'));
  const grupos = agrupar(pontos);
  fs.rmSync(SAIDA, { recursive: true, force: true });
  fs.mkdirSync(SAIDA, { recursive: true });
  let bytes = 0;
  for (const [z, g] of Object.entries(grupos.niveis)) {
    const arq = path.join(SAIDA, `z${z}.json`);
    fs.writeFileSync(arq, JSON.stringify({ z: +z, total: grupos.total, zoomMin: grupos.zoomMin, zoomMax: grupos.zoomMax, zoomPontos: grupos.zoomPontos, g }));
    bytes += fs.statSync(arq).size;
  }
  const porNivel = Object.entries(grupos.niveis).map(([z, l]) => `z${z}:${l.length / 3}`).join(' ');
  console.log(`cobertura-grupos: ${grupos.total} pontos → ${porNivel} (${Math.round(bytes / 1024)} KiB em ${Object.keys(grupos.niveis).length} arquivos)`);
}
