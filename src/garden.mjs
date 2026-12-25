// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {block, clear, flip, grid, mix, palette, shade, stamp} from './pixels.mjs'
import {ramp, stone} from './stone.mjs'

const put=block('farmersdelight')
const green=ramp('244127 588344 abc95a'), dark=ramp('22452e 468347 94bf62')
const straw=ramp('734827 c39246 f9e09a'), gold=ramp('785521 b59135 fce478')
const white=ramp('957f79 e9d9b5 fff6de'), rose=ramp('631f42 9c384a ed9f77')
const shoot=()=>grid(()=>clear)

function fields() {
  const rich=ramp('341e1a 593626 83573a')
  const dirt=put('rich_soil',stone(rich,'earth',7))
  const moist=dirt.map(p=>shade(p,-16))
  for (const [name,ground] of [['',dirt],['_moist',moist]]) {
    put('rich_soil_farmland'+name,grid((x,y,i)=>shade(ground[i],[11,4,-3,-17][x%4])))
  }
  put('rich_soil_farmland_moist_side',grid((x,y,i)=>mix(moist[i],dirt[i],y/28)))
  const compost=stone(ramp('49321e 806039 ae8c41'),'clast',2)
  for (let stage=0;stage<4;stage++) {
    const pile=compost.map((p,i)=>mix(p,dirt[i],.18+.22*stage))
    for (const [x,y,p] of [[10,2,'..4/.32/1'],[4,12,'3/24'],[1,3,'32/..3'],[7,7,'.4/32'],
      [2,9,'12/..3'],[14,13,'33/..1'],[4,1,'...4/.23'],[12,7,'4/21']].slice(2*stage)) {
      stamp(pile,straw,x,y,p)
    }
    put('organic_compost_stage'+stage,pile)
  }
}

function leaves(bush,c,tall=false) {
  stamp(bush,c,2,9,'4/443.4/254343/..3242/..1221/...21/....1')
  stamp(bush,c,7,8,'.....4/....43/..4.34/..3432/.2321/1321/121/01')
  stamp(bush,c,0,12,'43/3421.34/..232443..45/....12111321')
  if (tall) {
    stamp(bush,c,5,4,'...3/..43/..32/..21/..32/..21/..21/..32/..21/..21')
    stamp(bush,c,2,4,'43/343/142.3/.23231/...121')
    stamp(bush,c,8,3,'....54/...432/..342/..32/.21/21')
  }
  return bush
}

function wild() {
  const beet=leaves(shoot(),green,true)
  stamp(beet,rose,4,1,'..1...4/..32..2/..21.2/..21.2/...121/...31/...21/.2.21/..121/...21/..2321/.34321/..4321/...31/....1')
  put('wild_beetroots',beet)
  const cabbage=leaves(shoot(),green,true)
  stamp(cabbage,green,4,0,'...43/.4.32/442321/.243321/..1211/..21/..21/..21')
  stamp(cabbage,gold,3,0,'.54..4..45/343.545.34/.2...2...1')
  stamp(cabbage,green,4,9,'..454/4543443/34323542/23444321/.123221/..1121')
  put('wild_cabbages',cabbage)
  const carrots=leaves(shoot(),dark)
  stamp(carrots,green,3,2,'....32/....21/.2..21/..3.21...3/..2.31..3/...221.2/..423121/.342232/..2311/...211/....21/....21')
  for (const [x,y] of [[2,4],[5,0],[10,3]]) stamp(carrots,white,x,y,'.54./3545/.21')
  stamp(carrots,straw,6,14,'442/32')
  put('wild_carrots',carrots)
  const potatoes=leaves(shoot(),dark,true)
  for (const [x,y] of [[3,2],[7,0],[10,5],[4,8]]) {
    stamp(potatoes,white,x,y,'.4/545/.3')
    stamp(potatoes,gold,x+1,y+1,'4')
  }
  stamp(potatoes,straw,5,13,'.54..4/4321432/21.321')
  put('wild_potatoes',potatoes)
  const onions=onion(3)
  const violet=ramp('554277 a181bc e7d2eb')
  for (const [x,y] of [[2,4],[6,0],[10,2]]) stamp(onions,violet,x,y,'.45/5443/3432/.21')
  put('wild_onions',onions)
  const tomatoes=leaves(shoot(),dark,true)
  stamp(tomatoes,dark,0,2,'........43/....54.342/....34321/44...231......3/25443221....3432/..1321...23431/....32.14321/....21.21')
  for (const [x,y] of [[2,7],[10,9],[6,11]]) fruit(tomatoes,x,y,3)
  put('wild_tomatoes',tomatoes)
  const shrub=ramp('415030 829050 c6b763')
  put('sandy_shrub',leaves(shoot(),shrub))
}

function onion(stage) {
  const out=shoot()
  const blades=[
    '4..3/...2..4/.231.2./...11',
    '......4/..4...3/..3...2../...3.32..3/..42.21.3/...21213/...12121/....110',
    '.4.....4/..3....3...4/..2..4.2..3/..2..3.2..3/...3.3.21.2/..42.2.21.2/..32.2.213/...232.121/...121321/...121211/....1211/.....11',
    '......4/......3....4/..4...2...3/..3.4.2...2/...3321..32..3/...2321.321.3/.4.2211.221.2/.3.2211.21.2/..3.212.21.2/..2.1121212/...21.212121/...11212121/....112111/.....1211/.....1211/......11'
  ][stage]
  stamp(out,green,[5,3,2,1][stage],[12,8,4,0][stage],blades)
  if (stage>=2) {
    for (const x of stage===3?[3,7,10]:[5,8]) stamp(out,white,x,stage===3?13:14,stage===3?'.3/543/321':'43/21')
  }
  return out
}

