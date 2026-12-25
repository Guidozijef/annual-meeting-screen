# 年会大屏 3D 环形照片墙抽奖（Vue 3 前端版）

纯前端、无后端的年会大屏照片抽奖项目，基于 Vue 3 + TypeScript + Vite 构建，1:1 复刻 3D 内凹圆柱环幕照片墙（`flytype = "1"`）展示、抽奖滚动加速、滤色光效视频叠加、爆炸揭晓与自适应竖版中奖卡片排版。已彻底去除原站所有商业 Logo、试用版水印、微信二维码及底部隐藏配置栏。

## 技术栈

- **框架**：Vue 3.5（Composition API + `<script setup lang="ts">`）
- **构建工具**：Vite 6 + TypeScript 5.7 + `vue-tsc`
- **3D 与动效**：原生 CSS3D `preserve-3d` + `requestAnimationFrame` 无顿挫变速旋转（待机 60s/圈 ↔ 抽奖 10s/圈）+ 全屏 MP4 `mix-blend-mode: screen` 滤色视频叠层
- **持久化**：浏览器 `localStorage`（纯前端记录中奖结果，刷新不丢失，无需后台接口）

## 安装与运行

```bash
# 安装依赖
pnpm install

# 启动本地开发服务
pnpm run dev

# 类型检查
pnpm run typecheck

# 生产构建（输出到 dist/）
pnpm run build

# 预览生产构建产物
pnpm run preview
```

## 环境变量

本项目为纯前端离线应用，无需任何环境变量或后端 API 地址。

## 目录结构

```text
annual-meeting-screen/
├── public/assets/
│   ├── images/        # 舞台背景、横幅、底框、按钮、相框、光环、光爆图、中奖框、礼盒图
│   ├── videos/        # 开始光效视频 fx-start.mp4、揭晓爆炸视频 fx-reveal.mp4
│   ├── audios/        # BGM 与抽奖滚动/开奖音效
│   └── avatars/       # 24 张无水印示例员工头像（正式使用前可替换为真实照片）
├── src/
│   ├── assets/main.css              # 全局样式、颜色变量与核心动画关键帧
│   ├── config/lotteryConfig.ts      # 集中配置文件（所有资源路径、奖项、人员与中文备注）
│   ├── types/lottery.ts             # TypeScript 类型定义
│   ├── utils/revealLayout.ts        # 揭晓/中奖名单自适应排版算法
│   ├── composables/
│   │   ├── useLottery.ts            # 抽奖状态机与 localStorage 持久化
│   │   ├── useLotteryAudio.ts       # 三路音频调度与自动播放解锁
│   │   ├── useAutoScroll.ts         # 超长中奖名单往返滚动
│   │   ├── useKeyboardShortcuts.ts  # 快捷键绑定
│   │   └── useViewportScale.ts      # 基于 height=800 的等比大屏缩放
│   ├── components/
│   │   ├── LotteryScreen.vue        # 主编排舞台容器
│   │   ├── PhotoWall3D.vue          # 6 层 × 50 卡 3D 圆柱环幕墙
│   │   ├── LotteryHeader.vue        # 顶部奖项与奖品横幅
│   │   ├── AwardStage.vue           # 中央光环、光爆图与奖品礼盒
│   │   ├── LotteryControlBar.vue    # 舞台底框（切换奖项/抽取人数/开始/列表入口）
│   │   ├── WinnerOverlay.vue        # 揭晓与中奖名单弹层（悬停删除 + 右上角关闭）
│   │   ├── EffectVideoLayer.vue     # 全屏视频特效叠层
│   │   ├── ConfirmModal.vue         # 二次确认弹窗
│   │   └── ToastMessage.vue         # 居中轻量提示
│   ├── App.vue
│   └── main.ts
└── index.html
```

## 自定义素材与人员

所有图片、视频、音频、奖项与参与者列表均集中在 [`src/config/lotteryConfig.ts`](src/config/lotteryConfig.ts)，每一项均附带中文用途与尺寸建议备注。替换步骤：

1. 将公司自己的图片/视频/音频放入 `public/assets/` 对应子目录（资源路径使用相对 `public/` 的 `'./assets/...'` 写法，兼容任意子路径部署）。
2. 在 `src/config/lotteryConfig.ts` 中修改 `LOTTERY_ASSETS`、`LOTTERY_WALL_CONFIG`、`INITIAL_PRIZES` 或 `INITIAL_PARTICIPANTS`。
3. 正式彩排前，按键盘 `/` 可清空当前奖项的历史中奖缓存（或修改 `LOTTERY_STORAGE_KEY` 版本号）。

