import React, {
  createRef,
  forwardRef,
  useContext,
  useImperativeHandle,
  useState,
} from "react";
import { useHistory } from "react-router-dom";
import { Button, Card, Col, Empty, Modal, Row } from "antd";
import {
  BarsOutlined,
  DeleteOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import { appColors, generateImagePixel } from "../../utils";
import PresetDetail from "../Modal/PresetDetail";
import { PixelContext } from "../../context/PixelContext";
import styles from "./PresetList.module.css";
import Pixels from "../Pixels";

const PresetList = ({ hideActionItem, onSelectItem }, ref) => {
  const { savedPresets, deletePreset } = useContext(PixelContext);
  const history = useHistory();
  const [showPreview, setShowPreview] = useState(false);
  const [presetData, setPresetData] = useState();
  const presetRef = savedPresets?.map((item) => ({
    presetData: item,
    element: createRef(),
  }));

  const handleDeletePreset = (preset) => {
    Modal.confirm({
      title: "Delete",
      content: (
        <>
          <p className={styles.noPadding}>
            Are you sure to delete this preset?
          </p>
          <p className={styles.textMessage}>"{preset.presetName}"</p>
        </>
      ),
      onOk: () => {
        deletePreset(preset);
      },
    });
  };

  const handleDownloadPixel = async (pixelRef, presetInfo, format, size) => {
    if (!pixelRef?.current) return;

    try {
      const pixelElement = pixelRef.current;

      const pixelImage = await generateImagePixel(pixelElement, {
        format,
        size,
      });

      const a = document.createElement("a");
      a.style.display = "none";
      a.href = pixelImage.image;
      a.download = `${presetInfo.presetName}.${format}`;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.log(err);
    }
  };

  // const handleSelectPixel = num => {
  //   const check = presetData.pixelNumbers.includes(num)

  //   if (check) setPresetData(val => val.pixelNumbers.filter(item => item !== num))
  //   else setPresetData(val => [...val.pixelNumbers, num].sort((x, y) => x - y))
  // }

  useImperativeHandle(
    ref,
    () => ({
      pixels: presetRef?.map((item) => ({
        presetData: item.presetData,
        element: item.element.current,
      })),
    }),
    [presetRef]
  );

  return (
    <>
      {savedPresets.length ? (
        <Row gutter={[24, 8]}>
          {savedPresets.map((preset, index) => {
            const { id, presetName, presetImage, pixelNumbers } = preset;
            const loadImage = presetImage.url;

            return (
              <Col xs={24} sm={12} key={id}>
                <Card
                  key={id}
                  style={{
                    marginTop: 16,
                    cursor: onSelectItem ? "pointer" : "default",
                  }}
                  type="inner"
                  title={
                    <p
                      className={styles.itemTitle}
                      onClick={() => {
                        if (onSelectItem) return;

                        setPresetData(preset);
                        setShowPreview(true);
                      }}
                    >
                      {presetName}
                    </p>
                  }
                  bodyStyle={{ padding: 0 }}
                  cover={
                    <div style={{ width: "100%" }}>
                      <Pixels
                        fullSize={true}
                        showNumber={false}
                        presetPixels={pixelNumbers}
                        showBackgroundColor={true}
                        thumbnailMode
                        ref={presetRef[index].element}
                      />
                      {/* <img
                        src={loadImage}
                        width="100%"
                        alt={`preset-${presetName}`}
                      /> */}
                    </div>
                  }
                  actions={
                    hideActionItem
                      ? []
                      : [
                          <Button
                            type="link"
                            style={{ color: appColors.blue }}
                            icon={<BarsOutlined />}
                            onClick={() => {
                              setPresetData(preset);
                              setShowPreview(true);
                            }}
                          >
                            Detail
                          </Button>,
                          <Button
                            type="link"
                            style={{ color: appColors.green }}
                            icon={<DownloadOutlined />}
                            onClick={() =>
                              handleDownloadPixel(
                                presetRef[index].element,
                                preset,
                                "png",
                                1920
                              )
                            }
                          >
                            Download
                          </Button>,
                          <Button
                            type="link"
                            danger
                            icon={<DeleteOutlined />}
                            onClick={() => handleDeletePreset(preset)}
                          >
                            Delete
                          </Button>,
                        ]
                  }
                  onClick={() => {
                    if (!onSelectItem) return;

                    onSelectItem(preset);
                  }}
                ></Card>
              </Col>
            );
          })}
        </Row>
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No saved preset"
        >
          <Button type="primary" onClick={() => history.push("/")}>
            Create now
          </Button>
        </Empty>
      )}

      <PresetDetail
        presetData={presetData}
        showDetail={showPreview}
        onShowDetail={setShowPreview}
      />
    </>
  );
};

export default forwardRef(PresetList);
