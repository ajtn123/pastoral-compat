# Pastoral Compat

Architecture, terrain and mineral specimens for **Minecraft Java 26.1.2**.
This companion matches [Pastoral Beta 1.6.5](https://modrinth.com/resourcepack/pastoral/version/9MqUkMLk).
It includes 2,034 standalone block sprites, 586 live masonry finishes and 114 item icons across 14 mods.

![Pastoral Compat masonry, joinery, glass, ores, plants and crops](preview.png)

## Installation

1. Install Pastoral Beta 1.6.5 separately.
2. Copy this folder to `resourcepacks/`. A ZIP needs `pack.mcmeta`, `pack.png`, `assets/`, `fusion/`, `LICENSE` and `NOTICE.md` at the root.
3. Open **Options → Resource Packs** and place **Pastoral Compat** above **Pastoral** and mod resources.

Use the matching GTOCEuM Core build for live finishes and the Fusion–Iris fix. Without Fusion, clients see individual tiles. Colour textures work without shaders. If you switch base packs, disable this companion too. Its maps, block models and palettes depend on this version of Pastoral.

## Building surfaces

The [drawing list](src/buildings.json) records the material behind each of 405 designs. Stone and clay use the original brick courses. Mineral blocks keep their own colour, wood mosaics follow the direction of the grain, and icy surfaces inherit the source alpha. A single surface supplies the full block and its smaller shapes. The 39 [GregTech templates](src/storage.mjs) keep the two tint layers aligned for storage and raw ore blocks.

For live brick finishes, the companion ships only [strokes](assets/gtoceum_core/masonry/) and matching material maps. On atlas reload Core reads the active parent face, applies polish where appropriate, then adds cracks, growth or carving. The same strokes cover every frame. An explicit replacement colour sprite wins over the strokes. Side and end faces can have different parents.

The [Fusion generator](src/fusion.mjs) converts 35 compact glass and pane rules into 18 glass sheets. It also draws 36 modded window sheets and applies pane culling to 61 pane types. Four GregTech glasses have both a standalone sprite with a 2×2 companion and a 5×1 Fusion strip. The conditional folder contains matching colour, normal and specular strips so Iris can read the layout directly from the colour resource.

Two 17-tile landscape overlays keep the base models and their random variants. Grass follows the biome on exposed, unsnowed tops. Dirt contacts can extend around the sides. Paths and farmland have a separate height. The rules also cover 210 [modded stone, cobble and brick blocks](src/targets.json). Machined surfaces and partial shapes keep their clean edges.

## Materials and lighting

The archive contains **3,315 LabPBR pairs**. There are 639 for Pastoral's base tiles, 2,620 for companion block surfaces and 56 in the Fusion overlay. With Fusion, 54 connection sheets replace individual glass maps and two add landscape edges. This leaves 3,261 active pairs.

In Photon 1.4, open **Shader Pack Settings → Materials**. Enable **Normal Mapping** and **Specular Mapping**. Keep **Texture Format** on **LabPBR** and **Parallax Occlusion Mapping** off. Height stays flat so a deposit stays registered with its host rock.

The generator draws each mineral as a continuous surface before separating the tint and highlight layers. Gems catch narrow reflections, sands stay dull and the four Anima Leyline minerals have luminous accents. Animated maps use the same frames and timing as the colour sheet. Empty Fusion tiles are empty in both maps to preserve piece ordering. Non-emissive specular pixels on the remaining pieces use LabPBR's 255 sentinel. The profiles live in [materials.mjs](src/materials.mjs).

## Coverage

The counts below include standalone block and item sprites. Live layers, Fusion replacements, material maps, entity sheets and GUI sprites are counted separately.

| Mod | Sprites | Included |
| --- | ---: | --- |
| GTOCEuM Core | 600 | Carved, polished, cut and smooth surfaces, bricks, joinery, pillars, glass, star stone and planetary aliases |
| GregTech Modern | 278 | Tinted ores and storage blocks, stonework, concrete, industrial glass, asphalt, sheet metal and rubber trees |
| GregTech Mineralogy | 400 | 368 ore layers, fourteen raw pieces, twelve gems and six premium cuts |
| GregTech Chemistry | 13 | Borosilicate and laboratory windows |
| Applied Energistics 2 | 34 | Fluix, sky stone, Certus quartz, buds and clusters |
| ExtendedAE | 1 | Entro block |
| Stellaris | 119 | Moon and Mars, metals, lunar plants, ice and space farms |
| Stellaris Far Orbits | 35 | Planetary terrain, ores, Barnarda C wood, trees and lunar cheese |
| Ars Nouveau | 96 | Archwood, fruit pods, source gems, sourceberry, magebloom and sourcestone |
| Botania Revived | 374 | Livingrock, metamorphic stone, quartz, glass, magical trees, flowers, mushrooms and grass |
| ExtraBotany | 12 | Magical metal blocks and quartz families |
| Masterful Botany | 6 | Livingrock deposits, raw elementium and dreamwood |
| World of Silence | 112 | Sculk stone, echo slade, masonry, wood families, potion combiner, foliage, dripstone and kelp |
| Farmer's Delight | 68 | Straw, rice, tatami, soil, compost, vegetables and mushroom colonies |

GregTech supplies the host block and both mineral tints at runtime. The first preview row illustrates the masks with sample colors. Stellaris titanium models use the active pack's stone and deepslate, including the deepslate end faces. The pack also supplies missing Mars iron ore and iridescent leaf sprites requested by mod models.

Most sprites use 16×16 pixels per frame. Eight archfruit pods and four space farm sheets retain larger grids to fit their models. The archive includes alternate names and dormant layers, so the number of visible textures depends on mod versions and settings.

The potion combiner and the dormant `seite` tile in World of Silence use 16×16 drawings here. Their original 17×17 and 16×8 images reduce the mip levels of the entire block atlas, including distant walls and windows.

## Mineralogy

With [GregTech Mineralogy](https://github.com/ajtn123/GregTech-Mineralogy)'s resource pack support, 83 designs each have two layouts. The position of a block determines its layout. The matching inventory block shows the first layout. GT supplies the rock and both material colors at runtime.

The [facet drawings](src/facets.mjs) cover 18 sections, six families, nine groups and 45 individual materials. Five more designs give dark minerals brighter edges on Echo Slade, Blackstone and Deepslate. Materials without a match use the existing shared GT patterns.

In mixed deposits, look for paired Certus Quartz prisms, upright Nether Quartz needles and broad Quartzite seams. The five sands and clays in Heavy Mineral Sands have different grain sizes. The four Anima Leyline minerals keep their original glow. Painted highlights on ordinary ores do not emit light, and the Blacklight still controls fluorescence.

The [inventory artwork](src/specimen-items.mjs) uses painted overlays for selected forms. Raw minerals have fractured edges and clusters. The three pocket gems have separate regular, flawless and exquisite cuts, with a moving reflection on the exquisite grade. Other items and processing stages keep their normal icons.

## Drawing and checking the pack

Edit the palettes and pixel grids in [src](src). Run these commands from the pack root with Node.js 22.2 or newer. Normal builds use the checked-in relief swatches and require no packages or source images.

| Command | Result |
| --- | --- |
| `node draw.mjs` | Regenerate the drawings, material maps, Fusion sheets, pack icon and sample sheet. |
| `node draw.mjs --check` | Verify the tracked artwork, model data, maps, facet alignment, light response, animation schedules and pack format without writing files. |
| `node draw.mjs --check ../gallery.html` | Make a self-contained offline gallery with one example per design and a browser for all textures. |

In **Minerals**, select a rock or ore. Choose **Directional light** and move the light across the facets, or inspect the normals, smoothness and emission individually. The preview uses a single white light and the first frame of each host. It omits environmental reflections and post-processing. Drag the frame slider on an exquisite gem to inspect the reflection. **All textures** shows the individual color layers and can tile any frame.

When changing the Core catalogue, first run `node src/import-buildings.mjs ../../core` from this submodule. It reads the two checked-in family and finish tables. Pass `--check` to compare without writing.

To refresh the Pastoral references, run `node src/import-pastoral.mjs "path/to/Pastoral Beta 1.6.5.zip"` with JDK 17 or newer, followed by `node draw.mjs`. The importer verifies the archive's SHA-512, records selected indexed tiles, relief swatches and connection rules, and writes 39 [repaired models](src/repairs.mjs). Pass `--check` to the importer to compare those files with the pinned release. See [NOTICE.md](NOTICE.md) for credits and changes.

To preview a specific modpack, add `--catalog` and pipe a JSON array to standard input. Each row needs a short mineral `id`, a `host`, the resolved artwork `scope` and a `colors` array of one or two six-digit RGB strings. Optional `name` and `relatives` fields supply a display name and searchable family, group and section IDs. Include all reference pairs from [facets.mjs](src/facets.mjs). The generator checks their colors and selected designs.

## License

© 2026 aoi. The artwork, code and documentation are licensed under [CC BY-NC-SA 4.0](LICENSE). See [credits and attribution](NOTICE.md). Pastoral is distributed separately by FLower_Basket0721. This repository contains no copied Minecraft or GregTech Odyssey artwork.
