# Colissimo & Mondial Relay (FR)

An offline France shipping size & weight comparator (**France métropolitaine**, `data-region="FR"`, `v001 · Beta`). Enter your parcel's weight and dimensions (`L × W × H` in any order) to compare **La Poste Lettre suivie**, **Colissimo** (Point de Retrait & Domicile), and **Mondial Relay** (Locker 24/7, Point Relais®, & Domicile) and immediately find the cheapest eligible option.

> **Disclaimer**: Based on 2026 France métropolitaine public reference grids for individuals (excluding insurance, options, Outre-mer, and marketplace-negotiated rates). Offline reference estimate only — not official legal, tax, or carrier pricing advice. Always verify the final postage before purchasing a label.

## Features

- **Orientation-independent sizing**: Enter `L × W × H` in any order; the tool automatically checks the thinnest side against the `3 cm` **Lettre suivie** mailbox slot limit and tests **Mondial Relay Locker** (`64 × 41 × 38 cm`) vs **Point Relais®** (`L ≤ 120 cm`, `L+W+H ≤ 150 cm`).
- **Delivery preference filter**: Compare all services at once, or filter to **Relay / Locker** or **Home / Mailbox** delivery.
- **Shareable summary**: Copy or share a readable estimate summary along with a parameter deep-link (`#w=...&u=...&l=...&wi=...&h=...&m=...`).
- **Language support (Class A Region-Locked `FR`)**: UI supports French (`fr`) and English (`en`), with automatic fallback to `en` for other browser languages.
- **100% offline & private**: Zero network calls required for calculation; preferences stay in local `localStorage`.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/fr-colissimo-size/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use Ctrl+S, ⌘S or **? → Download offline HTML** to save a standalone portable copy.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
