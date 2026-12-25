# Pastoral Compat

Original 16×16 mineral textures for Minecraft Java 26.1.2. Enable this pack above [Pastoral](https://modrinth.com/resourcepack/pastoral) and the mod resources. Pastoral is installed separately. This is an independent project.

GregTech Modern supplies the host stone and the material tints. This pack supplies ten mineral patterns, each with two layers for ordinary ores and two for emissive ores. It also replaces marble, red granite, gravel, surface rock and both Overworld titanium ores from Stellaris.

## Using the pack

Copy the folder into `resourcepacks` or put `pack.mcmeta`, `assets/`, `NOTICE.md` and `LICENSE` at the root of a ZIP. No build step is required.

## Editing

Edit the pixel grids in [draw.mjs](draw.mjs) and run `node draw.mjs` with Node 22.2 or newer. The script writes all 46 PNGs and four bloom metadata files. For a nearest-neighbor preview with illustrative tints, run `node draw.mjs ../preview.png`. The preview uses original stone backgrounds. In game GregTech picks up the active resource pack's terrain.

The entire pack and its source are licensed under [CC BY-NC-SA 4.0](LICENSE). See [credits](NOTICE.md). No Pastoral, GregTech Odyssey or Minecraft artwork is included.
