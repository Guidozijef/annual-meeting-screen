import { onMounted, onUnmounted } from 'vue'

interface ShortcutHandlers {
  onSpace: () => void
  onPrevPrize: () => void
  onNextPrize: () => void
  onIncreaseCount: () => void
  onDecreaseCount: () => void
  onToggleList: () => void
  onClearCurrent: () => void
  /** 是否允许处理快捷键（例如确认弹窗打开时拦截主快捷键） */
  isBlocked?: () => boolean
  onEscape?: () => void
}

/**
 * 大屏键盘快捷键绑定 composable（与原站快捷键习惯 1:1 对齐）：
 * - Space：开始 / 停止 / 关闭揭晓
 * - ← / →：切换上一项 / 下一项奖品
 * - ↑ / ↓：增减一次抽取人数
 * - Shift：打开 / 关闭中奖列表
 * - /：清空当前奖项中奖记录（需二次确认）
 * - Escape：关闭弹窗或列表
 */
export function useKeyboardShortcuts(handlers: ShortcutHandlers): void {
  function isEditableElement(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false
    const tag = target.tagName.toLowerCase()
    return tag === 'input' || tag === 'textarea' || target.isContentEditable
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      handlers.onEscape?.()
      return
    }

    if (handlers.isBlocked?.()) return

    // 输入框聚焦时不拦截方向键与数字编辑，但保留空格快速启动体验
    if (isEditableElement(event.target) && event.key !== ' ') {
      return
    }

    switch (event.key) {
      case ' ':
        event.preventDefault()
        if (!event.repeat) handlers.onSpace()
        break
      case 'ArrowLeft':
        event.preventDefault()
        handlers.onPrevPrize()
        break
      case 'ArrowRight':
        event.preventDefault()
        handlers.onNextPrize()
        break
      case 'ArrowUp':
        event.preventDefault()
        handlers.onIncreaseCount()
        break
      case 'ArrowDown':
        event.preventDefault()
        handlers.onDecreaseCount()
        break
      case 'Shift':
        if (!event.repeat) handlers.onToggleList()
        break
      case '/':
        event.preventDefault()
        if (!event.repeat) handlers.onClearCurrent()
        break
      default:
        break
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeyDown)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown)
  })
}
