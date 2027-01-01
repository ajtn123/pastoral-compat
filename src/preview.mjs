// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import assert from 'node:assert/strict'
import {mix, png, rgb, sprites} from './pixels.mjs'

// Five columns per letter, high bit at the bottom.
const font={
  A:[126,9,9,9,126], B:[127,73,73,73,54], C:[62,65,65,65,34], D:[127,65,65,34,28],
  E:[127,73,73,73,65], F:[127,9,9,9,1], G:[62,65,73,73,122], H:[127,8,8,8,127],
  I:[65,65,127,65,65], J:[32,64,65,63,1], K:[127,8,20,34,65], L:[127,64,64,64,64],
  M:[127,2,12,2,127], N:[127,4,8,16,127], O:[62,65,65,65,62], P:[127,9,9,9,6],
  Q:[62,65,81,33,94], R:[127,9,25,41,70], S:[38,73,73,73,50], T:[1,1,127,1,1],
  U:[63,64,64,64,63], V:[31,32,64,32,31], W:[63,64,56,64,63], X:[99,20,8,20,99],
  Y:[7,8,112,8,7], Z:[97,81,73,69,67],
  0:[62,81,73,69,62], 1:[0,66,127,64,0], 2:[98,81,73,73,70], 3:[34,65,73,73,54],
  4:[24,20,18,127,16], 5:[39,69,69,69,57], 6:[62,73,73,73,50], 7:[1,113,9,5,3],
  8:[54,73,73,73,54], 9:[38,73,73,73,62], '.':[0,0,64,0,0], ' ':[], '-':[8,8,8,8,8]
}

