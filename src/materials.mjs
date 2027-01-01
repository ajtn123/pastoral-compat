// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// LabPBR 1.3. Relief is in texels. Smoothness, reflectance and porosity
// are bytes. Reflectance 230+ is a metal ID, not a stronger Fresnel term.
function finish(relief,smooth,reflection,pores,emission=0) {
  return {relief,smooth,reflection,pores,emission}
}
const stone=finish(.25,41,10,46)
const masonry=finish(.39,53,10,36)
const polished=finish(.14,119,11,16)
const concrete=finish(.12,40,10,51)
const soil=finish(.19,18,8,62)
const dust=finish(.085,23,9,59)
const clay=finish(.18,57,9,42)
const wood=finish(.26,63,10,40)
const bark=finish(.32,31,9,51)
const leaf=finish(.085,55,9,94)
const cloth=finish(.10,20,8,61)
const gem=finish(.60,195,15,0)
const diamond=finish(.58,214,39,0)
const quartz=finish(.55,176,11,2)
const aggregate=finish(.32,99,13,14)
const cleavage=finish(.26,149,15,4)
const fibrous=finish(.21,75,11,27)
const grain=finish(.14,47,10,43)
const metal=finish(.38,146,255,0)
const gold=finish(.30,161,231,0)
const copper=finish(.20,138,234,0)
const iron=finish(.20,124,230,0)
const patina=finish(.22,72,12,19)
const ice=finish(.14,185,5,0)
const glass=finish(.035,218,10,0)
const ceramic=finish(.19,143,12,4)
const glow=finish(.46,178,13,0,104)
const lamp=finish(.2,132,11,0,82)

export function ground(name) {
  if (/glass|^bifrost$/.test(name)) return glass
  if (/froglight|shroomlight/.test(name)) return lamp
  if (/^(?:dried_kelp|(?:nether|warped)_wart)|(?:straw|rice)_bale|tatami/.test(name)) return cloth
  if (/honeycomb_block/.test(name)) return ceramic
  if (/fluix|corporea|source_gem|mana_diamond|entro_block/.test(name)) return gem
  if (/^(?:cut_|polished_|smooth_)?(?:gold|iron|diamond)_block$/.test(name)) {
    return name.includes('gold')?gold:name.includes('diamond')?diamond:iron
  }
  if (/metalsheet/.test(name)) return patina
  if (/studs_/.test(name)) return finish(.22,49,9,4)
  if (/plating_block|(?:manasteel|terrasteel|alfsteel|elementium|aerialite|orichalcos|photonium|shadowium|novite|desh|titanium)_block/.test(name)) return metal
  if (/mosaic$/.test(name) && !/sourcestone/.test(name)) return wood
  if (/^(?:glowstone|sea_lantern|redstone_lamp_on|shining_obsidian|star_stone)$|_emissive$/.test(name)) return lamp
  if (/(^|_)ice(_|$)|icicle/.test(name)) return ice
  if (/amethyst|crystal|vitreus|quarz|gem|emerald_block|dragonstone/.test(name)) return gem
  if (/quartz|prismarine|shimmerrock|lapis_block|budding/.test(name)) return quartz
  if (/^iron_|anvil|hopper|cauldron/.test(name)) return iron
  if (/copper|lightning_rod/.test(name) && !name.includes('raw_')) {
    return /oxidized|weathered|exposed/.test(name)?patina:copper
  }
  if (/netherite|raw_.*_block|^ancient_debris/.test(name)) return metal
  if (/rail|blast_furnace|grindstone|crafter|observer|stonecutter/.test(name)) return patina
  if (/glazed_terracotta|resin/.test(name)) return ceramic
  if (/mud|terracotta|clay|cheese/.test(name)) return clay
  if (/wool|hay_block/.test(name)) return cloth
  if (/leaves|leaf|flower|blossom|sapling|mushroom|crop|fruit|bloom|tall_grass|vines|bush|kelp|tulip|planz|blute|plant|lilypad|berry|moss_block|carpet/.test(name)) return leaf
  if (/dirt|grass|nylium|farmland|soil|podzol|mycelium|compost|regolith|grunt|mulch/.test(name)) return soil
  if (/planks|door|fence|shelf|barrel|ladder|bamboo|^mosaic|beehive|bee_nest|jukebox|crafting_table|note_block|stripped_|framed_|log_top|potion_combiner/.test(name)) return wood
  if (/log|_stem/.test(name)) return bark
  if (/(^|_)sand(_|$)|dust|powder|snow|ash_layer/.test(name)) return dust
  if (/polished|smooth|obsidian/.test(name)) return polished
  if (/bricks?|tiled|tiles|cracked|cut_|chiseled|windmill|pillar|cobble|paneled/.test(name)) return masonry
  if (/concrete|asphalt/.test(name)) return concrete
  return stone
}

// A GT material set can tint many unrelated minerals. Only mark a surface as
// a metal when the drawing identifies it. Gloss alone suffices for most ores.
export function inclusion(name) {
  if (/origin_core_crystal|remnant_spirit_stone|soul_jade_crystal|star_blood_crystal|_emissive/.test(name)) return glow
  if (/sands?$|_sand|fullers_earth|bauxite|limonite|phosphorite|lignite|powder|paper|coal|cheese/.test(name)) return grain
  if (/pyrite|galena|schreibersite|acanthite|chalcopyrite|tartarite/.test(name)) return metal
  if (/gold_ore|gilded_blackstone/.test(name)) return gold
  if (/diamond/.test(name)) return diamond
  if (/quartz|quarz/.test(name)) return quartz
  if (/mica|feldspar|sheet_silicates|wolframite|franklinite|cassiterite|magnetite|zincite/.test(name)) return cleavage
  if (/desert_rose|amphibole|riebeckite|aegirine|garnierite|sulfates/.test(name)) return fibrous
  if (/beryl|garnet|chalcedony|tourmaline|agate|amber|moonstone|calcite|amazonite|fluorite|willemite|corundum|grandidierite|taaffeite|onyx|emerald|dragonstone|tharsite|olivine|lapis|redstone/.test(name)) return gem
  return aggregate
}

export function finishes(file) {
  const name=file.split('/').at(-1).slice(0,-4)
  const scope=/\/(?:minerals\/[^/]+|material_sets)\/([^/]+)\//.exec(file)?.[1]
  let host=ground(name)
  if (file.includes('/material_sets/')) {
    // Do not mark an entire icon set as iron. Many non-metals reuse the
    // same two tinted surfaces. Both passes must reflect the same relief.
    if (/^raw_ore_block/.test(name)) host=aggregate
    if (/^block(_secondary)?$/.test(name)) {
      host=({emerald:gem,opal:gem,netherstar:gem,lapis:cleavage,shiny:polished,quartz,
        lignite:grain,fine:dust,powder:dust,sand:dust,paper:cloth,wood,glass,
        dull:patina,radioactive:patina})[scope]??stone
    }
  }
  if (file.includes('/farmersdelight/') && host===stone) host=leaf
  if (file.includes('/stones/') && file.includes('_concrete/') && name==='stone') host=concrete
  // The structure of a composite is always rock outside the mineral seam.
  const insert=inclusion(scope?scope+(name.includes('emissive')?'_emissive':''):name)
  return {host,insert,stone}
}
