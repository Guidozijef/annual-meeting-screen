import type {
  LotteryAssetsConfig,
  LotteryWallConfig,
  Participant,
  PrizeConfig,
} from '@/types/lottery'

/**
 * =====================================================================
 * 年会大屏抽奖集中配置文件（所有图片、视频、音频、奖项与人员均在此管理）
 * =====================================================================
 *
 * 使用说明：
 * 1. 所有资源路径均相对 public/ 目录（使用 './assets/...' 写法，兼容任意子路径部署）。
 * 2. 替换图片/视频/音频时，只需把新文件放进 public/assets/ 对应目录，并修改下方路径即可。
 * 3. 如需接入公司真实员工照片，请修改 INITIAL_PARTICIPANTS 数组中的 name、subtitle 和 photoUrl。
 * 4. 本配置中已彻底剔除原站的所有商业 Logo（蜀乐互动）、试用版水印、微信二维码及底部配置栏图标。
 */

/** localStorage 持久化键名（修改版本号可重置历史缓存） */
export const LOTTERY_STORAGE_KEY = 'annual-meeting-photo-lottery-v1'

/**
 * 静态视觉与音视频素材配置。
 */
export const LOTTERY_ASSETS: LotteryAssetsConfig = {
  /**
   * 舞台红金剧场聚光灯主背景图
   * - 建议尺寸：1920 x 1080（或 16:9 比例 JPG/PNG）
   * - 用途：全屏最底层舞台背景（不含任何水印或 Logo）
   */
  stageBg: './assets/images/stage-bg.png',

  /**
   * 顶部奖项横幅边框图
   * - 建议尺寸：1034 x 76（透明底 PNG）
   * - 用途：顶部奖项名称（如“三等奖”）后方的倒梯形金色细线发光底框
   */
  topBanner: './assets/images/top-banner.png',

  /**
   * 舞台底部控制区光波装饰图
   * - 建议尺寸：1056 x 116（透明底 PNG）
   * - 用途：底部奖项切换、抽取人数、开始按钮与中奖列表入口的金色波纹背景
   */
  bottomFrame: './assets/images/bottom-frame.png',

  /**
   * 开始 / 停止 / 关闭 胶囊按钮底图
   * - 建议尺寸：153 x 45（圆角透明底 PNG）
   * - 用途：舞台底部中央主操作按钮背景
   */
  startButtonBg: './assets/images/btn-start.png',

  /**
   * 3D 环形照片墙单张照片的银色金属相框底图
   * - 建议尺寸：160 x 160（透明底或带内框透明 PNG）
   * - 用途：300 张环幕照片卡外围的发光细框（内部留白 padding 为 14px）
   */
  photoFrame: './assets/images/photo-frame.png',

  /**
   * 中央奖品金色火焰光环图
   * - 建议尺寸：500 x 500（透明底 PNG）
   * - 用途：待机态环绕在中央奖品礼盒外围的发光粒子圆环
   */
  prizeAura: './assets/images/prize-aura.png',

  /**
   * 抽奖进行时中央光爆背景图
   * - 建议尺寸：500 x 500（透明底 PNG）
   * - 用途：点击“开始”进入高速滚动阶段时叠加在礼盒后的光爆效果
   */
  prizeBurst: './assets/images/prize-burst.png',

  /**
   * 中奖揭晓 / 中奖列表 竖版卡片金角边框图
   * - 建议尺寸：152 x 224（或其等比高清图，透明底 PNG）
   * - 用途：每位中奖者头像外框的深酒红+四角金黄切角边框
   */
  winnerCardFrame: './assets/images/winner-card-frame.png',

  /**
   * 默认通用奖品礼盒图（无特定生肖元素）
   * - 建议尺寸：250 x 250 ~ 500 x 500（透明底 PNG）
   * - 备注：若想切换为原演示页面中的红金羊年礼盒图，可改用 './assets/images/prize-gift-alt.png'
   */
  defaultPrizeImage: './assets/images/prize-gift-alt.png',

  /**
   * 无奖项时的空状态占位图
   * - 用途：当 INITIAL_PRIZES 为空数组时展示的提示插画
   */
  emptyStateImage: './assets/images/empty-state.png',

  /**
   * 开始抽奖全屏光效视频（使用 mix-blend-mode: screen 滤色叠加，黑底自动透明）
   * - 建议格式：MP4（H.264，静音，黑色背景发光粒子/聚光动画）
   * - 备注：不需要视频特效时置为空字符串 '' 即可自动跳过
   */
  startFxVideo: './assets/videos/fx-start.mp4',

  /**
   * 停止抽奖揭晓爆炸视频（mix-blend-mode: screen，默认按原站 scale(2) 放大播放）
   * - 建议格式：MP4（H.264，静音，黑色背景烟花/金色光爆动画）
   * - 备注：不需要视频特效时置为空字符串 '' 即可自动跳过
   */
  revealFxVideo: './assets/videos/fx-reveal.mp4',

  /**
   * 待机背景音乐（循环播放，开始抽奖时自动暂停，关闭揭晓 1 秒后自动恢复）
   * - 建议格式：MP3（浏览器策略要求首次点击页面后才可发声）
   * - 备注：若现场自带 DJ/音响，可置为空字符串 '' 关闭 BGM
   */
  bgmAudio: './assets/audios/bgm.mp3',

  /**
   * 抽奖滚动期间的循环音效
   * - 建议格式：MP3；不需要时置为空字符串 ''
   */
  rollingAudio: './assets/audios/sfx-rolling.mp3',

  /**
   * 停止抽奖揭晓瞬间的开奖音效
   * - 建议格式：MP3；不需要时置为空字符串 ''
   */
  revealAudio: './assets/audios/sfx-reveal.mp3',
}