function fruit(plant,x,y,stage) {
  if (!stage) return stamp(plant,gold,x,y,'.5/434/.3')
  const colors=[null,green,straw,ramp('853332 d94830 ff9471')][stage]
  stamp(plant,colors,x,y,stage===1?'.3/431/21':'.32/5432/4321/.21')
  return stamp(plant,dark,x,y,'232')
}
function crops() {
  const heads=[
    '4..4/.22', '43..4/.2321/..1', '.43..4/344343/.2321/..11',
    '4.454.4/3433443/1444321/.12221/...1',
    '..454/4.3443.5/35432432/23444321/.123221/..1121',
    '...454/..45343/443443234/3443245432/2344432321/.12333211/..11221',
    '...4544/..432343/4335443434/3443245432/2344333321/.12344321/..122221/...1111',
    '......454/....454344/4..43545443.4/34434432343453/25443235434332/.344435443232/.234432332321/..1233432211/....122211/.....111'
  ]
  for (const [stage,head] of heads.entries()) {
    const rows=head.split('/'), x=Math.floor((16-Math.max(...rows.map(r=>r.length)))/2)
    put('cabbages_stage'+stage,stamp(shoot(),green,x,16-rows.length,head))
  }
  for (let i=0;i<4;i++) {
    put('onions_stage'+i,onion(i))
    const bud=shoot()
    stamp(bud,dark,5,10,'..3/..2/4.2..4/342.43/.2212/..21')
    if (i>0) stamp(bud,dark,4,7,'4..43/34.32/.2121.4/..13232/...21')
    if (i>1) stamp(bud,dark,2,4,'43...4/344.43...4/.23121.343/...121231/.....21')
    if (i>2) stamp(bud,dark,4,2,'...34/..432/.4321/..21....34/..32...342/..123.321')
    put('budding_tomatoes_stage'+i,bud)
    const vine=leaves(shoot(),dark,true)
    stamp(vine,dark,0,0,'......32..4/...43.21.43/43.3432121/.23212211/.121.21..4/.....21.343/..4..213432/..21.2121/..12221.4/....12132/......21/......21/......21/......21/......21/......21')
    for (const [x,y] of [[2,4],[9,6],[4,10],[11,12]]) fruit(vine,x,y,i)
    put('tomatoes_stage'+i,vine)
    // The support is an independent strip in the current rope model.
    put('tomatoes_on_rope_stage'+i,flip(vine))
    const old=vine.slice()
    stamp(old,straw,7,0,'23/32/'.repeat(8))
    put('tomatoes_old_stage'+i,old)
  }
}

function paddy() {
  const leaf=ramp('303c18 51722b 90a941')
  const stalks=shoot()
  for (const [x,pattern] of [
    [2,'4/3/2/.3/.2/.2/..3/..2/..21/..21/...3/...2/...21/...21/....21/....21'],
    [6,'21..3/21..2/31..2/21.21/21.21/.2.31/.2.21/.2.21/.221/.221/.221/.211/.211/.211/.211/.211'],
    [9,'...4/...3/..3/..2/..2/.31/.21/.21/.21/31/21/21/21/21/21/21'],
    [3,'....4/....3/....2/....2/.....3/.....2/.....2/4....2/3....1/21...1/..2/..21/...2/...21/....2/....2']
  ]) stamp(stalks,leaf,x,0,pattern)
  const dry=stalks.map(p=>p===clear?p:mix(p,gold[2],.46))
  put('wild_rice_bottom',dry)
  put('rice_supporting',dry.map(p=>p===clear?p:shade(p,7)))
  for (let stage=0;stage<4;stage++) {
    const height=[5,10,14,16][stage]
    put('rice_stage'+stage,grid((x,y,i)=>y<16-height?clear:stalks[i]))
    const shoots=grid((x,y,i)=>y<7-stage*2?clear:stalks[i])
    if (stage>=1) stamp(shoots,leaf,1,5,'4..4...3....4/.3..3..2...3/..2.21.2..2/..21.21..21/...21.21.21/....212121')
    if (stage>=2) {
      const ears=stage===2?gold:straw
      for (const [x,y] of [[1,4],[5,1],[9,3]]) stamp(shoots,ears,x,y,'.54/4353/3.42/...2/...1')
    }
    if (stage===3) {
      stamp(shoots,gold,7,0,'..54/.5432/43..3/2...2')
      put('wild_rice_top',shoots.map(p=>p===clear?p:shade(p,-11)))
    }
    put('rice_panicles_stage'+stage,shoots)
  }
}

function colonies() {
  const beige=palette('584135 775440 936546 ac8059 d9a56c ffd192')
  for (const [name,cap] of [['red',ramp('802a23 c9482a fb9d4f')],['brown',beige]]) {
    const colony=shoot()
    for (let i=0;i<4;i++) {
      const x=[5,8,2,5][i], y=7-i*2
      for (let j=y+3;j<16;j++) stamp(colony,white,x+2,j,'31')
      stamp(colony,cap,x,y,'..54/.4443/443332/221211')
      if (name==='red') stamp(colony,white,x+1,y+1,'4..4/..5')
      for (const [a,b] of [[3,12],[10,11],[1,9],[11,8]].slice(0,i+1)) {
        stamp(colony,white,a+1,b+2,'32/21')
        stamp(colony,cap,a,b,'.54/4432/2121')
      }
      put(name+'_mushroom_colony_stage'+i,colony.slice())
    }
  }
}

export function garden() {
  fields()
  wild()
  crops()
  paddy()
  colonies()
}
