import React, { useContext, useEffect, useRef, useState } from "react";
import {
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
  Space,
  Upload,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { trackPage } from "../../services/firebase/analytics";
import { Pixels, PresetList } from "../../components";

import styles from "./AnimationPresetPage.module.css";
import { AnimationContext } from "../../context/AnimationContext";
import AnimationItem from "../../components/AnimationItem/AnimationItem";
import { durationTypeOpt } from "../../constants";

const AnimationPresetPage = () => {
  const pixelRef = useRef();
  const {
    savedAnimation,
    createAnimation,
    activeAnimation,
    loadedAudio,
    handleLoadAudio,
    handleActiveAnimation,
    handleAddAnimationItem,
  } = useContext(AnimationContext);
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [activePreset, setActivePreset] = useState();
  const [audioURL, setAudioURL] = useState();
  // const [audioLoaded, setAudioLoaded] = useState(false);
  const [openAnimationList, setOpenAnimationList] = useState(false);

  const audioRef = useRef();
  const animationFormRef = useRef();

  useEffect(() => {
    trackPage("Animation Page");
  }, []);

  useEffect(() => {
    const audioEl = audioRef.current;
    if (audioEl) {
      audioEl.ontimeupdate = (e) => {};
    }
  }, []);

  const beforeUpload = (file) => {
    if (!file.type?.includes("audio")) {
      message.error("You can only upload audio file!");
      return false;
    }

    const dataURL = URL.createObjectURL(file);
    setAudioURL(dataURL);

    const audioEl = document.createElement("audio");

    audioEl.onloadedmetadata = () => {
      if (audioEl.duration) {
        animationFormRef.current.setFieldValue("duration", audioEl.duration);
      }
    };

    audioEl.src = dataURL;
    audioEl.load();

    return false;
  };

  const handleCreateNewAnimation = () => {
    const form = animationFormRef.current;
    const duration = form.getFieldValue("duration");

    const generateDuration = () => {
      const durationType = form.getFieldValue("duration-type");

      switch (durationType) {
        case "m":
          return duration * 60;
        case "s":
          return duration;
        case "ms":
          return duration / 1000;
        default:
          return duration;
      }
    };

    createAnimation({
      name: form.getFieldValue("name"),
      duration: generateDuration(),
    });
    handleLoadAudio(audioURL);
    setAudioURL();

    setOpenCreateModal(false);
  };

  return (
    <>
      <Row style={{ height: "100%" }}>
        <Col span={8} style={{ padding: ".5rem", height: "100%" }}>
          <Card style={{ height: "100%" }} bodyStyle={{ height: "100%" }}>
            <Space>
              {!activeAnimation && (
                <Button type="primary" onClick={() => setOpenCreateModal(true)}>
                  Create Animation
                </Button>
              )}
              <Button
                type="primary"
                ghost
                onClick={() => setOpenAnimationList(true)}
              >
                Select Animation
              </Button>
              {activeAnimation && (
                <Upload
                  accept="audio/*"
                  type="select"
                  multiple={false}
                  showUploadList={false}
                  beforeUpload={(file) => {
                    if (!file.type?.includes("audio")) {
                      message.error("You can only upload audio file!");
                      return false;
                    }

                    const dataURL = URL.createObjectURL(file);
                    handleLoadAudio(dataURL);

                    return false;
                  }}
                >
                  <Button icon={<UploadOutlined />}>Upload Audio</Button>
                </Upload>
              )}
            </Space>
            {activeAnimation && (
              <div className={styles.presetListContainer}>
                <PresetList
                  hideActionItem
                  onSelectItem={(preset) => handleAddAnimationItem(preset)}
                />
              </div>
            )}
          </Card>
        </Col>
        <Col span={16} className={styles.playerContainer}>
          <div className={styles.pixelSection}>
            <Card style={{ height: "100%" }}>
              <div className={styles.pixelContainer}>
                <Pixels
                  ref={pixelRef}
                  presetPixels={activePreset}
                  showBackgroundColor={true}
                  thumbnailMode
                  selectable={false}
                />
              </div>
            </Card>
          </div>
          <div className={styles.controller}>
            <Card style={{ height: "100%" }}>
              {loadedAudio && (
                <audio
                  controls
                  src={loadedAudio || ""}
                  ref={audioRef}
                  className={styles.audioPlayer}
                ></audio>
              )}

              <div className={styles.animationSeekbar}>
                {activeAnimation?.animationPreset?.map((item, index) => {
                  return (
                    <AnimationItem key={index} {...item} itemIndex={index} />
                  );
                })}
              </div>
            </Card>
          </div>
        </Col>
      </Row>

      <Modal
        title="Create New Animation"
        centered
        open={openCreateModal}
        okText="Create"
        onOk={handleCreateNewAnimation}
        onCancel={() => setOpenCreateModal(false)}
      >
        <Form ref={animationFormRef} autoComplete="off" layout="vertical">
          <Form.Item name="name" label="Animation name">
            <Input placeholder="Animation name" />
          </Form.Item>
          <Form.Item name="duration" label="Duration">
            <InputNumber
              placeholder="Duration"
              disabled={!!audioURL}
              addonAfter={
                <Form.Item name="duration-type" noStyle initialValue={"s"}>
                  <Select options={durationTypeOpt}></Select>
                </Form.Item>
              }
            />
          </Form.Item>
          <Divider plain orientation="left" style={{ margin: "0 0 16px" }}>
            or
          </Divider>
          <Upload
            accept="audio/*"
            type="select"
            multiple={false}
            beforeUpload={beforeUpload}
            onRemove={() => {
              animationFormRef.current.setFieldValue("duration", "");
              setAudioURL();
            }}
          >
            <Button icon={<UploadOutlined />}>Upload Audio</Button>
          </Upload>
        </Form>
      </Modal>
      <Modal
        title="Create New Animation"
        centered
        open={openAnimationList}
        okText="Create"
        onOk={handleCreateNewAnimation}
        onCancel={() => setOpenAnimationList(false)}
      >
        {savedAnimation?.map((item) => {
          return (
            <Card
              key={item.id}
              title={item.name}
              onClick={() => {
                handleActiveAnimation(item);
                setOpenAnimationList(false);
              }}
            >
              {item.duration}
            </Card>
          );
        })}
        {!savedAnimation?.length && <p>No data</p>}
      </Modal>
    </>
  );
};

export default AnimationPresetPage;
