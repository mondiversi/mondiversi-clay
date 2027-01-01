# From soil to clay

**[English edition](en/index.html) · [Edizione italiana](it/index.html) · [Pubblicazione su GitHub](PUBBLICAZIONE.md)**

Can you turn a handful of soil into a small clay bar? Follow the original Mondiversi field experiment in 41 photographs, then test the material yourself. The three modules contain nine lessons and nine short quizzes.

![A view of the Mondiversi clay workshop](assets/images/clay-bar-zero.webp)

## Explore the course

- [Choose your soil](en/workbench.html). Set up two containers and compare damp soil samples.
- [Separate the clay](en/first-pour.html). Use a sieve and cloth. The [interactive jar](en/settling.html#jar) shows when to keep the cloudy water and when to remove the clear layer.
- [Shape and measure](en/coil-test.html). Test a clay coil, make a small bar, and compare the wet, dry and fired samples.
- [Record results](en/lab.html). Calculate recovery yield and linear drying shrinkage. Print the worksheet or export a CSV.
- [Photographs](en/gallery.html) · [References and credits](en/sources.html)

The practical project ends with an air-dried bar. The final lesson includes the author’s original stove experiment, photographs of finishing the bar and a comparison of raw clay and fired ceramic. It distinguishes that account from recommended studio practice. The course is for decorative samples only.

## Editions

[العربية](ar/index.html) · [Deutsch](de/index.html) · [Ελληνικά](el/index.html) · [English](en/index.html) · [Español](es/index.html) · [فارسی](fa/index.html) · [Français](fr/index.html) · [עברית](he/index.html) · [हिन्दी](hi/index.html) · [Bahasa Indonesia](id/index.html) · [Italiano](it/index.html) · [日本語](ja/index.html) · [한국어](ko/index.html) · [Nederlands](nl/index.html) · [Polski](pl/index.html) · [Português](pt/index.html) · [Русский](ru/index.html) · [Kiswahili](sw/index.html) · [Türkçe](tr/index.html) · [简体中文](zh/index.html)

The Italian course adapts Mondiversi’s January 2026 article *Come realizzare un lingottino di argilla da zero*. The English edition is adapted for this course. The other editions use machine-assisted translations and may contain errors. Please check technical details against the Italian or English lessons.

## Read and maintain

Open `index.html` in a browser. The start page uses the preferred language or falls back to English. Direct links to a specific edition keep that language. Notes, measurements and progress stay in the browser. Download notes and measurements before clearing local data or moving to a different device. Opening the files directly can limit storage in some browsers.

The checked-in site uses static HTML, CSS and JavaScript. No server, API key or build step is required to read it. To preview it on a local server, run `python -m http.server 8000 --bind 127.0.0.1` from the root and open [localhost](http://127.0.0.1:8000/).

Edit the UTF-8 files in `content/` for translations. The keys beginning with a lesson number cover its heading, introduction, practical steps, observation and quiz. The lesson order, correct answers, photo assignments and external references are in `scripts/catalog.py`. After editing, regenerate and validate the site with Python 3.10 or later.

```sh
python scripts/build.py
python scripts/check_site.py
```

The expected GitHub Pages address after publication is `https://mondiversi.github.io/mondiversi-clay/`. Set `BASE` in `scripts/build.py` before rebuilding if the address changes.

## Credits

Course, original photographic sequence and cover illustration from the [Mondiversi](https://www.mondiversi.me/) archive. Technical references include [Colorado State University Extension](https://extension.colostate.edu/resource/estimating-soil-texture-sandy-loamy-or-clayey/), [Ceramic Arts Network](https://ceramicartsnetwork.org/daily/article/Going-Local-How-to-Dig-and-Process-Your-Own-Clay), [Columbia University](https://research.columbia.edu/ehs/safely-handling-clays-and-glazes) and [Digitalfire](https://digitalfire.com/test/49). Contributors retain their respective rights.
