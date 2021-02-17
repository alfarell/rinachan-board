import { analytics } from './firebaseAnalytics'

export const trackPage = page => {
  analytics.logEvent('page_view', { page })
}

export const logEvent = (event, params) => {
  if (params) {
    analytics.logEvent(event, params)
  } else {
    analytics.logEvent(event)
  }
}