// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {animated,block,clear,grid,mix,palette,shade,stamp,tile} from './pixels.mjs'
import {metal} from './minerals.mjs'
import {bricks,chisel,cobble,cracks,crater,ore,panel,pillar,ramp,smooth,stone} from './stone.mjs'
import {bark,foliage,grass,planks,rings,sapling} from './trees.mjs'
import {cluster} from './quartz.mjs'
import {orbits} from './orbits.mjs'

const put = block('stellaris')
function column(name,base,cap='end') {
  const p=pillar(base)
  put(name+'_side',p.side)
  put(name+'_'+cap,p.end)
}

function mars() {
  const rust = ramp('703c32 b55f3e d8865a')
  const red = ramp('6c2a2a a74232 cf6241')
  const tharsite = palette('57334b 823d57 b85165 e47079 f4a88c fbd8ae')
  const mars = put('mars_stone',stone(rust,'ledge',5))
  // This model exists in 2.0.12 even though the mod has no sprite at its path.
  put('mars_stone_iron_ore',ore(mars,'iron'))
  put('mars_cobblestone',cobble(rust))
  put('mars_sand',stone(ramp('773c31 a54d36 c36648'),'dune',4))
  put('mars_rock',stone(ramp('904a32 c96c39 df9752'),'tuff',2))
  put('mars_ice',stone(ramp('6babac a7e0d5 ddf5df'),'frost',2))
  put('mars_weathered_sand',stone(ramp('976044 d09266 eeb87e'),'ash',6))
  put('mars_weathered_stone',stone(ramp('995240 cc7755 e59d71'),'rift',1))
  const regolith=put('mars_regolith',stone(ramp('984733 c36735 dc894f'),'earth',1))
  put('mars_regolith_bricks',bricks(regolith,8,8))
  const canyon=put('mars/mars_red_stone',stone(red,'shale',4))
  const cut=smooth(canyon,red)
  put('mars/mars_red_stone_iron_ore',ore(canyon,'iron'))
  put('mars/mars_red_stone_tharsite_ore',ore(canyon,tharsite,'diamond'))
  put('mars/mars_red_cobblestone',cobble(red))
  put('mars/mars_red_sand',stone(ramp('622529 933228 ba4f32'),'dune',2))
  put('mars/mars_red_stone_bricks',bricks(cut))
  put('mars/mars_red_chiseled_stone_bricks',chisel(cut,0))
  column('mars/mars_red_stone_bricks_pillar',cut,'top')
  const bands=ramp('71302b b34931 e98954')
  put('mars/mars_red_canyon_sand',stone(bands,'ash',7))
  for (const [i,kind] of ['canyon','cliff'].entries()) {
    const base=stone(bands,i?'rift':'shale',i+1)
    const strata=i?[0,1,0,0,4,0,-6,-7,12,9,3,0,3,0,-2,0]:[9,1,2,-14,-7,0,5,8,-12,16,12,1,-5,-7,-9,1]
    const path='mars/mars_red_'+kind+'_stone_'
    put(path+'side',grid((x,y,n)=>shade(base[n],strata[(y+(x>4&&x<10?1:0))%16])))
    put(path+'top',stone(bands,i?'clast':'tuff',i+4).map(c=>shade(c,12)))
  }
}

