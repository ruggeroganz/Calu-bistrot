# Calù Bistrot — nuovo sito (proposta)

Sito statico, senza build: HTML, CSS e JavaScript puri.

- `index.html` — pagina unica
- `css/style.css` — stile
- `js/main.js` — compositore del piatto, filtri del banco, aperto/chiuso, preventivo eventi
- `js/menu-data.js` — piatti e prezzi importati dal catalogo online di calubistrot.com
- `assets/` — foto ottimizzate (WebP) e font locali (nessuna chiamata a Google Fonts)

## Anteprima in locale

```bash
python3 -m http.server 8000
```

Poi apri http://localhost:8000

## Da confermare con Calù prima di andare online

- Orari (ora: lunedì–sabato 11:00–15:00, come nel footer del sito attuale)
- Numero WhatsApp per ordini e preventivi (`WA_NUMBER` in `js/main.js`, ora il cellulare 339 280 0091)
- Prezzo del piatto misto al banco (il compositore somma le porzioni intere dell'ordine online)
- Logo in formato vettoriale (quello attuale è un PNG a bassa risoluzione, qui ricolorato in verde scuro; l'originale è in `assets/img/logo-originale.png`)
