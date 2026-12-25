<script setup lang="ts">
interface Props {
  /** 当前奖项标题 */
  awardName: string
  /** 当前奖项已中奖人数 */
  winnerCount: number
  /** 当前奖项总名额 */
  totalCount: number
  /** 一次抽取人数 */
  drawCount: number
  /** 主操作按钮文字（开始 / 停止 / 关闭） */
  buttonText: string
  /** 底部装饰光波底图路径 */
  bottomFrameImage: string
  /** 开始按钮胶囊底图路径 */
  buttonImage: string
  /** 是否处于抽奖中（下移淡出） */
  isDrawing: boolean
  /** 是否处于揭晓/中奖列表态（彻底隐藏并禁用动画重播） */
  isResultShown: boolean
}

interface Emits {
  prevPrize: []
  nextPrize: []
  updateDrawCount: [value: string]
  primaryAction: []
  openWinnerList: []
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

function handleCountInput(event: Event): void {
  const input = event.target as HTMLInputElement
  const cleaned = input.value.replace(/\D/g, '')
  if (input.value !== cleaned) {
    input.value = cleaned
  }
  emit('updateDrawCount', cleaned)
}

function handleCountBlur(event: Event): void {
  const input = event.target as HTMLInputElement
  if (!input.value) {
    input.value = String(props.drawCount)
    return
  }
  emit('updateDrawCount', input.value)
}
</script>

<template>
  <footer
    class="control-bar"
    :class="{
      'is-drawing': props.isDrawing,
      'is-result-shown': props.isResultShown,
    }"
  >
    <div
      class="control-bar-inner"
      :style="{ backgroundImage: `url(${props.bottomFrameImage})` }"
    >
      <div class="prize-selector">
        <button
          type="button"
          class="prize-arrow"
          title="上一奖项 (←)"
          aria-label="上一奖项"
          @click="emit('prevPrize')"
        >
          <svg viewBox="0 0 24 24" class="arrow-icon" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <span class="active-prize text-ellipsis" :title="props.awardName">
          {{ props.awardName }}
        </span>
        <button
          type="button"
          class="prize-arrow"
          title="下一奖项 (→)"
          aria-label="下一奖项"
          @click="emit('nextPrize')"
        >
          <svg viewBox="0 0 24 24" class="arrow-icon" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div class="draw-count-group">
        <label class="draw-count-label" for="lottery-draw-count">一次抽取</label>
        <input
          id="lottery-draw-count"
          class="draw-count-input"
          type="text"
          inputmode="numeric"
          :value="props.drawCount"
          placeholder="人数"
          aria-label="一次抽取人数"
          @input="handleCountInput"
          @blur="handleCountBlur"
        />
        <span class="draw-count-unit">人</span>
      </div>

      <button
        type="button"
        class="btn-primary-action"
        :style="{ backgroundImage: `url(${props.buttonImage})` }"
        @click="emit('primaryAction')"
      >
        {{ props.buttonText }}
      </button>

      <button
        type="button"
        class="btn-winner-list"
        title="查看中奖列表 (Shift)"
        @click="emit('openWinnerList')"
      >
        <span>中奖列表</span>
        <span class="winner-counter">
          <span class="winner-count-num">{{ props.winnerCount }}</span>
          <span class="winner-count-sep">/</span>
          <span class="winner-count-total">{{ props.totalCount }}</span>
        </span>
      </button>
    </div>
  </footer>
</template>

<style scoped>
.control-bar {
  position: relative;
  width: 1056px;
  height: 116px;
  animation: footer-enter 0.6s ease-out 0s both;
}

.control-bar.is-drawing {
  animation: footer-exit 0.5s ease-out 0s both;
  pointer-events: none;
}

/* 揭晓/列表态显式关闭动画，防止从 is-drawing 移除时重播 footer-enter */
.control-bar.is-result-shown {
  animation: none !important;
  opacity: 0;
  pointer-events: none;
}

.control-bar-inner {
  position: relative;
  width: 100%;
  height: 100%;
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;
  color: var(--accent-gold);
  font-size: 18px;
  text-shadow: 0 1px 5px rgba(0, 0, 0, 0.72);
}

.prize-selector {
  position: absolute;
  top: 16px;
  left: 120px;
  height: 45px;
  display: flex;
  align-items: center;
}

.prize-arrow {
  width: 32px;
  height: 45px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--accent-gold);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.prize-arrow:hover {
  transform: scale(1.15);
}

.prize-arrow:active {
  transform: scale(0.95);
}

.arrow-icon {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.active-prize {
  width: 100px;
  padding: 0 10px;
  text-align: center;
  font-size: 18px;
  font-weight: 500;
}

.draw-count-group {
  position: absolute;
  top: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 220px;
  height: 45px;
  line-height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.draw-count-label,
.draw-count-unit {
  white-space: nowrap;
}

.draw-count-input {
  width: 45px;
  height: 25px;
  line-height: 25px;
  margin: 10px 4px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  text-align: center;
  font-size: 18px;
  font-family: inherit;
  color: var(--accent-gold);
  background-color: rgba(255, 235, 59, 0.15);
}

.draw-count-input:focus {
  outline: 1px solid rgba(254, 202, 0, 0.65);
}

.btn-primary-action {
  position: absolute;
  top: 50px;
  left: calc(50% - 76.5px);
  width: 153px;
  height: 45px;
  line-height: 45px;
  padding: 0;
  border: 0;
  border-radius: 45px;
  background-color: transparent;
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center;
  color: #fff;
  font-family: inherit;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 3px;
  text-shadow: 0 1px 3px rgba(120, 42, 0, 0.55);
  cursor: pointer;
  transition: transform 0.15s ease, filter 0.15s ease;
}

.btn-primary-action:hover {
  filter: brightness(1.08);
}

.btn-primary-action:active {
  transform: scale(0.96);
}

.btn-winner-list {
  position: absolute;
  top: 16px;
  right: 140px;
  width: 200px;
  height: 45px;
  line-height: 45px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--accent-gold);
  font-family: inherit;
  font-size: 18px;
  text-align: center;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.btn-winner-list:hover {
  opacity: 0.85;
}

.winner-counter {
  display: inline-block;
  margin-left: 10px;
}

.winner-count-num {
  display: inline-block;
  margin-right: 10px;
}

.winner-count-total {
  display: inline-block;
  margin-left: 10px;
}
</style>
