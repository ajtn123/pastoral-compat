// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {at, grid, inlays, mix, palette, shade, stamp, tile} from './pixels.mjs'
import {inset, vein} from './minerals.mjs'

// Six values leave room for a chipped edge and a small sunlit facet.
export function ramp(text) {
  const [low,mid,high] = palette(text)
  return [low,mix(low,mid,.45),mix(low,mid,.77),mid,mix(mid,high,.48),high]
}
const textures = {
  ledge: `
3321123344333223
2123444432111233
2345554332344443
3444332223443321
3322113344321223
2123445543323443
3344433321234432
4433221133443322
3221233444432133
1234443322112343
3445432233344432
4333221345543323
2122333433322343
1344433322133442
3443212123444332
4332233444432234`,
  shale: `
2133433233222112
3344322121144333
4322211333443334
1112344443322211
3345543321223333
3333221113444333
1122133344432211
3344455433222234
3333221113334444
1212233345433211
3444333322122233
4322112333444443
2113444443222111
3344433211123343
3321122334454333
2233344543322222`,
  tuff: `
3312334412332234
2234543123431113
1344321233212312
3442123442234433
3323345431233234
2112453212311232
4321342134234432
3223122343345433
2134312442133212
3343123321211344
4332234123442354
2113443321431232
1233211343323211
3322332345211342
4123432123134434
3113421134332344`,
  dune: `
3332333433322333
3423332222233344
2332223333443433
3233334443333333
3344433323233223
4343333222333344
3322323343444343
2223334433333332
3334443333232323
4433333222333343
3323232333444433
2323333443332332
3333443332233233
3443332323334344
3332233334443333
2323334433333222`,
  rift: `
3343221233344422
4432123334454323
3320233444432213
4212444333322133
3234333222112344
2144321223334553
1233213444444332
3432113443233212
3332123322122123
3221234212332344
2213432123444333
1234322134433322
3443221233222133
4432212333123344
3332134432123443
2321344320123332`,
  ash: `
3321433323422331
2333212433234333
4342233321432323
2323432123323432
3243323344133323
3422314332332343
3324322333431223
2333323431243322
4322132333422333
2313433223233342
3332223443321213
3423342331343433
2231423343312323
3332334322234334
4133243324321332
2334322133343223`,
  frost: `
3223443332123344
2234433321234453
1344333312344532
3443322123445332
4433221234453323
4333212344533234
3332123345332344
3321234453323443
3212344533234433
2123444332344332
1234443323443321
2344433234433211
3444332344332112
4443323443321233
4433234433212344
4332344332123444`,
  clast: `
2233443221344332
1245543212444321
3124321133432213
4322113443211344
3212334532113443
1134433212234321
1344321133432112
4433211345432123
3211123443211344
2133433321133443
1344542123443321
3443321234532112
3321123443211234
2113434321133443
1234543212345432
2343321133443321`,
  earth: `
2322333442332113
3211343211333443
3343211233433223
1422334432221132
2234413221134431
4323232123442223
3221123433233443
1233433231213332
2344322113322112
3432133442333423
3223432113122234
1344312233321332
3432223321434342
2123344432223212
2332312233431233
3421333211334442`
}

// Break up long brush strokes on repeating surfaces. Adjacent flecks form
// grains, including across the two edges of a tile. No random state or time.
export function grain(base,seed,strength=.6) {
  if (!strength) return base
  const colors = [...new Set(base)].sort((a,b)=>a[1]-b[1])
  const marks = grid((x,y,i)=>{
    const n = Math.imul((i+1+seed*257) ^ 0x45d9f3b,0x7feb352d)
    return ((Math.imul(n ^ (n>>>15),0x846ca68b)>>>24)/255)-.5
  })
  return grid((x,y,i)=>{
    const p = colors.indexOf(base[i])
    const chip = marks[i]*.57 + marks[at(x+1,y)]*.10 + marks[at(x,y+1)]*.10 +
      marks[at(x+1,y-1)]*.23 + marks[at(x-1,y+1)]*.16
    const target = (colors.length-1)*(.52 + 1.1*chip)
    const tone = Math.min(colors.length-1,Math.max(0,Math.round(target*strength+p*(1-strength))))
    return colors[tone]
  })
}

export function stone(colors, kind='ledge', variant=0) {
  const base = tile(colors,textures[kind])
  const texture=grid((x,y)=>base[at((variant%2 ? -x : x)+5*variant,y+3*variant)])
  const amount={ledge:.75, shale:.48, tuff:.5, dune:.36, rift:.54, ash:.42, frost:.33, clast:.62, earth:.45}
  return grain(texture,variant+kind.charCodeAt(0),amount[kind])
}

export function crater(base, colors, x, y, size=1) {
  const pattern = [
    '12/34',
    '.11./0221/1332/.44.',
    '..111./.02221/012332/123332/.3444./..45..'
  ][size]
  return stamp(base,colors,x,y,pattern)
}

