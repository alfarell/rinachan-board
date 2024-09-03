import React, { useContext } from "react";
import { Switch, Popover, Space, Divider, Button } from "antd";

import { settingList } from "../../hooks/usePixelTool";
import { PixelContext } from "../../context/PixelContext";

const pixelSettings = [
  {
    label: "Show number",
    value: settingList.SHOW_NUMBER,
  },
  {
    label: "Show background",
    value: settingList.BACKGROUND,
  },
  // {
  //   label: "Full size mode",
  //   value: settingList.FULL_SIZE,
  // },
];

const PixelSetting = ({
  children,
  options = pixelSettings.map((item) => item.value),
  thumbnailMode,
  position,
  showModal,
  targetPreset,
  activeScheme,
  onShowModal,
  onShowSchemeList,
  onCloseScheme,
}) => {
  const { pixelTool } = useContext(PixelContext);
  const {
    settings: { state: settingState, dispatch: settingDispatch },
  } = pixelTool;

  return (
    <Popover
      title="Setting"
      content={
        <Space direction="vertical">
          {pixelSettings
            ?.filter((item) => options.includes(item.value))
            ?.filter((item) => {
              const isShowNumber = item.value === settingList.SHOW_NUMBER;

              if (targetPreset && isShowNumber && !targetPreset?.pixelScheme)
                return false;

              return item;
            })
            ?.map((item, i) => {
              return (
                <Space key={i}>
                  <Switch
                    disabled={!thumbnailMode && !activeScheme}
                    defaultChecked={settingState[item.value]}
                    onChange={(val) =>
                      settingDispatch({ type: item.value, payload: val })
                    }
                  />
                  <span style={{ whiteSpace: "nowrap" }}>{item.label}</span>
                </Space>
              );
            })}

          {!thumbnailMode && (
            <>
              <Divider style={{ margin: "16px 0" }} />
              <Button
                type="primary"
                ghost={!!activeScheme}
                onClick={onShowSchemeList}
              >
                {activeScheme ? activeScheme.name : "Select Scheme"}
              </Button>
              {!!activeScheme && (
                <Button type="link" color="primary" onClick={onCloseScheme}>
                  Close Scheme
                </Button>
              )}
            </>
          )}
        </Space>
      }
      overlayStyle={{ width: "min-width" }}
      trigger="click"
      placement={position}
      open={showModal}
      onOpenChange={onShowModal}
    >
      {children}
    </Popover>
  );
};

export default PixelSetting;
