<script setup lang="ts">
import { computed, onMounted, onUnmounted, useTemplateRef, watch } from 'vue'
import type { LotteryWallConfig, Participant } from '@/types/lottery'

interface Props {
  /** 参与抽奖人员照片池（少于 300 张时自动循环平铺） */
  participants: readonly Participant[]
  /** 照片外框银色金属底图路径 */
  frameImage: string
  /** 3D 圆柱几何参数与旋转速度配置 */
  wallConfig: LotteryWallConfig
  /** 是否可见（揭晓态/名单态隐藏） */
  visible: boolean
  /** 是否高速旋转（抽奖中 6 倍速） */
  fastSpin: boolean
}

interface WallCard {
  key: string
  photoUrl: string
  name: string
  transform: string
}

interface WallRow {
  rowIndex: number
  direction: 1 | -1
  cards: WallCard[]
}

const props = defineProps<Props>()

/**
 * 1:1 复刻原站 screenphotocj.js 的 3D 内凹圆柱环幕数学模型：
 * - 共 6 层水平圆环，每环 50 张卡（总计 300 张）
 * - 半径 radius = 1600px，行距 size = 200px，透视 perspective = 1200px
 * - 单卡位置：x = sin(deg) * R, y = (col - 3) * size, z = cos(deg) * R
 * - 单卡朝向：rotateY(π + deg)，使正面法向量严格指向圆心 (0, y, 0)；
 *   配合 backface-visibility: hidden 自动剔除镜头背后前半环卡片，任意旋转角度均呈现完整 6 层内凹幕墙。
 * - 奇偶环反向匀速水平旋转：待机 60s/圈，抽奖中 10s/圈
 */
const wallRows = computed<WallRow[]>(() => {
  const { rows, cardsPerRow, radius, rowSpacing } = props.wallConfig
  const list = props.participants
  const result: WallRow[] = []

  for (let rowIdx = 0; rowIdx < rows; rowIdx++) {
    const colNumber = rowIdx + 1
    const y = (colNumber - 3) * rowSpacing
    // 偶数环顺时针(+2π)，奇数环逆时针(-2π)，与原站保持完全一致
    const direction: 1 | -1 = colNumber % 2 === 0 ? 1 : -1
    const cards: WallCard[] = []

    for (let j = 0; j < cardsPerRow; j++) {
      const deg = ((2 * Math.PI) / cardsPerRow) * j
      const x = Math.sin(deg) * radius
      const z = Math.cos(deg) * radius
      // 法向量从默认 (0,0,1) 旋转到 (-sin(deg), 0, -cos(deg))，严格朝向圆心
      const rotY = Math.PI + deg
      const flatIndex = rowIdx * cardsPerRow + j
      const person = list.length > 0 ? list[flatIndex % list.length] : undefined

      cards.push({
        key: `r${colNumber}-c${j}`,
        photoUrl: person?.photoUrl ?? '',
        name: person?.name ?? '',
        transform: `translate3d(${x.toFixed(2)}px, ${y}px, ${z.toFixed(2)}px) rotateY(${rotY.toFixed(5)}rad)`,
      })
    }

    result.push({ rowIndex: rowIdx, direction, cards })
  }

  return result
})

const rowElementRefs = useTemplateRef<HTMLUListElement[]>('rowEls')
const anglesRad = wallRows.value.map(() => 0)
let rafId: number | null = null
let lastTime = 0

function applyRowTransforms(): void {
  const elements = rowElementRefs.value
  if (!elements) return
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i]
    if (!el) continue
    el.style.transform = `rotateY(${(anglesRad[i] ?? 0).toFixed(5)}rad)`
  }
}

function tick(timestamp: number): void {
  if (!props.visible) {
    rafId = null
    lastTime = 0
    return
  }

  if (lastTime === 0) {
    lastTime = timestamp
  }
  const deltaMs = Math.min(timestamp - lastTime, 100)
  lastTime = timestamp

  const duration = props.fastSpin
    ? props.wallConfig.fastSpinDurationMs
    : props.wallConfig.idleSpinDurationMs
  const stepRad = ((Math.PI * 2) / Math.max(duration, 1)) * deltaMs

  const rows = wallRows.value
  for (let i = 0; i < rows.length; i++) {
    const dir = rows[i]?.direction ?? 1
    anglesRad[i] = ((anglesRad[i] ?? 0) + dir * stepRad) % (Math.PI * 2)
  }

  applyRowTransforms()
  rafId = window.requestAnimationFrame(tick)
}

function ensureLoopRunning(): void {
  if (props.visible && rafId === null) {
    lastTime = 0
    rafId = window.requestAnimationFrame(tick)
  }
}

function stopLoop(): void {
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId)
    rafId = null
  }
  lastTime = 0
}

watch(
  () => props.visible,
  (isVisible) => {
    if (isVisible) {
      applyRowTransforms()
      ensureLoopRunning()
    } else {
      stopLoop()
    }
  },
)

onMounted(() => {
  applyRowTransforms()
  ensureLoopRunning()
})

onUnmounted(stopLoop)
</script>

<template>
  <div v-show="props.visible" class="photo-wall" aria-hidden="true">
    <div class="photo-wall-stage">
      <ul
        v-for="row in wallRows"
        :key="row.rowIndex"
        ref="rowEls"
        class="photo-wall-ring"
      >
        <li
          v-for="card in row.cards"
          :key="card.key"
          class="photo-wall-card"
          :style="{ transform: card.transform }"
        >
          <div
            class="photo-card-frame"
            :style="{ backgroundImage: `url(${props.frameImage})` }"
          >
            <img
              v-if="card.photoUrl"
              :src="card.photoUrl"
              :alt="card.name"
              class="photo-card-image"
              draggable="false"
            />
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.photo-wall {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
  perspective: 1200px;
  z-index: 1;
}

.photo-wall-stage {
  position: absolute;
  top: -100px;
  left: 0;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
}

.photo-wall-ring {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  will-change: transform;
}

.photo-wall-card {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 160px;
  height: 160px;
  margin: -80px 0 0 -80px;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.photo-card-frame {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  padding: 14px;
  background-repeat: no-repeat;
  background-size: cover;
  display: flex;
  align-items: center;
  justify-content: center;
}

.photo-card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
}
</style>
