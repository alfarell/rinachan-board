import React, { useCallback, useContext, useEffect, useState } from 'react'
import {
  Button,
  Card,
  Col,
  Dropdown,
  Menu,
  message,
  Modal,
  Row,
  Space,
  Spin,
  Upload
} from 'antd'
import { PixelContext } from '../../context/PixelContext'
import styles from './PresetListPage.module.css'
import {
  DeleteOutlined,
  ExportOutlined,
  ImportOutlined,
  MoreOutlined,
} from '@ant-design/icons'
import { appColors } from '../../utils'
import { PresetList, PreviewExportPreset } from '../../components'
import { logEvent, trackPage } from '../../services/analytics'

const PresetListPage = () => {
  const {
    checkPreset,
    savedPresets,
    setSavedPresets,
    deleteAllPreset
  } = useContext(PixelContext)
  const [showExportInfo, setShowExportInfo] = useState(false)
  const [exportData, setExportData] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    trackPage('Preset List Page')
  }, [])

  const handleDeleteAllPreset = () => Modal.confirm({
    title: 'Delete',
    content: (
      <>
        <p className={styles.presetLength}>Are you sure to delete all preset?</p>
      </>
    ),
    onOk: deleteAllPreset
  })

  const findPresetProperty = data => {
    return (
      !data.hasOwnProperty('id') ||
      !data.hasOwnProperty('presetName') ||
      !data.hasOwnProperty('pixelNumbers') ||
      !data.hasOwnProperty('presetLength') ||
      !data.hasOwnProperty('fullSizeMode')
    )
  }

  const beforeUpload = useCallback(file => {
    if (file.type !== 'application/json') {
      message.error('You can only upload JSON file!')
      return false
    }

    const onReaderLoad = async e => {
      const parseJsonResult = JSON.parse(e.target.result)
      const checkData = parseJsonResult.find(findPresetProperty)

      if (!parseJsonResult.length || checkData) return message.error('Invalid data')

      setLoading(true)
      setShowExportInfo(true)

      const check = await Promise.all(parseJsonResult.map((item) => {
        return checkPreset(item)
      }))
      const data = {
        presets: check.filter(item => item && !item.code),
        warning: check.filter(item => item && item.code === 'name'),
        error: check.filter(item => item && (item.code === 'pixel' || item.code === 'configuration'))
      }

      console.log(data)
      setExportData(data)
      setLoading(false)
    }

    const fileReader = new FileReader()
    fileReader.onload = onReaderLoad
    fileReader.readAsText(file)

    logEvent('import_preset')

    return false
  }, [checkPreset])

  const handleImportPreset = async () => {
    const presets = exportData

    setLoading(true)
    if (presets?.warning?.length) {
      presets.warning = await new Promise((resolve, reject) => {
        const res = presets.warning.map(item => {
          const findSameName = savedPresets.filter(saved => saved.presetName.includes(item.preset.presetName))
          console.log(findSameName)
          item.preset.presetName = `${item.preset.presetName} (${findSameName.length})`
          return item.preset
        })

        if (res) return resolve(res)
        else return reject('error')
      })
    }

    const importPreset = [...presets.presets, ...presets.warning]

    setSavedPresets([...savedPresets, ...presets.presets, ...presets.warning])
    setShowExportInfo(false)
    setLoading(false)
    setExportData({})
    message.success(`Success import ${importPreset.length} presets`)
  }

  const handleExportPreset = () => {
    const encodedPreset = encodeURIComponent(JSON.stringify(savedPresets, null, 2))
    const a = document.createElement('a')
    a.style.display = 'none'
    a.href = `data:application/json;charset=utf-8,${encodedPreset}`
    a.download = `rinachan-board-preset-backup.json`

    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    logEvent('export_preset')
  }

  return (
    <div className={styles.container}>
      <Card
        title={<p className={styles.header}>Preset List</p>}
        style={{ width: 1000, margin: '30px 10px' }}
        extra={(
          <Row>
            <Col xs={0} sm={1}>
              <Space>
                <Upload
                  type='select'
                  accept='.json'
                  showUploadList={false}
                  beforeUpload={beforeUpload}
                >
                  <Button type='link' style={{ color: appColors.blue }} icon={<ImportOutlined />}>
                    Import Preset
                  </Button>
                </Upload>
                <Button
                  type='link'
                  disabled={!savedPresets.length}
                  style={{ color: savedPresets.length ? appColors.green : '' }}
                  icon={<ExportOutlined />}
                  onClick={handleExportPreset}
                >
                  Export Preset
                </Button>
                <Button
                  type='link'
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
                overlay={(
                  <Menu>
                    <Menu.Item style={{ color: appColors.blue }}>
                      <ImportOutlined /> Import Preset
                    </Menu.Item>
                    <Menu.Item style={{ color: appColors.green }}>
                      <ExportOutlined /> Export Preset
                    </Menu.Item>
                    <Menu.Item style={{ color: appColors.red }} onClick={handleDeleteAllPreset}>
                      <DeleteOutlined /> Delete All
                    </Menu.Item>
                  </Menu>
                )}
                trigger={['click']}
              >
                <Button type='text' shape='circle' icon={<MoreOutlined />} />
              </Dropdown>
            </Col>
          </Row>
        )}
      >
        <PresetList />
      </Card>

      <Modal
        title='Import Preset'
        visible={showExportInfo}
        width={900}
        okText='Import'
        onOk={handleImportPreset}
        onCancel={() => setShowExportInfo(false)}
      >
        {loading ? (
          <Spin />
        ) : (
            <PreviewExportPreset
              presetsData={exportData?.presets}
              warningData={exportData?.warning}
              errorData={exportData?.error}
              onRemove={setExportData}
            />
          )}
      </Modal>
    </div>
  )
}

export default PresetListPage
