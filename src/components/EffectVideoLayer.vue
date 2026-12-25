<script setup lang="ts">
import { onUnmounted, shallowRef, useTemplateRef } from 'vue'

interface Props {
  /** 开始抽奖光效视频路径（留空则跳过） */
  startVideoUrl: string
  /** 停止揭晓爆炸视频路径（留空则跳过） */
  revealVideoUrl: string
}

const props = defineProps<Props>()

const startVideoRef = useTemplateRef<HTMLVideoElement>('startVideoEl')
const revealVideoRef = useTemplateRef<HTMLVideoElement>('revealVideoEl')

const isStartPlaying = shallowRef(false)
const isRevealPlaying = shallowRef(false)
let startDelayTimer: number | null = null

function clearStartDelay(): void {
  if (startDelayTimer !== null) {
    window.clearTimeout(startDelayTimer)
    startDelayTimer = null
  }
}

/**
 * 播放开始抽奖全屏滤色光效视频（原站延迟 50ms 后触发）。
 */
function playStartFx(): void {
  if (!props.startVideoUrl) return
  clearStartDelay()
  startDelayTimer = window.setTimeout(() => {
    startDelayTimer = null
    const video = startVideoRef.value
    if (!video) return
    isStartPlaying.value = true
    video.currentTime = 0
    video.play().catch(() => {
      isStartPlaying.value = false
    })
  }, 50)
}

/**
 * 播放停止揭晓爆炸光效视频（原站按 scale(2) 全屏滤色放大播放）。
 */
function playRevealFx(): void {
  if (!props.revealVideoUrl) return
  const video = revealVideoRef.value
  if (!video) return
  isRevealPlaying.value = true
  video.currentTime = 0
  video.play().catch(() => {
    isRevealPlaying.value = false
  })
}

function handleStartEnded(): void {
  isStartPlaying.value = false
}

function handleRevealEnded(): void {
  isRevealPlaying.value = false
}

onUnmounted(clearStartDelay)

defineExpose({
  playStartFx,
  playRevealFx,
})
</script>

<template>
  <Teleport to="body">
    <video
      v-if="props.startVideoUrl"
      v-show="isStartPlaying"
      ref="startVideoEl"
      :src="props.startVideoUrl"
      class="fx-video fx-video-start"
      preload="auto"
      muted
      playsinline
      aria-hidden="true"
      @ended="handleStartEnded"
      @error="handleStartEnded"
    />
    <video
      v-if="props.revealVideoUrl"
      v-show="isRevealPlaying"
      ref="revealVideoEl"
      :src="props.revealVideoUrl"
      class="fx-video fx-video-reveal"
      preload="auto"
      muted
      playsinline
      aria-hidden="true"
      @ended="handleRevealEnded"
      @error="handleRevealEnded"
    />
  </Teleport>
</template>

<style scoped>
.fx-video {
  position: fixed;
  left: 50%;
  top: 50%;
  width: 100%;
  height: 100%;
  object-fit: cover;
  mix-blend-mode: screen;
  pointer-events: none;
  z-index: 900;
}

.fx-video-start {
  transform: translate(-50%, -50%) scale(1);
}

.fx-video-reveal {
  transform: translate(-50%, -50%) scale(2);
}
</style>
