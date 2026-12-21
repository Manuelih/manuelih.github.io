# mqnuu — portfolio

Portfolio personale di Emanuele (mqnuu), online su [manuelih.github.io](https://manuelih.github.io).

Pagina unica in HTML, CSS e JS vanilla, senza build. Dipendenze esterne: Google Fonts e [three.js](https://threejs.org) da jsDelivr per la scena 3D.

- `index.html` — struttura e testi italiani
- `styles.css` — stile (tema scuro, accento rosso `#ff3b3f`), loader e layout
- `app.js` — loader con avanzamento reale, traduzione EN, terminale animato, parallasse, animazioni
- `scene.js` — scena three.js: nucleo con shader, anelli, particelle interattive (cursore e clic) e parallasse sullo scroll

Se WebGL non è disponibile il sito mostra un cerchio in CSS al posto della scena; con "riduci movimento" attivo la scena resta ferma.

Per provarlo in locale:

```bash
python -m http.server 5173
```
