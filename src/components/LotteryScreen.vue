<script setup lang="ts">
import { computed, onUnmounted, ref, shallowRef, useTemplateRef } from 'vue'
import {
  INITIAL_PARTICIPANTS,
  INITIAL_PRIZES,
  LOTTERY_ASSETS,
  LOTTERY_STORAGE_KEY,
  LOTTERY_WALL_CONFIG,
} from '@/config/lotteryConfig'
import type { WinnerRecord } from '@/types/lottery'
import { useLottery } from '@/composables/useLottery'
import { useLotteryAudio } from '@/composables/useLotteryAudio'
import { useKeyboardShortcuts } from '@/composables/useKeyboardShortcuts'
import { useViewportScale } from '@/composables/useViewportScale'
import PhotoWall3D from './PhotoWall3D.vue'
import LotteryHeader from './LotteryHeader.vue'
import AwardStage from './AwardStage.vue'
import LotteryControlBar from './LotteryControlBar.vue'
import WinnerOverlay from './WinnerOverlay.vue'
import EffectVideoLayer from './EffectVideoLayer.vue'
import ConfirmModal from './ConfirmModal.vue'
import ToastMessage from './ToastMessage.vue'

interface PendingConfirm {
  title: string
  message: string
  onConfirm: () => void
}

const { scale, stageWidth, designHeight } = useViewportScale()
const fxLayerRef = useTemplateRef<InstanceType<typeof EffectVideoLayer>>('fxLayer')
const audio = useLotteryAudio(LOTTERY_ASSETS)

const toastText = shallowRef('')
let toastTimer: number | null = null

function showToast(message: string): void {
  toastText.value = message
  if (toastTimer !== null) {
    window.clearTimeout(toastTimer)
  }
  toastTimer = window.setTimeout(() => {
    toastTimer = null
    toastText.value = ''
  }, 2400)
}

const pendingConfirm = ref<PendingConfirm | null>(null)

const lottery = useLottery({
  prizes: INITIAL_PRIZES,
  participants: INITIAL_PARTICIPANTS,
  wallConfig: LOTTERY_WALL_CONFIG,
  storageKey: LOTTERY_STORAGE_KEY,
  onNotify: showToast,
  onStartEffect: () => {
    fxLayerRef.value?.playStartFx()
    audio.startRolling()
  },
  onRevealEffect: () => {
    fxLayerRef.value?.playRevealFx()
    audio.playReveal()
  },
  onCloseRevealEffect: () => {
    audio.returnToIdle()
  },
})

const isDrawing = computed(() => lottery.phase.value === 'drawing')
const isResultShown = computed(
  () => lottery.phase.value === 'revealed' || lottery.phase.value === 'list',
)
const activePrizeImage = computed(
  () => lottery.currentPrize.value?.prizeImage || LOTTERY_ASSETS.defaultPrizeImage,
)
const stageContainerStyle = computed(() => ({
  width: `${stageWidth.value}px`,
  height: `${designHeight}px`,
  transform: `scale(${scale.value})`,
}))
const stageBgStyle = computed(() => ({
  backgroundImage: `url(${LOTTERY_ASSETS.stageBg})`,
}))

function requestDeleteWinner(record: WinnerRecord): void {
  pendingConfirm.value = {
    title: '确认移除',
    message: `确定移除「${record.name}」的中奖记录吗？删除后无法恢复。`,
    onConfirm: () => {
      lottery.deleteWinner(record.recordId)
      pendingConfirm.value = null
    },
  }
}

function requestClearCurrentPrize(): void {
  if (lottery.phase.value === 'drawing') return
  const prize = lottery.currentPrize.value
  if (!prize) return
  if (lottery.currentWinnerCount.value === 0) {
    showToast(`「${prize.awardName}」暂无中奖记录`)
    return
  }
  pendingConfirm.value = {
    title: '清空确认',
    message: `确定清空「${prize.awardName}」的全部中奖记录吗？操作无法恢复。`,
    onConfirm: () => {
      lottery.clearCurrentPrizeWinners()
      pendingConfirm.value = null
    },
  }
}

function handleConfirmAction(): void {
  const action = pendingConfirm.value?.onConfirm
  pendingConfirm.value = null
  action?.()
}

function handleConfirmCancel(): void {
  pendingConfirm.value = null
}

function handleFirstInteraction(): void {
  audio.unlockAndPlayBgm()
}

useKeyboardShortcuts({
  onSpace: () => {
    audio.unlockAndPlayBgm()
    lottery.handlePrimaryAction()
  },
  onPrevPrize: () => {
    audio.unlockAndPlayBgm()
    lottery.selectPrevPrize()
  },
  onNextPrize: () => {
    audio.unlockAndPlayBgm()
    lottery.selectNextPrize()
  },
  onIncreaseCount: () => lottery.adjustDrawCount(1),
  onDecreaseCount: () => lottery.adjustDrawCount(-1),
  onToggleList: () => {
    audio.unlockAndPlayBgm()
    lottery.openWinnerList()
  },
  onClearCurrent: requestClearCurrentPrize,
  isBlocked: () => pendingConfirm.value !== null,
  onEscape: () => {
    if (pendingConfirm.value) {
      pendingConfirm.value = null
      return
    }
    if (isResultShown.value) {
      lottery.closeOverlay()
    }
  },
})

onUnmounted(() => {
  if (toastTimer !== null) {
    window.clearTimeout(toastTimer)
    toastTimer = null
  }
})
</script>

