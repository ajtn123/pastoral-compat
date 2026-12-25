// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Run with Node 22.2+ from the pack root. No dependencies or source images.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { crc32, deflateSync } from 'node:zlib'
import assert from 'node:assert/strict'

function u32(n) {
  const bytes = Buffer.alloc(4)
  bytes.writeUInt32BE(n)
  return bytes
}
function chunk(type, data) {
  const bytes = Buffer.concat([Buffer.from(type), data])
  return Buffer.concat([u32(data.length), bytes, u32(crc32(bytes))])
}
function png(file, pixels, width = 16, height = 16) {
  assert.equal(pixels.length, width * height)
  const raw = Buffer.alloc(height * (1 + width * 4))
  pixels.forEach((p, i) => raw.set(p, i * 4 + 1 + Math.floor(i / width)))
  mkdirSync(dirname(file), {recursive:true})
  writeFileSync(file, Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(width), u32(height), Buffer.from([8,6,0,0,0])])),
    chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))
  ]))
}
const clear = [0,0,0,0]
const rgb = hex => [...Buffer.from(hex, 'hex'), 255]
function tile(colors, pattern) {
  const palette = colors.split(' ').map(rgb)
  const rows = pattern.trim().split(/\s+/)
  assert.equal(rows.length, 16)
  for (const row of rows) assert.equal(row.length, 16, row)
  return [...rows.join('')].map(ch => palette[+ch] ?? assert.fail(ch))
}

// Broken diagonal seams in a warm limestone ground.
const marble = tile('9d9996 bab5af d1ccc4 dedad1 e8e4dc f2f0e9', `
3344454443332123
3445543333212333
4455433321233344
4544322213344444
4333221334445544
3321133433455543
2212334444554333
1233445554433221
3344455443332212
3444544333221233
4454433332133444
4543332123344455
4333321233445544
3332102344555443
3221233445433333
2123344443333332`)
const granite = tile('613e40 794b47 91594e a76554 b9755e d69776', `
2233432211234233
1344321102343242
1243213334232121
3321134453233012
4322234321121344
3213432112322344
2235421343221233
1233213442103432
2122134322234531
3430132113443222
4542212323431213
3421234232111234
2122343321234322
1234132102345421
2343212323433223
3432123432121134`)
const gravel = tile('554d4c 6b6261 79706b 89817b 99918b afa59a', `
3212442123341123
2022321542212344
1341202321042221
4532234123431043
3202442103212532
2133210432132212
4321012321542123
2123421022320344
1044313432102321
3232124321543122
2145202113431243
0123213442102341
3441034321431122
2322432213422531
1214320432121324
3431122321452213`)
const rock = tile('504b4b 625d5c 736e6c 86817c 98938c b2aba1', `
2233334433333222
2334455543332222
3344554443321123
3444444332111233
3433333321033444
2322222112345554
2211101233444443
1122333444443332
2344443333332211
3455543332221122
3444333211112333
3333222112344433
2221112334555432
1122333444433321
2344433333222111
2333322222111232`)
const stone = tile('656568 707073 79797b 828284 8b8b8c 959595', `
2333433221123343
3444322233333443
3432123345433322
3212333454321223
2234443332123343
3343322212334543
4421233443333433
3323345433321222
2234544321123343
2333321233444432
3221123345433223
3333444433212344
3445433321233433
2433322333443322
3212234433332223
2233443322233432`)
const slate = tile('303035 3a393f 434348 4c4c51 56555a 616065', `
3322123344332123
2110234543321122
1233333221123341
3443210112345543
3321123344433332
1012344332110121
2345433212333343
4332210134554433
1123332233222211
2344432110123332
3433210233454433
2211123443321122
0133343322112341
3454432102344433
3322101233333222
1123344322110121`)

