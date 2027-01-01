// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {sample} from './samples.mjs'
import {courses,polish} from './finish.mjs'
import {animated,at,block,clear,grid,inlays,mix,palette,png,shade,stamp,tile,write} from './pixels.mjs'
import {metal,vein} from './minerals.mjs'
import {bricks,chisel,cobble,cracks,crater,ore,panel,pillar,ramp,smooth,stone} from './stone.mjs'
import {bark,foliage,grass,planks,rings,sapling} from './trees.mjs'
import {cluster} from './quartz.mjs'
import {orbits} from './orbits.mjs'

const put = block('stellaris')
// Use the active pack's rock faces under cutout deposits, including the
// separate top and bottom of deepslate. Item models inherit these faces.
function titanium() {
  const cube=overlay=>{
    const faces={}
    for (const side of ['down','up','north','south','east','west']) {
      const face=(side==='up' || side==='down')?'end':'side'
      faces[side]={texture:overlay?'#ore':'#'+face,cullface:side}
    }
    return {from:[0,0,0],to:[16,16,16],faces}
  }
  for (const deep of [false,true]) {
    const name=deep?'deepslate_titanium_ore':'titanium_ore'
    const dots=vein('titanium')
    const colors=deep ? metal.map(c=>shade(c,7)) : metal
    const rim=palette(deep?'35343b 55545b':'646368 969499')
    const overlay=grid((x,y,i)=>{
      if (dots[i]) return colors[dots[i]-1]
      if (dots[i+16] || (x<15 && dots[i+1])) return rim[0]
      if (dots[i-16] || (x && dots[i-1])) return rim[1]
      return clear
    })
    inlays.set(overlay,dots)
    put(name,overlay)
    const model=deep ? {parent:'stellaris:block/titanium_ore',
      textures:{side:'minecraft:block/deepslate',end:'minecraft:block/deepslate_top',ore:'stellaris:block/'+name}} :
      {parent:'minecraft:block/block',
        textures:{particle:'#side',side:'minecraft:block/stone',end:'#side',ore:'stellaris:block/'+name},
        elements:[cube(false),cube(true)]}
    write('assets/stellaris/models/block/'+name+'.json',JSON.stringify(model,null,2)+'\n')
  }
}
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
  // The development build has a second, lighter set of Mars blocks.
  put('mars_iron_ore',ore(mars,'iron'))
  put('mars_tharsite_ore',ore(mars,tharsite,'diamond'))
  const plain=smooth(mars,rust)
  put('polished_mars_stone',panel(plain))
  put('mars_stone_bricks',bricks(plain))
  put('cracked_mars_stone_bricks',cracks(bricks(plain)))
  put('chiseled_mars_stone_bricks',chisel(plain))
  column('mars_pillar',plain)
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
    put('raw_'+name+'_block',cobble(c).map((p,i)=>mix(p,c[3],i%5===0 ? .25 : .1)))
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
  const glaze=stone(blue,'frost',1)
  for (let i=0;i<4;i++) {
    const split=cracks(glaze,i)
    put('brittle_ice_'+i,split.map((p,j)=>[...p.slice(0,3),p===glaze[j]?164:255]))
  }
  put('ice_crystal',cluster(blue,3),{texture:{mipmap_strategy:'strict_cutout'}})
  for (const [name,widths] of [
    ['base',[7,7,7,6,6,6,6,6,5,5,5,5,4,4,4,4]],
    ['middle',[4,4,4,4,4,3,3,3,3,3,3,3,4,4,4,4]],
    ['frustum',[4,4,4,4,4,4,4,4,3,3,3,3,3,3,3,3]],
    ['tip',[3,3,3,3,3,2,2,2,2,1,1,1,1,0,0,0]],
    ['tip_merge',[3,3,3,3,3,3,2,2,2,2,2,2,2,2,2,2]]
  ]) {
    put('icicle_'+name,grid((x,y)=>{
      const w=widths[y]
      if (x<8-w || x>=8+w) return clear
      const shine=x===8-w || x===6 || (x===9 && y%5<2)
      return blue[shine?5:x===7+w?1:x%3+2]
    }))
  }
  put('icicle_top',glaze)
  const fringe=[11,14,10,7,11,9,5,6,9,12,10,8,3,7,9,12]
  put('icicle_side',grid((x,y,i)=>y<fringe[x]?glaze[i]:clear))
  const packed=sample('packed_ice')
  put('packed_ice_bricks',courses(packed,'ice'))
  put('polished_packed_ice',polish(packed,'polished'))
  column('packed_ice_pillar',packed)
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

// Space farm UVs describe a 12x16 planter with a narrow raised lip. Draw all
// four states on the same 64x64 atlas so only the bed and indicator change.
function planters() {
  const iron=palette('21313b 32464f 4b6165 62797b 8ca09a afc0ae')
  const soil=stone(ramp('5e4031 896047 af875e'),'earth',2)
  const furrows=grid((x,y,i)=>shade(soil[i],[-15,-37,-3,-7][x%4]))
  const water=stone(ramp('1c4e6f 337aa1 70bfc3'),'shale',3)
  const bed=stone(iron,'ash')
  const signals=palette('5e7478 ecb46a a1cf67 7ae1ee')
  for (const [state,[name,surface]] of [['main',bed],['dirt',soil],['farmland',furrows],['water',water]].entries()) {
    const sheet=Array(64*64).fill(clear)
    const set=(x,y,p)=>sheet[x+64*y]=p
    for (let face=0;face<4;face++) {
      for (let y=0;y<16;y++) for (let x=0;x<12;x++) {
        const a=Math.min(x,11-x), b=Math.min(y,15-y)
        let tone=b===0?4:b===1?1:a===0?2:a===1?3:b===2?0:2
        if (a===1 && (y===2 || y===13)) tone=5
        if (a>=3 && y>=6 && y<=10) tone=y%2===0?0:3
        if (a>=2 && y===12) tone=1
        const led=(x===5 || x===6) && y===4
        set(x+(face%2)*12,y+(face>>1)*16,led?signals[state]:iron[tone])
      }
    }
    for (let y=0;y<12;y++) for (let x=0;x<12;x++) {
      const edge=Math.min(x,y,11-x,11-y)
      set(x+24,y,edge<2 ? iron[edge?2:4] : surface[at(x+2,y+2)])
      set(x+24,y+12,iron[edge===1?0:2])
    }
    for (let i=0;i<12;i++) {
      set(36+i,0,iron[i%9===0?5:4])
      set(36,i,iron[i%7===0?5:4])
    }
    png('assets/stellaris/textures/block/space_farm_'+name+'.png',sheet,64,64)
  }
}

export function space() {
  titanium()
  moon()
  mars()
  forest()
  flowers()
  ice()
  planters()
}