export const oreColors = {
  iron: '705449 967159 b38c6a cfab81 e6c398 f8dfb5',
  coal: '181618 262124 312c30 413d41 555055 696267',
  gold: '8b5c30 b87a33 d89d43 ecbc59 ffdd7a fff3b6',
  copper: '764836 9b5a3d c17b54 dd9567 ebac76 f7d4a0',
  diamond: '216678 3b95a4 57babe 79ded3 a4f1df e6fff8',
  lapis: '263076 334a98 415eb9 537ad9 6b97eb 93bcfa',
  quartz: '866865 ac9185 c7ada0 e3cdbd f8ead5 fff7eb'
}
const mineralShapes = {iron:'dull',coal:'lignite',gold:'rough',copper:'flint',quartz:'quartz'}
export function ore(host, color, shape=mineralShapes[color] ?? color) {
  const tones = Array.isArray(color) ? color : palette(oreColors[color] ?? color)
  const pattern = vein(shape)
  const ore = inset(host,pattern,v=>tones[v-1])
  if (color==='copper') {
    const patina = palette('387264 548c76 7aaf8e 97c5a2')
    for (const i of [34, 75, 148, 216]) {
      if (pattern[i]) ore[i]=patina[Math.min(3,pattern[i]-1)]
    }
  }
  inlays.set(ore,pattern)
  return ore
}

// Cut stone uses the same grain as the host with a softer contrast.
export function smooth(base,colors) {
  return base.map(p=>mix(p,colors[3],.55))
}
export function panel(base, edges='trbl', bevel=1) {
  return grid((x,y,i) => {
    const p = base[i]
    const rim = [y,15-x,15-y,x].map((v,k)=>edges.includes('trbl'[k])?v:99)
    const top = Math.min(rim[0],rim[3]), bottom = Math.min(rim[1],rim[2])
    if (bottom===0) return shade(p,-20)
    if (top===0) return shade(p,12)
    if (bevel>1 && bottom===1) return shade(p,-8)
    return p
  })
}

export function cobble(colors, worn=false) {
  const p = tile(colors,`
1001121001110001
0544210543320543
1433201432211432
1322100322100322
0110054100054110
5000543301443320
4310432101322210
3210221000110001
1101000541005443
0054430433204332
1033320322103221
4022210011001100
3101105433054005
2100504332033214
1004313221022112
0053210111001100`)
  return worn ? p.map((v,i)=>shade(v,[0,0,1,-3,0,3,0][i%7])) : p
}

export function bricks(base,w=8,h=4,offset=w/2) {
  return grid((x,y,i)=>{
    const row=Math.floor(y/h), u=(x+row*offset)%w, v=y%h
    const light = [0,3,-4,2,-2,1][(Math.floor((x+row*offset)/w)+row*3)%6]
    let delta=light
    if (u===w-1 || v===h-1) delta=-26
    else if (v===0 || u===0) delta+=10
    else if (v===h-2 || u===w-2) delta-=6
    return shade(base[i],delta)
  })
}

export function cracks(base,level=3) {
  const result = base.slice()
  for (const [i,points] of [
    [[3,0],[4,1],[4,2],[5,3],[4,4],[3,5],[3,6],[2,6],[2,7],[3,8]],
    [[15,12],[14,11],[13,11],[12,10],[11,10],[11,9],[10,8],[10,7],[9,6],[12,9],[13,8]],
    [[6,15],[7,14],[7,13],[8,12],[9,11],[9,10],[10,9],[8,12],[7,11],[6,11],[5,10]]
  ].slice(0,level).entries()) {
    for (const [x,y] of points) {
      const p=at(x,y)
      result[p]=shade(base[p],-34-i*3)
      result[at(x+1,y)]=shade(base[at(x+1,y)],12)
    }
  }
  return result
}

export function moss(base, colors=ramp('415438 75824c b3b071')) {
  const result=base.slice()
  for (const [x,y,pattern] of [[14,2,'..4/354.2/.23/..1'],[6,7,'.43243/..21.2/..3'],[3,13,'..4./.4533/221/..2'],[11,12,'43/2'],[9,0,'3']]) {
    stamp(result,colors,x,y,pattern)
  }
  return result
}

export function chisel(base,kind=0) {
  const outer = panel(base,'trbl',2)
  return grid((x,y,i)=>{
    const a=Math.min(x,15-x), b=Math.min(y,15-y)
    const d=Math.min(a,b)
    const highlight = x+y < 15 ? 1 : -1
    if (d<2) return outer[i]
    if (d===2) return shade(base[i],-24)
    if (d===3) return shade(base[i],-11*highlight)
    const mark = kind===0 ? a+b===11 : kind===1 ? d===5 : a===6 || b===6
    return shade(base[i], mark ? -25 : a+b===12 ? 12*highlight : 0)
  })
}
export function pillar(base) {
  const side=grid((x,y,i)=>shade(base[i],[9,3,-16,-6,9,2,-1,-13,8,3,-2,-16,9,1,-8,-19][x]))
  return {side,end:chisel(base,1)}
}
