import React, { useContext } from "react";
import {
  DeleteOutlined,
  ExportOutlined,
  ImportOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  Drawer,
  message,
  Modal,
  Row,
  Space,
  Upload,
} from "antd";
import { appColors, exportDataFile } from "../../utils";
import { PixelContext } from "../../context/PixelContext";

import styles from "./SchemeDrawer.module.css";
import { logEvent } from "../../services/firebase/analytics";

const SchemeDrawer = ({ open, onClose, selectedScheme, onSelectScheme }) => {
  const { savedScheme, handleImportScheme, handleDeleteScheme, pixelTool } =
    useContext(PixelContext);

  const {
    settings: { actions: settingActions },
    result,
    setResult,
  } = pixelTool;

  const beforeUpload = (file) => {
    if (file.type !== "application/json") {
      message.error("You can only upload JSON file!");
      return false;
    }

    const findSchemeProperty = (data) => {
      return (
        !data.hasOwnProperty("id") ||
        !data.hasOwnProperty("name") ||
        !data.hasOwnProperty("scheme")
      );
    };

    const onReaderLoad = async (e) => {
      const parseJsonResult = JSON.parse(e.target.result);
      const checkData = parseJsonResult?.find(findSchemeProperty);

      if (!parseJsonResult.length || checkData)
        return message.error("Invalid data");

      handleImportScheme(parseJsonResult);
    };

    const fileReader = new FileReader();
    fileReader.onload = onReaderLoad;
    fileReader.readAsText(file);

    logEvent("import_scheme");

    return false;
  };

  return (
    <Drawer
      title="Scheme List"
      placement={window.innerWidth > 500 ? "right" : "bottom"}
      onClose={onClose}
      open={open}
      extra={
        <>
          <Upload
            type="select"
            accept=".json"
            showUploadList={false}
            beforeUpload={beforeUpload}
          >
            <Button
              type="link"
              style={{ color: appColors.blue }}
              icon={<ImportOutlined />}
            >
              Import
            </Button>
          </Upload>
          <Button
            type="link"
            style={{ color: savedScheme?.length ? appColors.green : "" }}
            icon={<ExportOutlined />}
            onClick={() =>
              exportDataFile(savedScheme, "rina-chan-scheme-backup")
            }
          >
            Export
          </Button>
        </>
      }
    >
      <Space direction="vertical">
        <Row gutter={[0, 8]}>
          <Button
            type="primary"
            ghost
            icon={<PlusOutlined />}
            onClick={() => {
              if (!!result?.length) {
                return Modal.confirm({
                  zIndex: 1001,
                  title: "Warning",
                  content: (
                    <>
                      <p>You have unsaved preset pixels!</p>
                    </>
                  ),
                  okText: "Clear and change mode",
                  onOk: () => {
                    setResult([]);
                    onClose();
                    settingActions.scheme.on();
                  },
                });
              }

              onClose();
              settingActions.scheme.on();
            }}
          >
            Add new scheme
          </Button>
          {savedScheme?.map((item) => {
            const loadImage = item.schemeImage.url;

            const onSelectItem = () => {
              if (!!result?.length && selectedScheme?.id !== item.id) {
                return Modal.confirm({
                  zIndex: 1001,
                  title: "Warning",
                  content: (
                    <>
                      <p>You have unsaved preset pixels!</p>
                    </>
                  ),
                  okText: "Clear and change mode",
                  onOk: () => {
                    onSelectScheme(item);
                    setResult([]);
                    onClose();
                  },
                });
              }

              onClose();
              onSelectScheme(item);
            };

            return (
              <Col key={item.id}>
                <Card
                  size="small"
                  title={
                    <span style={{ cursor: "pointer" }} onClick={onSelectItem}>
                      {item.name}
                    </span>
                  }
                  bodyStyle={{ cursor: "pointer" }}
                  style={{ width: 300 }}
                  extra={[
                    <Button
                      key={"delete"}
                      type="link"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => {
                        Modal.confirm({
                          zIndex: 1001,
                          title: "Delete",
                          content: (
                            <>
                              <p className={styles.noPadding}>
                                Are you sure to delete this scheme?
                              </p>
                              <p className={styles.textMessage}>
                                "{item.name}"
                              </p>
                            </>
                          ),
                          onOk: () => {
                            handleDeleteScheme(item);
                          },
                        });
                      }}
                    >
                      Delete
                    </Button>,
                  ]}
                >
                  <img
                    src={loadImage}
                    width="100%"
                    alt={item.name}
                    onClick={onSelectItem}
                  />
                </Card>
              </Col>
            );
          })}
        </Row>
      </Space>
    </Drawer>
  );
};

export default SchemeDrawer;
