<script setup lang="ts">
interface Props {
  /** 当前奖品展示图片路径 */
  prizeImage: string
  /** 奖品名称（用于图片 alt） */
  prizeName: string
  /** 外围金色火焰粒子光环图路径 */
  auraImage: string
  /** 抽奖中叠加的光爆背图路径 */
  burstImage: string
  /** 是否处于抽奖中 */
  isDrawing: boolean
  /** 是否隐藏（揭晓态/名单态） */
  hidden: boolean
}

const props = defineProps<Props>()
</script>

<template>
  <div v-show="!props.hidden" class="award-box" :class="{ 'is-drawing': props.isDrawing }">
    <div class="award-image-wrap">
      <img
        :src="props.prizeImage"
        :alt="props.prizeName"
        class="award-image"
        draggable="false"
      />
    </div>
    <div
      class="award-aura"
      :style="{ backgroundImage: `url(${props.auraImage})` }"
    />
    <div
      v-if="props.isDrawing"
      class="award-burst"
      :style="{ backgroundImage: `url(${props.burstImage})` }"
    />
  </div>
</template>

<style scoped>
.award-box {
  position: relative;
  width: 500px;
  height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: award-box-enter 1s ease-out 0s both;
}

.award-box.is-drawing {
  animation: award-box-shine 2s ease-out 0s both;
}

.award-image-wrap {
  position: relative;
  z-index: 2;
  width: 500px;
  height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.award-image {
  width: 250px;
  height: 250px;
  object-fit: contain;
  display: block;
}

.award-aura {
  position: absolute;
  inset: 0;
  z-index: 1;
  background-repeat: no-repeat;
  background-size: cover;
  pointer-events: none;
}

.award-burst {
  position: absolute;
  inset: 0;
  z-index: 0;
  background-repeat: no-repeat;
  background-size: cover;
  pointer-events: none;
}
</style>
