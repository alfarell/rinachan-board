import { analytics } from "./firebaseSetup";
import { logEvent as analyticEvent } from "firebase/analytics";

export const trackPage = (page) => {
  analyticEvent(analytics, "page_view", { page });
};

export const logEvent = (event, params) => {
  if (params) {
    analyticEvent(analytics, event, params);
  } else {
    analyticEvent(analytics, event);
  }
};
