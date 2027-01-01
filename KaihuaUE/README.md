# 开化中学 · UE5 金秋校园

[打开引擎工程](./Kaihua.uproject) · [观看成片](../开化中学·清水湾的风·UE5.mp4) · [自由飞行实机画面](../预览/UE5银杏大道.png) · [银杏大道原图](../预览/UE5/03_银杏大道.png) · [关卡复核清单](./Proofs/Audit.json)

## 进入校园

用 Unreal Engine 5.8.4 打开 Kaihua.uproject，主关卡是 Content/Kaihua/Campus。按 Alt + P 从银杏大道开始，点击画面后用鼠标转向、WASD 移动、E 向上和 Q 向下，Esc 结束编辑器试玩。Windows 独立版要保留 exe 同级的 Engine 和 Kaihua 文件夹，Alt + F4 退出。

自由飞行允许穿过墙体和地面。如果降到地下，按住 E 回到地表。重建关卡时要保留天空球和校园合并网格的 NoCollision 设置，否则覆盖整片场地的碰撞体会在第一次移动时把相机推离大道。

关卡按建筑、材质和实例分组，电影相机集中在 01_Cameras 文件夹。选中相机按 F 可以定位。双击 LS_Kaihua 并锁定到镜头切换轨道，可依次预览南门至食堂西门的 12 段运镜。序列为 25 帧/秒，共 1220 帧。LS_Rushes 包含 12 段各 120 帧的完整镜头，供后期叠化。配乐及地点字幕在合成时加入。

## 模型与光照

几何来自[校园 Blender 工程](../开化中学·校园.blend)。导出时保留完整银杏扇叶、枝条、顶点色、局部遮蔽和花草实例，细分远山树冠。校园北、东、上分别对应 Unreal 的 X、Y、Z 轴，单位为厘米。重复物件使用分层实例化静态网格。项目带已生成的 306 个网格、107077 个放置实例、材质、贴图、相机、关卡与渲染预设。

太阳光、实时天空采集、级联阴影和屏幕空间反射共同照亮校园。积水表面的粗糙度随 Blender 顶点记录的水深变化。屏幕外物体在水面倒影中可能缺失。为适应 8 GB 显存，此版关闭了硬件光追和 Lumen。远山、花木位置和部分建筑仍按现有资料推定。通行碰撞以楼体、地面和主要台阶为主。

## 重新出片

在工程内打开 LS_Rushes，将其添加到电影渲染队列，选 Render1080 预设。输出目录为 Saved/Frames。也可从仓库根目录执行以下 PowerShell 命令，按本机安装位置调整程序路径。参见 [Epic 电影渲染队列命令行说明](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-command-line-rendering-with-move-render-queue-in-unreal-engine)。

```powershell
$editor = 'E:/Epic Games/UE_5.8/Engine/Binaries/Win64/UnrealEditor-Cmd.exe'
$project = (Resolve-Path 'KaihuaUE/Kaihua.uproject').Path
& $editor $project /Game/Kaihua/Campus -game -RenderOffscreen -D3D12 -nosound -unattended -LevelSequence=/Game/Kaihua/LS_Rushes.LS_Rushes -MoviePipelineConfig=/Game/Kaihua/Render1080.Render1080
python -X utf8 工程/finish_film.py --unreal-frames KaihuaUE/Saved/Frames
python -X utf8 KaihuaUE/Scripts/check_movie.py
```

合成环境见[渲染说明](../渲染说明.md)。核验音轨需要 FFmpeg 位于 PATH 或通过 FFMPEG 环境变量指定位置。脚本检查原帧、解码成片、核对章节与音频，另存 12 张无字原图到 Proofs/Originals。

## 从 Blender 重建

直接使用本工程无需重建。如修改模型，建议在空副本中只保留 Config、Scripts 和 Kaihua.uproject，并建立空 Content 目录。从仓库根目录使用后台 Blender 对开化中学·校园.blend 运行 Scripts/export_blender.py。它会写入临时 Bridge 目录，原始 BLEND 保持原样。随后用 UE 的 PythonScript 命令行依次执行 import_meshes.py、setup.py、surfaces.py、level.py、sequence.py、mrq.py、audit.py。导入脚本跳过已有网格，关卡脚本会重建脚本管理的分组。

图纸与推定见[实景核对](../考据/实景核对/)，地图背景 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。天空、树皮、铺地等贴图来自 [Poly Haven，CC0](../工程/textures/来源.md)。
