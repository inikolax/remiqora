// Songs made online with the user's own key, the parts without a page: what may be done with an order, what is asked
// first because it may cost money, and the order itself.
import { ApiError } from '../api/http'
import type { OnlineInfo, OnlineJob, OnlineOrder, OnlineStatus } from '../api/onlineMusic'

/** Whose servers the text goes to: the service's real name, in every sentence about it. */
export const ONLINE_SERVICE = 'ACE Music'

export const isOnlineActive = (s: OnlineStatus): boolean => ['sending', 'waiting', 'downloading', 'saving'].includes(s)
/** An order that is being sent cannot be taken back, and a song being saved is already here. */
export const canStopOnline = (s: OnlineStatus): boolean => s === 'waiting' || s === 'downloading'
/** The bill as the backend knows it; null (the answer to the order was lost) is said, not guessed. */
export const billedKey = (billed: boolean | null): 'yes' | 'no' | 'unknown' => (billed == null ? 'unknown' : billed ? 'yes' : 'no')
/** Going on sends the order again (the same one): it may be the first to arrive, and then it costs money. */
export const resumeAsks = (job: Pick<OnlineJob, 'billed'>): boolean => job.billed !== true
/** Taking it off the list gives up a song that is, or may be, paid for. */
export const forgetAsks = (job: Pick<OnlineJob, 'status'>): boolean => job.status === 'stopped' || job.status === 'unconfirmed'

export type OnlineTrouble = 'key' | 'balance' | 'unreachable' | 'answerLost' | 'closed' | 'gone' | 'otherKey' | 'keyUnknown' | 'expired' | 'file' | 'other'
const BY_CODE: Record<string, OnlineTrouble> = { online_other_key: 'otherKey', online_order_key_unknown: 'keyUnknown', online_order_expired: 'expired', online_file_unavailable: 'file' }
/** The backend's code or English text as a known case; 'other' is shown as the service wrote it. */
export function onlineTrouble(error: string, code?: string | null): OnlineTrouble {
  if (code && BY_CODE[code]) return BY_CODE[code]
  if (/does not accept this key|enter an ace music api key/i.test(error)) return 'key'
  if (/balance is too low/i.test(error)) return 'balance'
  if (/answer to the order was lost/i.test(error)) return 'answerLost'
  if (/closed while the order/i.test(error)) return 'closed'
  if (/could not be reached/i.test(error)) return 'unreachable'
  if (/no longer kept/i.test(error)) return 'gone'
  return 'other'
}

/** The order was refused before anything was sent. Any other failure leaves it open: it may have gone. */
export const surelyNotOrdered = (e: unknown): boolean => e instanceof ApiError && [400, 409, 422].includes(e.status)

export interface OnlineForm { model: string; style: string; lyrics: string; instrumental: boolean; auto: boolean; duration: number; title: string; count: number }
export type OnlineProblem = 'style' | 'styleLong' | 'lyrics' | 'length'

/** What is wrong with the form; null when it can be sent. The backend checks the same. */
export function onlineProblem(form: OnlineForm, info: Pick<OnlineInfo, 'max_style' | 'duration'>): OnlineProblem | null {
  if (!form.style.trim()) return 'style'
  if (form.style.trim().length > info.max_style) return 'styleLong'
  // section tags alone are nothing to sing
  if (!form.instrumental && !form.lyrics.replace(/\[[^\]]*\]/g, '').trim()) return 'lyrics'
  if (!form.auto && !(form.duration >= info.duration.min && form.duration <= info.duration.max)) return 'length'
  return null
}

export function onlineOrder(form: OnlineForm, info: Pick<OnlineInfo, 'models' | 'max_count'>): OnlineOrder {
  return {
    model: info.models.some((m) => m.id === form.model) ? form.model : info.models[0]?.id ?? form.model,
    style: form.style.trim(), lyrics: form.instrumental ? '' : form.lyrics.trim(), instrumental: form.instrumental,
    duration: form.auto ? null : form.duration, title: form.title.trim(),
    count: Math.min(info.max_count, Math.max(1, Math.round(form.count) || 1)), confirm_billing: true,
  }
}
