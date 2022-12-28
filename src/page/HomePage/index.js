import React, { useContext, useEffect, useRef, useState } from "react";
import { Pixels, PixelSetting } from "../../components";
import { PixelContext } from "../../context/PixelContext";
import {
  AlignLeftOutlined,
  BorderInnerOutlined,
  ClearOutlined,
  CloseCircleOutlined,
  EditOutlined,
  SaveOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import styles from "./HomePage.module.css";
import { Alert, Button, Dropdown, Input, message, Modal, Space } from "antd";
import { logEvent, trackPage } from "../../services/firebase/analytics";
import SchemeDrawer from "../../components/Modal/SchemeDrawer";
import { settingList } from "../../hooks/usePixelTool";
import { generateImagePixel } from "../../utils";

const HomePage = ({ location }) => {
  const {
    pixelTool,
    selectPixel,
    addPreset,
    loadPreset,
    pixelScheme,
    handleSetScheme,
    handleSaveScheme,
    handleResetScheme,
    handleCancelScheme,
  } = useContext(PixelContext);
  const {
    settings: { state: settingState, actions: settingActions },
    showPreview,
    setShowPreview,
    showActionPixel,
    setShowActionPixel,
    result,
    setResult,
    activeScheme,
    setActiveScheme,
  } = pixelTool;
  const [showSetting, setShowSetting] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSchemeList, setShowSchemeList] = useState(false);
  const [showSchemeSave, setShowSchemeSave] = useState(false);
  const pixelRef = useRef();

  useEffect(() => {
    trackPage("Home Page");
  }, []);

  useEffect(() => {
    const { state } = location;

    if (state) {
      if (!result.length) return loadPreset(state.activate);

      Modal.confirm({
        title: "Warning!",
        content: <p>Do you want to replace current active pixels?</p>,
        onOk: () => loadPreset(state.activate),
      });
    }
  }, [location, loadPreset, result.length]);

  const handleSavePreset = async () => {
    setLoading(true);
    setError("");

    try {
      const pixelElement = pixelRef.current;

      let shownumber;
      if (settingState.shownumber) {
        shownumber = settingState.shownumber;
        settingActions.shownumber.off();
      }

      const imageMeta = {
        format: "png",
        size: 850,
      };

      const pixelImage = await generateImagePixel(pixelElement, imageMeta);

      if (shownumber) settingActions.shownumber.on();

      const res = await addPreset(presetName, pixelImage, activeScheme);

      setShowActionPixel(false);
      setPresetName("");

      message.success("Preset Saved");

      logEvent("success_add_preset", {
        presetName: res.presetName,
        pixelScheme: res.pixelScheme,
        presetLength: res.presetLength,
      });
    } catch (err) {
      console.log(err);
      setError(err);

      logEvent("failed_add_preset", { error: err.message });
    } finally {
      setLoading(false);
    }
  };

  const onSaveScheme = async () => {
    setLoading(true);

    try {
      const pixelElement = pixelRef.current;

      const schemeImage = await generateImagePixel(pixelElement, {
        format: "png",
        size: 860,
      });

      await handleSaveScheme(presetName, schemeImage);

      setShowSchemeSave(false);
      setPresetName("");
      setError();
    } catch (err) {
      console.log("save scheme error", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className={styles.pixelContainer}>
        <Pixels
          ref={pixelRef}
          fullSize={settingState.fullsize}
          showNumber={settingState.shownumber}
          setScheme={settingState.scheme}
          presetPixels={result}
          handleSelectPixel={selectPixel}
          showBackgroundColor={settingState.background}
          selectable
          activeScheme={activeScheme}
          pixelScheme={pixelScheme}
          handleSetScheme={handleSetScheme}
        />
      </div>

      <div className={styles.fabContainer}>
        <Space size={"middle"}>
          {!!result.length && (
            <Dropdown
              placement="top"
              trigger={["click"]}
              menu={{
                items: [
                  {
                    label: "See Detail",
                    icon: <AlignLeftOutlined style={{ fontSize: 16 }} />,
                    onClick: () => setShowPreview(true),
                  },
                  {
                    label: "Save Preset",
                    icon: <SaveOutlined style={{ fontSize: 16 }} />,
                    onClick: () => setShowActionPixel(true),
                  },
                  {
                    label: "Clear Pixel",
                    icon: <ClearOutlined style={{ fontSize: 16 }} />,
                    onClick: () =>
                      Modal.confirm({
                        title: "Clear all active pixel?",
                        okText: "Clear",
                        onOk: () => setResult([]),
                      }),
                  },
                ],
              }}
            >
              <div className={styles.floatButton}>
                <EditOutlined
                  className={styles.icon}
                  style={{ color: "#fff" }}
                />
              </div>
            </Dropdown>
          )}

          {settingState.scheme && (
            <Dropdown
              placement="top"
              trigger={["click"]}
              menu={{
                items: [
                  {
                    key: "save-scheme",
                    label: "Save Scheme",
                    icon: <SaveOutlined style={{ fontSize: 16 }} />,
                    onClick: () => setShowSchemeSave(true),
                  },
                  {
                    key: "reset-scheme",
                    label: "Reset scheme",
                    icon: <CloseCircleOutlined style={{ fontSize: 16 }} />,
                    onClick: () =>
                      Modal.confirm({
                        title: "Reset all selected scheme?",
                        okText: "Reset",
                        onOk: handleResetScheme,
                      }),
                  },
                  {
                    key: "cancel-scheme",
                    label: "Cancel scheme",
                    icon: <CloseCircleOutlined style={{ fontSize: 16 }} />,
                    onClick: () =>
                      Modal.confirm({
                        title: "Cancel scheme setting?",
                        okText: "Yes",
                        onOk: handleCancelScheme,
                      }),
                  },
                ],
              }}
            >
              <div className={styles.floatButton}>
                <BorderInnerOutlined
                  className={styles.icon}
                  style={{ color: "#fff" }}
                />
              </div>
            </Dropdown>
          )}

          <PixelSetting
            position="topRight"
            options={[settingList.SHOW_NUMBER]}
            showModal={showSetting}
            activeScheme={activeScheme}
            onShowModal={() => setShowSetting((state) => !state)}
            onShowSchemeList={() => setShowSchemeList(true)}
            onCloseScheme={() => setActiveScheme()}
          >
            <div className={styles.floatButton}>
              <SettingOutlined
                className={styles.icon}
                style={{ color: "#fff" }}
              />
            </div>
          </PixelSetting>
        </Space>
      </div>

      <SchemeDrawer
        open={showSchemeList}
        selectedScheme={activeScheme}
        onSelectScheme={(scheme) => setActiveScheme(scheme)}
        onClose={() => setShowSchemeList(false)}
      />

      <Modal
        open={showPreview}
        title="Preset Preview"
        zIndex="99"
        onCancel={() => setShowPreview(false)}
        footer={[
          <Button
            key={0}
            type="primary"
            onClick={() => setShowActionPixel(true)}
          >
            Save Preset
          </Button>,
        ]}
      >
        <span>Pixel: </span>
        <div className={styles.resultBox}>
          {result?.map((item) => item.pixel).join(", ")}
        </div>
        {!!result?.filter((item) => item.number)?.length && (
          <>
            <span>Number: </span>
            <div className={styles.resultBox}>
              {result?.map((item) => item.number).join(", ")}
            </div>
          </>
        )}
        <p className={styles.presetLength}>Preset length : {result.length}</p>
      </Modal>

      <Modal
        open={showActionPixel}
        title="Save Preset"
        zIndex="100"
        okText="Save"
        onOk={handleSavePreset}
        confirmLoading={loading}
        onCancel={() => {
          setShowActionPixel(false);
          setPresetName("");
          setError();
        }}
      >
        <h4>Preset Name</h4>
        <Input
          placeholder="Input preset name"
          allowClear
          autoFocus
          value={presetName}
          onChange={(e) => setPresetName(e.target.value)}
          onPressEnter={handleSavePreset}
        />
        {error && (
          <Alert message="Error" description={error.message} closable />
        )}
      </Modal>

      <Modal
        open={showSchemeSave}
        title="Save Scheme"
        zIndex="100"
        okText="Save"
        onOk={onSaveScheme}
        confirmLoading={loading}
        onCancel={() => {
          setShowSchemeSave(false);
          setPresetName("");
          setError();
        }}
      >
        <h4>Scheme Name</h4>
        <Input
          placeholder="Input preset name"
          allowClear
          autoFocus
          value={presetName}
          onChange={(e) => setPresetName(e.target.value)}
          onPressEnter={onSaveScheme}
        />
        {error && (
          <Alert message="Error" description={error.message} closable />
        )}
      </Modal>
    </>
  );
};

export default HomePage;