<template>
  <main class="screen-root" @pointerdown="handleFirstInteraction">
    <!-- 最底层舞台背景 -->
    <div class="stage-bg-layer" aria-hidden="true">
      <div class="stage-bg-image" :style="stageBgStyle" />
    </div>

    <!-- 按 height=800 逻辑坐标等比缩放的大屏主舞台（3D 环幕与舞台同坐标系缩放，1:1 对齐原站） -->
    <div class="stage-viewport" :style="stageContainerStyle">
      <PhotoWall3D
        :participants="INITIAL_PARTICIPANTS"
        :frame-image="LOTTERY_ASSETS.photoFrame"
        :wall-config="LOTTERY_WALL_CONFIG"
        :visible="lottery.isWallVisible.value"
        :fast-spin="lottery.isWallSpinningFast.value"
      />

      <div
        v-if="lottery.currentPrize.value"
        class="lottery-stage"
        :class="{
          'is-drawing': isDrawing,
          'is-result-shown': isResultShown,
          'is-stop-ready': isDrawing && lottery.isStopReady.value,
        }"
      >
        <LotteryHeader
          :award-name="lottery.currentPrize.value.awardName"
          :prize-name="lottery.currentPrize.value.prizeName"
          :banner-image="LOTTERY_ASSETS.topBanner"
          :is-drawing="isDrawing"
        />

        <div class="lottery-body">
          <AwardStage
            :prize-image="activePrizeImage"
            :prize-name="lottery.currentPrize.value.prizeName"
            :aura-image="LOTTERY_ASSETS.prizeAura"
            :burst-image="LOTTERY_ASSETS.prizeBurst"
            :is-drawing="isDrawing"
            :hidden="isResultShown"
          />
        </div>

        <LotteryControlBar
          :award-name="lottery.currentPrize.value.awardName"
          :winner-count="lottery.currentWinnerCount.value"
          :total-count="lottery.currentPrize.value.totalCount"
          :draw-count="lottery.drawCount.value"
          :button-text="lottery.actionButtonText.value"
          :bottom-frame-image="LOTTERY_ASSETS.bottomFrame"
          :button-image="LOTTERY_ASSETS.startButtonBg"
          :is-drawing="isDrawing"
          :is-result-shown="isResultShown"
          @prev-prize="lottery.selectPrevPrize"
          @next-prize="lottery.selectNextPrize"
          @update-draw-count="lottery.setDrawCount"
          @primary-action="lottery.handlePrimaryAction"
          @open-winner-list="lottery.openWinnerList"
        />

        <!-- 抽奖 3 秒解锁后出现的呼吸闪烁停止提示 -->
        <button
          v-if="isDrawing && lottery.isStopReady.value"
          type="button"
          class="stop-tip-btn"
          @click="lottery.handlePrimaryAction"
        >
          点击此处或按空格键停止抽奖
        </button>

        <!-- 揭晓态与历史中奖列表共用自适应竖版卡片弹层 -->
        <WinnerOverlay
          :visible="isResultShown"
          :animate-in="lottery.phase.value === 'revealed' || lottery.phase.value === 'list'"
          :winners="lottery.displayedWinners.value"
          :stage-width="stageWidth"
          :card-frame-image="LOTTERY_ASSETS.winnerCardFrame"
          :wall-config="LOTTERY_WALL_CONFIG"
          @close="lottery.closeOverlay"
          @request-delete="requestDeleteWinner"
        />
      </div>

      <div v-else class="empty-prize-state">
        <img
          :src="LOTTERY_ASSETS.emptyStateImage"
          alt="暂无奖项"
          class="empty-prize-img"
        />
        <p class="empty-prize-text">请在 src/config/lotteryConfig.ts 中添加奖项</p>
      </div>
    </div>

    <!-- 全屏视频滤色特效层（开始聚光 / 停止爆炸） -->
    <EffectVideoLayer
      ref="fxLayer"
      :start-video-url="LOTTERY_ASSETS.startFxVideo"
      :reveal-video-url="LOTTERY_ASSETS.revealFxVideo"
    />

    <ConfirmModal
      :open="pendingConfirm !== null"
      :title="pendingConfirm?.title ?? ''"
      :message="pendingConfirm?.message ?? ''"
      @confirm="handleConfirmAction"
      @cancel="handleConfirmCancel"
    />

    <ToastMessage :message="toastText" />
  </main>
</template>

<style scoped>
.screen-root {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.stage-bg-layer {
  position: fixed;
  inset: 0;
  z-index: 0;
  background-color: #000;
  pointer-events: none;
  overflow: hidden;
}

.stage-bg-image {
  width: 100%;
  height: 100%;
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;
}

.stage-viewport {
  position: relative;
  z-index: 5;
  transform-origin: 0 0;
  overflow: hidden;
}

.lottery-stage {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: background-color 0.25s ease;
}

.lottery-stage.is-result-shown {
  background-color: rgba(0, 0, 0, 0.32);
}

.lottery-body {
  position: relative;
  width: 100%;
  height: 530px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stop-tip-btn {
  position: absolute;
  bottom: 80px;
  left: 50%;
  width: 300px;
  margin-left: -150px;
  padding: 6px 0;
  border: 0;
  background: transparent;
  color: #fff;
  font-family: inherit;
  font-size: 20px;
  text-align: center;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.85);
  cursor: pointer;
  z-index: 9;
  animation: tip-breathe 2s ease-in-out infinite backwards;
}

.empty-prize-state {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--accent-gold-soft);
}

.empty-prize-img {
  max-width: 240px;
  height: auto;
}

.empty-prize-text {
  padding: 20px;
  font-size: 20px;
}
</style>
