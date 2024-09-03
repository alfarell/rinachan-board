import React, { useContext, useRef, useState } from "react";
import { Button, Card, Descriptions, Dropdown, Modal, Space } from "antd";
import { Pixels, PixelSetting } from "..";
import {
  DownloadOutlined,
  LoadingOutlined,
  SettingOutlined,
} from "@ant-design/icons";
// import { toJpeg, toPng, toSvg } from "html-to-image";
import { appColors, generateImagePixel } from "../../utils";
import { logEvent } from "../../services/firebase/analytics";
import { PixelContext } from "../../context/PixelContext";

const imageSizes = ["860", "1280", "1920"];

const PresetDetail = ({ showDetail, onShowDetail, presetData }) => {
  const { pixelTool } = useContext(PixelContext);
  const {
    settings: { state: settingState },
  } = pixelTool;
  const pixelRef = useRef();
  const containerRef = useRef();
  const [showSetting, setShowSetting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPixel = async (format, size) => {
    if (!pixelRef?.current) return;

    setDownloading(true);

    try {
      const pixelElement = pixelRef.current;

      const pixelImage = await generateImagePixel(pixelElement, {
        format,
        size,
      });

      const a = document.createElement("a");
      a.style.display = "none";
      a.href = pixelImage.image;
      a.download = `${presetData.presetName}.${format}`;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      logEvent("download_preset_image", { format, size });
    } catch (err) {
      console.log(err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Modal
      open={showDetail}
      title="Preset Detail"
      style={{ top: 20 }}
      width={900}
      footer={null}
      onCancel={() => onShowDetail(false)}
    >
      <Descriptions
        bordered
        size="small"
        column={1}
        labelStyle={{ minWidth: 150 }}
      >
        <Descriptions.Item label="Preset Name">
          {presetData?.presetName}
        </Descriptions.Item>
        <Descriptions.Item label="Pixel Scheme">
          {presetData?.pixelScheme?.name || "-"}
        </Descriptions.Item>
        <Descriptions.Item
          label="Pixels"
          contentStyle={{ position: "relative" }}
        >
          {presetData?.pixelNumbers?.map((item) => item.pixel)?.join(", ")}
          {/* <div style={{ paddingRight: 20 }}>
          </div>
          <Button type='link' style={{ position: 'absolute', top: 0, right: 0, }}>
            <CopyOutlined style={{ fontSize: 16 }} />
          </Button> */}
        </Descriptions.Item>
        <Descriptions.Item
          label="Numbers"
          contentStyle={{ position: "relative" }}
        >
          {presetData?.pixelNumbers
            ?.filter((item) => item.number)
            ?.map((item) => item.number)
            ?.join(", ") || "-"}
          {/* <div style={{ paddingRight: 20 }}>
          </div>
          <Button type='link' style={{ position: 'absolute', top: 0, right: 0, }}>
            <CopyOutlined style={{ fontSize: 16 }} />
          </Button> */}
        </Descriptions.Item>
        <Descriptions.Item label="Preset Length">
          {presetData?.presetLength}
        </Descriptions.Item>
      </Descriptions>
      <Card
        style={{ marginTop: 20 }}
        bodyStyle={{ padding: 0 }}
        extra={
          <>
            <Space>
              <PixelSetting
                position="bottomRight"
                showModal={showSetting}
                thumbnailMode
                targetPreset={presetData}
                onShowModal={() => setShowSetting((state) => !state)}
              >
                <Button
                  style={{ borderColor: "grey", color: "grey" }}
                  icon={<SettingOutlined />}
                >
                  Pixel setting
                </Button>
              </PixelSetting>
              <Dropdown
                trigger={["click"]}
                menu={{
                  items: [
                    {
                      label: "JPEG",
                      children: imageSizes.map((item) => ({
                        key: `JPEG-${item}`,
                        label: item,
                        disabled: downloading,
                        onClick: () => handleDownloadPixel("jpeg", item),
                      })),
                    },
                    {
                      label: "PNG",
                      children: imageSizes.map((item) => ({
                        key: `PNG-${item}`,
                        label: item,
                        disabled: downloading,
                        onClick: () => handleDownloadPixel("png", item),
                      })),
                    },
                  ],
                }}
              >
                <Button
                  type="default"
                  style={{
                    color: downloading ? "grey" : appColors.green,
                    borderColor: appColors.green,
                  }}
                  icon={
                    downloading ? <LoadingOutlined /> : <DownloadOutlined />
                  }
                  disabled={downloading}
                >
                  Download as
                </Button>
              </Dropdown>
            </Space>
          </>
        }
      >
        <div style={{ overflow: "hidden" }}>
          <Pixels
            ref={pixelRef}
            presetPixels={presetData?.pixelNumbers}
            showNumber={settingState.shownumber}
            setScheme={settingState.scheme}
            showBackgroundColor={settingState.background}
            thumbnailMode
          />
        </div>
        <div ref={containerRef}></div>
      </Card>
    </Modal>
  );
};

export default PresetDetail;
