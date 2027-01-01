# Pubblicare Dalla terra all’argilla

Il repository è predisposto per l’account **mondiversi** e il nome **mondiversi-clay**. Il sito è già generato. Per provarlo sul PC basta aprire [la pagina italiana](it/index.html).

## Con GitHub Desktop

1. Se hai ricevuto lo ZIP, estrailo in una cartella chiamata `mondiversi-clay`. Controlla che contenga direttamente `index.html`, `it`, `en`, `assets` e `.nojekyll`.
2. In GitHub Desktop scegli **File → Add local repository** e seleziona la cartella del repository. Se parti dallo ZIP, usa l’opzione per creare un repository nella stessa cartella, poi conferma i file con un commit su `main`. La cartella Git originale contiene già il commit.
3. Controlla l’account e il nome, scegli la visibilità desiderata e usa **Publish repository** quando sei pronto. Per GitHub Pages con un repository privato verifica prima il piano e la visibilità del sito.
4. Su GitHub apri **Settings → Pages**. In **Build and deployment** scegli **Deploy from a branch**, poi **main**, **/ (root)** e **Save**.
5. Quando la pubblicazione è terminata, apri il collegamento mostrato da Pages. Verifica una lezione, il cambio lingua e la galleria anche da telefono.

L’indirizzo previsto dopo la pubblicazione è `https://mondiversi.github.io/mondiversi-clay/`. La pagina iniziale propone la lingua del browser. Per un collegamento sempre in italiano usa il percorso `it/index.html`.

## Con Git

Se usi la cartella Git già inizializzata, crea prima un repository vuoto su GitHub. Dalla cartella del progetto, con l’account corretto e solo quando vuoi pubblicare, esegui i comandi seguenti.

```sh
git remote add origin https://github.com/mondiversi/mondiversi-clay.git
git push -u origin main
```

Puoi anche pubblicare da `gh-pages`, come negli altri corsi Mondiversi. In quel caso usa `git push origin main:gh-pages` e seleziona **gh-pages** in **Settings → Pages**. Ripeti il comando dopo ogni aggiornamento che intendi pubblicare.

## Modifiche successive

Per cambiare account o nome, aggiorna `BASE` in `scripts/build.py`, rigenera il sito e controlla i riferimenti in questa guida e nel README. Per aggiornare il testo italiano modifica `content/it.json`. Le altre lingue hanno file indipendenti. Rigenera e verifica le pagine con i comandi del [README](README.md).

I progressi e il quaderno appartengono al browser. Per trasferirli conserva il file delle note e il CSV delle misure. Il corso non invia questi dati a GitHub.

Consulta [la guida ufficiale alla configurazione di GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