/**
 * 3D 圆柱环幕照片墙与动画时序参数配置。
 * 默认数值均与原站 flytype = "1" 1:1 对齐。
 */
export const LOTTERY_WALL_CONFIG: LotteryWallConfig = {
  /** 环幕垂直层数（原站 6 层） */
  rows: 6,
  /** 每层环绕卡片数量（原站 50 张，共 6 × 50 = 300 张） */
  cardsPerRow: 50,
  /** 圆柱半径（px，基于设计高度 800px 坐标系） */
  radius: 1600,
  /** 层间垂直间距（px） */
  rowSpacing: 200,
  /** 待机态单圈旋转时长（毫秒） */
  idleSpinDurationMs: 60_000,
  /** 抽奖进行态单圈旋转时长（毫秒，6 倍速） */
  fastSpinDurationMs: 10_000,
  /** 开始抽奖后多少毫秒允许点击“停止”并显现呼吸提示（原站 3000ms） */
  stopUnlockDelayMs: 3_000,
  /** 中奖卡片超出容器高度时是否自动线性往返滚动 */
  enableAutoScroll: true,
  /** 自动滚动速度（px/s） */
  autoScrollSpeedPxPerSec: 50,
  /** 揭晓后延迟多久开启自动滚动（毫秒） */
  autoScrollDelayMs: 2_000,
  /** 是否允许同一个人重复中奖（false = 中过奖的人不会再次被抽中） */
  allowRepeatWinner: false,
  /** 中奖者姓名基准字号（px，基于卡宽 152px 自动温和缩放，最小 12px） */
  baseNameFontSize: 18,
}

/**
 * 奖项列表配置。
 * - 可自由增删奖项或修改总名额、默认单次抽取人数
 * - prizeImage 单独配图即可替换中央礼盒，留空时自动回退到 LOTTERY_ASSETS.defaultPrizeImage
 * - 备选礼盒图备注：'./assets/images/prize-gift-alt.png'（原演示红金羊年礼盒）
 */
export const INITIAL_PRIZES: PrizeConfig[] = [
  {
    id: 'third-prize',
    awardName: '三等奖',
    prizeName: '幸运惊喜礼盒',
    prizeImage: './assets/images/prize-gift-alt.png',
    totalCount: 10,
    defaultDrawCount: 4,
  },
  {
    id: 'second-prize',
    awardName: '二等奖',
    prizeName: '品质生活大奖',
    prizeImage: './assets/images/prize-gift-alt.png',
    totalCount: 6,
    defaultDrawCount: 2,
  },
  {
    id: 'first-prize',
    awardName: '一等奖',
    prizeName: '年度尊享豪礼',
    prizeImage: './assets/images/prize-gift-alt.png',
    totalCount: 3,
    defaultDrawCount: 1,
  },
  {
    id: 'grand-prize',
    awardName: '特等奖',
    prizeName: '神秘终极大奖',
    prizeImage: './assets/images/prize-gift-alt.png',
    totalCount: 1,
    defaultDrawCount: 1,
  },
]