## 参数配置说明

配置文件路径：[`src/config/lotteryConfig.ts`](src/config/lotteryConfig.ts)（类型定义见 [`src/types/lottery.ts`](src/types/lottery.ts)）。

### 1. 持久化键名 `LOTTERY_STORAGE_KEY`

| 配置项 | 类型 | 当前默认值 | 说明 |
| --- | --- | --- | --- |
| `LOTTERY_STORAGE_KEY` | `string` | `'annual-meeting-photo-lottery-v1'` | `localStorage` 存储中奖记录的键名；修改版本号即可整体重置历史缓存。 |

### 2. 静态视觉与音视频素材 `LOTTERY_ASSETS`

| 字段名 | 类型 | 默认值 | 建议尺寸 / 格式 | 说明 |
| --- | --- | --- | --- | --- |
| `stageBg` | `string` | `'./assets/images/stage-bg.png'` | `1920 × 1080` JPG/PNG | 全屏最底层舞台背景图。 |
| `topBanner` | `string` | `'./assets/images/top-banner.png'` | `1034 × 76` 透明底 PNG | 顶部奖项名称后方的横幅边框图。 |
| `bottomFrame` | `string` | `'./assets/images/bottom-frame.png'` | `1056 × 116` 透明底 PNG | 底部控制区光波装饰底框图。 |
| `startButtonBg` | `string` | `'./assets/images/btn-start.png'` | `153 × 45` 透明底 PNG | 底部中央主操作按钮（开始 / 停止 / 关闭）底图。 |
| `photoFrame` | `string` | `'./assets/images/photo-frame.png'` | `160 × 160` 透明底 PNG | 3D 环幕单张照片外框底图（内部 `padding` 为 `14px`）。 |
| `prizeAura` | `string` | `'./assets/images/prize-aura.png'` | `500 × 500` 透明底 PNG | 待机态环绕中央奖品礼盒的发光圆环图。 |
| `prizeBurst` | `string` | `'./assets/images/prize-burst.png'` | `500 × 500` 透明底 PNG | 抽奖滚动阶段叠加在礼盒后的光爆背图。 |
| `winnerCardFrame` | `string` | `'./assets/images/winner-card-frame.png'` | `152 × 224` 透明底 PNG | 中奖揭晓 / 中奖列表竖版卡片金角边框图。 |
| `defaultPrizeImage` | `string` | `'./assets/images/prize-gift-alt.png'` | `250 × 250 ~ 500 × 500` 透明底 PNG | 默认礼盒图；当奖项的 `prizeImage` 留空时自动回退使用。 |
| `emptyStateImage` | `string` | `'./assets/images/empty-state.png'` | PNG | `INITIAL_PRIZES` 为空数组时显示的占位插画。 |
| `startFxVideo` | `string` | `'./assets/videos/fx-start.mp4'` | MP4（H.264，静音，**纯黑背景**） | 开始抽奖全屏滤色光效视频（`mix-blend-mode: screen`）；置为 `''` 自动跳过。 |
| `revealFxVideo` | `string` | `'./assets/videos/fx-reveal.mp4'` | MP4（H.264，静音，**纯黑背景**） | 停止揭晓全屏爆炸光效视频（`scale(2)` 放大 + `screen` 混合）；置为 `''` 自动跳过。 |
| `bgmAudio` | `string` | `'./assets/audios/bgm.mp3'` | MP3 | 待机循环背景音乐（开始抽奖时暂停，关闭揭晓 1 秒后恢复）；置为 `''` 关闭。 |
| `rollingAudio` | `string` | `'./assets/audios/sfx-rolling.mp3'` | MP3 | 抽奖高速滚动期间循环音效；置为 `''` 关闭。 |
| `revealAudio` | `string` | `'./assets/audios/sfx-reveal.mp3'` | MP3 | 停止抽奖揭晓瞬间播放的开奖音效；置为 `''` 关闭。 |

### 3. 照片墙、动效与抽奖规则 `LOTTERY_WALL_CONFIG`

