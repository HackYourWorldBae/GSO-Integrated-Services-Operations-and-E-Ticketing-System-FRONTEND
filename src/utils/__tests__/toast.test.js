import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { toast, useToast } from '../toast'
import { TOAST_CATALOG, TOAST_DEFAULTS, listToastCatalog } from '@/constants/toastCatalog'

describe('universal toast notification store', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-26T12:00:00Z'))
    toast.clearAll()
    toast.configure({
      maxVisible: TOAST_DEFAULTS.maxVisible,
      dedupeWindowMs: TOAST_DEFAULTS.dedupeWindowMs,
      pauseOnHover: TOAST_DEFAULTS.pauseOnHover,
      durationByType: { ...TOAST_DEFAULTS.durationByType },
    })
  })

  afterEach(() => {
    toast.clearAll()
    vi.useRealTimers()
  })

  it('adds success, error, warning, warn, and info toasts with expected types and durations', () => {
    const { toasts } = useToast()

    toast.success('Saved!')
    toast.error('Failed!')
    toast.warning('Careful!')
    toast.info('FYI')

    expect(toasts.value).toHaveLength(4)
    expect(toasts.value.map((t) => t.type)).toEqual(['success', 'error', 'warning', 'info'])
    expect(toasts.value[0].duration).toBe(TOAST_DEFAULTS.durationByType.success)
    expect(toasts.value[1].duration).toBe(TOAST_DEFAULTS.durationByType.error)
    expect(toasts.value[2].duration).toBe(TOAST_DEFAULTS.durationByType.warning)
    expect(toasts.value[3].duration).toBe(TOAST_DEFAULTS.durationByType.info)

    toast.clearAll()
    toast.warn('Legacy alias')
    expect(toasts.value[0].type).toBe('warning')
  })

  it('auto-dismisses via JS timers independent of CSS animations', () => {
    const { toasts } = useToast()
    toast.success('Complete', { duration: 4000 })

    expect(toasts.value).toHaveLength(1)
    vi.advanceTimersByTime(2000)
    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0].progress).toBeCloseTo(50, 0)

    vi.advanceTimersByTime(2000)
    expect(toasts.value).toHaveLength(0)
  })

  it('pauses countdown and resumes with accurate remaining time', () => {
    const { toasts } = useToast()
    const id = toast.info('Hold to read', { duration: 4000 })

    vi.advanceTimersByTime(1500)
    toast.pause(id)
    expect(toasts.value[0].paused).toBe(true)
    const pausedProgress = toasts.value[0].progress

    // Advancing while paused must NOT dismiss or drain progress
    vi.advanceTimersByTime(10000)
    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0].progress).toBe(pausedProgress)

    toast.resume(id)
    expect(toasts.value[0].paused).toBe(false)

    vi.advanceTimersByTime(2400)
    expect(toasts.value).toHaveLength(1)

    vi.advanceTimersByTime(150)
    expect(toasts.value).toHaveLength(0)
  })

  it('deduplicates identical toasts fired inside the dedupe window', () => {
    const { toasts } = useToast()
    const id1 = toast.error('Network failed')
    vi.advanceTimersByTime(200)
    const id2 = toast.error('Network failed')

    expect(id2).toBe(id1)
    expect(toasts.value).toHaveLength(1)

    vi.advanceTimersByTime(TOAST_DEFAULTS.dedupeWindowMs + 100)
    const id3 = toast.error('Network failed')
    expect(id3).not.toBe(id1)
    expect(toasts.value).toHaveLength(2)
  })

  it('enforces maxVisible by evicting the oldest non-persistent toast', () => {
    const { toasts } = useToast()
    toast.configure({ maxVisible: 3 })

    toast.info('Pinned alert', { autoClose: false })
    toast.success('First ephemeral')
    toast.success('Second ephemeral')
    toast.success('Third ephemeral')

    expect(toasts.value).toHaveLength(3)
    const messages = toasts.value.map((t) => t.message)
    expect(messages).toContain('Pinned alert')
    expect(messages).not.toContain('First ephemeral')
    expect(messages).toContain('Third ephemeral')
  })

  it('supports legacy autoClose: false for persistent toasts', () => {
    const { toasts } = useToast()
    const id = toast.warning('Manual dismiss required', { autoClose: false })

    expect(toasts.value[0].persistent).toBe(true)
    vi.advanceTimersByTime(60000)
    expect(toasts.value).toHaveLength(1)

    toast.dismiss(id)
    expect(toasts.value).toHaveLength(0)
  })

  it('triggers catalog entries with formatted messages and supports overrides', () => {
    const { toasts } = useToast()
    toast.trigger('FEEDBACK_SUBMITTED', { ticketId: 'FGMU-TIC-6-2026' })

    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0].type).toBe('success')
    expect(toasts.value[0].title).toBe('Evaluation Submitted')
    expect(toasts.value[0].message).toContain('#FGMU-TIC-6-2026')
    expect(toasts.value[0].catalogKey).toBe('FEEDBACK_SUBMITTED')

    toast.trigger('STUDENT_SERVICE_RESTRICTED', { service: 'Welding' }, { type: 'error' })
    expect(toasts.value[1].type).toBe('error')
    expect(toasts.value[1].message).toContain('Welding')
  })

  it('falls back safely when triggering an unknown catalog key', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { toasts } = useToast()

    toast.trigger('NON_EXISTENT_KEY', {}, { message: 'Fallback notice' })
    expect(warnSpy).toHaveBeenCalledTimes(1)
    expect(toasts.value[0].type).toBe('info')
    expect(toasts.value[0].message).toBe('Fallback notice')

    warnSpy.mockRestore()
  })

  it('exports a complete and valid toast catalog via listToastCatalog()', () => {
    const items = listToastCatalog()
    const keys = Object.keys(TOAST_CATALOG)

    expect(items.length).toBe(keys.length)
    expect(items.length).toBeGreaterThanOrEqual(20)
    for (const item of items) {
      expect(item.key).toBeTruthy()
      expect(item.category).toBeTruthy()
      expect(['success', 'info', 'warning', 'error']).toContain(item.type)
      expect(item.title).toBeTruthy()
      expect(item.trigger).toBeTruthy()
      expect(item.duration).toBeGreaterThan(0)
    }
  })
})
