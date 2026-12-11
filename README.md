# İl Bul

81 ilin gerçek GeoJSON silüetleriyle çalışan tarayıcı oyunu.

## Çalıştırma
ES module kullandığı için klasörü doğrudan çift tıklamak yerine yerel sunucu açın:

```bash
python -m http.server 8000
```

Ardından `http://localhost:8000/il-bul/` adresini açın. Alternatif: VS Code Live Server.

## İçerik
- 81 SVG: `assets/svg/`
- İl koordinatları: `data/cities.js`
- Kaynak GeoJSON: `data/provinces.json`
- Oyun: `js/game.js`