function moon() {
  const colors=ramp('3b3941 595863 787886')
  const basalt=stone(colors,'ledge',3)
  crater(basalt,colors,3,6)
  crater(basalt,colors,12,2,0)
  const cut=smooth(basalt,colors)
  put('moon_stone',basalt)
  put('moon_cobblestone',cobble(colors))
  put('moon_deepslate',stone(ramp('2b2a34 484655 696578'),'shale',3))
  put('moon_sand',stone(ramp('6e6971 918b91 afa9aa'),'dune',5))
  put('moon_stone_dust',stone(colors,'ash',2))
  put('moon_stone_bricks',bricks(cut))
  put('moon_cracked_stone_bricks',cracks(bricks(cut)))
  put('polished_moon_stone',panel(cut))
  const carving=chisel(cut)
  stamp(carving,palette('2e2a38 656675 a8a8b5 d8d4c6'),5,4,'..21/.31/230/230/231/.2310/..221')
  put('chiseled_moon_stone',carving)
  column('moon_stone_pillar',cut)
  column('moon_pillar',basalt)
  const desh=palette('773e35 9e4c3a c26643 dc8852 f6ab65 ffd994')
  const novite=palette('53365b 6b4983 8d67a1 a77acc d0a5dc f8d6fa')
  put('moon_stone_iron_ore',ore(basalt,'iron'))
  put('moon_desh_ore',ore(basalt,desh,'rough'))
  put('moon_titanium_ore',ore(basalt,metal,'titanium'))
  put('novite_ore',ore(basalt,novite,'quartz'))
  for (const [name,c] of Object.entries({desh,novite,titanium:metal})) {
    put('raw_'+name+'_block',cobble(c).map((p,i)=>mix(p,c[3],i%5===0?.25:.1)))
  }
  put('ash_layer',stone(ramp('2e2e36 414047 585759'),'ash',3))
  put('ash_stone',stone(ramp('282831 45434a 615e60'),'clast',1))
  const carbon=ramp('261f24 4b3234 775245')
  const meteor=stone(carbon,'rift')
  stamp(meteor,palette('965544 d37b4f ebaf67'),11,2,'..1/.02/0')
  put('meteorite',meteor)
  orbits(basalt)
}

function forest() {
  const save=(name,pixels)=>put('lunar_forest/'+name,pixels)
  const outer=ramp('102638 244460 3f6985'),inner=ramp('26506c 467995 81adba')
  const leaves=ramp('153553 226480 4d9d9b')
  save('lunar_log',bark(outer))
  save('lunar_log_top',rings(inner,outer))
  save('stripped_lunar_log',bark(inner,0,true))
  save('stripped_lunar_log_top',rings(inner))
  save('lunar_planks',planks(inner))
  save('lunar_leaves',foliage(leaves,1,true))
  save('lunar_sapling',sapling(leaves,outer))
  save('lunar_rock',stone(ramp('162436 294058 456381'),'clast',3))
  const soil=save('lunar_dirt',stone(ramp('122132 1f3748 365066'),'earth'))
  const turf=grass(soil,ramp('14304d 185474 418b8b'))
  save('lunar_grass_side',turf.side)
  save('lunar_grass_top',turf.top)
  const fossil=ramp('28262f 43434b 69656a')
  put('lunar_stoned_wood_log',bark(fossil,3))
  put('lunar_stoned_wood_log_top',rings(ramp('3d393e 5c5655 787373'),fossil))
  const garden=ramp('161d33 253651 485279')
  put('casus_astrum_stone',stone(garden,'rift',5))
  put('dark_cobblestone',cobble(garden))
  put('dark_infected_dirt',stone(ramp('201a31 3b2449 5f365e'),'earth',1))
  const soil2=put('casus_astrum_dirt',stone(ramp('211d36 3c2d57 694772'),'earth',3))
  put('casus_astrum_dirt_bottom',soil2)
  const turf2=grass(soil2,ramp('2e2348 544185 986aba'),2)
  put('casus_astrum_grass_side',turf2.side)
  put('casus_astrum_grass_top',turf2.top)
  for (const stem of ['','_plant']) {
    const vineA='..2/..31/.3/21/.21/..21/..21/.12/.12/..2/..21/...1/..32/..21/.12/..2'
    const vineB='...2/...1/..2/..21/...2/....2/....21/...31/..31/.21/.21/..3/..21/...1/...2/...2'
    for (const dark of [false,true]) {
      const c=dark ? leaves : ramp('1c3761 316eb4 76c6ea')
      const plant=grid(()=>clear)
      stamp(plant,c,3,0,stem?vineA:vineA.slice(0,vineA.lastIndexOf('/')))
      stamp(plant,c,8,0,stem?vineB:vineB.split('/').slice(0,13).join('/'))
      for (const piece of [[2,1,'44/352/.31'],[6,3,'..5/.42/31'],[10,2,'34/42'],[12,5,'.54/431/21'],[2,6,'43./343/.21'],[6,9,'54/31'],[8,11,'45/342/.21'],[11,11,'.5/42/31'],[4,13,'43/31']]) stamp(plant,c,...piece)
      if (dark) save('lunar_vines'+stem,plant)
      else {
        put('moon_vines'+stem,plant)
        const lit=plant.slice()
        for (const [x,y] of [[4,3],[11,7],[6,11]]) stamp(lit,palette('9854ae d390ef f9daff'),x,y,'21/10/.0')
        put('moon_vines'+stem+'_lit',lit)
      }
    }
  }
}

