# SmartGate, anteprima del sito

Anteprima riservata, non indicizzata: <https://andreabartoli.github.io/smartgate-anteprima/>

**A ogni modifica caricata su `main` il sito si rigenera e va online da solo**, in un paio di minuti.
L'esito si vede nella scheda *Actions* del repo: spunta verde, online; croce rossa, è rimasta la versione di prima.

## Dove si cambia cosa

Tutto sta nella cartella `sorgenti/`. Le pagine `.html` non sono nel repo: nascono da questi file.

| Voglio cambiare | File |
|---|---|
| I testi di home, formazione, company brain | `sorgenti/pagine.py` |
| I testi delle pagine di Fabrizio e Andrea | `sorgenti/persone.py` |
| Gli esempi che scorrono (agente, domande, giornata del manager) | `sorgenti/statici/5.js` |
| Colori, spazi, impaginazione | `sorgenti/statici/5.css` |
| Le animazioni 3D | `sorgenti/scena.js` |
| Le foto | `sorgenti/statici/img/` (stesso nome di file) |

## Correggere un testo senza installare niente

1. Su GitHub aprire il file (per esempio `sorgenti/persone.py`) e premere la matita in alto a destra.
2. Cercare la frase con Ctrl+F e cambiarla. I testi stanno fra apici: si tocca solo quello che c'è dentro.
   Un apostrofo nel testo si scrive `’` (quello curvo), non `'`, altrimenti la pagina non si genera.
3. In fondo, **Commit changes**. Dopo un paio di minuti la modifica è online.

## Provare sul proprio computer

Servono Python 3 e Node.

```
cd sorgenti
npm ci
bash costruisci.sh
```

Il sito generato finisce nella cartella `_site`: si apre `index.html` con un doppio clic.

## Regole dei testi

Si dà del *voi*. Niente trattino lungo. Niente nomi di clienti, niente numeri inventati.
