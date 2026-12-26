# Pocket Kalimba

Play online: [https://peterkuo.github.io/pocket-kalimba/](https://peterkuo.github.io/pocket-kalimba/) · [More apps by TaiOne](https://peterkuo.github.io/webApps/)

A tactile 17-key C-major walnut kalimba (thumb piano) for iPhone, iPad, Android phones and tablets, and desktop browsers. Every note is synthesized in real time using Web Audio Karplus-Strong waveguide synthesis, cantilever steel tine overtones, and a synthetic walnut chamber resonance — zero audio files, zero external dependencies, 100% offline capable.

> **Status**: `v002 · Beta` — core instrument, multi-touch glissando, labels, and 4 guided melodies (including upper-register Canon in C) are live and verified; real-device acoustic tuning is planned before graduating from Beta.

## Features

- **Standard 17-key C-major layout**: alternating tines centered on `C4` (`D6 · B5 · G5 · E5 · C5 · A4 · F4 · D4 · C4 · E4 · G4 · B4 · D5 · F5 · A5 · C6 · E6`), tuned to `A4 = 440 Hz`.
- **Pure Web Audio physical synthesis**: Karplus-Strong damped delay waveguide blended with Euler-Bernoulli beam overtones, dual-peak walnut soundbox EQ, synthetic impulse-response chamber reverb, and soft polyphonic limiting.
- **Multi-touch & glissando**: slide across tines with one or multiple fingers to play smooth arpeggios; desktop keyboard supports `Z–M` (`C4–B4`), `A–J` (`C5–B5`), and `Q–E` (`C6–E6`).
- **Switchable key labels**: cycle between `123·C` (jianpu + note name), `123` (numbered with octave dots), and `CDE` (pitch names).
- **4 guided public-domain melodies**: Twinkle Twinkle Little Star, Ode to Joy, Lightly Row, and Canon in C (upper register `B4–E6`) with amber target highlights, repeated-note flash cues, one-tap restart, and optional auto-demo playback.
- **Preferences inside Help (`?`)**: volume slider, 3 tone presets (Warm walnut, Bright steel, Soft evening), resonance sustain (Standard / Long), and haptic touch toggle.
- **18 languages & RTL support**: Automatic follows your browser's primary language (falling back to English).

## Privacy and page views

All preferences and your chosen language are stored locally in your browser (`localStorage`). Nothing is uploaded. On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/pocket-kalimba/` using a fixed title and random cache buster, excluding URL parameters, fragments, user input, and instrument actions. Local previews, offline launches, and downloaded HTML files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy and updates only when you tap **? → Check for updates and install**.

Save the current build as a portable single-file HTML via Ctrl+S, ⌘S, or **? → Download offline HTML**. The downloaded file stays on its version even when online.

- **iPhone / iPad**: Open in Safari → **Share** → **Add to Home Screen** → **Add**.
- **Android**: Open in Chrome → **⋮** → **Install** or **Add to Home screen**.

Note: On phones and tablets, check the hardware silent switch and media volume if no sound plays. Audio activates only after your first tap, and the `AudioContext` suspends automatically when the page moves to the background.

## Version history

Open **Help (?) → Version history** while online to open or download earlier verified releases in isolation.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
