<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import type { LotteryWallConfig, WinnerRecord } from '@/types/lottery'
import { useAutoScroll } from '@/composables/useAutoScroll'
import {
  REVEAL_CONTAINER_HEIGHT,
  chunkByRowSizes,
  computeRevealLayout,
} from '@/utils/revealLayout'

interface Props {
  /** 是否可见（revealed / list 状态） */
  visible: boolean
  /** 是否播放 3D 飞入动画（揭晓态为 true，历史名单态也可开启或按需关闭） */
  animateIn: boolean
  /** 当前展示的中奖记录列表 */
  winners: readonly WinnerRecord[]
  /** 舞台逻辑宽度（基于 height=800 缩放计算） */
  stageWidth: number
  /** 中奖卡片金角边框背景图路径 */
  cardFrameImage: string
  /** 排版与自动滚动配置 */
  wallConfig: LotteryWallConfig
}

interface Emits {
  close: []
  requestDelete: [record: WinnerRecord]
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const scrollContainerRef = useTemplateRef<HTMLDivElement>('scrollContainer')

const autoScroll = useAutoScroll({
  enabled: props.wallConfig.enableAutoScroll,
  speedPxPerSec: props.wallConfig.autoScrollSpeedPxPerSec,
  delayMs: props.wallConfig.autoScrollDelayMs,
})

const layout = computed(() =>
  computeRevealLayout(
    props.winners.length,
    props.stageWidth,
    props.wallConfig.baseNameFontSize,
  ),
)

const winnerRows = computed<WinnerRecord[][]>(() =>
  chunkByRowSizes(props.winners, layout.value.rowSizes),
)

const listCssVars = computed(() => ({
  '--pc-cardw': `${layout.value.cardWidth}px`,
  '--pc-cardh': `${layout.value.cardHeight}px`,
  '--pc-pad': `${layout.value.cardPadding}px`,
  '--pc-gap': `${layout.value.gapX}px`,
  '--pc-linegap': `${layout.value.gapY}px`,
  '--pc-name-size': `${layout.value.nameFontSize}px`,
}))

const overlayStyle = computed(() => ({
  top: '150px',
  height: `${REVEAL_CONTAINER_HEIGHT}px`,
}))

watch(
  () => [props.visible, props.winners.length] as const,
  async ([isVisible, count]) => {
    if (!isVisible || count === 0) {
      autoScroll.stop()
      return
    }
    await nextTick()
    autoScroll.start(scrollContainerRef.value)
  },
)
</script>

<template>
  <section
    v-if="props.visible"
    class="winner-overlay"
    :style="overlayStyle"
    aria-label="中奖名单"
  >
    <div
      ref="scrollContainer"
      class="winner-scroll-area"
      @mouseenter="autoScroll.pause()"
      @mouseleave="autoScroll.resume()"
    >
      <div v-if="props.winners.length === 0" class="winner-empty">
        暂无中奖记录
      </div>

      <div
        v-else
        class="winner-list-root"
        :class="{ 'is-multi': layout.isMulti }"
        :style="listCssVars"
      >
        <div
          v-for="(row, rowIndex) in winnerRows"
          :key="rowIndex"
          class="winner-line"
        >
          <article
            v-for="item in row"
            :key="item.recordId"
            class="winner-card-item"
            :class="{ 'is-animated': props.animateIn }"
          >
            <div
              class="winner-card-frame"
              :style="{ backgroundImage: `url(${props.cardFrameImage})` }"
            >
              <div class="winner-photo-box">
                <img
                  v-if="item.photoUrl"
                  :src="item.photoUrl"
                  :alt="item.name"
                  class="winner-photo-img"
                  draggable="false"
                />
                <button
                  type="button"
                  class="winner-delete-mask"
                  :title="`移除 ${item.name} 的中奖记录`"
                  :aria-label="`移除 ${item.name} 的中奖记录`"
                  @click.stop="emit('requestDelete', item)"
                >
                  <svg viewBox="0 0 24 24" class="delete-icon" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
            </div>
            <div class="winner-meta">
              <div class="winner-name text-ellipsis" :title="item.name">
                {{ item.name }}
              </div>
              <div
                v-if="item.subtitle"
                class="winner-subtitle text-ellipsis"
                :title="item.subtitle"
              >
                {{ item.subtitle }}
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>

