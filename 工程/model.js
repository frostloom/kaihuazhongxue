import {architecture} from './buildings.js'
import {sports} from './sports.js'
import {landscape} from './land.js'
import {ground} from './height.js'
import * as mesh from './mesh.js'
landscape()
sports({...mesh,ground})
architecture()
mesh.exportGLB('考据/过程截图/校园底稿.glb')
