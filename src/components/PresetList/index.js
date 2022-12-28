import React, { useContext, useState } from "react";
import { useHistory } from "react-router-dom";
import { Button, Card, Col, Empty, Modal, Row } from "antd";
import { BarsOutlined, DeleteOutlined } from "@ant-design/icons";
import { appColors } from "../../utils";
import PresetDetail from "../Modal/PresetDetail";
import { PixelContext } from "../../context/PixelContext";
import styles from "./PresetList.module.css";

const PresetList = () => {
  const { savedPresets, deletePreset } = useContext(PixelContext);
  const history = useHistory();
  const [showPreview, setShowPreview] = useState(false);
  const [presetData, setPresetData] = useState();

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

  // const handleSelectPixel = num => {
  //   const check = presetData.pixelNumbers.includes(num)

  //   if (check) setPresetData(val => val.pixelNumbers.filter(item => item !== num))
  //   else setPresetData(val => [...val.pixelNumbers, num].sort((x, y) => x - y))
  // }

  return (
    <>
      {savedPresets.length ? (
        <Row gutter={[24, 8]}>
          {savedPresets.map((preset) => {
            const { id, presetName, presetImage } = preset;
            const loadImage = presetImage.url;

            return (
              <Col xs={24} sm={12} key={id}>
                <Card
                  key={id}
                  style={{ marginTop: 16 }}
                  type="inner"
                  title={
                    <p
                      className={styles.itemTitle}
                      onClick={() => {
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
                      <img
                        src={loadImage}
                        width="100%"
                        alt={`preset-${presetName}`}
                      />
                    </div>
                  }
                  actions={[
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
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => handleDeletePreset(preset)}
                    >
                      Delete
                    </Button>,
                  ]}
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

export default PresetList;
