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

1. 将公司自己的图片/视频/音频放入 `public/assets/` 对应子目录。
2. 在 `src/config/lotteryConfig.ts` 中修改 `LOTTERY_ASSETS`、`INITIAL_PRIZES` 或 `INITIAL_PARTICIPANTS`。
3. 正式彩排前，按键盘 `/` 可清空当前奖项的历史中奖缓存（或修改 `LOTTERY_STORAGE_KEY` 版本号）。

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
- 仅复刻原站当前激活的 `flytype = "1"`（3D 圆柱环幕照片墙），未包含后台配置栏、`flytype = "2/3"` 与商业水印元素。
- 超过 30 人同时揭晓时，中奖卡片会保留可读宽度并自动启用线性往返滚动（鼠标悬停暂停）。
