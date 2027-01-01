// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {courses} from './finish.mjs'
import {block,clear,grid,mix,palette,shade,stamp} from './pixels.mjs'
import {bricks,chisel,panel,pillar,ramp,smooth,stone} from './stone.mjs'

const put = block('ae2')
const certus = palette('365785 527eac 749bca 94bfdf bbe0ef eafaff')
const shards = [
  [[6,11,'.5./431/431/320/210'],[9,12,'.4/431/320/210'],[4,13,'42/31/20']],
  [[6,9,'.5./541/431/431/320/310/210'],[9,10,'..4/.53/431/431/320/210'],[3,12,'43./531/321/210'],[10,14,'54/32']],
  [[6,7,'.5./541/441/431/431/431/320/320/210'],[9,9,'..54/.531/.431/431/431/320/210'],[2,10,'54./431/.421/.431/..32/..21'],[6,12,'.5/431/431/320'],[11,13,'54/32/21']],
  [[6,2,'.5./541/542/442/432/431/431/431/431/320/320/310/210/100'],[9,4,'...54/..541/..431/.431/.431/.431/431/431/320/310/210/100'],[2,6,'54./531/431/.431/.431/.431/..32/..31/..21/..10'],[1,11,'43./531/.32/.31/..2'],[11,10,'..5/.54/.431/431/320/210'],[6,9,'.5/541/431/431/321/320/210'],[9,12,'.4/431/320/210']]
]
export function cluster(colors,stage) {
  const pixels = grid(()=>clear)
  for (const piece of shards[stage]) stamp(pixels,colors,...piece)
  return pixels
}
function connected(name,base) {
  put(name,panel(base))
  put(name+'_center',base)
  put(name+'_h',panel(base,'tb'))
  put(name+'_v',panel(base,'lr'))
}
export function quartz() {
  const meteor = ramp('171820 35333c 56525d')
  const sky=stone(meteor,'rift',3)
  // Warm oxidised freckles distinguish a meteorite from the local deepslate.
  const flecks=palette('4e3e3a 70594a 95755a')
  stamp(sky,flecks,2,4,'21/.0')
  stamp(sky,flecks,10,10,'1.0/.0')
  stamp(sky,meteor,13,1,'43/2')
  put('sky_stone_block',sky)
  const cut=smooth(sky,meteor)
  connected('smooth_sky_stone_block',cut)
  put('smooth_sky_stone_block_empty',smooth(cut,meteor))
  put('sky_stone_brick',bricks(cut))
  put('sky_stone_small_brick',bricks(cut,4,4))
  for (const [i,name] of ['small_quartz_bud','medium_quartz_bud','large_quartz_bud','quartz_cluster'].entries()) {
    put(name,cluster(certus,i))
  }
  const crystal=stone(certus,'frost',4)
  const milky=smooth(crystal,certus)
  connected('quartz_block',milky)
  put('quartz_block_empty',smooth(milky,certus))
  connected('cut_quartz_block',bricks(milky,8,8,0))
  put('smooth_quartz_block',crystal)
  put('quartz_bricks',courses(milky,'quartz_bricks'))
  const column=pillar(milky)
  // These three side faces occur at different heights. Keep
  // the vertical fluting continuous where adjacent blocks meet.
  put('quartz_pillar_top',panel(column.side,'t'))
  put('quartz_pillar_bottom',panel(column.side,'b'))
  put('quartz_pillar_side',column.side)
  put('chiseled_quartz_block_top',chisel(milky,1))
  put('chiseled_quartz_block_side',chisel(milky,0))
  put('chiseled_quartz_block_bottom',chisel(milky,2))

  // A four-point growth centre. The pips disappear as the crystal fractures.
  for (const [stage,quality] of ['flawless','flawed','chipped','damaged'].entries()) {
    const base=crystal.map((c,i)=>shade(mix(c,milky[i],.62),-8))
    const stops=palette('284877 4574ac 649bc9 96d5f3 c7efff f9ffff')
    stamp(base,stops,3,3,'....5/....51/...451/...4512/5555554431/.22454310/...1530/....42/....31/....0')
    for (const [x,y] of [[2,2],[12,12],[12,2],[2,12]].slice(stage)) stamp(base,stops,x,y,'55/41')
    if (stage>=1) stamp(base,stops,2,0,'1/.0/.10/..0/..10/...01/..01/.1')
    if (stage>=2) stamp(base,stops,6,6,'.........0/......110/....01/...10/..01/..10/.10/.0../..01/...0')
    if (stage===3) stamp(base,stops,4,3,'..11/...0/..10/...02/10.101/.1010/..10/.01/0')
    put(quality+'_budding_quartz',base)
  }
}
