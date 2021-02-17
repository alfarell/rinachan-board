import React, { useContext, useEffect } from 'react'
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
import { PresetList } from '../../components'
import { logEvent, trackPage } from '../../services/analytics'

const PresetListPage = () => {
  const {
    savedPresets,
    deleteAllPreset
  } = useContext(PixelContext)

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

  const beforeUpload = file => {
    if (file.type !== 'application/json') {
      message.error('You can only upload JSON file!')
      return false
    }

    const onReaderLoad = e => {
      const parseJsonResult = JSON.parse(e.target.result)

      const checkData = parseJsonResult.find(data => {
        return (
          !data.hasOwnProperty('presetName') ||
          !data.hasOwnProperty('pixelNumbers') ||
          !data.hasOwnProperty('presetLength')
        )
      })

      if (!parseJsonResult.length || checkData) return message.error('Invalid data')

      console.log(parseJsonResult)
    }

    const fileReader = new FileReader()
    fileReader.onload = onReaderLoad
    fileReader.readAsText(file)

    logEvent('import_preset')

    return false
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
                  href={`
                    data:application/json;
                    charset=utf-8,
                    ${encodeURIComponent(JSON.stringify(savedPresets, null, 2))
                    }`}
                  download='rinachan-board-preset-backup.json'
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
    </div>
  )
}

export default PresetListPage