    <!-- 右上角关闭按钮挂载到 body，避免受舞台 zoom/overflow 影响 -->
    <Teleport to="body">
      <button
        type="button"
        class="result-close-btn"
        title="关闭 (Space / Esc)"
        aria-label="关闭中奖名单"
        @click="emit('close')"
      >
        <svg viewBox="0 0 24 24" class="close-icon" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </Teleport>
  </section>
</template>

<style scoped>
.winner-overlay {
  position: absolute;
  left: 0;
  width: 100%;
  z-index: 8;
}

.winner-scroll-area {
  width: calc(100% - 60px);
  height: 100%;
  margin: 0 30px;
  overflow-x: hidden;
  overflow-y: auto;
  transform-style: preserve-3d;
  backface-visibility: hidden;
}

.winner-empty {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 224, 160, 0.85);
  font-size: 26px;
  font-weight: 500;
  letter-spacing: 2px;
}

.winner-list-root {
  min-height: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: var(--pc-gap, 24px);
  transform-style: preserve-3d;
  backface-visibility: hidden;
  text-align: center;
}

.winner-list-root.is-multi {
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  gap: var(--pc-linegap, 24px);
  padding: 10px 0;
}

.winner-line {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--pc-gap, 24px);
  width: 100%;
  flex-shrink: 0;
  transform-style: preserve-3d;
}

.winner-list-root.is-multi .winner-line:first-child {
  margin-top: auto;
}

.winner-list-root.is-multi .winner-line:last-child {
  margin-bottom: auto;
}

.winner-card-item {
  width: var(--pc-cardw, 152px);
  min-width: 0;
  margin: 0;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform-style: preserve-3d;
  backface-visibility: hidden;
}

.winner-card-item.is-animated {
  animation: winner-fly-in 1s ease-out 0s both;
}

.winner-card-frame {
  width: var(--pc-cardw, 152px);
  height: var(--pc-cardh, 224px);
  padding: var(--pc-pad, 7px);
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.winner-photo-box {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 6px;
  overflow: hidden;
  background-color: var(--accent-gold);
  border: 2px solid var(--accent-gold);
}

.winner-photo-img {
  width: 100%;
  height: 100%;
  border-radius: 4px;
  object-fit: cover;
  object-position: center;
  display: block;
}

.winner-delete-mask {
  position: absolute;
  inset: 0;
  border: 0;
  padding: 0;
  background-color: rgba(0, 0, 0, 0.52);
  color: #fff;
  display: none;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.winner-photo-box:hover .winner-delete-mask,
.winner-delete-mask:focus-visible {
  display: flex;
}

.delete-icon {
  width: 28px;
  height: 28px;
  fill: none;
  stroke: #fff;
  stroke-width: 2.6;
  stroke-linecap: round;
}

.winner-meta {
  width: 100%;
  margin-top: 4px;
  padding: 0 2px;
  font-weight: 600;
}

.winner-name {
  margin-top: 2px;
  color: #fff;
  font-size: var(--pc-name-size, 18px);
  text-shadow: 0 1px 5px rgba(0, 0, 0, 0.78);
}

.winner-subtitle {
  margin-top: 2px;
  color: rgba(255, 228, 175, 0.92);
  font-size: max(12px, calc(var(--pc-name-size, 18px) - 2px));
  font-weight: 500;
  text-shadow: 0 1px 5px rgba(0, 0, 0, 0.8);
}

.result-close-btn {
  position: fixed;
  top: 18px;
  right: 26px;
  z-index: 9999;
  width: 52px;
  height: 52px;
  padding: 0;
  border-radius: 50%;
  border: 2px solid rgba(255, 215, 120, 0.75);
  background: var(--danger-dark-bg);
  color: var(--accent-gold-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 0 18px rgba(255, 150, 40, 0.4);
  transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.12s ease;
}

.result-close-btn:hover {
  background: rgba(120, 20, 6, 0.9);
  border-color: var(--accent-gold-hover);
}

.result-close-btn:active {
  transform: scale(0.93);
}

.close-icon {
  width: 26px;
  height: 26px;
  display: block;
  fill: none;
  stroke: var(--accent-gold-soft);
  stroke-width: 2.4;
  stroke-linecap: round;
}
</style>
