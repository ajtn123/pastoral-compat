// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {clear, flip, grid, mix, shade, shift, stamp, tile} from './pixels.mjs'
import {ramp, stone} from './stone.mjs'

// Opposing curves meet across the block edges. The lighter marks show the
// splits in the outer bark and the dark pockets sit beneath lifted plates.
export function bark(colors,variant=0,peeled=false) {
  const base = tile(colors,`
3213431234321234
3213321134321234
4213421033312345
4312432033212354
3212453103211343
2113442104321343
2123432104431232
1124322103431242
2134312113431243
2134212234321244
3134312343212143
3124312342122143
4214321342121343
4313420343211344
4313431034321234
3313431034321234`)
  const grain = variant%2 ? flip(base) : base
  const wood=shift(grain,variant*3,variant*5)
  if (peeled) return wood.map(p=>mix(p,colors[3],.54))
  if (variant===1) stamp(wood,colors,5,7,'..4/.431/43101/43101/.321/..2')
  if (variant===2) stamp(wood,colors,9,2,'.432/43012/3412/.32')
  if (variant===3) stamp(wood,colors,2,13,'.21./.310/4310/4321/32')
  return wood
}

export function rings(wood, outer) {
  const face=tile(wood,`
1122223222222211
1233333433333321
2334444444444332
2342222222223432
2342344444432432
2342433333342432
2342432223342432
2342432432342432
2342432342342432
2342433222342432
2342433333342432
2342344444432432
2343222222223432
2334444444444332
1233333333333321
1122222222222211`)
  stamp(face,wood,1,4,'21/..12/...2')
  stamp(face,wood,11,11,'21/.1/..12/...1')
  if (!outer) return face
  return grid((x,y,i)=>{
    const d=Math.min(x,15-x,y,15-y)
    if (d===0 || (d===1 && (x===1||x===14) && (y===1||y===14))) return outer[(x*3+y*5)%4+1]
    return face[i]
  })
}

export function planks(colors) {
  const wood=tile(colors,`
3444333443333443
2333223333443322
3222333222333333
1111111111111111
4443334444433444
2333343322333323
3322332233332233
1111111111111111
3444443443334444
3332333322244333
2322233343333322
1111111111111111
4443334444433344
3234433222332333
3323322233333332
1111111111111111`)
  for (const [x,y] of [[9,0],[3,4],[13,8],[6,12]]) stamp(wood,colors,x,y,'14/13/13')
  return wood
}

export function foliage(colors,variant=0,dense=false) {
  const leaves = tile(colors,`
21..1432.343.432
1.34.221.432.211
..454132.211..3.
43432243.1.34343
3211.35431124532
.143.2321.34332.
..234211..4421..
43.121343.21.344
332.3443223..254
241.4321.3442123
12..21.3.2321..1
.343.1432.11.33.
2453234431.2344.
2321.2321.345321
11.43211..4321.3
3..3443.3211..34`)
  // Alternate where light breaks through a crown so that nearby trees
  // can share a palette without repeating a diagonal band across the canopy.
  if (variant%3===1) {
    stamp(leaves,colors,8,6,'3..3/4312/231/11')
    stamp(leaves,colors,14,11,'43/243/131')
  } else if (variant%3===2) {
    stamp(leaves,colors,0,5,'343/254/12')
    stamp(leaves,colors,9,10,'34/442/21')
  }
  const crown=shift(variant%2?flip(leaves):leaves,3*variant,5*variant)
  if (dense) {
    for (const [x,y] of [[1,1],[5,7],[11,4],[9,13]]) stamp(crown,colors,x,y,'..34/4542/211/10')
    return crown.map((c,i)=>c===clear ? colors[i%2] : c)
  }
  return crown
}

export function sapling(leaf,wood) {
  const plant=grid(()=>clear)
  stamp(plant,wood,4,4,'...32/...32/.2.32/..232/...42..2/...32.3/...32.3/...313/...32/...43/...43/..4321')
  stamp(plant,leaf,5,0,'...4/..542/.4531/43231/21.21')
  stamp(plant,leaf,2,4,'43..3/354332/.3431/..12')
  stamp(plant,leaf,9,3,'...54/..453/.342/431/2')
  stamp(plant,leaf,8,8,'....4/..3542/.4531/2321')
  stamp(plant,leaf,3,9,'45/3431/.332/..21')
  return plant
}

export function tree(put, name, outer, inner, leaf, variant=0) {
  put(name+'_log',bark(outer,variant))
  put(name+'_log_top',rings(inner,outer))
  put('stripped_'+name+'_log',bark(inner,variant,true))
  put('stripped_'+name+'_log_top',rings(inner))
  put(name+'_planks',planks(inner))
  if (leaf) {
    put(name+'_leaves',foliage(leaf,variant))
    put(name+'_sapling',sapling(leaf,outer))
  }
}

export function grass(soil, colors, variant=0) {
  const top=stone(colors,'earth',variant)
  const edge=[4,4,3,5,4,6,5,4,3,3,4,5,7,5,4,3]
  const side=grid((x,y,i)=>{
    const depth=edge[(x+variant*3)%16]
    if (y>depth) return soil[i]
    if (y===depth) return shade(soil[i],-16)
    if (y===depth-1) return colors[1]
    return top[i]
  })
  return {top,side}
}

export function rubber(put) {
  const barkColors=ramp('332725 59432e 785937'),wood=ramp('443328 755b3e 95734d')
  // GregTech applies the biome tint to the leaves only.
  tree(put,'rubber',barkColors,wood,null,1)
  put('rubber_leaves',foliage(ramp('585953 999990 cdcfc3'),1))
  put('rubber_sapling', sapling(ramp('293924 597043 b8b765'),barkColors))
  put('stripped_rubber_wood',bark(wood,2,true))
}
