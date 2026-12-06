// Grupos do mapa de cobertura feitos no build (scripts/cobertura-grupos.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { agrupar, ZOOM_MIN, ZOOM_MAX, ZOOM_PONTOS } from './cobertura-grupos.mjs';

const pontos = JSON.parse(fs.readFileSync(new URL('../public/assets/municipios.json', import.meta.url), 'utf8'));
const g = agrupar(pontos);

test('todo nível de zoom soma todos os pontos válidos', () => {
  for (let z = ZOOM_MIN; z <= ZOOM_MAX; z++) {
    const lista = g.niveis[z];
    assert.equal(lista.length % 3, 0);
    let soma = 0;
    for (let i = 2; i < lista.length; i += 3) soma += lista[i];
    assert.equal(soma, g.total, `z${z}`);
  }
  assert.ok(g.total > 70000, 'municipios.json com os ~73 mil pontos');
});

test('mais zoom = mais grupos, e os pontos um a um começam depois do último nível', () => {
  for (let z = ZOOM_MIN + 1; z <= ZOOM_MAX; z++) assert.ok(g.niveis[z].length >= g.niveis[z - 1].length, `z${z}`);
  assert.equal(ZOOM_PONTOS, ZOOM_MAX + 1);
});

test('grupos ficam no Brasil (lat/lng válidos)', () => {
  for (const z of [5, 8, 12]) {
    const l = g.niveis[z];
    for (let i = 0; i < l.length; i += 3) {
      assert.ok(l[i] > -35 && l[i] < 6 && l[i + 1] > -75 && l[i + 1] < -28, `z${z} ${l[i]},${l[i + 1]}`);
    }
  }
});

test('nenhum par de grupos a menos de 60 px no próprio zoom (círculos não se sobrepõem)', () => {
  const mx = (lng) => ((lng + 180) / 360) * 256;
  const my = (lat) => { const s = Math.sin((lat * Math.PI) / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 256; };
  for (const z of [5, 8]) {
    const l = g.niveis[z], e = 2 ** z, pts = [];
    for (let i = 0; i < l.length; i += 3) pts.push([mx(l[i + 1]) * e, my(l[i]) * e]);
    let min = Infinity;
    for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) min = Math.min(min, Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]));
    assert.ok(min >= 59.5, `z${z}: ${min.toFixed(1)} px`);
  }
});