export function preview(file,logo,minerals,samples) {
  const gems=['red_beryl','taaffeite','grandidierite','watermelon_tourmaline','fluorite',
    'moss_agate','amazonite','amber','desert_rose','moonstone']
  const ore=id=>samples.get(id).layouts[0]
  const architecture=name=>'gtoceum_core/building/'+name
  const rows=[
    ['MASONRY','WEATHERING',['granite_bricks','calcite_bricks'].flatMap(face=>
      ['','cracked_','mossy_','polished_','mossy_polished_'].map(prefix=>architecture(prefix+face)))],
    ['SURFACES','AND RELIEF',['amethyst','mars_stone'].flatMap(rock=>
      ['smooth_'+rock,'polished_'+rock,'cut_'+rock,'chiseled_'+rock,rock+'_bricks'].map(architecture))],
    ['PARQUET','WOODWORK',['oak','cherry','crimson','lunar','archwood','livingwood','dreamwood',
      'bifrost','green_iridescent','echo'].map(wood=>architecture(wood+'_mosaic'))],
    ['GLASS','AND FRAMES',['botania/mana_glass','botania/elf_glass','botania/bifrost',
      'gtoceum_core/chromatic_glass','gtoceum_core/force_field_glass','gtoceum_core/casings/quantum_glass',
      'gtoceum_core/casings/plasma_field_glass','gregtech_chemistry/borosilicate_glass',
      'gregtech_chemistry/enderium_borosilicate_glass','gregtech_chemistry/tungsten_borosilicate_glass']],
    ['GREGTECH','ORE TINTS',minerals],
    ['POCKETS','AND VEINS',gems.map(ore)],
    ['GEM CUTS','MINERALOGY',gems.map(id=>sprites.get('gregtech_mineralogy:item/minerals/materials/'+id+'/gem_overlay'))],
    ['RAW ORES','MINERALOGY',[
      'chalcopyrite','cassiterite','magnetite','galena','pyrite','wolframite',
      'phosphorite','schreibersite','watermelon_tourmaline','grandidierite'
    ].map(id=>sprites.get('gregtech_mineralogy:item/minerals/materials/'+id+'/raw_ore_overlay'))],
    ['TWO LAYOUTS','MINERALOGY',[
      'certus_quartz','nether_quartz','quartzite','calcite','zincite'
    ].flatMap(id=>samples.get(id).layouts)],
    ['SANDS','AND ORES',[
      'basaltic_mineral_sand','granitic_mineral_sand','cassiterite_sand','garnet_sand','fullers_earth',
      'oilsands','bauxite','yellow_limonite','garnierite','neodymium'
    ].map(ore)],
    ['LEYLINES','AND SPACE',[
      'origin_core_crystal','remnant_spirit_stone','soul_jade_crystal','star_blood_crystal',
      'desh','ostrum','calorite','naquadah','tartarite','cheese'
    ].map(ore)],
    ['STONEWORK','GREGTECH',[
      'marble/stone','marble/bricks','marble/bricks_mossy','red_granite/stone','red_granite/windmill_a',
      'basalt/stone','basalt/polished','black_granite/stone','light_concrete/tiled','asphalt/asphalt'
    ].map(s=>'gtceu/stones/'+s)],
    ['CERTUS','AE2',['sky_stone_block','sky_stone_brick','smooth_sky_stone_block','quartz_block',
      'flawless_budding_quartz','flawed_budding_quartz','chipped_budding_quartz','damaged_budding_quartz',
      'large_quartz_bud','quartz_cluster'].map(s=>'ae2/'+s)],
    ['MOON - MARS','STELLARIS',['moon_stone','moon_desh_ore','moon_titanium_ore','chiseled_moon_stone',
      'lunar_forest/lunar_log','flowers/dustbloom','mars_stone','mars_stone_iron_ore',
      'mars/mars_red_canyon_stone_side','mars/mars_red_stone_tharsite_ore'].map(s=>'stellaris/'+s)],
    ['FAR ORBITS','AND CORE',['saturn_ring_stone','glacio_copper_ore','enceladus_stone','mercury_iron_ore',
      'venus_gold_ore','io_stone','pluto_stone','barnarda_c_leaves'].map(s=>'stellaris_far_orbits/'+s)
      .concat(['gtoceum_core/ender_obsidian','gtoceum_core/star_stone'])],
    ['ARCHWOOD','ARS NOUVEAU',['sourcestone','gilded_sourcestone_mosaic','purple_archwood_log','purple_archwood_leaves',
      'red_archwood_log','red_archwood_leaves','green_archwood_sapling','blue_archwood_log','manabloom/stage4',
      'sourceberry/sourceberry3'].map(s=>'ars_nouveau/'+s)],
    ['LIVINGROCK','BOTANIA',['botania/livingrock','masterfulbotany/elementium_ore','masterfulbotany/dragonstone_ore',
      'masterfulbotany/gold_ore','botania/livingrock_bricks','botania/glimmering_livingwood_log',
      'botania/vivid_grass_side','botania/pink_mystical_flower','botania/red_mushroom','botania/cyan_shiny_flower']],
    ['DEEP DARK','SILENCE',['x-ray','sculkdiamondore','magnesite_ore','echo_slade','echo_slade_resonant_quarz',
      'echo_slade_silence_ore','sculk_log','blue-leaves','echo_flouwer','coral'].map(s=>'world_of_silence/'+s)],
    ['FARMLAND','DELIGHT',['organic_compost_stage0','rich_soil','rich_soil_farmland_moist','wild_carrots',
      'wild_onions','wild_cabbages','wild_tomatoes','cabbages_stage7','rice_panicles_stage3',
      'red_mushroom_colony_stage3'].map(s=>'farmersdelight/'+s)]
  ]
  const w=1088, h=140+rows.length*94, paper=rgb('18252a'), tile=rgb('2b393c')
  const ink=rgb('f9e9c9'), teal=rgb('a1c6b5'), amber=rgb('ebba73')
  const board=Array(w*h).fill(paper)
  const rect=(x,y,width,height,c)=>{
    for (let j=0;j<height;j++) board.fill(c,(y+j)*w+x,(y+j)*w+x+width)
  }
  function lettering(text,x,y,scale,c) {
    for (const letter of text) {
      font[letter].forEach((column,i)=>{
        for (let j=0;j<7;j++) if (column&(1<<j)) rect(x+scale*i,y+scale*j,scale,scale,c)
      })
      x+=6*scale
    }
  }
  function draw(pixels,x,y,size,scale) {
    pixels.forEach((p,i)=>{
      const col=p[3]===255?p:mix(tile,p,p[3]/255)
      rect(x+(i%size)*scale,y+Math.floor(i/size)*scale,scale,scale,col)
    })
  }
  draw(logo,32,22,32,2)
  lettering('PASTORAL COMPAT',118,24,5,ink)
  lettering('MINECRAFT JAVA 26.1.2',118,70,2,teal)
  const count=sprites.size+' TEXTURES'
  lettering(count,w-30-count.length*18,34,3,amber)
  const mods=new Set([...sprites.keys()].map(key=>key.split(':')[0])).size+' MODS'
  lettering(mods,w-30-mods.length*12,67,2,teal)
  rect(32,102,w-64,2,rgb('395056'))
  for (const [i,[title,subtitle,keys]] of rows.entries()) {
    const y=120+94*i
    lettering(title,32,y+20,2,ink)
    lettering(subtitle,32,y+46,2,teal)
    assert.equal(keys.length,10)
    for (const [col,key] of keys.entries()) {
      const sprite=typeof key==='string'?sprites.get(key.replace('/',':block/')):key
      assert(sprite,'Missing preview texture '+key)
      draw(sprite,184+col*88,y,16,5)
    }
  }
  png(file,board,w,h)
}
