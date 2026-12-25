/**
 * 年会大屏照片抽奖核心类型定义。
 * 所有数据结构与配置集中约束，避免组件间传递隐式字段。
 */

/**
 * 抽奖状态机枚举值（与原站 1/2/3/4 状态语义 1:1 对齐）：
 * - idle (1)：待机展示态（6 环照片墙慢转，中央礼盒常驻）
 * - drawing (2)：抽奖高速滚动中（播 hidebox 视频、顶底滑出、6 倍速旋转）
 * - revealed (3)：本轮揭晓态（播 baozha 视频、显示本轮中奖卡片）
 * - list (4)：查看当前奖项历史中奖名单态
 */
export type LotteryPhase = 'idle' | 'drawing' | 'revealed' | 'list'

/**
 * 图片、视频与音频静态资源配置表结构。
 */
export interface LotteryAssetsConfig {
  /** 舞台主背景图路径 */
  stageBg: string
  /** 顶部奖项标题横幅框图路径 */
  topBanner: string
  /** 舞台底部控制区光波装饰图路径 */
  bottomFrame: string
  /** 主按钮（开始/停止/关闭）底图路径 */
  startButtonBg: string
  /** 3D 照片墙单卡银色相框底图路径 */
  photoFrame: string
  /** 中央奖品金色火焰光环图路径 */
  prizeAura: string
  /** 抽奖进行时中央光爆背图路径 */
  prizeBurst: string
  /** 中奖竖版卡片金角框底图路径 */
  winnerCardFrame: string
  /** 默认奖品占位图路径（奖品未单独配图时回退使用） */
  defaultPrizeImage: string
  /** 无奖项空状态占位图路径 */
  emptyStateImage: string
  /** 开始抽奖全屏叠层光效视频路径 */
  startFxVideo: string
  /** 停止揭晓全屏爆炸光效视频路径 */
  revealFxVideo: string
  /** 待机背景音乐路径（留空则不加载） */
  bgmAudio: string
  /** 抽奖滚动循环音效路径（留空则不加载） */
  rollingAudio: string
  /** 开奖揭晓音效路径（留空则不加载） */
  revealAudio: string
}

/**
 * 奖品/奖项配置项。
 */
export interface PrizeConfig {
  /** 奖项唯一标识（用于本地存储索引，修改后旧缓存会自动隔离） */
  id: string
  /** 奖项标题（如：一等奖、特等奖） */
  awardName: string
  /** 奖品名称（如：定制礼盒、智能手表） */
  prizeName: string
  /** 奖品展示图片路径（建议使用透明底 PNG，建议尺寸 500x500） */
  prizeImage: string
  /** 该奖项总名额数量 */
  totalCount: number
  /** 默认每次抽取人数 */
  defaultDrawCount: number
}

/**
 * 参与抽奖的人员/照片条目。
 */
export interface Participant {
  /** 参与者唯一 ID */
  id: string
  /** 展示姓名/昵称 */
  name: string
  /** 可选副标题（如部门或工号，留空则仅显示单行姓名） */
  subtitle?: string
  /** 照片路径（建议正方形 1:1，组件内自动 object-fit: cover 裁剪） */
  photoUrl: string
}

/**
 * 单条中奖记录（用于揭晓、名单展示与 localStorage 持久化）。
 */
export interface WinnerRecord {
  /** 本条中奖记录唯一 ID（用于单独删除） */
  recordId: string
  /** 所属奖项 ID */
  prizeId: string
  /** 中奖参与者 ID */
  participantId: string
  /** 中奖者姓名快照 */
  name: string
  /** 中奖者副标题快照（部门/工号） */
  subtitle?: string
  /** 中奖者照片路径快照 */
  photoUrl: string
  /** 中奖时间戳（毫秒） */
  wonAt: number
}

/**
 * 3D 圆柱环幕照片墙与动画时序参数配置。
 */
export interface LotteryWallConfig {
  /** 环幕垂直层数（原站固定 6 层） */
  rows: number
  /** 每层环绕的卡片数量（原站固定 50 张，共 300 张） */
  cardsPerRow: number
  /** 圆柱半径（px，基于 height=800 设计坐标） */
  radius: number
  /** 层与层之间的垂直间距（px） */
  rowSpacing: number
  /** 待机态旋转一圈耗时（毫秒，原站 60000ms） */
  idleSpinDurationMs: number
  /** 抽奖高速态旋转一圈耗时（毫秒，原站 10000ms） */
  fastSpinDurationMs: number
  /** 开始抽奖后多久解锁“停止”按钮与底部提示（毫秒，原站 3000ms） */
  stopUnlockDelayMs: number
  /** 揭晓卡片超过容器高度时是否启用自动往返滚动 */
  enableAutoScroll: boolean
  /** 自动往返滚动速度（px/s，原站 50） */
  autoScrollSpeedPxPerSec: number
  /** 揭晓后延迟多久启动自动滚动（毫秒，原站 2000ms） */
  autoScrollDelayMs: number
  /** 同一参与者是否允许在不同奖项间重复中奖（false = 全局去重，与原站演示一致） */
  allowRepeatWinner: boolean
  /** 昵称基准字号（px，基于标准卡宽 152px 自动温和缩放） */
  baseNameFontSize: number
}

/**
 * 揭晓/中奖列表自适应排版计算结果。
 */
export interface RevealLayoutResult {
  /** 是否进入多行网格模式（n > 8 时为 true） */
  isMulti: boolean
  /** 每一行应放置的卡片数量数组（如 [4] 或 [5, 5]） */
  rowSizes: number[]
  /** 单张卡片宽度（px） */
  cardWidth: number
  /** 单张卡片高度（px，严格按 152:224 竖版比例） */
  cardHeight: number
  /** 卡片内边距（px） */
  cardPadding: number
  /** 同行卡片水平间距（px） */
  gapX: number
  /** 多行之间的垂直间距（px） */
  gapY: number
  /** 缩放后的昵称字号（px） */
  nameFontSize: number
}
