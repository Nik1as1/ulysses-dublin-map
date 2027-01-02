<div align="center">

# Ulysses × Dublin

**The map follows you as you read.**

A Chinese reading companion to Joyce's *Ulysses*, set beside the Dublin of 16 June 1904.

### [▶ Open it online](https://nik1as1.github.io/ulysses-dublin-map/)

Nothing to install. Works on desktop and phone.

[简体中文](README.md) · **English**

<img src="docs/demo.gif" width="900" alt="Episode 3: the modern map fades into the 1906–09 Ordnance Survey map and streets turn back into strand">

<sub>Episode 3, Stephen on Sandymount Strand. Much of that strand is land today. Fade in the old map and he is walking on sand again.</sub>

</div>

*Ulysses* happens on real streets. It gets much easier once you know where everyone is, and whether a line is spoken or only thought. This page keeps both in view.

**The interface, commentary and notes are in Chinese.** The English text of episodes 1–16 is included, with line numbers.

## Run your own copy

Just want to read? [Use the online version](https://nik1as1.github.io/ulysses-dublin-map/). To change things locally you only need Python 3, plus an internet connection for the map tiles.

```bash
git clone https://github.com/Nik1as1/ulysses-dublin-map.git
cd ulysses-dublin-map
python3 serve.py
```

It opens `http://127.0.0.1:1904` in your browser.

## What it does

- **Follows the text.** Scroll, and the map flies to the next place. Places a character reaches, only sees, or only thinks of are drawn differently.
- **Fades between two Dublins.** Modern map and Ordnance Survey six-inch map, revised 1906–09.
- **Explains places.** What happens there in the book, what it was then, what is there now, with some old and new photos you can drag to compare.
- **Knows where you are.** It shows your position and nearby places from the book. Your position is used only inside your browser; this project does not collect it. So far this has only been tested with simulated positions.

## Status

Episodes 1–16 are readable: 243 scenes, 1255 passages, 2,569 notes, 504 places, 53 photos. Episodes 17 and 18 have only a time, a place and a one-line summary.

The commentary was written by Claude and checked line by line against the English by other Claude instances. No Joyce scholar has reviewed it. Background facts were checked on the web too; what could not be confirmed is listed. Sources and open questions for episodes 2–11 are in [`research/`](research/) (in Chinese). It has not been tested on a real iPhone yet.

**Corrections are the most useful contribution.** If a pin is off or a fact is wrong, please [open an issue](https://github.com/Nik1as1/ulysses-dublin-map/issues), in English or Chinese.

## Credits

Text from [Project Gutenberg](https://www.gutenberg.org/ebooks/4300). Old map from the [National Library of Scotland](https://maps.nls.uk/). Modern map from [OpenFreeMap](https://openfreemap.org/) and [OpenStreetMap](https://www.openstreetmap.org/copyright), drawn with [MapLibre](https://maplibre.org/). Photo authors and licences are in [CREDITS.md](CREDITS.md).

## Licence

- **Code:** [MIT](LICENSE).
- **Commentary, notes, place descriptions and `research/`:** [CC BY-SA 4.0](LICENSE-CONTENT).
- **Not covered by these two:** the English text is in the public domain; photos, maps, the font and MapLibre keep their own licences; some place coordinates come from OpenStreetMap and are used under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). See [CREDITS.md](CREDITS.md).