function flowers() {
  // The lit faces are separate crossed quads, registered to the exact petals.
  const foliage=palette('142445 224467 37658b 44939e 6ec5be 98e0db 8798d9 b5b7ef ffeaca')
  for (const [key,pattern] of Object.entries({
    dustbloom:`
........6.......
......67.76.....
.....6768766....
......67766.....
.....3.43.2.....
......3213...3..
..43...21...34..
..343..21..341..
...243.32.341...
.43.12131321....
.342.12221..34..
..321.222.342...
...321112321....
.....21111......
......120.......
......010.......`,
    eclipse_tulip:`
......7..7......
.....667767.....
.....678876.....
.....567776.....
......3662......
.......32.......
........2.......
........2...4...
....4...3..34...
....43.32.341...
.....322.321....
.....221321.....
......1121......
......121.......
.......1........
.......0........`,
    starlight_bush_top:`
.......8........
......747...7...
...7..35...68...
..687.13..363...
...31.21.32.....
....212.21...7..
..43.1232...584.
..234.32.342.31.
.....231.21.21..
.78..12231.21...
.56.43112321....
..123..22...43..
...122122.3431..
.....2122321....
......1211......
......121.......`,
    starlight_bush_bottom:`
......121...7...
..43..122..68...
..343..21..32...
...321.21.21.34.
.7..221123..343.
.68..122213421..
..32.122321.....
...2112121..67..
.....1221..386..
..43.1121331....
..342.1221...43.
...321122..3421.
....211223321...
..341211211.....
.321..121.1234..
.....01110..121.`
  })) {
    const flower=tile(foliage,pattern)
    put('flowers/'+key,flower)
    put('flowers/'+key+'_emissive',flower.map(p=>foliage.indexOf(p)>=6 ? p : clear))
  }
}

function ice() {
  const blue=ramp('5b78ad 9bb9e2 d5e6f4')
  const base=smooth(stone(blue,'frost',3),blue)
  put('packed_ice_bricks',bricks(base))
  put('polished_packed_ice',panel(base))
  column('packed_ice_pillar',base)
  const cold=ramp('192637 34485e 80b6ce')
  const magma=cobble(cold)
  const flux=palette('569494 68bec3 8ae5df')
  put('iced_magma_block',animated(3,f=>magma.map((p,i)=>p===cold[0]?flux[(i+f)%3]:p)),
    {animation:{frametime:8,interpolate:true,frames:[0,1,2]}})
  const violet=palette('24233e 37395b 535589 747caf b1c1e0 f8edeb')
  put('astrum_vitreus_cluster',cluster(violet,3))
  const prism=stone(violet,'frost',3).map((p,i)=>[...p.slice(0,3),p===violet[4]||p===violet[5]?255:155])
  put('astrum_vitreus_block',panel(prism))
}

export function space() {
  moon()
  mars()
  forest()
  flowers()
  ice()
}
