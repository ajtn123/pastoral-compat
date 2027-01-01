// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {animated,at,block,clear,grid,mix,palette,png,shade,stamp} from './pixels.mjs'
import {bricks,chisel,panel,ramp,smooth,stone} from './stone.mjs'
import {bark,foliage,planks,rings,sapling} from './trees.mjs'

const put=block('ars_nouveau')
const outer=ramp('282232 514955 716576'), inner=ramp('564d65 85778a b3a1ab')
const violet=palette('391d50 582c76 8445ac b562d6 d891f4 f4cffa')

function archwood(color,leaf,fruit,offset) {
  const name=color+'_archwood'
  const c=ramp(leaf)
  put(name+'_sapling',sapling(c,outer))
  for (let i=0;i<4;i++) {
    const suffix=i?'_'+i:''
    if (i<3) put(name+'_leaves'+suffix,foliage(c,i+offset))
    const log=bark(outer,i), stripped=bark(inner,i,true)
    // A split in the grain carries a pulse upwards. The schedule matches
    // the four weighted block models, so a forest never pulses in unison.
    const line=[1,1,0,0,0,-1,-1,0,0,1,1,2,2,1,1,1]
    const paths=grid((x,y)=>{
      const a=(x-line[(y+3*i)%16]+i*5)&15
      if ((a===4 && y!==1) || (a===13 && y>=4 && y<=11)) return 1
      if ((a===5 && y>=7 && y<=10) || (a===12 && y<8 && y>4)) return .48
      return 0
    })
    const animation={interpolate:true}
    if (i===0 && color!=='blue') animation.frametime=6
    else animation.frames=Array.from({length:12},(_,index)=>({index,time:index?6:[50,25,75,100][i]}))
    put(name+'_log'+suffix,animated(12,t=>log.map((base,p)=>{
      if (!paths[p]) return base
      const wave=Math.max(0,1-Math.abs((p>>4)-18+2*t)/4)
      return mix(base,mix(c[3],c[5],wave),paths[p]*(.64+.36*wave))
    })),{animation})
    put('stripped_'+name+'_log'+suffix,stripped.map((p,k)=>mix(p,c[3],.09+paths[k]*.55)))
  }
  // The pod faces use different UV regions at every age. The second and
  // third stems use half-pixel coordinates in a 32x32 texture.
  for (let age=0;age<3;age++) {
    const size=age?32:16, side=4+age*2
    const pixels=Array(size*size).fill(clear)
    const x0=age?side:0,y0=age?side*2:4
    for (let y=0;y<side;y++) for (let x=0;x<side;x++) {
      const shine=x===1 && y<=2
      const level=shine?5:(y===side-1?1:x===side-1?2:(x+y)%3===1?4:3)
      pixels[(y+y0)*size+x0+x]=mix(c[level],inner[level],age===0 ? .5 : .13)
    }
    const cols=age?side+1:4, rows=age?side*2:4
    for (const [startX,startY] of age?[[0,0],[cols,0]]:[[4,8],[8,4]]) {
      for (let y=0;y<rows;y++) {
        const x=Math.floor((1-y/rows)*(cols-2))
        pixels[(y+startY)*size+startX+x]=outer[4]
        pixels[(y+startY)*size+startX+x+1]=outer[2]
        if (age && y>2 && y<rows-1) pixels[(y+startY)*size+startX+x+2]=c[4]
      }
    }
    png('assets/ars_nouveau/textures/block/archfruit/'+fruit+'_archfruit_pod_'+age+'.png',pixels,size,size)
  }
}

function bushes() {
  const leaf=ramp('15363b 34775b 79b173')
  const base=grid(()=>clear)
  for (const [i,stamps] of [
    [[7,9,'..3/.2/.3/21/2/12/01'],[3,9,'54/342/1321/..21'],[8,11,'..43/.342/231/10']],
    [[2,4,'..4./.43/532/21.3/.4321/..31'],[6,2,'..45/.342/..1./.132/.2/12/21/12'],[9,6,'...45/..543/..32/.21/21']],
    [[0,6,'44/451/.31/..2/..2'],[10,1,'..45/.432/321/21/1'],[3,11,'45/342/121'],[11,10,'.54/432/321/1']],
    [[3,0,'54./342/.21/..2'],[10,5,'..5/.42/32'],[5,7,'54/32/21']]
  ].entries()) {
    for (const s of stamps) stamp(base,leaf,...s)
    if (i===2) for (const [x,y] of [[4,7],[9,10],[9,3]]) stamp(base,violet,x,y,'5')
    if (i===3) for (const [x,y] of [[4,7],[9,10],[9,3],[12,6]]) stamp(base,violet,x,y,'54/32/.1')
    put('sourceberry/sourceberry'+i,base.slice())
  }
  for (let i=0;i<4;i++) {
    const flower=grid(()=>clear)
    const y=12-i*3
    for (let j=y;j<16;j++) flower[at(7,j)]=leaf[3]
    stamp(flower,leaf,3,12,'43..../.321..45/..21132/...121')
    if (i>0) stamp(flower,leaf,5,y+1,'4...54/23142/..21')
    if (i===2) stamp(flower,violet,6,y-1,'.5/342/21')
    if (i===3) stamp(flower,violet,4,0,'...5/.4.43.4/3545543/.32432/..231/...1')
    put('manabloom/stage'+(i+1),flower)
  }
}

function sourceStone() {
  const colors=ramp('2f273e 504263 75618a')
  const base=put('sourcestone',stone(colors,'tuff',8))
  const cut=put('smooth_sourcestone',smooth(base,colors))
  const gilt=palette('915e3c b87e4e e6ba65 ffdf93')
  for (const prefix of ['','smooth_','gilded_','smooth_gilded_']) {
    const s=prefix==='smooth_gilded_'?smooth(cut,colors):prefix?cut:base
    const basket=grid((x,y,i)=>{
      const a=(x>>3)===(y>>3)?x:y
      return shade(s[i],a%4===0?7:a%4===3?-14:0)
    })
    for (const [name,pattern] of Object.entries({small_bricks:bricks(s,8,4),large_bricks:bricks(s),
      basketweave:panel(basket),mosaic:chisel(s),alternating:bricks(s,8,8,0)})) {
      if (prefix.endsWith('gilded_')) {
        for (const [x,y] of [[3,3],[11,11]]) stamp(pattern,gilt,x,y,'.2/313/.0')
      }
      put(prefix+'sourcestone_'+name,pattern)
    }
  }
}

export function ars() {
  put('archwood_log',bark(outer))
  put('archwood_log_top',rings(inner,outer))
  put('stripped_archwood_log',bark(inner,0,true))
  put('stripped_archwood_log_top',rings(inner))
  put('archwood_planks',planks(inner))
  archwood('blue','223d77 4576bd 94cbdd','cascading',0)
  archwood('red','69273e b84b45 f7a361','blazing',1)
  archwood('green','245a47 58a751 b7dc74','flourishing',2)
  archwood('purple','492867 8b4ab8 e09ae7','vexing',3)
  bushes()
  sourceStone()
}
