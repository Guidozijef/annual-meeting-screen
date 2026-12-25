<script setup lang="ts">
interface Props {
  /** 奖项名称（如：三等奖） */
  awardName: string
  /** 奖品名称（如：幸运惊喜礼盒） */
  prizeName: string
  /** 顶部横幅边框背景图路径 */
  bannerImage: string
  /** 是否处于抽奖中（滑出隐藏） */
  isDrawing: boolean
}

const props = defineProps<Props>()
</script>

<template>
  <header class="lottery-header" :class="{ 'is-hidden': props.isDrawing }">
    <div
      class="header-banner"
      :style="{ backgroundImage: `url(${props.bannerImage})` }"
    >
      <span class="award-name">{{ props.awardName }}</span>
    </div>
    <p class="prize-name">{{ props.prizeName }}</p>
  </header>
</template>

<style scoped>
.lottery-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  animation: header-enter 0.6s ease-out 0s both;
}

.lottery-header.is-hidden {
  animation: header-exit 0.5s ease-out 0s both;
}

.header-banner {
  width: 1034px;
  height: 76px;
  line-height: 76px;
  margin: 0 auto;
  text-align: center;
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover;
}

.award-name {
  font-size: 30px;
  font-weight: 700;
  color: var(--accent-gold);
  text-shadow:
    0 0 3px #620700,
    0 0 10px #ff9800,
    0 0 15px #ffeb3b;
}

.prize-name {
  height: 30px;
  line-height: 30px;
  margin-top: -5px;
  margin-bottom: 8px;
  text-align: center;
  font-size: 25px;
  font-weight: 700;
  color: var(--accent-gold);
}
</style>
