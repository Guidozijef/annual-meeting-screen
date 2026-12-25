import { computed, onUnmounted, readonly, ref, shallowRef, watch } from 'vue'
import type {
  LotteryPhase,
  LotteryWallConfig,
  Participant,
  PrizeConfig,
  WinnerRecord,
} from '@/types/lottery'

interface UseLotteryOptions {
  prizes: readonly PrizeConfig[]
  participants: readonly Participant[]
  wallConfig: LotteryWallConfig
  storageKey: string
  onNotify: (message: string) => void
  onStartEffect: () => void
  onRevealEffect: () => void
  onCloseRevealEffect: () => void
}

type WinnerMap = Record<string, WinnerRecord[]>

/**
 * 校验并反序列化 localStorage 中保存的中奖记录，防止脏数据或被篡改字段导致异常。
 */
function loadPersistedWinners(storageKey: string): WinnerMap {
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {}
    }

    const result: WinnerMap = {}
    for (const [prizeId, list] of Object.entries(parsed)) {
      if (!Array.isArray(list)) continue
      result[prizeId] = list.filter((item): item is WinnerRecord => {
        if (!item || typeof item !== 'object') return false
        const candidate = item as Record<string, unknown>
        return (
          typeof candidate.recordId === 'string' &&
          typeof candidate.prizeId === 'string' &&
          typeof candidate.participantId === 'string' &&
          typeof candidate.name === 'string' &&
          typeof candidate.photoUrl === 'string' &&
          typeof candidate.wonAt === 'number'
        )
      })
    }
    return result
  } catch {
    return {}
  }
}

function savePersistedWinners(storageKey: string, winners: WinnerMap): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(winners))
  } catch {
    // 隐私模式或配额超限时静默降级，仅维持内存状态
  }
}

/**
 * 生成安全的无偏随机索引 [0, max)。
 */
function secureRandomInt(max: number): number {
  if (max <= 1) return 0
  if (typeof window.crypto?.getRandomValues === 'function') {
    const limit = Math.floor(0xffffffff / max) * max
    const buf = new Uint32Array(1)
    let value = 0
    do {
      window.crypto.getRandomValues(buf)
      value = buf[0] ?? 0
    } while (value >= limit)
    return value % max
  }
  return Math.floor(Math.random() * max)
}

/**
 * 使用 Fisher-Yates 洗牌从候选池公平抽取指定人数。
 */
function sampleParticipants(pool: readonly Participant[], count: number): Participant[] {
  const copy = [...pool]
  const target = Math.min(count, copy.length)
  for (let i = 0; i < target; i++) {
    const swapIndex = i + secureRandomInt(copy.length - i)
    const temp = copy[i]
    copy[i] = copy[swapIndex] as Participant
    copy[swapIndex] = temp as Participant
  }
  return copy.slice(0, target)
}

