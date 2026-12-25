import type { RevealLayoutResult } from '@/types/lottery'

/**
 * 揭晓/中奖名单竖版卡片自适应排版算法。
 * 完全复刻原站 screenphotocj.js 中的 pcRenderReveal / pcCalcLayout 数学公式：
 * - 单行模式（n <= 8）：均分可用宽度，单卡上限 300px
 * - 多行模式（n > 8）：按基准人数 30 推算最佳列数（上限 10 列），每行独立居中
 * - 超过 30 人时保持约 84px 可读卡宽，交由外层容器滚动承载
 */

/** 竖版中奖卡片宽高比（原站设计尺寸 152 x 224） */
const CARD_ASPECT_RATIO = 224 / 152
/** 卡片下方姓名+副标题预留高度（px） */
const NICKNAME_RESERVED_HEIGHT = 63
/** 揭晓区容器高度（设计坐标 640px 扣除上下各 10px 内边距） */
export const REVEAL_CONTAINER_HEIGHT = 640
const REVEAL_INNER_HEIGHT = 620
/** 基准卡宽（px），字号按此基准温和缩放 */
const BASE_CARD_WIDTH = 152

function clamp(value: number, min: number, max: number): number {
  if (value < min) return min
  if (value > max) return max
  return value
}

interface GridCandidate {
  cols: number
  rows: number
  gapX: number
  gapY: number
  cardWidth: number
}

function calculateMultiRowLayout(
  count: number,
  availableWidth: number,
  boxHeight: number,
): { cols: number; gapX: number; gapY: number; cardWidth: number; rowSizes: number[] } {
  // 以 30 人为单屏压缩基准，超过 30 人时保留可读卡宽并允许滚动
  const sizeN = Math.min(count, 30)
  const cardTotalHeight = (width: number) => width * CARD_ASPECT_RATIO + NICKNAME_RESERVED_HEIGHT

  const evaluateCols = (cols: number): GridCandidate => {
    const rows = Math.ceil(sizeN / cols)
    const gapX = clamp(Math.round(availableWidth / 40), 6, 36)
    const gapY = clamp(Math.round(boxHeight / (rows * 6)), 6, 28)
    const colWidth = (availableWidth - (cols - 1) * gapX) / cols
    let width = Math.max(1, Math.floor(colWidth))
    const sizeRows = Math.min(rows, 3)
    const rowHeight = (boxHeight - (sizeRows - 1) * gapY) / sizeRows

    while (width > 1 && cardTotalHeight(width) > rowHeight) {
      width--
    }
    return { cols, rows, gapX, gapY, cardWidth: width }
  }

  const idealCols = Math.min(sizeN, sizeN <= 20 ? Math.ceil(sizeN / 2) : 10)
  let best: GridCandidate | null = null

  for (let cols = idealCols; cols >= 1; cols--) {
    const candidate = evaluateCols(cols)
    if (candidate.cardWidth >= 80) {
      best = candidate
      break
    }
  }

  if (!best) {
    let maxWidth = -1
    for (let cols = idealCols; cols >= 1; cols--) {
      const candidate = evaluateCols(cols)
      if (candidate.cardWidth > maxWidth) {
        maxWidth = candidate.cardWidth
        best = candidate
      }
    }
  }

  const finalBest = best ?? evaluateCols(1)
  let width = finalBest.cardWidth

  // 30 人以内强制压缩至一屏完整可见
  if (count <= 30) {
    let totalHeight = finalBest.rows * cardTotalHeight(width) + (finalBest.rows - 1) * finalBest.gapY
    while (totalHeight > boxHeight && width > 1) {
      width--
      totalHeight = finalBest.rows * cardTotalHeight(width) + (finalBest.rows - 1) * finalBest.gapY
    }
  }

  const rowSizes: number[] = []
  for (let i = 0; i < count; i += finalBest.cols) {
    rowSizes.push(Math.min(finalBest.cols, count - i))
  }

  return {
    cols: finalBest.cols,
    gapX: finalBest.gapX,
    gapY: finalBest.gapY,
    cardWidth: width,
    rowSizes,
  }
}

/**
 * 计算揭晓/中奖列表卡片的最终 CSS 变量与行分组。
 *
 * @param count 展示卡片总数
 * @param stageWidth 舞台设计宽度（基于 height=800 缩放后的逻辑宽）
 * @param baseNameFontSize 配置中的基准昵称字号
 * @returns 自适应排版结果
 */
export function computeRevealLayout(
  count: number,
  stageWidth: number,
  baseNameFontSize: number,
): RevealLayoutResult {
  if (count <= 0) {
    return {
      isMulti: false,
      rowSizes: [],
      cardWidth: BASE_CARD_WIDTH,
      cardHeight: Math.round(BASE_CARD_WIDTH * CARD_ASPECT_RATIO),
      cardPadding: 7,
      gapX: 24,
      gapY: 24,
      nameFontSize: Math.round(baseNameFontSize),
    }
  }

  // 与原站一致：扣除左右外边距 30*2 以及 12px 安全边距
  const availableWidth = Math.max(2, Math.round(stageWidth - 60 - 12))
  const isMulti = count > 8

  let cardWidth: number
  let gapX: number
  let gapY = 24
  let rowSizes: number[]

  if (!isMulti) {
    gapX = clamp(Math.round(availableWidth / 40), 8, 56)
    cardWidth = clamp(Math.floor((availableWidth - (count - 1) * gapX) / count), 80, 300)

    while (cardWidth > 80 && cardWidth * CARD_ASPECT_RATIO + NICKNAME_RESERVED_HEIGHT > REVEAL_INNER_HEIGHT) {
      cardWidth--
    }
    while (cardWidth > 40 && count * cardWidth + (count - 1) * gapX > availableWidth) {
      cardWidth--
    }
    rowSizes = [count]
  } else {
    const multi = calculateMultiRowLayout(count, availableWidth, REVEAL_INNER_HEIGHT)
    cardWidth = multi.cardWidth
    gapX = multi.gapX
    gapY = multi.gapY
    rowSizes = multi.rowSizes

    while (cardWidth > 40 && multi.cols * cardWidth + (multi.cols - 1) * gapX > availableWidth) {
      cardWidth--
    }
  }

  // 昵称字号温和缩放，设置下限 12px 保证大屏远距离可读
  const nameFontSize = clamp(
    Math.round(baseNameFontSize * (0.55 + (0.45 * cardWidth) / BASE_CARD_WIDTH)),
    12,
    Math.round(baseNameFontSize),
  )

  return {
    isMulti,
    rowSizes,
    cardWidth,
    cardHeight: Math.round(cardWidth * CARD_ASPECT_RATIO),
    cardPadding: Math.max(2, Math.round((cardWidth * 7) / BASE_CARD_WIDTH)),
    gapX,
    gapY,
    nameFontSize,
  }
}

/**
 * 将一维数组按 rowSizes 拆分为多行二维数组。
 */
export function chunkByRowSizes<T>(items: readonly T[], rowSizes: readonly number[]): T[][] {
  const rows: T[][] = []
  let cursor = 0
  for (const size of rowSizes) {
    rows.push(items.slice(cursor, cursor + size))
    cursor += size
  }
  return rows
}
