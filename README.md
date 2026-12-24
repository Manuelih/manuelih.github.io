# mqnuu — portfolio

Portfolio personale di Emanuele (mqnuu), online su [manuelih.github.io](https://manuelih.github.io).

Pagina unica in HTML, CSS e JS vanilla, senza build. Font e [three.js](https://threejs.org) sono serviti da qui (`fonts/`, `lib/three/`), senza richieste a terzi.

- `index.html` — struttura e testi italiani
- `styles.css` — stile (tema scuro, accento rosso `#ff3b3f`), loader e layout
- `app.js` — loader con avanzamento reale, traduzione EN, terminale animato, parallasse, animazioni
- `scene.js` — scena three.js: nucleo con shader, anelli, particelle interattive (cursore e clic) e parallasse sullo scroll
- `mods.js` — elenco delle mod preso dal server, consenso ai cookie e conteggio visite
- `privacy.html` — informativa privacy e cookie (IT/EN)
- `christmas.js` — animazione di Natale: albero 3D in caratteri a tempo con `audio/natale.mp3` (compare dal 1 dicembre al 6 gennaio, oppure sempre con `#natale`)

Se WebGL non è disponibile il sito mostra un cerchio in CSS al posto della scena; con "riduci movimento" attivo la scena resta ferma.

Per provarlo in locale:

```bash
python -m http.server 5173
```
