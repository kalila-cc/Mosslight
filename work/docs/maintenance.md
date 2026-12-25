# 迭代说明

动手前先看[开发自检清单](development-checklist.md)。修完问题后，把可复用的检查方法补回对应条目。

遇到具体问题，先查[按现象复测](#按现象复测)。以下命令均从含 `package.json` 的目录运行。单独跑 `tests/e2e/` 里的调试版用例前，先执行 `npm run build:dev`。

## 从改动定位文件

| 想改什么 | 先看哪里 | 推荐验证 |
| --- | --- | --- |
| 居民作息、相遇记忆、寻路 | `src/simulation/life.js` | `npm test`、`npm run test:stress` |
| 地图、互动点、实体占地 | `src/simulation/data.js`、`east.js`、`coast.js`、`footprints.js` | `npm test`、`npm run test:visual` |
| 三地布局、车船班次与换乘 | `src/regions/` 的 `geography.js`、`network.js`、`timetable.js`、`fairway.js`、`track.js` | `tests/unit/regions.test.cjs`、`tests/e2e/regions-test.cjs` |
| 贝壳湾海水、栈桥、船与沙滩 | `src/scenery/strand.js`、`surf.js`、`shoreLife.js`、`gull.js`、`seaBreeze.js`、`jetty.js`、`strandProps.js`、`shoreline.js` | `node --test tests/unit/beach.test.cjs`、`npm run media:bay` |
| 四季、季节盘、回家入睡 | `src/simulation/seasons.js`、`life.js`、`src/ui/season.jsx`、`src/render/bedroom.js` | `tests/unit/seasons.test.cjs`、`tests/e2e/season-test.cjs` |
| 天气、晨昏、农作物 | `src/simulation/weather.js`、`farm.js`，以及 `src/game.js` | `npm test`、`npm run test:ui` |
| 人物步态、穿戴与持物 | `src/actors/` 的 `person.js`、`residentRig.js`、`residentHead.js`、`residentHats.js`、`residentUniform.js` | `tests/visual/motion-test.cjs`、`tests/visual/art-test.cjs` |
| 动物外观、坐姿、步态、牧场动物 | `src/actors/` 的 `cast.js`、`animalRig.js`、`animalHead.js`、`animalFur.js`、`animalTail.js`、`paws.js`、`duckRig.js`、`dream.js`、`motion.js`、`pasture.js` | `npm run test:visual` |
| 座位、起身、秋千握绳 | `src/simulation/life.js`、`src/regions/art/rest.js`、`furniture.js`、`src/actors/sitting.js` | `tests/unit/seating.test.cjs`、`tests/e2e/seating-test.cjs` |
| 花草树木、风车、建筑 | `src/scenery/` 各画稿和 `scenery.js` 的绘制与缓存 | `npm run test:visual` |
| 风吹动的物件、挂绳与铃声 | `src/scenery/breeze.js`、`ornaments.js`、`src/regions/art/hanging.js`、`src/regions/bells.js`、`src/audio/landscape.js` | `node --test tests/unit/breeze.test.cjs`、`node tests/visual/breeze.cjs` |
| 镜头、光照、遮挡、对话 | `src/render/` 的 `camera.js`、`world.js`、`depth.js`、`season.js`、`social.js` | `npm run test:visual`、`npm run test:ui` |
| 拖动中断、望远镜与视野切换 | `host/Desktop.cs`、`src/ui/pan.js`、`src/ui/telescope.jsx`、`src/regions/telescope.js` | `tests/e2e/pan-test.cjs`、`tests/e2e/telescope-test.cjs` |
| 时钟、地图、桌面互动菜单和角落状态栏 | `src/ui/`、`src/game.js` | `npm run test:ui` |
| 托盘、壁纸层、桌面输入和存档 | `host/Host.cs`、`host/Desktop.cs` | `npm run test:host` |

## 按现象复测

先固定触发条件。测邀约时，分别让阿葵处于空闲和浇水状态。测调时先让萤火虫出现，在测试中暂停时钟，避免下一秒的自动刷新掩盖切换当帧的问题。只测拖动时，等滚轮缩放停稳，连续两帧的实际倍率一致后再记起点。故意在缩放中打断拖动时，比较画面中心的地图坐标，别把缩放带来的像素偏移算成平移。

用程序测脚底滑动、握点间距和结算次数，用实际画面或点击结果交叉验证。直接复用绘图公式算预期值会漏掉公式本身的错误。原速看节奏，转身、受力和换层时再看相邻帧。记录结果时分清程序采样和人工复看。下表的脚本覆盖可量化的部分。

| 现象 | 怎样复现和判断 | 相关测试 |
| --- | --- | --- |
| 握点正确，手臂还是别扭 | 让阿浪上秋千，看肩线是否突起、袖口条纹是否滑到胸前、前臂是否向手腕收窄。摆到两端时看握绳处，再换长发居民确认手掌仍可见。 | [握点](../tests/unit/seating.test.cjs) · [成图](../tests/visual/region-sightlines.cjs) |
| 只在转身时闪一下 | 固定步态，向两个方向转过正面和背面。对比换层前后相邻帧的帽檐、发髻、肩线和动物花色。鸟类另试落枝、积雪时起飞和转身时受惊。 | [轮廓](../tests/visual/art-test.cjs) · [栖鸟](../tests/unit/birds.test.cjs) |
| 脚能走通，头或道具穿过物件 | 让戴高帽的居民斜穿猫头鹰栖息的树下，再让阿浪从木桩后绕到栈桥入口。检查脚下绕行、头顶净空和前后遮挡。到工具架取壶时看手和壶嘴是否被灯挡住。 | [路线](../tests/unit/regions.test.cjs) · [码头](../tests/unit/piers.test.cjs) · [视线](../tests/visual/region-sightlines.cjs) |
| 角色看得见却点不到 | 在车站前后两侧分别点人。车身挡住的部分点不到，蒸汽和灯光不挡点击。火车开走后，原位置要恢复可点。 | [车站遮挡与点选](../tests/visual/occlusion-test.cjs) |
| 船已到，乘客或镜头突然跳位 | 两岸各试一次双人交接。靠岸倒计时归零，等船人让路，下完再上，坐稳才收板。用戴高帽的居民和长尾动物，复看收伞、转身、起坐时的脚步、明暗、点击位置和全景机位。 | [上下船](../tests/unit/piers.test.cjs) · [取景](../tests/unit/camera.test.cjs) · [往返](../tests/e2e/regions-test.cjs) |
| 读档后角色出现在两地或住错房子 | 让阿浪在岛上待到归家时间，停航时存档，复航后看他回到小镇再步行到家。换乘和途中读档后按 ID 检查，每位乘客在三地合计只出现一次。 | [归家与换乘](../tests/unit/regions.test.cjs) · [跨季压力测试](../tests/stress/journeys.cjs) |
| 长椅看着空，有时却坐不了 | 晴天让两人分别预约牧场长椅的左右两个位置，趁人还在路上点击牧场。应提示满座，姜饼保留原计划。取消一侧预约，再点同一位置，应只占刚释放的那一侧。 | [桌面点击](../tests/e2e/east-test.cjs) · [座位分配](../tests/unit/seating.test.cjs) |
| 取消后还占位，读档后重复执行 | 取壶时下雨，检查壶是否归位。坐上秋千前取消，试下一位能否使用。两人泡汤时存档，挪动池边再读档，核对各自的台阶和衣篮。第三人留在岸上，普通呼唤落在干地。 | [浇水](../tests/unit/farm.test.cjs) · [座位](../tests/unit/seating.test.cjs) · [温泉](../tests/unit/regions.test.cjs) |
| 昼夜切换后旧效果残留 | 夏夜有萤火虫时预览白天，在事件结束前取消，原来的萤火虫应继续飞。再确认切到白天，萤火虫立即消失，手记不重复，下次来访时间不变。 | [事件](../tests/unit/surprises.test.cjs) · [调时](../tests/e2e/clock-test.cjs) |
| 地图连点误跳或镜头反复缩放 | 分别双击地名和陆地，只切换观察地点。双击海面或在河两侧各点一次，都不跳图。窄窗展开船票后地名不移位。同屏换人，检查全程倍率。 | [地图](../tests/e2e/world-map-clicks.cjs) · [跟随](../tests/e2e/follow-camera.cjs) |
| 望远镜提前打开或拖动回正 | 只有跟随中的居民站稳并凑近才自动开镜。中途换人或读档不应误开，退出后可再点，圆外要纯黑。放大后拖进任务栏，移回松手再反向拖。中断时机位和倍率不变，松手不误点。 | [桌面消息](../tests/host/input-test.ps1) · [地图拖动](../tests/e2e/pan-test.cjs) · [望远镜](../tests/e2e/telescope-test.cjs) |
| 音乐未经同意就下载或中断后要重下 | 用开着音乐的旧存档启动，打开面板再取消，确认没有音乐请求。下载一首后暂停并重启，继续时跳过已下好的曲目。断网后切换时段，再移除配乐，核对游戏进度。 | [下载与恢复](../tests/e2e/music-download.cjs) · [播放与切歌](../tests/e2e/music-test.cjs) |

## 三地与旅行

- `src/regions/geography.js` 定义区域 ID、码头和车站、当地天气和海岸边界。`town.js`、`isle.js`、`valley.js` 定义居民、地标与碰撞。`art/` 负责相应地貌、建筑、动植物和水面动画。增加可交互物件时，一并检查落脚点、前景遮挡、当地地图和世界地图。
- `network.js` 让三地各自模拟，使用同一份居民位置表、手记和时钟。保存时小镇沿用顶层的 `life` 和 `garden`，另两地及旅程、外出记录、区域主角保存在 `world`。居民只能属于一个地区。恢复途中存档时要核对同行者也只出现一次。
- 座位按地点和左右位置分配。行走时用 `goal.slot` 预约，落座后由 `actor.seat` 持有。两处都要查，单看截图无法判断还有没有空位。寻路用椅前的落脚点，镜头、点选和身体都用 `sittingPose` 投影到座面的位置。改动新座位时，记得让交互点和图形使用相同的 `point`。
- 给物件加动态时，在静态画稿里用 `hang(x,y,[左,上,右,下],draw,back)` 标挂点。范围相对挂点，留足摆幅和描边，`back` 表示在主体后方。绘制、遮挡、点选会重复调用 `draw`，在绘制前算好当帧姿态，避免每次绘制都推进动作或抽随机数。
- 两岸栈桥共用 `src/simulation/piers.js` 的投影和桩位。`footprints.js` 处理通行，前后绳栏独立参与遮挡。移动桩位后运行 `node --test tests/unit/piers.test.cjs` 和 `node tests/visual/region-sightlines.cjs`。
- 山谷木桥的桥板、立柱及两岸的通行边界共用 `bridgePoint`。篝火的火焰和木柴由同一张图绘制，火光单独参与夜间照明。遮挡与季节检查见 `tests/visual/region-sightlines.cjs`。
- 居民的 `home` 始终指向 `native` 地区的自家门口。`life.js` 在作息时间结束活动，外地居民通过 `onHomeTrip` 申请正常班次，`homeward` 返程在雷雨停航时保留排队位置。回到本地后继续步行，只有到达自家门口才能睡觉。
- 菜园由 `life.js` 的 `orders` 统一安排浇水和采收，用 `plot` 和 `sown` 核对同一批菜。`a.watering` 记录取壶、携带、倾倒和归还进度。`actors/watering.js` 与 `render/watering.js` 共用提手坐标。调整工具架或田边站位时，运行 `node --test tests/unit/farm.test.cjs` 与 `node tests/visual/motion-test.cjs`，确认取放、落水点与中途读档。
- `timetable.js` 按真实经过的时间计算班次。渡船的 `eta` 表示距到港的秒数，停泊期间为零。两岸和世界地图共用 `network.service`，实际靠岸时间决定下一班的起点。`fairway.js` 中的 `passageFraction` 与 `passageSpeed` 分别给出归一化的航程和速度，世界地图和港口使用同一条曲线。手动调时会影响光照、作息和潮位，车船行程仍按真实时间推进。航行、换乘和取消由 `network.js` 统一处理。`daily.js` 和 `stories.js` 处理各地活动与相遇。
- `fairway.js` 按真实站位计算上下船用时、转身和落座，`actors/ferryRider.js` 用沿途距离驱动脚步。`scenery/jetty.js` 绘制翻板和舱内乘客，走动中的乘客由 `render/world.js` 与岸上居民一起按脚下位置排序。`life.js` 的 `clearGangway` 让返程乘客走到两侧。调整泊位后复测双向交接和中途读档，运行 `node --test tests/unit/piers.test.cjs tests/unit/regions.test.cjs tests/unit/camera.test.cjs`。
- 三地的道路中心线收在 `src/scenery/roads.js`，由 `trails.js` 绘制路面、收窄的路尾与门前铺石。调整地标后用 `node --test tests/unit/roads.test.cjs` 检查通行净空，也要在游戏里检查画面遮挡。潮位切换时同时更新绘制与行走范围。
- `src/actors/hermit.js` 按寄居蟹的朝向投影身体和步足。`src/regions/art/turtle.js` 根据海龟的路线计算鳍脚着地、划沙与回收。用 `node --test tests/unit/shore-motion.test.cjs` 检查转身和落脚。
- `src/ui/journeys.jsx` 展示世界地图、选票与途中场景。`src/media/world-map/` 是独立预览和游戏共用的地图画稿。`src/ui/mapPainting.js` 负责世界地图点选、地图和旅行绘制，`src/ui/atlas.jsx` 负责本地地图。`src/audio/landscape.js` 的环境声跟随镜头与音乐开关。
- `src/regions/telescope.js` 定义目镜、调焦柄和两种站位。`life.js` 处理前往、站稳与离开，`residentRig.js` 处理前倾和握持，`src/ui/telescope.jsx` 负责视野与操作。`telescopeScene.js` 绘制天空、天气和镜片，`telescopeLand.js` 绘制两处远景。调试版建好后可分别跑 `node tests/e2e/telescope-test.cjs` 和 `node tests/e2e/world-map-clicks.cjs` 验证两套输入。
- 单测可用 `node --test tests/unit/regions.test.cjs`。用 `npm run test:stress` 检验多次跨区、天气、潮位、读档和夜宿，用 `npm run test:ui` 验证桌面及窗口操作。视觉测试包括交互位置遮挡扫描和曲线采样误差。全部使用隔离存档。
- `npm run media:map -- --check` 检查独立地图。`npm run media:regions -- --stills` 用游戏渲染器导出场景图，去掉 `-- --stills` 同时输出带音乐的游览视频。预览脚本安排时间、天气、机位和指定居民的互动，不改个人进度。

## 行为约定

- `src/ui/index.html` 依次加载 `life.js`、`weather.js` 和打包后的 `town.js`。`weather.js` 从 `src/simulation/` 复制。`life.js` 同时供页面和无界面模拟使用，构建时会附上静态障碍物之间的通行数据。
- 移动地标时保留居民和互动点 ID，按新布局复核旧坐标与目标。用同一套局部坐标计算站位、碰撞和可见轮廓。`footprints.js` 判断能否通过，`depth.js` 判断像素遮挡和能否点到。挪动、转向或换季后检查旧遮罩已失效。
- 季节设置只保存 `settings.season`（auto 或四个英文季节值）。`seasonPreview` 只控制画面。地面、精灵与深度遮罩使用同一个生效季节。坐标沿用天气服务，不发送额外请求。
- `scripts/routes.cjs` 构建时读取三地布局和潮汐岛各档水位，调用正式寻路代码，按两种通行宽度记录能直达的障碍物拐角。只有边界与障碍物列表完全相符时才使用预计算结果。起终点、临时避让和具体路线仍在运行时求解。修改地图后重新构建即可，运行 `node --test tests/unit/routes.test.cjs` 可逐边核对。
- 面板上的持续动画使用 `m.whileVisible(start)`，由 `start` 返回停止动画的函数。桌面被遮挡或页面隐藏时暂停绘制，恢复可见时重新启动。主循环在后台仍按秒更新世界，自动存档和真实时间不依赖帧数。
- 小镇住宅在 `data.js` 注册。潮汐岛和雾松山谷的住宅分别在 `isle.js` 和 `valley.js` 注册。居民用 `home` 门前点寻路，睡着后只在建筑图层绘制。改门口位置或碰撞时检查全员归家、清晨起床和读档恢复。
- `src/render/mist.js` 用地图坐标生成飘移的雾层。近地雾按固定深度排序，薄雾在角色之前绘制，卧室区域沿用窗框遮罩。运行 `node tests/visual/mist-test.cjs` 检查移动、边缘、角色颜色和晴天恢复。
- 桌面互动展开时复用窗口的天气、主角和设置面板。Windows 将点击、拖动和滚轮转成 CSS 坐标。桌面没有键盘焦点，城市与坐标输入通过 `mode` 消息回窗口继续。构建后运行 `node tests/e2e/desktop-weather.cjs` 检查消息路径。
- 区分预览、游戏显示时间和真实时间。预览只改变画面，取消不改存档。确认后由 `src/game.js` 的 `refreshSky` 更新当地环境、已触发的事件和音乐时段。手动调时只在本次运行有效。天气刷新和事件持续时间用真实时间，农田按本地日期生长，离线跨日也能补算。
- 展开互动菜单，游戏接管桌面空白处的拖动和滚轮。收起后系统恢复框选和滚轮。`host/Desktop.cs` 发送 `cancel` 表示拖动结束且不能补发点击。`src/ui/pan.js` 和 `telescope.jsx` 保留最后有效视野。望远镜拖动中按右键主动撤销（`revert`），才回到这次按下时的视野。时间和季节盘中断时恢复本次拖动前的预览值。
- 《苔灯日和》（Mosslight Days）的工程名为 `Mosslight`。「苔灯小镇」是第一张地图的名称。明信片保存在「图片／苔灯日和」。
- 桌面版在 `%LOCALAPPDATA%\Mosslight` 读写 `state.json` 和 `state.bak.json`。浏览器使用 `mosslight.play.1` 保存进度。
- 宿主测试在隔离目录里验证保存、异常恢复、桌面消息与离屏绘制。回归测试不要写入个人存档。

## 性能复测

- 用同一台机器和同一份隔离存档比较。记录窗口尺寸、画布像素数、系统缩放、音乐和帧率档位。桌面最高 30 帧，窗口最高 45 帧，画布约 380 万像素封顶。以 `npm run test:production` 检查发布包能否在四种窗口尺寸绘制。
- 日常跟随用 0.8 倍，全景用 0.4 倍。三地各测一次跟随、全景和拖动，再用 0.57 倍固定镜头分别测晴天、晴夜、下雨、雨夜、下雪和有雾。预热 3 秒后记录 10 至 15 秒，分别统计相邻画面的时间间隔和主循环耗时。绘制频率不等同于显示器的实际呈现帧率。
- 另记首次拉远、重复拉远、全景换季和调时跨潮位的峰值。换季时检查 `src/scenery/ground.js`、`src/regions/art/terrain.js` 和 `src/scenery/scenery.js` 的图块与物件重绘。先分清哪些时间花在生成图像上，再看稳定帧里的角色绘制与遮挡。
- 按小镇、潮汐岛、雾松山谷的顺序多次查看全景，每轮在同一地区取样。分开记录进程工作集、专用显存与图像缓存估算。`src/render/depth.js` 给点击判定保留每像素一位，绘制时另用半透明遮罩。完全遮住桌面后，验证地图、时钟和动物小像停画，恢复可见时再检查动画是否只启动一次。

## 测试与打包

1. 先跑对应测试。画面和浏览器用例在 `scripts/test.cjs` 注册，Windows 宿主测试在 `tests/host/run.ps1` 注册。测试图片和日志在 `artifacts/tests/`。
2. 升版时用 `npm version minor --no-git-tag-version` 或 `npm version patch --no-git-tag-version` 同步 `package.json` 和锁文件。应用版本与存档格式分开管理。
3. 发布前执行 `npm run verify` 和 `npm run test:production`。宿主的[版本测试](../tests/host/version-test.ps1)会核对文件版本、内嵌的 Windows 应用清单、游玩指南和网页资源版本。默认跳过联网探测，修改天气接口后另跑 `npm run test:online`。
4. 用 `git status --short --untracked-files=all` 确认新模块、素材和测试都已加入。源码和素材由 Git 管理，`dist/`、`artifacts/`、仓库根目录的 `outputs/` 和 ZIP 保持本地。日常运行只需 `npm run build:windows`，本地试打包用 `npm run package`。添加运行文件时同步更新 `scripts/package.ps1` 的清单。
5. 如需更新本机使用的 `outputs/Mosslight/`，先保存退出，再替换为 `dist/Mosslight/` 内的运行文件。重启后检查原模式、跟随对象和下一次自动存档。

### GitHub 发布

- 把面向玩家的更新说明放在 `work/docs/releases/vX.Y.Z.md`，与代码一起提交并推送到 `master`，可参考 [2.1.1 的说明](releases/v2.1.1.md)。缺少对应文件时由 GitHub 生成说明。
- 在 Actions 的 **Windows release** 页面手动运行可以只验证构建。确认待发布提交后，执行 `git tag vX.Y.Z` 和 `git push origin refs/tags/vX.Y.Z`，把示例中的 `X.Y.Z` 换成 `package.json` 的实际版本。普通分支推送和手动运行都不会发布。
- [工作流](../../.github/workflows/release.yml) 先在 Windows 上核对版本，检查程序、清单、存档和桌面输入。逐文件比对解压内容后，直接用解压的页面测试音乐下载与画面，运行离线单测。依赖桌面和 WebView2 的原生截图测试留在本地的 `npm run verify` 中。
- 只有测试通过的标签会进入发布步骤。它会再次检查 ZIP 的 SHA-256 和标签指向的提交，上传 `Mosslight-Windows-x64.zip`。GitHub 自动提供源码压缩包。发布后从 [下载入口](https://github.com/kalila-cc/Mosslight/releases/latest/download/Mosslight-Windows-x64.zip) 核对校验值，再解压启动。

## 音乐与试听

- `src/audio/player.js` 从当前小镇的季节与显示时间选择编曲，用日出日落计算时段。清晨和白天共用 day，切换这两个时段时保留同一个播放实例。极地或天文数据无效时按当地 5、10、17、20 点切换。设置保存 `music` 和 `musicLast`，0 表示关闭。旧存档里的音量只影响播放，不能触发下载。桌面工具栏和窗口设置共用同一播放器。
- `src/audio/music/` 保留 12 首原始音轨，供构建、回归和试听使用。Windows 包不复制音轨。`scripts/music-catalog.cjs` 根据原曲生成大小和 SHA-256 清单。更新配乐时，先保证指定的远程提交包含同一批音轨，再改清单里的提交号。确认实际下载与校验都成功后再发布。
- `src/ui/music.jsx` 提供下载、暂停、继续和移除操作。`src/audio/library.js` 只在玩家确认后整套下载，先请求项目的 GitHub Raw 地址，失败后尝试同一提交的 GitHub API。每首校验通过后单独写入 WebView2 的 IndexedDB（`mosslight-music`）。播放时只读本机，损坏后由玩家点击修复，不把歌曲或下载授权写入存档。
- 先执行 `npm run build:dev`，再分别跑 `node tests/e2e/music-download.cjs` 和 `node tests/e2e/music-test.cjs`，两个测试都用本地原曲模拟网络响应。
- 运行 `npm run media:music` 生成 `artifacts/media/music.html`，直接双击即可试听。这个页面相对引用工程音轨，保留目录结构。
- 三份基础乐谱在 `scripts/music/day.py`（春日）、`evening.py`（秋暮）和 `night.py`（夏夜）。前两首第 0 小节是弱起，夜曲从第 1 小节开始。`score.py` 负责另外九版的节奏、配器和声部变化，`room.py` 和 `instruments.py` 负责采样演奏和混响。曲目与单音库的署名在 `src/audio/CREDITS.txt`，构建时一并写入游戏的 `app/ThirdParty.txt`。
- 只有重新编曲才需要 Python 3.11、NumPy、SciPy 和带 libopus、libmp3lame 的 FFmpeg。可将环境变量 `FFMPEG` 指向可执行文件。首次运行 `python -B scripts/music/render.py --fetch`，根据 `samples.txt` 从固定版本的公开乐器库下载缺少的单音，校验 SHA-256 后缓存到 `.cache/bridge-instruments/`，再渲染 12 首。已有缓存时，离线运行 `python -B scripts/music/render.py`。可传 `winter-night` 等曲目名单独渲染，`--jobs 2` 控制并发数。
- 游戏音轨按乐句折回末尾余响。保留完整结尾的 320 kbps MP3 写入 `artifacts/music/seasons/`。12 首齐备时，`npm run media:music` 会另生成 `artifacts/music/四季小镇.html`。按 1–4 切季节对听，点曲名从头播放。

## 美术预览

运行 `npm run media:animals` 可以生成离线的 `animals.html`，逐只查看走路、转身、坐姿、进食和睡眠。走路时打开骨架，拖动方向滑杆可以检查近侧和远侧的关节。变更步幅或身形后，运行 `npm run test:visual` 检查支撑脚、脚踝接缝和姜饼坐姿。

`npm run media:gulls` 录制海鸥离岸、渐隐和降落的原速片段。`npm run media:lang` 录制阿浪与糯米的传球和海边日常，使用独立场景和固定随机种子。`npm run media:residents` 生成 `residents.html`，可逐帧检查三地 16 位居民的换装、步态、握伞和转身。`npm run media:animals` 生成 `animals.html`，可以查看 21 只动物的动作。`npm run media:study` 生成分镜、图标、四格图和晚安小画。`npm run media:east` 生成菜园、牧场、昼夜全景和七天生长动图。`npm run media:folio`、`npm run media:reel` 分别生成四格动图和视频。素材统一写入 `artifacts/media/`。需要更换程序图标时，选定成品后更新 `host/app.ico` 并重新构建。

动图和视频使用 FFmpeg，可将环境变量 `FFMPEG` 设为本机可执行文件的绝对路径，也可以用 `python -m pip install --target .cache/fflib imageio-ffmpeg` 安装。游戏本身不依赖 FFmpeg。
