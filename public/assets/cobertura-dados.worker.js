/* i9c — Mapa de cobertura: baixa e lê o municipios.json fora da thread principal.
   Ler 4 MB de JSON na página travava o celular por centenas de ms (TBT/INP).
   Devolve as coordenadas num Float64Array (transferido, sem cópia) e os nomes
   num texto só, com as posições de início, para o popup montar o nome no clique. */
self.onmessage = function (ev) {
  fetch(ev.data.url)
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (data) {
      var coords = new Float64Array(data.length * 2);
      var inicio = new Uint32Array(data.length + 1);
      var nomes = [];
      var n = 0, pos = 0;
      for (var i = 0; i < data.length; i++) {
        var m = data[i];
        if (!m || typeof m.lat !== "number" || typeof m.lng !== "number") continue;
        var nome = String(m.name || "");
        coords[n * 2] = m.lat;
        coords[n * 2 + 1] = m.lng;
        inicio[n] = pos;
        nomes.push(nome);
        pos += nome.length;
        n++;
      }
      inicio[n] = pos;
      self.postMessage({ n: n, coords: coords, inicio: inicio, nomes: nomes.join("") }, [coords.buffer, inicio.buffer]);
    })
    .catch(function (err) {
      self.postMessage({ erro: String(err && err.message || err) });
    });
};
