// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {animated, at, block, clear, flip, grid, inlays, mix, palette, shade, stamp, tile, write} from './pixels.mjs'
import {bricks, chisel, cobble, ore, oreColors, panel, ramp, smooth, stone} from './stone.mjs'
import {vein} from './minerals.mjs'
import {foliage, planks, tree} from './trees.mjs'

const put=block('world_of_silence')
const cyan=ramp('104259 37a9b0 a9fbe2'), red=ramp('48152d ac3236 ffb26a')
const magnesite=ramp('847765 cabc9e fff4db'), resonance=ramp('381257 8842c6 e7a6ff')
const silenceOre=ramp('421335 a3237a ff94cc'), sculk=ramp('0a424e 1b8581 63e6bc')

// Several models still use the artist's original filenames. Keep both ore
// sets on their respective host, including the layer of echo slade at depth.
function geology() {
  const blue=ramp('0b2833 16505c 348183')
  const upper=put('x-ray',stone(blue,'tuff',4))
  // Mineralogy resolves the host by its sprite ID as well as by block ID.
  write('assets/world_of_silence/models/block/x-ray.json', '{"parent":"world_of_silence:block/sculkstone"}\n')
  put('v2',cobble(blue))
  put('stone-bricks-2',bricks(smooth(upper,blue)))
  // Additional shipped source sprites. The 1.8 models use the composites
  // below, but the individual mineral layers still need transparent grounds.
  put('cobblestone',cobble(blue,true))
  put('cobblestonejson',cobble(blue))
  put('normal_smooth_sculk_stone',smooth(upper,blue))
  put('granite',stone(ramp('74423a a56653 cb8e74'),'earth',2))
  for (const [name,c,shape] of [
    ['deepslatediamondoreepng',palette(oreColors.diamond),'diamond'],
    ['ironoree',palette(oreColors.iron),'dull'],['lapis-ore',palette(oreColors.lapis),'lapis'],
    ['oreoverlay',silenceOre,'flint'],['resonanz_quarz_overlay',resonance,'quartz'],
    ['sculk_overlay',sculk,'powder']
  ]) {
    const dots=vein(shape)
    inlays.set(put(name,dots.map(v=>v?c[v-1]:clear)),dots)
  }
  const lower=ramp('09151f 182f3a 304a58')
  const deep=put('echo_slade',stone(lower,'shale',1))
  put('echo_slide',panel(smooth(deep,lower)))
  put('echo_slide_brick',bricks(smooth(deep,lower)))
  for (const [surface,depth,colors,shape] of [
    ['sculkdiamondore','diamond_ore','diamond','diamond'],
    ['lapisore','lapis_ore','lapis','lapis'],
    ['magnesite_ore','magnesite_ore',magnesite,'rough'],
    ['esonant_quarz','resonant_quarz',resonance,'quartz'],
    ['sculk_ore','sculk_ore',sculk,'powder'],
    ['silenceore','silence_ore',silenceOre,'flint']
  ]) {
    put(surface,ore(upper,colors,shape))
    put('echo_slade_'+depth,ore(deep,colors,shape))
  }
  put('resonantquarzblock',chisel(stone(resonance,'frost')))
  put('magnesite_block',panel(stone(magnesite,'ledge')))
  put('netheriteblock',chisel(stone(silenceOre,'rift'),1))
  for (const [i,[raw,polished,laid,tones,grain]] of [
    ['img_1520','polished_chimestone',null,'0e202e 163442 335867','clast'],
    ['img_1521','polished_soulchalk','soulchalk_brick','131827 273145 414e6a','earth'],
    ['sulfurcubed_cinnabar_side_512','polished_echolith','echolith_brick','0a1928 102b3c 29605e','rift'],
    ['echo_tuff','tuff_2','echo_tuff_bricks','151f34 283d51 415d6c','tuff'],
    ['resonant_gneiss','echo_groos_smooth','echo_groos','1d2f46 375060 578080','shale'],
    ['siltstone_of_soul','siltstone_of_soul_smooth','siltstone_of_soul_brick','394759 5c6976 8595a0','ash']
  ].entries()) {
    const colors=ramp(tones), host=put(raw,stone(colors,grain,i))
    const cut=smooth(host,colors)
    put(polished,panel(cut))
    if (laid) put(laid,bricks(cut))
  }
  put('gloomstone',stone(ramp('361623 681f26 9c4341'),'rift',5))
  put('sand',stone(ramp('256879 4ca3a6 86ccbb'),'dune'))
  put('sculk_block',stone(sculk,'earth'))
  put('potent_sculk',ore(stone(sculk,'clast',2),cyan,'fine'))
  put('sculk_coralle',stone(ramp('06151f 102d31 24645a'),'tuff'))
}

