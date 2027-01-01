# 开化中学 · Godot 金秋版

[打开工程](./source/project.godot)　[操作说明](./play/使用说明.txt)　[查看实机截图](../预览/Godot银杏大道.png)

## 打开与运行

- 在 Godot 4.7.2 导入 [source/project.godot](./source/project.godot) 可编辑和运行工程，所需模型数据及材质已打包在 source 下。
- 本地独立程序使用 Vulkan Mobile 渲染路径。可按 R 关闭局部实时平面反射。没有第三方引擎插件或联网操作。
- 原始数据来自 [Blender 导出的校园 GLB](../开化中学.glb) 和同仓库的 Poly Haven 贴图。地图背景 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。贴图来源与授权见[素材说明](../工程/textures/来源.md)。

## 重新构建

安装有 Python、NumPy、SciPy、Godot 4.7.2 Windows 编辑器及对应模板的本机可在此文件夹下使用 PowerShell 7 运行 `./build.ps1`。该命令会重写 source 中的派生数据和 play 下的同名程序。参数 `-Campus` 选择含 GLB 的原项目根目录，`-Tools` 选择含 godot 和 templates 目录的工具根目录。

`prepare.py` 专用于该项目的 GLB 数据布局。它保留 306 份基础网格的顶点色、朝向和 107,077 个物体变换，按位置与材质组织为 MultiMesh，以便对密集草地分区裁剪。树叶按原有枝梢重新生成带透明裁切的叶簇，材质与光照依据秋天调整。12 段路径来自模型的镜头数据。地面近水区另渲染低分辨率镜像。在高处和远处会关闭镜面视口，保留天空近似反射。

全屏及自由飞行不会改变原有 Blender 工程。自动巡游使用实时镜头，光影、叶片和转场与导出的影片略有不同。