function generateRecordId(): string {
  if (typeof window.crypto?.randomUUID === 'function') {
    return window.crypto.randomUUID()
  }
  return `win-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * 照片墙抽奖核心状态机 composable。
 * 状态流转严格对齐原站：idle(1) → drawing(2) → revealed(3) → idle(1)，以及 idle(1) ↔ list(4)。
 */
export function useLottery(options: UseLotteryOptions) {
  const _phase = shallowRef<LotteryPhase>('idle')
  const _prizeIndex = shallowRef(0)
  const _drawCount = shallowRef(options.prizes[0]?.defaultDrawCount ?? 1)
  const _isStopReady = shallowRef(false)
  const _isStartLocked = shallowRef(false)
  const _winnersByPrize = ref<WinnerMap>(loadPersistedWinners(options.storageKey))
  const _lastRoundWinners = ref<WinnerRecord[]>([])

  let pendingWinners: WinnerRecord[] = []
  let stopUnlockTimer: number | null = null
  let startLockTimer: number | null = null

  const currentPrize = computed<PrizeConfig | null>(
    () => options.prizes[_prizeIndex.value] ?? null,
  )

  const currentPrizeWinners = computed<WinnerRecord[]>(() => {
    const prize = currentPrize.value
    if (!prize) return []
    return _winnersByPrize.value[prize.id] ?? []
  })

  const currentWinnerCount = computed(() => currentPrizeWinners.value.length)

  const currentRemainingQuota = computed(() => {
    const prize = currentPrize.value
    if (!prize) return 0
    return Math.max(0, prize.totalCount - currentWinnerCount.value)
  })

  const eligibleParticipants = computed<Participant[]>(() => {
    if (options.wallConfig.allowRepeatWinner) {
      return [...options.participants]
    }
    const wonIds = new Set<string>()
    for (const records of Object.values(_winnersByPrize.value)) {
      for (const record of records) {
        wonIds.add(record.participantId)
      }
    }
    return options.participants.filter((person) => !wonIds.has(person.id))
  })

  const displayedWinners = computed<WinnerRecord[]>(() =>
    _phase.value === 'list' ? currentPrizeWinners.value : _lastRoundWinners.value,
  )

  const actionButtonText = computed(() => {
    if (_phase.value === 'drawing') {
      return _isStopReady.value ? '停止' : '开始'
    }
    if (_phase.value === 'revealed' || _phase.value === 'list') {
      return '关闭'
    }
    return '开始'
  })

  const isWallSpinningFast = computed(() => _phase.value === 'drawing')
  const isWallVisible = computed(() => _phase.value === 'idle' || _phase.value === 'drawing')

  // 切换奖项时自动同步该奖项预设的默认单次抽取人数
  watch(
    currentPrize,
    (prize) => {
      if (!prize) {
        _drawCount.value = 1
        return
      }
      const nextDefault = Math.min(Math.max(1, prize.defaultDrawCount), Math.max(1, prize.totalCount))
      _drawCount.value = nextDefault
    },
    { immediate: true },
  )

  // 中奖数据变化时自动写入 localStorage
  watch(
    _winnersByPrize,
    (nextWinners) => {
      savePersistedWinners(options.storageKey, nextWinners)
    },
    { deep: true },
  )

  function clearTimers(): void {
    if (stopUnlockTimer !== null) {
      window.clearTimeout(stopUnlockTimer)
      stopUnlockTimer = null
    }
    if (startLockTimer !== null) {
      window.clearTimeout(startLockTimer)
      startLockTimer = null
    }
  }

  function sanitizeDrawCount(rawValue: string | number): number {
    const prize = currentPrize.value
    const maxAllowed = Math.max(1, prize?.totalCount ?? 1)
    const numeric = typeof rawValue === 'number' ? rawValue : Number.parseInt(rawValue.replace(/\D/g, ''), 10)
    if (!Number.isFinite(numeric) || numeric < 1) {
      return 1
    }
    return Math.min(Math.floor(numeric), maxAllowed)
  }

  function setDrawCount(rawValue: string | number): void {
    if (_phase.value !== 'idle') return
    _drawCount.value = sanitizeDrawCount(rawValue)
  }

  function adjustDrawCount(delta: number): void {
    if (_phase.value !== 'idle') return
    setDrawCount(_drawCount.value + delta)
  }

  function selectPrevPrize(): void {
    if (_phase.value !== 'idle' || options.prizes.length === 0) return
    _prizeIndex.value = (_prizeIndex.value - 1 + options.prizes.length) % options.prizes.length
  }

  function selectNextPrize(): void {
    if (_phase.value !== 'idle' || options.prizes.length === 0) return
    _prizeIndex.value = (_prizeIndex.value + 1) % options.prizes.length
  }

  function startDraw(): void {
    if (_phase.value !== 'idle' || _isStartLocked.value) return
    const prize = currentPrize.value
    if (!prize) {
      options.onNotify('请先在配置文件中添加奖项')
      return
    }

    const validCount = sanitizeDrawCount(_drawCount.value)
    _drawCount.value = validCount

    if (currentRemainingQuota.value <= 0) {
      options.onNotify(`「${prize.awardName}」已全部抽完`)
      return
    }

    if (validCount > currentRemainingQuota.value) {
      options.onNotify(`该奖项剩余名额仅 ${currentRemainingQuota.value} 人`)
      return
    }

    const candidates = eligibleParticipants.value
    if (candidates.length < validCount) {
      options.onNotify(
        candidates.length === 0
          ? '抽奖照片数量不足，所有人员已中奖'
          : `抽奖照片数量不足，当前仅剩 ${candidates.length} 人未中奖`,
      )
      return
    }

    _isStartLocked.value = true
    startLockTimer = window.setTimeout(() => {
      startLockTimer = null
      _isStartLocked.value = false
    }, 800)

    const picked = sampleParticipants(candidates, validCount)
    const timestamp = Date.now()
    pendingWinners = picked.map((person) => ({
      recordId: generateRecordId(),
      prizeId: prize.id,
      participantId: person.id,
      name: person.name,
      subtitle: person.subtitle,
      photoUrl: person.photoUrl,
      wonAt: timestamp,
    }))

    // 先切换状态触发隐藏顶底、播放 hidebox 视频和 6 倍速环幕滚动
    _lastRoundWinners.value = []
    _isStopReady.value = false
    _phase.value = 'drawing'
    options.onStartEffect()

    // 与原站一致：滚动 3 秒后解锁“停止”按钮与底部呼吸闪烁提示
    stopUnlockTimer = window.setTimeout(() => {
      stopUnlockTimer = null
      if (_phase.value === 'drawing') {
        _isStopReady.value = true
      }
    }, options.wallConfig.stopUnlockDelayMs)
  }

  function stopDraw(): void {
    if (_phase.value !== 'drawing' || !_isStopReady.value) return
    const prize = currentPrize.value
    if (!prize) return

    clearTimers()
    _isStopReady.value = false

    // 揭晓瞬间才正式落库，避免抽奖途中刷新页面丢失本轮结果
    const existing = _winnersByPrize.value[prize.id] ?? []
    _winnersByPrize.value = {
      ..._winnersByPrize.value,
      [prize.id]: [...existing, ...pendingWinners],
    }
    _lastRoundWinners.value = [...pendingWinners]
    pendingWinners = []

    _phase.value = 'revealed'
    options.onRevealEffect()
  }

  function handlePrimaryAction(): void {
    if (_phase.value === 'idle') {
      startDraw()
    } else if (_phase.value === 'drawing') {
      stopDraw()
    } else {
      closeOverlay()
    }
  }

  function openWinnerList(): void {
    if (_phase.value === 'list') {
      closeOverlay()
      return
    }
    if (_phase.value !== 'idle') return
    _phase.value = 'list'
  }

  function closeOverlay(): void {
    if (_phase.value !== 'revealed' && _phase.value !== 'list') return
    const wasRevealed = _phase.value === 'revealed'
    _phase.value = 'idle'
    _isStopReady.value = false
    if (wasRevealed) {
      _lastRoundWinners.value = []
      options.onCloseRevealEffect()
    }
  }

  function deleteWinner(recordId: string): void {
    const prize = currentPrize.value
    if (!prize) return
    const existing = _winnersByPrize.value[prize.id] ?? []
    const nextPrizeList = existing.filter((item) => item.recordId !== recordId)
    if (nextPrizeList.length === existing.length) return

    _winnersByPrize.value = {
      ..._winnersByPrize.value,
      [prize.id]: nextPrizeList,
    }
    _lastRoundWinners.value = _lastRoundWinners.value.filter((item) => item.recordId !== recordId)
    options.onNotify('已删除该中奖记录')
  }

  function clearCurrentPrizeWinners(): void {
    const prize = currentPrize.value
    if (!prize) return
    _winnersByPrize.value = {
      ..._winnersByPrize.value,
      [prize.id]: [],
    }
    _lastRoundWinners.value = []
    options.onNotify(`已清空「${prize.awardName}」中奖名单`)
  }

  onUnmounted(clearTimers)

  return {
    phase: readonly(_phase),
    currentPrize,
    currentPrizeWinners,
    currentWinnerCount,
    currentRemainingQuota,
    drawCount: readonly(_drawCount),
    isStopReady: readonly(_isStopReady),
    displayedWinners,
    actionButtonText,
    isWallSpinningFast,
    isWallVisible,
    setDrawCount,
    adjustDrawCount,
    selectPrevPrize,
    selectNextPrize,
    handlePrimaryAction,
    openWinnerList,
    closeOverlay,
    deleteWinner,
    clearCurrentPrizeWinners,
  }
}