function woods() {
  for (const [i,[name,outer,inner,leaves,leaf,litter]] of [
    ['sculk','10333c 225158 347c78','276366 479a96 88cbbb',cyan,'blue-leaves','leaf_litter2'],
    ['silence','424246 686465 918986','545657 808173 aaa790',ramp('49266a 9d56bb e0a4ec'),'enchanted-leaves','leaf_litter'],
    ['gloom_sculk_pack','441223 751f29 ae4941','592632 89393a c17658',ramp('481929 913537 d56a45'),'gloom_sculk_pack_leaves','leaf_litter3'],
    ['echo','241631 451e45 773759','70702e a8a645 e3d777',ramp('5b5922 9b9d3b ebdb63'),'echo_leaves','leaf_litter_4']
  ].entries()) {
    tree(put,name,ramp(outer),ramp(inner),null,i)
    put(leaf,foliage(leaves,i))
    // Each count of litter exposes a different part of this texture.
    const floor=grid(()=>clear)
    for (const [x,y,p] of [
      [2,3,'...54/.4543/4432/331/1'],[9,1,'43/253./.331/..1'],
      [11,6,'..45/.343/232/11'],[4,10,'43/352/2442/.231/..1'],
      [9,12,'.54/342/21'],[0,8,'32/1'],[6,0,'34/2'],[14,13,'4/32/1']
    ]) stamp(floor,leaves,x,y,p)
    put(litter,floor)
  }
}

// The two 17px workstation faces and an unused 16x8 mineral side limit
// mipmapping for every sprite in the block atlas. Draw all three at 16px.
function workshop() {
  const wood=planks(ramp('583326 985b3b d29a61'))
  const enamel=planks(ramp('1c5158 3a8786 97c7ad'))
  const metal=palette('352a28 614836 a47949 d6b375 366162 6bb0a4 b6dcc1')
  const bench=grid((x,y,i)=>{
    const u=Math.min(x,15-x),v=Math.min(y,15-y)
    if (!u || !v) return metal[x===15 || y===15?0:2]
    if (Math.max(u,v)<3) return metal[8-u-v]
    return shade(wood[i],u===1||v===1?-20:0)
  })
  // Two recessed sockets meet at a narrow inlaid channel.
  stamp(bench,metal,2,5,'.111....111./10440..10440/04654..04554/044400004440/.000....000./.232....232.')
  put('potion_combiner',bench)
  const side=grid((x,y)=>{
    const u=Math.min(x,15-x)
    if (y===0 || y===14) return metal[2]
    if (y===1 || y===15 || !u || u===5) return metal[0]
    if (u<5) return shade(enamel[at(y,x)],u===1?-12:0)
    return wood[at(y,x)]
  })
  for (const x of [2,12]) for (const y of [3,11]) stamp(side,metal,x,y,'32/10')
  stamp(side,metal,6,4,'2332/1..1/.44./.56./4554/4444/.00.')
  put('potion_combiner_side',side)
  const garnet=stone(ramp('391723 692434 a54340'),'rift')
  for (const [x,y] of [[2,4],[7,8],[13,5],[11,14]]) stamp(garnet,metal,x,y,'32/.1')
  put('seite',garnet)
}