| 字段名 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rows` | `number` | `6` | 3D 圆柱环幕垂直层数。 |
| `cardsPerRow` | `number` | `50` | 每层环绕的卡片数量（默认 `6 × 50 = 300` 张）。 |
| `radius` | `number` | `1600` | 圆柱半径（`px`，基于设计高度 `800px` 坐标系）。 |
| `rowSpacing` | `number` | `200` | 环幕层与层之间的垂直间距（`px`）。 |
| `idleSpinDurationMs` | `number` | `60_000` | 待机态照片墙旋转一圈时长（毫秒）。 |
| `fastSpinDurationMs` | `number` | `10_000` | 抽奖高速滚动时旋转一圈时长（毫秒，默认 6 倍速）。 |
| `stopUnlockDelayMs` | `number` | `3_000` | 开始抽奖后允许点击“停止”并显示呼吸提示的等待时长（毫秒）。 |
| `enableAutoScroll` | `boolean` | `true` | 中奖卡片超出容器高度时，是否启用自动线性往返滚动。 |
| `autoScrollSpeedPxPerSec` | `number` | `50` | 自动往返滚动速度（`px/s`）。 |
| `autoScrollDelayMs` | `number` | `2_000` | 揭晓后延迟多久启动自动滚动（毫秒）。 |
| `allowRepeatWinner` | `boolean` | `false` | 是否允许同一 `id` 在跨轮/跨奖项间重复中奖（`false` = 全局去重；同一轮内始终不放回抽样）。 |
| `baseNameFontSize` | `number` | `18` | 中奖者姓名基准字号（`px`，按标准卡宽 `152px` 温和缩放，最小 `12px`）。 |

### 4. 奖项列表 `INITIAL_PRIZES`（`PrizeConfig[]`）

| 字段名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | 是 | 奖项唯一标识（用作 `localStorage` 索引；修改后旧中奖缓存自动隔离）。 |
| `awardName` | `string` | 是 | 奖项标题（如 `三等奖`、`特等奖`），展示在顶部横幅与底部选择器。 |
| `prizeName` | `string` | 是 | 奖品名称（如 `幸运惊喜礼盒`），展示在顶部副标题与图片 `alt`。 |
| `prizeImage` | `string` | 是 | 奖品展示图路径（建议 `500 × 500` 透明底 PNG）；留空 `''` 时回退到 `LOTTERY_ASSETS.defaultPrizeImage`。 |
| `totalCount` | `number` | 是 | 该奖项总名额数量（同时作为单次抽取人数上限）。 |
| `defaultDrawCount` | `number` | 是 | 切换到该奖项时预设的默认单次抽取人数（自动钳制在 `1 ~ totalCount`）。 |

### 5. 参与人员列表 `INITIAL_PARTICIPANTS`（`Participant[]`）

| 字段名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | 是 | 参与者唯一 ID；**请确保每人一条记录且 `id` 全局唯一**，去重与公平抽样均以此为准。 |
| `name` | `string` | 是 | 展示姓名 / 昵称。 |
| `subtitle` | `string` | 否 | 可选副标题（如部门或工号）；留空则仅显示单行姓名。 |
| `photoUrl` | `string` | 是 | 员工照片路径（推荐 1:1 正方形 JPG/PNG/WebP，容器内 `object-fit: cover` 自动裁剪）。 |

> 提示：3D 环幕默认共有 `rows × cardsPerRow = 300` 个卡槽，人数少于 300 时仅在视觉上循环平铺展示；实际随机抽样只基于 `INITIAL_PARTICIPANTS` 过滤后的候选名单，不受平铺次数影响。

## 快捷键说明

| 按键 | 功能 |
|---|---|
| `Space` | 开始抽奖 / 停止抽奖 / 关闭揭晓页 |
| `←` / `→` | 切换上一项 / 下一项奖品（仅待机态） |
| `↑` / `↓` | 增加 / 减少一次抽取人数（仅待机态） |
| `Shift` | 打开 / 关闭当前奖项中奖列表 |
| `/` | 清空当前奖项中奖名单（带二次确认） |
| `Esc` | 关闭当前弹层或确认框 |

## 已知说明

- 受浏览器自动播放策略限制，背景音乐将在页面首次点击或按键操作后自动解锁播放。
- 超过 30 人同时揭晓时，中奖卡片会保留可读宽度并自动启用线性往返滚动（鼠标悬停暂停）。
