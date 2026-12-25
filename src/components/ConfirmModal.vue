<script setup lang="ts">
interface Props {
  /** 是否显示确认弹窗 */
  open: boolean
  /** 弹窗标题 */
  title: string
  /** 提示正文 */
  message: string
  /** 确认按钮文字 */
  confirmText?: string
  /** 取消按钮文字 */
  cancelText?: string
}

interface Emits {
  confirm: []
  cancel: []
}

const props = withDefaults(defineProps<Props>(), {
  confirmText: '确定',
  cancelText: '取消',
})
const emit = defineEmits<Emits>()
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.open"
      class="confirm-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="props.title"
      @click.self="emit('cancel')"
    >
      <div class="confirm-panel">
        <h2 class="confirm-title">{{ props.title }}</h2>
        <p class="confirm-message">{{ props.message }}</p>
        <div class="confirm-actions">
          <button type="button" class="confirm-btn is-cancel" @click="emit('cancel')">
            {{ props.cancelText }}
          </button>
          <button type="button" class="confirm-btn is-confirm" @click="emit('confirm')">
            {{ props.confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.confirm-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background-color: rgba(0, 0, 0, 0.58);
  display: flex;
  align-items: center;
  justify-content: center;
}

.confirm-panel {
  width: min(500px, 90vw);
  padding: 26px 32px 24px;
  border-radius: 12px;
  border: 1px solid rgba(254, 202, 0, 0.55);
  background: linear-gradient(180deg, rgba(64, 6, 10, 0.96), rgba(32, 2, 5, 0.98));
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.65), 0 0 24px rgba(255, 152, 0, 0.22);
  color: #fff;
  text-align: center;
}

.confirm-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--accent-gold);
}

.confirm-message {
  margin-top: 14px;
  font-size: 16px;
  line-height: 1.6;
  color: rgba(255, 240, 210, 0.92);
}

.confirm-actions {
  margin-top: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.confirm-btn {
  min-width: 96px;
  height: 38px;
  padding: 0 20px;
  border-radius: 20px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: filter 0.15s ease, transform 0.12s ease;
}

.confirm-btn:hover {
  filter: brightness(1.1);
}

.confirm-btn:active {
  transform: scale(0.96);
}

.confirm-btn.is-cancel {
  border: 1px solid rgba(255, 224, 160, 0.45);
  background: rgba(255, 255, 255, 0.08);
  color: var(--accent-gold-soft);
}

.confirm-btn.is-confirm {
  border: 0;
  background: linear-gradient(180deg, #ffcb3b, #e38600);
  color: #3a0700;
}
</style>
