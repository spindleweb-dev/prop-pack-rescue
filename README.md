# Prop-Pack Rescue

A from-scratch remake of the gameplay of Activision's **H.E.R.O.** (1984), written in plain
JavaScript + HTML Canvas as a learning project. All code and graphics are original.

**Play it:** open `index.html` in any modern browser – no install or build step needed.

## Controls

| Key | Action |
|---|---|
| ← → | Move |
| ↑ (hold) | Prop-pack (fly) |
| Space | Laser |
| ↓ | Drop dynamite |
| P | Pause |
| M | Mute |
| G | Switch Classic (chunky 320×200) / Enhanced (4× HD) graphics |
| T | Realistic textures and natural details (moss, grass, puddles) on/off |
| C | CRT screen on/off (scanlines, RGB phosphor mask, glow, curved glass, bezel) |
| 1–9, 0 | Testing: jump straight to level 1–10 (also buttons in the tuning panel) |

## Features

- 10 levels of mine shafts with flip-screen rooms, like the Atari 2600 original – each with its own
  name, rock colour and power supply
- Acceleration-based physics with a live tuning panel (top-right of the page)
- Segmented laser, dynamite with realistic explosions, breakable walls
- Gold & copper ore veins – mine them for money ($)
- Every $2,000 of gold earns a spare hero, and the gold you find in a level is counted into the
  score at the end of it
- A hidden door in every level: a faint doorway-shaped seam in the rock with a glint running
  round it. Burn or blast it open to drop into a treasure cavern full of gold trails and a gem –
  grab what you can and get back out before the 20-second cave-in, or the gold is buried
- Boss fights after levels 3, 6 and 10, each in its own arena with a health bar:
  - **The Rock Wyrm** (after level 3) – an armoured worm that bursts out of burrow holes, sweeps
    the floor and rears up spitting rocks. Drop dynamite beside it when it rears up to crack its
    plates and stun it, then burn its head with the laser.
  - **The Broodmother** (after level 6) – a huge spider in a web across the roof. While the lanterns
    burn she stays in her web (the silk soaks up the laser) and lowers spiderlings. Knock the
    lanterns out and she hunts you – drops on her thread to strike – and that's your chance.
  - **The Magma Golem** (the finale, after level 10) – a giant of cooling rock in a lava lake. It
    hurls molten blobs, then has to cool: only while its crust is dark can the laser burn the core
    in its chest. Every third round it slams the lake and the lava floods the low ground. Dynamite
    from the stepping stones knocks it reeling.
  Beaten bosses burst into a shower of gold. (Test buttons "Boss 1–3" in the tuning panel.)
- Creatures: bats, spiders, moths, wall snakes (lunge out of holes; only hittable when out) and
  armoured scorpions (need a sustained laser burst or dynamite)
- Recorded sound effects with a compressor/limiter mix bus

## How the code is organised

Everything lives in `index.html`. The script is split into numbered sections:

1. **Constants** – every tunable number in one place
2. **Level data** – maps drawn as text, one character per tile
3. **Input & audio** – keyboard, Web Audio synth, embedded samples, mixer
4. **World helpers** – tile lookups and collision
5. **Game logic** – player, laser, dynamite, mining, enemies, game states
6. **Drawing** – Classic (rectangles) and Enhanced (gradients, lighting, particles) renderers
7. **Main loop** – fixed 60 Hz update + render

The sound recordings and textures are embedded as base64 in a second `<script>` block at the end of the file.

The textures are generated, not downloaded: `tools/make_textures.py` builds seamless rock, brick, backdrop,
ore and lava textures from lit height maps (layered noise + Voronoi stone cells). Run it with Python 3,
NumPy and Pillow to regenerate or tweak them. `tools/make_decorations.py` makes the moss, hanging moss,
grass and mud-puddle sprites; each level's `deco` setting controls how much of each appears.
`tools/check_levels.py` holds the maps for levels 5–10 and checks every miner is reachable,
every creature has room to move, and places the ore veins.

## Credits

Sound effects (embedded, trimmed and re-encoded):
- Explosion – "dragon-studio" (explosion sound effect 425455)
- Laser – "soundreality" (attack laser 128280)
- Helicopter – "flutie8211" (helicopter hovering 598081)

Check each sound's original licence page before publishing and add links here.

H.E.R.O. is a trademark of Activision. This is an unofficial fan remake for education;
it contains no original Activision code or assets.
