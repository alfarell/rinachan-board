import { useReducer, useState } from "react";

export const settingList = {
  FULL_SIZE: "fullsize",
  SHOW_NUMBER: "shownumber",
  SCHEME: "scheme",
  BACKGROUND: "background",
};

const initialSettings = {
  fullsize: true,
  shownumber: false,
  scheme: false,
  background: false,
};

const settingsReducer = (state = initialSettings, action) => {
  const { type, payload } = action;

  switch (type) {
    case settingList.FULL_SIZE:
      return {
        ...state,
        fullsize: payload,
      };
    case settingList.SHOW_NUMBER:
      return {
        ...state,
        shownumber: payload,
      };
    case settingList.SCHEME:
      return {
        ...state,
        scheme: payload,
      };
    case settingList.BACKGROUND:
      return {
        ...state,
        background: payload,
      };
    default:
      return initialSettings;
  }
};

const usePixelTool = () => {
  // const [activeSetting, setActiveSetting] = useState([]);
  const [setting, dispatch] = useReducer(settingsReducer, initialSettings);
  const [showPreview, setShowPreview] = useState(false);
  const [showActionPixel, setShowActionPixel] = useState(false);
  const [result, setResult] = useState([]);
  const [showNumber, setShowNumber] = useState(true);
  const [activeScheme, setActiveScheme] = useState();

  const settingActions = {
    fullsize: {
      on: () => dispatch({ type: settingList.FULL_SIZE, payload: true }),
      off: () => dispatch({ type: settingList.FULL_SIZE, payload: false }),
    },
    shownumber: {
      on: () => dispatch({ type: settingList.SHOW_NUMBER, payload: true }),
      off: () => dispatch({ type: settingList.SHOW_NUMBER, payload: false }),
    },
    scheme: {
      on: () => dispatch({ type: settingList.SCHEME, payload: true }),
      off: () => dispatch({ type: settingList.SCHEME, payload: false }),
    },
    background: {
      on: () => dispatch({ type: settingList.BACKGROUND, payload: true }),
      off: () => dispatch({ type: settingList.BACKGROUND, payload: false }),
    },
  };

  return {
    // activeSetting,
    // setActiveSetting,
    settings: {
      state: setting,
      dispatch,
      actions: settingActions,
    },
    showPreview,
    setShowPreview,
    showActionPixel,
    setShowActionPixel,
    result,
    setResult,
    showNumber,
    setShowNumber,
    activeScheme,
    setActiveScheme,
  };
};

export default usePixelTool;
