import { onMounted, onUnmounted, readonly, shallowRef } from 'vue'

/** 舞台基准设计高度（与原站 zoom = innerHeight / 800 完全一致） */
const DESIGN_HEIGHT = 800

/**
 * 视口等比缩放管理 composable。
 * 按原站机制固定逻辑高度为 800px，根据当前窗口宽高实时计算 zoom 缩放比与逻辑设计宽度，
 * 确保 1920x1080、1440x900、2560x1440、超宽拼接屏均保持 1:1 比例构图。
 */
export function useViewportScale() {
  const _scale = shallowRef(1)
  const _stageWidth = shallowRef(1422)

  function updateMetrics(): void {
    const winHeight = window.innerHeight || DESIGN_HEIGHT
    const winWidth = window.innerWidth || 1280
    const nextScale = Number((winHeight / DESIGN_HEIGHT).toFixed(4))
    const nextWidth = Number((winWidth / (nextScale || 1)).toFixed(4))
    _scale.value = nextScale
    _stageWidth.value = nextWidth
  }

  onMounted(() => {
    updateMetrics()
    window.addEventListener('resize', updateMetrics)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', updateMetrics)
  })

  return {
    scale: readonly(_scale),
    stageWidth: readonly(_stageWidth),
    designHeight: DESIGN_HEIGHT,
  }
}
