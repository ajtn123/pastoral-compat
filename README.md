# Pastoral Compat

Modded landscapes and mineral specimens for **Minecraft Java 26.1.2**. This independent companion to [Pastoral](https://modrinth.com/resourcepack/pastoral) includes 1,375 block textures, 32 item icons and 56 animations across eleven mods.

![Pastoral Compat ore, stone, crystal, plant and crop samples](preview.png)

## Installation

1. Install Pastoral separately. The reference version is [Beta 1.6.4](https://modrinth.com/resourcepack/pastoral/version/6W31UG4I).
2. Copy this folder to `resourcepacks/`. For a ZIP, include `pack.mcmeta`, `pack.png`, `assets/`, `LICENSE` and `NOTICE.md` at the archive root.
3. Open **Options → Resource Packs**. Enable both packs and place **Pastoral Compat** above **Pastoral** and mod resources.

The color textures work without shaders. For the optional surface effects, use Iris and a shader pack that supports LabPBR. The maps for vanilla blocks match Pastoral Beta 1.6.4. They may be misaligned with a different base pack.

## Materials and lighting

Pastoral Compat supplies **1,989 pairs** of normal and specular maps. They follow all 1,375 modded block textures and 614 of Pastoral's own tiles, including ore veins, stonework, wood, concrete, glass and metals. The base pack still supplies the vanilla colors. Items keep their painted highlights.

In Photon 1.4, open **Shader Pack Settings → Materials**. Enable **Normal Mapping** and **Specular Mapping**. Keep **Texture Format** on **LabPBR** and **Parallax Occlusion Mapping** off. Every height channel is flat so a deposit stays registered with its host rock. No shader files need patching.

The generator draws each mineral as a continuous surface before separating the tint and highlight layers. Gems catch narrow reflections, sands stay dull and the four Anima Leyline minerals have luminous accents. Animated maps use the same frames and timing as the color sheet. The profiles live in [materials.mjs](src/materials.mjs).

## Coverage

| Mod | Textures | Included |
| --- | ---: | --- |
| GregTech Modern | 179 | Two-layer ore masks, emissive and small deposits, surface indicators, stonework, concrete, asphalt and rubber trees |
| GregTech Mineralogy | 400 | 368 ore layers, fourteen raw pieces, twelve gems and six premium cuts for Red Beryl, Taaffeite and Grandidierite |
| Applied Energistics 2 | 33 | Sky stone, Certus quartz, buds, clusters, four budding damage stages and connected stonework |
| Stellaris | 114 | Moon and Mars, minerals, lunar plants and vines, ice, space farm states and development-build texture names |
| Stellaris Far Orbits | 33 | Planetary terrain and ores, Barnarda C trees and lunar cheese |
| GTOCEuM Core | 18 | Planetary stone and soil aliases, obsidian variants, star stone and polished andesite |
| Ars Nouveau | 90 | Archwood, fruit pods, sourceberry, magebloom and sourcestone |
| Botania Revived | 364 | Livingrock, metamorphic stone, quartz, magical trees, flowers, mushrooms and grass |
| Masterful Botany | 5 | Livingrock deposits, raw elementium and dreamwood leaves |
| World of Silence | 109 | Sculk stone and echo slade deposits, masonry, four wood families, foliage, dripstone and kelp |
| Farmer's Delight | 62 | Soil, compost, wild vegetables, cultivated growth stages and mushroom colonies |

GregTech supplies the host block and both mineral tints at runtime. The first preview row illustrates the masks with sample colors. Stellaris titanium models use the active pack's stone and deepslate, including the deepslate end faces. The pack also supplies missing Mars iron ore and iridescent leaf sprites requested by mod models.

Most sprites use 16×16 pixels per frame. Eight archfruit pods and four space farm sheets retain larger grids to fit their models. The archive includes alternate names and dormant layers, so the number of visible textures depends on mod versions and settings.

## Mineralogy

With [GregTech Mineralogy](https://github.com/ajtn123/GregTech-Mineralogy)'s resource pack support, 83 designs each have two layouts. The position of a block determines its layout. The matching inventory block shows the first layout. GT supplies the rock and both material colors at runtime.

The [facet drawings](src/facets.mjs) cover 18 sections, six families, nine groups and 45 individual materials. Five more designs give dark minerals brighter edges on Echo Slade, Blackstone and Deepslate. Materials without a match use the existing shared GT patterns.

In mixed deposits, look for paired Certus Quartz prisms, upright Nether Quartz needles and broad Quartzite seams. The five sands and clays in Heavy Mineral Sands have different grain sizes. The four Anima Leyline minerals keep their original glow. Painted highlights on ordinary ores do not emit light, and the Blacklight still controls fluorescence.

The [inventory artwork](src/specimen-items.mjs) uses painted overlays for selected forms. Raw minerals have fractured edges and clusters. The three pocket gems have separate regular, flawless and exquisite cuts, with a moving reflection on the exquisite grade. Other items and processing stages keep their normal icons.

## Drawing and checking the pack

Edit the palettes and pixel grids in [src](src). Run these commands from the pack root with Node.js 22.2 or newer. Normal builds use the checked-in relief swatches and require no packages or source images.

| Command | Result |
| --- | --- |
| `node draw.mjs` | Regenerate all assets, the pack icon and the sample sheet. |
| `node draw.mjs --check` | Verify the tracked artwork, model data, maps, facet alignment, light response, animation schedules and pack format without writing files. |
| `node draw.mjs --check ../gallery.html` | Make a self-contained offline gallery with one example per design and a browser for all textures. |

In **Minerals**, select a rock or ore. Choose **Directional light** and move the light across the facets, or inspect the normals, smoothness and emission individually. The preview uses a single white light and the first frame of each host. It omits environmental reflections and post-processing. Drag the frame slider on an exquisite gem to inspect the reflection. **All textures** shows the individual color layers and can tile any frame.

To verify the 614 base-pack swatches against the original archive, run `node src/import-pastoral.mjs "path/to/Pastoral Beta 1.6.4.zip" --check` with JDK 17 or newer. Omit `--check` to refresh the swatches, then run `node draw.mjs`. The importer checks the release hash and records only relief and mineral masks. See [NOTICE.md](NOTICE.md) for the source and changes.

To preview a specific modpack, add `--catalog` and pipe a JSON array to standard input. Each row needs a short mineral `id`, a `host`, the resolved artwork `scope` and a `colors` array of one or two six-digit RGB strings. Optional `name` and `relatives` fields supply a display name and searchable family, group and section IDs. Include all reference pairs from [facets.mjs](src/facets.mjs). The generator checks their colors and selected designs.

## License

© 2026 aoi. The artwork, code and documentation are licensed under [CC BY-NC-SA 4.0](LICENSE). See [credits and attribution](NOTICE.md). Pastoral is distributed separately by FLower_Basket0721. This repository contains no copied Minecraft or GregTech Odyssey artwork.