function greenery() {
  const meadow=tile(cyan,`
...........5....
....4.....4.....
....53....4.....
..3..3...32..4..
..43.2...3..3...
...3.43..2.32.4.
4..2..3.43.3.32.
43.43.2142.2.3..
.31.2.313.43.1.4
.42.31412.3.43.3
..3.21213.2.2.32
4.214123131.2.3.
.323123211.31.2.
.23232132313231.
..131213212321..
..112111121111..`)
  const dark=ramp('081622 17363f 3e7571')
  const recolor=(pixels,colors)=>pixels.map(p=>p===clear?p:colors[cyan.indexOf(p)])
  put('bluerank',meadow)
  put('unbenannt',flip(recolor(meadow,red)))
  const tuft=grid((x,y)=>y<2?clear:meadow[at(x,Math.floor((y-2)*16/14))])
  put('echo_grass',recolor(tuft,dark))
  put('echo_grass_2',recolor(tuft,red.map(c=>shade(c,-22))))
  for (const [name,colors] of [['echo_flouwer',cyan],['echo_flower_2',red]]) {
    const flower=grid(()=>clear)
    stamp(flower,dark,1,8,'......32/......32/..3...32...4/..43..32..43/.3432.32.431/..143132431/...2323312/.....1211')
    stamp(flower,colors,4,6,'4..54..4/35444354/.341243/..2321/...11')
    put(name,flower)
  }
  const fan=grid(()=>clear)
  stamp(fan,cyan,0,7,'...4....5...4.../5..3....3...4..4/43.24..43..32.43/.33.2.431..2.43./..214.31..32.2../..43213143213.../...243231231..../....1332321...../......1111......')
  put('resonant_plant',fan)
  put('moss',grid((x,y,i)=>y<8 || x%5===2?clear:fan[i]))
  const coral=fan.slice()
  stamp(coral,cyan,2,1,'...5/...4/4..3..5/3..24.3/43.23.2/.312.32..4/..3212..43/...312.43/...231231/....1321')
  put('coral',coral)
  put('sculk_mushroom',stamp(grid(()=>clear),cyan,4,9,'...54/..4543/.543432/44322231/11133111/...32/..4321'))
  const pad=tile(sculk,`
................
.....34443......
...344543344....
..34433324344...
..433343233343..
.34323332333443.
.43323332334332.
.44333233323332.
.33223222333332.
.2333233.332331.
..23332..23332..
..1332....2331..
...12......21...
................
................
................`)
  put('lilypad',pad)
  const stem=grid(()=>clear)
  const leaf=ramp('3b5229 77943e bfc752')
  for (const [x,y] of [[2,2],[8,2],[2,8],[8,8]]) {
    stamp(stem,leaf,x,y,'..44/.4532/343232/433321/.3221/..11')
  }
  put('flachplantzebase',stem)
  for (const [name,c] of [['flacheplanzeblute',cyan],['flachrotblute',red]]) {
    put(name,stamp(grid(()=>clear),c,1,3,'.....4554/....454434/...45433434/..4533332434/..4332322334/.543332133334/.443232123334/.344232123243/.234432123432/..1233212331/...12321231/....123121/.....1221'))
  }
}

function caves() {
  // Section widths agree at the joins. Mirror vertically to keep the tip
  // silhouette in the upper or lower eleven pixels of the cross model.
  for (const [name,widths] of [
    ['base',[6,6,6,6,6,6,7,7,7,7,8,8,8,8,8,8]],
    ['middle',[6,6,6,6,5,5,5,5,6,6,6,6,6,6,6,6]],
    ['frustum',[4,4,4,4,5,5,5,5,5,6,6,6,6,6,6,6]],
    ['tip',[0,0,0,0,0,1,1,1,2,2,2,3,3,3,4,4]],
    ['tip_merge',[2,2,2,2,2,2,3,3,3,3,3,4,4,4,4,4]]
  ]) {
    const up=grid((x,y)=>{
      const width=widths[y]
      if (x<8-width||x>=8+width) return clear
      const channel=[1,2,3,1,2,4,3,4,2,1,3,2,1,2,1,0]
      return sculk[x===8-width?4:x===7+width?0:channel[x]]
    })
    put('pointed_dripstone_up_'+name,up)
    put('pointed_dripstone_down_'+name,grid((x,y)=>up[at(x,15-y)]))
  }
  const cycle=count=>({animation:{frametime:2,interpolate:false,frames:Array.from({length:count},(_,i)=>i)}})
  put('kelp',animated(20,f=>{
    const weed=grid(()=>clear)
    for (let y=0;y<16;y++) {
      const x=7+Math.round(2*Math.sin(y*Math.PI/8+f*Math.PI/10))
      stamp(weed,sculk,x,y,'32')
      if (y%8===2) stamp(weed,cyan,x-4,y-2,'43/.342/..221')
      if (y%8===6) stamp(weed,sculk,x+1,y-3,'...5/..43/.331/12')
    }
    return weed
  }),cycle(20))
  const gloom=stone(ramp('2a101e 591922 982c2b'),'earth',1)
  const spores=ore(gloom,red,'fine')
  put('sculk',spores)
  put('sensoroben',spores.map((p,i)=>mix(gloom[i],p,.64)))
  put('sensorend',animated(16,f=>{
    // This model samples two separate 6x8 faces from one atlas frame.
    const horns=grid(()=>clear)
    for (const x of [0,7]) {
      const glow=red.map((c,i)=>shade(c,Math.round((1+Math.cos(f*Math.PI/8))*(i+1)*4)))
      const side=stamp(grid(()=>clear),glow,0,0,'...54/..432/.3431/.2321/..321/.23221/132121/010110')
      for (let y=0;y<8;y++) for (let u=0;u<6;u++) horns[at(x+u,y)]=side[at(x?5-u:u,y)]
    }
    return horns
  }),cycle(16))
}

export function silence() {
  geology()
  woods()
  workshop()
  greenery()
  caves()
}
