export const YANDEX_METRIKA_ID = 97808515

export const GOAL_PHONE_CLICK = "phone_click"
export const GOAL_WHATSAPP_CLICK = "whatsapp_click"
export const GOAL_TELEGRAM_CLICK = "telegram_click"
export const GOAL_MAX_CLICK = "max_click"
export const GOAL_ORDER_SUBMIT = "order_submit"
export const GOAL_LK_CLICK = "lk_click"
export const GOAL_LK_LOGIN = "lk_login"
export const GOAL_LK_LEAD = "lk_lead_submit"
export const GOAL_LK_ACTION = "lk_quick_action"
export const GOAL_LK_REVIEW_CLICK = "lk_review_click"
export const GOAL_LK_REVIEW_SUBMIT = "lk_review_submit"
export const GOAL_LK_REFERRAL_COPY = "lk_referral_copy"
export const GOAL_LK_PAYMENT_NOTIFY = "lk_payment_notify"
export const GOAL_RATING_BADGE_CLICK = "rating_badge_click"

declare global {
  interface Window {
    ym?: (counterId: number, method: string, target: string, params?: Record<string, any>) => void
  }
}

export function reachGoal(goalName: string, params?: Record<string, any>) {
  if (typeof window !== "undefined") {
    if (document.cookie.includes("otelshin_no_track=1")) {
      return
    }
    try {
      if (typeof window.ym === "function") {
        window.ym(YANDEX_METRIKA_ID, "reachGoal", goalName, params)
      } else {
        console.log(`[Metrika] reachGoal: ${goalName}`, params)
      }
    } catch (e) {
      console.warn("Metrika reachGoal error:", e)
    }
  }
}