// Stamps are miniature hand-drawn facets. The first four shades belong
// to the primary tint. The fifth and sixth supply the second mineral tint.
const veins = {
  dull: [[1,2,'453/321'],[10,1,'34/521'],[6,6,'45/332/11'],[12,9,'432/21'],[2,12,'54/32'],[9,13,'32']],
  rough: [[2,1,'.54/4332/231/.1'],[11,3,'4./532/21'],[6,7,'.4/542/332/11'],[1,10,'53/21'],[10,12,'453/.321']],
  fine: [[2,2,'5'],[4,1,'43'],[3,4,'2'],[10,2,'53/2'],[13,4,'4'],[7,6,'43/1'],[5,8,'5'],[1,7,'32'],[11,8,'4/2'],[13,10,'53'],[3,12,'43/2'],[6,13,'3'],[9,12,'5'],[11,14,'32']],
  powder: [[1,2,'3.4/.53/2.1'],[9,1,'.4./352/2.3'],[6,6,'4.3/252/.31'],[13,7,'4/3'],[1,11,'.5/341/2.3'],[9,12,'3.4./.532/2.1.']],
  diamond: [[2,1,'.5./643/.21'],[10,3,'.54/6432/.32./.1'],[5,8,'.5/642/.21'],[12,11,'54/32/.1'],[1,13,'53/2']],
  quartz: [[1,2,'..5/.43/53/2'],[9,1,'..5./.43./.325/2.3/.2'],[5,7,'..5/.63/.42/31'],[12,9,'.5/43/32/1'],[2,12,'.4/53/2'],[8,13,'54/2']],
  lapis: [[1,1,'.54/6432/332/.1'],[11,2,'45/332/12'],[6,6,'.54/4432/3321/.11'],[1,10,'43/52'],[10,12,'453/3321/.1']],
  flint: [[2,1,'..5/.43/432/21'],[10,3,'5/43/332/.21'],[4,8,'..54/.432/21'],[12,9,'53/21'],[7,12,'4/53/321'],[1,13,'43']],
  lignite: [[1,3,'...34/43221/21'],[9,1,'..45/4321/21'],[5,7,'...43/34421/21'],[11,10,'..43/4321'],[1,12,'..345/43221/21'],[9,14,'321']],
  paper: [[1,2,'..54/4432/21'],[10,2,'4543/.221'],[4,7,'...54/45432/.211'],[11,10,'.543/3321'],[2,12,'.454/3321'],[8,14,'43']],
  titanium: [[2,1,'.54/643/21'],[10,3,'54/332/.1'],[4,7,'..5/.43/321'],[12,8,'43/52'],[2,12,'43/21'],[8,12,'.54/6321/.2']]
}
function vein(name) {
  const grid = Array(256).fill(0)
  for (const [x,y,stamp] of veins[name]) {
    stamp.split('/').forEach((row,j) => [...row].forEach((c,i) => {
      if (c === '.') return
      const at = (y+j)*16+x+i
      assert(x+i < 16 && y+j < 16 && !grid[at])
      grid[at] = +c
    }))
  }
  return grid
}
const gt = 'assets/gtceu/textures/block/'
const tiles = [marble, granite, gravel, rock]
for (const [path,pixels] of Object.entries({'marble/stone':marble,'red_granite/stone':granite,gravel,surface_rock_stone:rock})) {
  png(gt+'stones/'+path+'.png', pixels)
}
function inset(ground, grid, paint) {
  return ground.map((base,i) => {
    if (grid[i]) return paint(grid[i])
    const shadow = grid[i+16] || (i%16 !== 15 && grid[i+1])
    const light = grid[i-16] || (i%16 && grid[i-1])
    return base.map((n,k) => k === 3 ? n : n + (shadow ? -20 : light ? 9 : 0))
  })
}
const metal = '554857 766178 99798a c09a9e e3bfae ffe6c9'.split(' ').map(rgb)
for (const [name,base] of Object.entries({titanium_ore:stone,deepslate_titanium_ore:slate})) {
  const ore = inset(base,vein('titanium'),v=>metal[v-1])
  png('assets/stellaris/textures/block/'+name+'.png',ore)
  tiles.push(ore)
}
const samples = {dull:'dba374',rough:'b9c592',fine:'cf945e',powder:'d9c179',diamond:'69e0d0',
  quartz:'f5e8cf',lapis:'638adf',flint:'8897ac',lignite:'84685e',paper:'c0bcce'}
for (const [name,color] of Object.entries(samples)) {
  const grid = vein(name)
  const folder = gt+'material_sets/'+name+'/'
  if (['dull','fine','paper','powder'].includes(name)) {
    const metadata = {ctm:{ctm_version:1, layer:'BLOOM', gtceu:true, extra:{light:15}}}
    mkdirSync(folder, {recursive:true})
    writeFileSync(folder+'ore_emissive.png.mcmeta', JSON.stringify(metadata,null,2)+'\n')
  }
  for (const glow of [false,true]) {
    const levels = glow ? [0,83,123,163,193,216,247] : [0,110,158,203,241,225,255]
    for (const secondary of [false,true]) {
      const pixels = grid.map((v,i) => {
        if (v && (v >= 5) === secondary) return [levels[v],levels[v],levels[v],255]
        if (!v && !secondary && (grid[i+16] || (i%16 !== 15 && grid[i+1]))) return [30,30,30,65]
        return clear
      })
      png(folder+'ore'+(glow?'_emissive':'')+(secondary?'_layer2':'')+'.png',pixels)
    }
  }
  const tint = rgb(color)
  tiles.push(inset(stone,grid,v=>tint.map((c,i)=>i===3?255:Math.min(255,Math.round(c*[0,.43,.62,.80,.95,1.04,1.17][v])))))
}
if (process.argv[2]) {
  // Enlarged color studies. Actual ore colors come from GregTech.
  const size = 720
  png(process.argv[2], Array.from({length:size*size}, (_,i)=>{
    const x=i%size, y=Math.floor(i/size)
    const u=x%180-10, v=y%180-10
    if (u<0 || v<0 || u>=160 || v>=160) return [29,32,36,255]
    return tiles[Math.floor(x/180)+4*Math.floor(y/180)][Math.floor(u/10)+16*Math.floor(v/10)]
  }), size, size)
}
