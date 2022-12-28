import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  Dropdown,
  message,
  Modal,
  Row,
  Space,
  Spin,
  Upload,
} from "antd";
import { PixelContext } from "../../context/PixelContext";
import styles from "./PresetListPage.module.css";
import {
  DeleteOutlined,
  ExportOutlined,
  ImportOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import { appColors, exportDataFile } from "../../utils";
import { PresetList, PreviewExportPreset } from "../../components";
import { logEvent, trackPage } from "../../services/firebase/analytics";

const PresetListPage = () => {
  const {
    checkExistingPreset,
    savedPresets,
    setSavedPresets,
    deleteAllPreset,
  } = useContext(PixelContext);
  const [showExportInfo, setShowExportInfo] = useState(false);
  const [importData, setImportData] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    trackPage("Preset List Page");
  }, []);

  const handleDeleteAllPreset = () =>
    Modal.confirm({
      title: "Delete",
      content: (
        <>
          <p className={styles.presetLength}>
            Are you sure to delete all preset?
          </p>
        </>
      ),
      onOk: deleteAllPreset,
    });

  const findPresetProperty = (data) => {
    return (
      !data.hasOwnProperty("id") ||
      !data.hasOwnProperty("presetName") ||
      !data.hasOwnProperty("pixelNumbers") ||
      !data.hasOwnProperty("presetLength") ||
      !data.hasOwnProperty("presetImage") ||
      !data.hasOwnProperty("pixelScheme")
    );
  };

  const beforeUpload = useCallback(
    (file) => {
      if (file.type !== "application/json") {
        message.error("You can only upload JSON file!");
        return false;
      }

      const onReaderLoad = async (e) => {
        const parseJsonResult = JSON.parse(e.target.result);
        const importData =
          parseJsonResult instanceof Array
            ? parseJsonResult
            : Object.keys(parseJsonResult).map((key) => parseJsonResult[key]);

        const checkData = importData?.find(findPresetProperty);

        if (!importData.length || checkData)
          return message.error("Invalid data");

        setLoading(true);
        setShowExportInfo(true);

        const check = await Promise.all(
          importData.map((item) => {
            return checkExistingPreset(item);
          })
        );
        const data = {
          presets: check.filter((item) => item && !item.code),
          warning: check.filter((item) => item && item.code === "name"),
          error: check.filter(
            (item) =>
              item && (item.code === "pixel" || item.code === "configuration")
          ),
        };

        setImportData(data);
        setLoading(false);
      };

      const fileReader = new FileReader();
      fileReader.onload = onReaderLoad;
      fileReader.readAsText(file);

      logEvent("import_preset");

      return false;
    },
    [checkExistingPreset]
  );

  const handleImportPreset = async () => {
    const presets = importData;

    setLoading(true);
    if (presets?.warning?.length) {
      presets.warning = await new Promise((resolve, reject) => {
        const res = presets.warning.map((item) => {
          const findSameName = savedPresets.filter((saved) =>
            saved.presetName.includes(item.preset.presetName)
          );
          console.log(findSameName);
          item.preset.presetName = `${item.preset.presetName} (${findSameName.length})`;
          return item.preset;
        });

        if (res) return resolve(res);
        else return reject("error");
      });
    }

    const importPreset = [...presets.presets, ...presets.warning];

    setSavedPresets([...savedPresets, ...presets.presets, ...presets.warning]);
    setShowExportInfo(false);
    setLoading(false);
    setImportData({});
    message.success(`Success import ${importPreset.length} presets`);
  };

  const handleExportPreset = () => {
    exportDataFile(savedPresets, "rina-chan-board-preset-backup");

    logEvent("export_preset");
  };

  return (
    <div className={styles.container}>
      <Card
        title={<p className={styles.header}>Preset List</p>}
        style={{ width: 1000, margin: "30px 10px" }}
        extra={
          <Row>
            <Col xs={0} sm={1}>
              <Space>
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
                    Import Preset
                  </Button>
                </Upload>
                <Button
                  type="link"
                  disabled={!savedPresets.length}
                  style={{ color: savedPresets.length ? appColors.green : "" }}
                  icon={<ExportOutlined />}
                  onClick={handleExportPreset}
                >
                  Export Preset
                </Button>
                <Button
                  type="link"
                  danger
                  icon={<DeleteOutlined />}
                  disabled={!savedPresets.length}
                  onClick={handleDeleteAllPreset}
                >
                  Delete All
                </Button>
              </Space>
            </Col>
            <Col xs={1} sm={0}>
              <Dropdown
                menu={{
                  items: [
                    {
                      icon: <ImportOutlined />,
                      label: "Import Preset",
                      style: { color: appColors.blue },
                    },
                    {
                      icon: <ExportOutlined />,
                      label: "Export Preset",
                      style: { color: appColors.green },
                    },
                    {
                      icon: <DeleteOutlined />,
                      label: "Delete All",
                      style: { color: appColors.red },
                      onClick: handleDeleteAllPreset,
                    },
                  ],
                }}
                trigger={["click"]}
              >
                <Button type="text" shape="circle" icon={<MoreOutlined />} />
              </Dropdown>
            </Col>
          </Row>
        }
      >
        <PresetList />
      </Card>

      <Modal
        title="Import Preset"
        open={showExportInfo}
        width={900}
        okText="Import"
        onOk={handleImportPreset}
        onCancel={() => setShowExportInfo(false)}
      >
        {loading ? (
          <Spin />
        ) : (
          <PreviewExportPreset
            presetsData={importData?.presets}
            warningData={importData?.warning}
            errorData={importData?.error}
            onRemove={setImportData}
          />
        )}
      </Modal>
    </div>
  );
};

export default PresetListPage;