/**
 * 参与抽奖人员与照片池（当前内置 24 位无水印示例员工头像）。
 * - 正式使用前：将员工照片放入 public/assets/avatars/（推荐 1:1 正方形 JPG/PNG/WebP），
 *   然后在此数组里替换姓名、部门和 photoUrl 即可。
 * - 3D 环幕共 300 个卡槽，人数少于 300 时会自动循环平铺整面照片墙。
 */
export const INITIAL_PARTICIPANTS: Participant[] = [
  { id: 'emp-01', name: '林致远', subtitle: '研发中心', photoUrl: './assets/avatars/avatar-01.svg' },
  { id: 'emp-02', name: '陈思琪', subtitle: '产品设计部', photoUrl: './assets/avatars/avatar-02.svg' },
  { id: 'emp-03', name: '张明哲', subtitle: '技术架构组', photoUrl: './assets/avatars/avatar-03.svg' },
  { id: 'emp-04', name: '王若曦', subtitle: '品牌市场部', photoUrl: './assets/avatars/avatar-04.svg' },
  { id: 'emp-05', name: '李浩然', subtitle: '云平台团队', photoUrl: './assets/avatars/avatar-05.svg' },
  { id: 'emp-06', name: '周婉宁', subtitle: '财务管理部', photoUrl: './assets/avatars/avatar-06.svg' },
  { id: 'emp-07', name: '刘俊杰', subtitle: '数据智能部', photoUrl: './assets/avatars/avatar-07.svg' },
  { id: 'emp-08', name: '赵语桐', subtitle: '人力资源部', photoUrl: './assets/avatars/avatar-08.svg' },
  { id: 'emp-09', name: '黄子豪', subtitle: '客户端团队', photoUrl: './assets/avatars/avatar-09.svg' },
  { id: 'emp-10', name: '吴雨晴', subtitle: '客户成功部', photoUrl: './assets/avatars/avatar-10.svg' },
  { id: 'emp-11', name: '徐嘉诚', subtitle: '安全工程部', photoUrl: './assets/avatars/avatar-11.svg' },
  { id: 'emp-12', name: '孙艺涵', subtitle: '视觉创意组', photoUrl: './assets/avatars/avatar-12.svg' },
  { id: 'emp-13', name: '马文博', subtitle: '商业拓展部', photoUrl: './assets/avatars/avatar-13.svg' },
  { id: 'emp-14', name: '朱可欣', subtitle: '运营增长部', photoUrl: './assets/avatars/avatar-14.svg' },
  { id: 'emp-15', name: '胡天宇', subtitle: '后端研发组', photoUrl: './assets/avatars/avatar-15.svg' },
  { id: 'emp-16', name: '郭诗雅', subtitle: '法务合规部', photoUrl: './assets/avatars/avatar-16.svg' },
  { id: 'emp-17', name: '何瑞泽', subtitle: '前端工程组', photoUrl: './assets/avatars/avatar-17.svg' },
  { id: 'emp-18', name: '高梦洁', subtitle: '行政综合部', photoUrl: './assets/avatars/avatar-18.svg' },
  { id: 'emp-19', name: '罗晨阳', subtitle: '质量保障部', photoUrl: './assets/avatars/avatar-19.svg' },
  { id: 'emp-20', name: '郑安琪', subtitle: '内容策划组', photoUrl: './assets/avatars/avatar-20.svg' },
  { id: 'emp-21', name: '梁奕辰', subtitle: '解决方案部', photoUrl: './assets/avatars/avatar-21.svg' },
  { id: 'emp-22', name: '谢芷晴', subtitle: '用户研究组', photoUrl: './assets/avatars/avatar-22.svg' },
  { id: 'emp-23', name: '宋泽楷', subtitle: '运维保障部', photoUrl: './assets/avatars/avatar-23.svg' },
  { id: 'emp-24', name: '唐初夏', subtitle: '项目管理部', photoUrl: './assets/avatars/avatar-24.svg' },
]
