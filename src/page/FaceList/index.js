import { Card, Col, Empty, Row } from "antd";
import React, { useContext } from "react";
import { PresetList } from "../../components";
import { PixelContext } from "../../context/PixelContext";
import styles from "./FaceList.module.css";

const face = [
  "normal-smile",
  "normal-2-smile",
  "normal-2-happy",
  "normal-a",
  "normal-i",
  "normal-u",
  "normal-e",
  "normal-o",
  "normal-2-a",
  "normal-2-i",
  "normal-2-u",
  "normal-2-e",
  "normal-2-o",
  "normal-e-2",
  "normal-2-e-2",
  "normal-no-mouth",
  "cheerful-smile",
  "cheerful-blush-wide-smile",
  "cheerful-blush-grimace",
  "cheerful-frown",
  "cheerful-happy",
  "cheerful-s-blush-happy",
  "cheerful-blush-happy",
  "cheerful-a",
  "cheerful-u",
  "cheerful-e",
  "cheerful-o",
  "cheerful-s-blush-a",
  "cheerful-s-blush-i",
  "cheerful-s-blush-u",
  "cheerful-s-blush-e",
  "cheerful-s-blush-o",
  "cheerful-blush-i",
  "cheerful-blush-u",
  "cheerful-blush-e",
  "cheerful-blush-o",
  "relax-smile",
  "relax-blush-happy",
  "relax-blush-wide-smile",
  "relax-blush-s-smile",
  "relax-blush-a",
  "relax-blush-u",
  "relax-s-blush-i",
  "relax-s-blush-u",
  "relax-s-blush-e",
  "relax-s-blush-o",
  "relax-a",
  "relax-i",
  "relax-u",
  "relax-e",
  "amazed-s-blush-wide-smile",
  "amazed-s-blush-a",
  "amazed-s-blush-i",
  "amazed-s-blush-u",
  "amazed-s-blush-e",
  "amazed-s-blush-o",
  "amazed-i",
  "amazed-e",
  "amazed-u",
  "wink-wide-smile",
  "wink-s-blush-happy",
  "wink-right-s-bush-happy",
  "blink-a",
  "sad-i",
  "sad-u",
  "sad-e",
  "sad-o",
  "sad-frawn",
  "panic",
  "panic-blush",
];

const FaceList = () => {
  const { savedPresets } = useContext(PixelContext);
  const data = face
    .map((item) => savedPresets.find((preset) => preset.presetName === item))
    .filter((item) => item);
  console.log(data);
  return (
    <div style={{ padding: 20 }}>
      {savedPresets.length ? (
        <Row gutter={[24, 8]}>
          {data.map((preset, index) => {
            const { id, presetName, presetImage } = preset;
            const loadImage = presetImage.url;

            return (
              <Col xs={24} sm={12} key={id}>
                <Card
                  key={id}
                  type="inner"
                  title={<p className={styles.itemTitle}>{index}</p>}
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
          Empty
        </Empty>
      )}
    </div>
  );
};

export default FaceList;
