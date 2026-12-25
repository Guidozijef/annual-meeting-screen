import { onUnmounted, readonly, shallowRef } from 'vue'
import type { LotteryAssetsConfig } from '@/types/lottery'

/**
 * 大屏音频调度 composable。
 * - 管理背景音乐（BGM）、抽奖滚动音效（loop）与开奖揭晓音效三路音频
 * - 遵守浏览器自动播放限制：静默捕获 NotAllowedError，并在用户首次交互后自动解锁
 * - 通过递增 token 校验延迟恢复 BGM 的定时器，杜绝“快速重启抽奖后 BGM 误播”竞态
 */
export function useLotteryAudio(assets: LotteryAssetsConfig) {
  const _isUnlocked = shallowRef(false)

  const bgm = assets.bgmAudio ? createAudio(assets.bgmAudio, true, 0.55) : null
  const rolling = assets.rollingAudio ? createAudio(assets.rollingAudio, true, 0.85) : null
  const reveal = assets.revealAudio ? createAudio(assets.revealAudio, false, 0.9) : null

  let bgmResumeTimer: number | null = null
  let audioToken = 0

  function createAudio(src: string, loop: boolean, volume: number): HTMLAudioElement {
    const audio = new Audio(src)
    audio.preload = 'auto'
    audio.loop = loop
    audio.volume = volume
    return audio
  }

  function clearResumeTimer(): void {
    if (bgmResumeTimer !== null) {
      window.clearTimeout(bgmResumeTimer)
      bgmResumeTimer = null
    }
  }

  function safePlay(audio: HTMLAudioElement | null): void {
    if (!audio) return
    audio.play().catch(() => {
      // 浏览器策略拦截未交互前的自动播放属于预期行为，不抛出未捕获异常
    })
  }

  function safePause(audio: HTMLAudioElement | null, resetTime = false): void {
    if (!audio) return
    audio.pause()
    if (resetTime) {
      try {
        audio.currentTime = 0
      } catch {
        // 音频尚未加载元数据时忽略 currentTime 复位错误
      }
    }
  }

  /**
   * 首次用户点击或按键时尝试播放待机 BGM。
   */
  function unlockAndPlayBgm(): void {
    if (_isUnlocked.value) return
    _isUnlocked.value = true
    if (!bgm) return
    bgm.play().catch(() => {
      // 若浏览器仍拦截（如静音策略），保持标志位等待后续操作
    })
  }

  /**
   * 进入抽奖高速滚动阶段：暂停 BGM，从头循环播放滚动音效。
   */
  function startRolling(): void {
    audioToken++
    _isUnlocked.value = true
    clearResumeTimer()
    safePause(bgm)
    safePause(reveal, true)
    safePause(rolling, true)
    safePlay(rolling)
  }

  /**
   * 停止抽奖进入揭晓阶段：停止滚动音效，播放开奖音效。
   */
  function playReveal(): void {
    audioToken++
    clearResumeTimer()
    safePause(rolling, true)
    safePause(reveal, true)
    safePlay(reveal)
  }

  /**
   * 关闭揭晓页返回待机：立即停止开奖音效，1 秒后恢复 BGM（与原站时序一致）。
   */
  function returnToIdle(): void {
    const currentToken = ++audioToken
    clearResumeTimer()
    safePause(rolling, true)
    safePause(reveal, true)
    bgmResumeTimer = window.setTimeout(() => {
      bgmResumeTimer = null
      if (audioToken === currentToken) {
        safePlay(bgm)
      }
    }, 1000)
  }

  onUnmounted(() => {
    clearResumeTimer()
    safePause(bgm, true)
    safePause(rolling, true)
    safePause(reveal, true)
  })

  return {
    isUnlocked: readonly(_isUnlocked),
    unlockAndPlayBgm,
    startRolling,
    playReveal,
    returnToIdle,
  }
}
