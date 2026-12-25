<script setup lang="ts">
interface Props {
  /** 提示文字（为空时隐藏） */
  message: string
}

const props = defineProps<Props>()
</script>

<template>
  <Teleport to="body">
    <Transition name="toast-fade">
      <div v-if="props.message" class="toast-message" role="status" aria-live="polite">
        {{ props.message }}
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.toast-message {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10001;
  padding: 12px 24px;
  border-radius: 8px;
  background-color: rgba(0, 0, 0, 0.78);
  border: 1px solid rgba(254, 202, 0, 0.4);
  color: #fff;
  font-size: 16px;
  letter-spacing: 0.5px;
  pointer-events: none;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.45);
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.2s ease;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
}
</style>
