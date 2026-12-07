# Bibliotecas de terceiros servidas pelo próprio site

Cópias sem alteração (só a linha `sourceMappingURL` removida dos `.js`) dos pacotes npm,
usadas pelo mapa de cobertura (`src/partials/mapa-de-cobertura.*`, `public/assets/cobertura-mapa.js`).
Antes vinham do unpkg; servidas daqui saem do caminho crítico de outro domínio (PageSpeed, 30/11/2026).

| Pasta | Pacote | Licença |
|---|---|---|
| `leaflet-1.9.4/` | leaflet@1.9.4 (`leaflet.js`, `leaflet.css`) | BSD-2-Clause (`LICENSE`) |
| `leaflet.markercluster-1.5.3/` | leaflet.markercluster@1.5.3 | MIT (`LICENSE`) |
| `leaflet-control-geocoder-2.4.0/` | leaflet-control-geocoder@2.4.0 (`Control.Geocoder.min.js`, `.css`) | BSD-2-Clause (`LICENSE`) |
| `flag-icons-7.5.0/` | flag-icons@7.5.0 (só `flags/4x3/` `br`, `us` e `es`), bandeiras do `SeletorIdioma.astro`; mesmo conjunto em todos os sites do grupo | MIT (`LICENSE`) |

As imagens padrão do Leaflet (`images/marker-icon.png`, `layers.png`) não foram copiadas: o mapa usa
ícone próprio (`L.divIcon`), não tem controle de camadas e o geocoder roda com `defaultMarkGeocode: false`.
Para atualizar: `npm pack <pacote>@<versão>`, copiar os mesmos arquivos para uma pasta nova com a versão no nome
e trocar os caminhos nos partials.
