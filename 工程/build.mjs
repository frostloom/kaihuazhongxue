import {createRequire} from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {gzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
const here=path.dirname(fileURLToPath(import.meta.url))
process.chdir(path.resolve(here,'..'))
const moduleDir=['工程/node_modules','../霍格沃兹/node_modules','../北境雪谷工程/node_modules'].map(p=>path.resolve(p)).find(p=>fs.existsSync(p+'/esbuild')&&fs.existsSync(p+'/three'))
const {buildSync}=createRequire(import.meta.url)(moduleDir+'/esbuild')
const bundle=(entry,platform)=>buildSync({entryPoints:['工程/'+entry+'.js'],bundle:true,loader:{'.jpg':'dataurl'},nodePaths:[moduleDir],write:false,minify:platform==='browser',platform,target:'es2021',legalComments:'inline'}).outputFiles[0].text
if(!process.argv.includes('--view')){
 fs.mkdirSync('考据/过程截图',{recursive:true})
 const code=bundle('model','node')
 execFileSync(process.execPath,['--max-old-space-size=4096','-'],{input:code,stdio:['pipe','inherit','inherit']})
 const local='E:/Blender/blender-5.2.1-windows-x64/blender.exe'
 const blender=process.env.BLENDER_BIN||(fs.existsSync(local)?local:'blender')
 execFileSync(blender,['-b','--factory-startup','-t','8','--python-exit-code','1','-P','工程/campus_blend.py'],{stdio:'inherit'})
}
if(!process.argv.includes('--model')){
 let html=fs.readFileSync('工程/index.html','utf8')
 const data=gzipSync(fs.readFileSync('开化中学.glb'),{level:6}).toString('base64')
 const code=bundle('viewer','browser').replace(/<\/script/gi,'<\\/script')
 const license=fs.readFileSync(moduleDir+'/three/LICENSE','utf8')
 html=html.replace('<!--BUNDLE-->',()=>'<!--\n'+license+'\n--><script id="asset" type="application/octet-stream">'+data+'</script><script>'+code+'</script>')
 fs.writeFileSync('开化中学·四季.html',html)
 console.log('HTML',html.length)
}
