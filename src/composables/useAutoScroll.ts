import { onUnmounted } from 'vue'

interface UseAutoScrollOptions {
  /** 是否开启自动往返滚动 */
  enabled: boolean
  /** 滚动速度（px/s） */
  speedPxPerSec: number
  /** 启动前延迟（毫秒） */
  delayMs: number
}

/**
 * 超长中奖名单自动线性往返滚动 composable（替代原站 anime.js）。
 * - 揭晓/列表超过容器可视高度时自动缓慢上下往返滚动
 * - 鼠标悬停时暂停，移出后从当前位置平滑继续
 * - 组件卸载或停止时自动清理 rAF 与定时器
 */
export function useAutoScroll(options: UseAutoScrollOptions) {
  let rafId: number | null = null
  let delayTimer: number | null = null
  let direction: 1 | -1 = 1
  let lastTimestamp = 0
  let currentY = 0
  let isPaused = false
  let activeElement: HTMLElement | null = null

  function clearDelayTimer(): void {
    if (delayTimer !== null) {
      window.clearTimeout(delayTimer)
      delayTimer = null
    }
  }

  function stopFrameLoop(): void {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
    lastTimestamp = 0
  }

  function step(timestamp: number): void {
    if (!activeElement || isPaused) {
      rafId = null
      return
    }

    const maxScroll = Math.ceil(activeElement.scrollHeight - activeElement.clientHeight)
    if (maxScroll <= 1) {
      stopFrameLoop()
      return
    }

    if (lastTimestamp === 0) {
      lastTimestamp = timestamp
    }
    const deltaSec = Math.min((timestamp - lastTimestamp) / 1000, 0.1)
    lastTimestamp = timestamp

    currentY += direction * options.speedPxPerSec * deltaSec
    if (currentY >= maxScroll) {
      currentY = maxScroll
      direction = -1
    } else if (currentY <= 0) {
      currentY = 0
      direction = 1
    }

    activeElement.scrollTop = currentY
    rafId = window.requestAnimationFrame(step)
  }

  function start(element: HTMLElement | null): void {
    stop()
    if (!options.enabled || !element) return

    activeElement = element
    element.scrollTop = 0
    currentY = 0
    direction = 1
    isPaused = false

    delayTimer = window.setTimeout(() => {
      delayTimer = null
      if (!activeElement) return
      const maxScroll = Math.ceil(activeElement.scrollHeight - activeElement.clientHeight)
      if (maxScroll > 1 && !isPaused) {
        rafId = window.requestAnimationFrame(step)
      }
    }, options.delayMs)
  }

  function pause(): void {
    isPaused = true
    if (activeElement) {
      currentY = activeElement.scrollTop
    }
    stopFrameLoop()
  }

  function resume(): void {
    if (!options.enabled || !activeElement) return
    const maxScroll = Math.ceil(activeElement.scrollHeight - activeElement.clientHeight)
    if (maxScroll <= 1) return
    isPaused = false
    currentY = activeElement.scrollTop
    lastTimestamp = 0
    if (rafId === null) {
      rafId = window.requestAnimationFrame(step)
    }
  }

  function stop(): void {
    clearDelayTimer()
    stopFrameLoop()
    if (activeElement) {
      activeElement.scrollTop = 0
    }
    activeElement = null
    currentY = 0
    direction = 1
    isPaused = false
  }

  onUnmounted(stop)

  return {
    start,
    pause,
    resume,
    stop,
  }
}
