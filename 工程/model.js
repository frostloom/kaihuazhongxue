import {architecture} from './buildings.js'
import {sports} from './sports.js'
import {landscape} from './land.js'
import {ground} from './height.js'
import * as mesh from './mesh.js'
import {approaches} from './approachPlan.js'
import {writeFileSync} from 'node:fs'
landscape()
sports({...mesh,ground})
architecture()
mesh.exportGLB('考据/过程截图/校园底稿.glb')
// Keep the Blender planting mask aligned with the actual flights and landings.
writeFileSync('考据/过程截图/踏步.json',JSON.stringify(approaches.map(
 ({x,y,angle,length,width})=>[x,y,angle,length,width])))
