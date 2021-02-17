import React, { useRef, useState } from 'react'
import { Button, Card, Checkbox, Col, Descriptions, Dropdown, Menu, Modal, Popover, Row, Space } from 'antd'
import { Pixels, PixelSetting } from '..'
import { CopyOutlined, DownloadOutlined, LoadingOutlined, SettingOutlined } from '@ant-design/icons'
import { toJpeg, toPng, toSvg } from 'html-to-image'
import { appColors } from '../../utils'
import { logEvent } from '../../services/analytics'

const imageSizes = ['860', '1280', '1920']
const pixelSettings = [
  {
    label: 'Show number',
    value: 'show-number',
  },
  {
    label: 'Show background',
    value: 'show-background',
  },
  {
    label: 'Show pixel origin',
    value: 'show-pixel-origin',
  }
]

const PresetDetail = ({ showDetail, onShowDetail, presetData }) => {
  const pixelRef = useRef()
  const containerRef = useRef()
  const [editPreset, setEditPreset] = useState(false)
  const [checkedList, setCheckedList] = useState(['show-background'])
  const [showSetting, setShowSetting] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const handleDownloadPixel = async (format, size) => {
    if (pixelRef) {
      setDownloading(true)

      try {
        let pixelElement = pixelRef.current
        pixelElement.style.width = size + 'px'
        // pixelElement.style.backgroundColor = 'transparent'

        const options = { pixelRatio: 1 }

        let pixelConverted
        if (format === 'jpeg') pixelConverted = await toJpeg(pixelElement, options)
        else if (format === 'png') pixelConverted = await toPng(pixelElement, {
          ...options,
          // backgroundColor: 'transparent',
          // style: { backgroundColor: 'transparent' },

        })
        else if (format === 'svg') pixelConverted = await toSvg(pixelElement, options)

        pixelElement.style.width = ''

        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = pixelConverted
        a.download = `${presetData.presetName}.${format}`

        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)

        logEvent('download_preset_image', { format, size })
      } catch (err) {
        console.log(err)
      } finally {
        setDownloading(false)
      }
    }
  }

  return (
    <Modal
      visible={showDetail}
      title='Preset Detail'
      style={{ top: 20 }}
      width={900}
      footer={null}
      onCancel={() => onShowDetail(false)}
    >
      <Descriptions bordered size='small' column={1} labelStyle={{ minWidth: 150 }}>
        <Descriptions.Item label='Preset Name'>
          {presetData && presetData.presetName}
        </Descriptions.Item>
        <Descriptions.Item label='Preset Mode'>
          {presetData && presetData.fullSizeMode ? 'Full size pixels' : 'Default pixels'}
        </Descriptions.Item>
        <Descriptions.Item label='Pixel Numbers' contentStyle={{ position: 'relative' }}>
          {presetData && presetData.pixelNumbers.join(', ')}
          {/* <div style={{ paddingRight: 20 }}>
          </div>
          <Button type='link' style={{ position: 'absolute', top: 0, right: 0, }}>
            <CopyOutlined style={{ fontSize: 16 }} />
          </Button> */}
        </Descriptions.Item>
        <Descriptions.Item label='Preset Length'>
          {presetData && presetData.presetLength}
        </Descriptions.Item>
      </Descriptions>
      <Card
        style={{ marginTop: 20 }}
        bodyStyle={{ padding: 0 }}
        extra={(
          <>
            <Space>
              <PixelSetting
                settings={pixelSettings}
                activeSetting={checkedList}
                onChangeSetting={e => setCheckedList(e)}
                position='bottomRight'
                showModal={showSetting}
                onShowModal={() => setShowSetting(state => !state)}
              >
                <Button
                  style={{ borderColor: 'grey', color: 'grey' }}
                  icon={<SettingOutlined />}
                >
                  Pixel setting
                </Button>
              </PixelSetting>
              <Dropdown
                trigger={['click']}
                overlay={(
                  <Menu>
                    <Menu.SubMenu title='JPEG'>
                      {imageSizes.map(size => (
                        <Menu.Item
                          disabled={downloading}
                          onClick={() => handleDownloadPixel('jpeg', size)}
                        >
                          {size}
                        </Menu.Item>
                      ))}
                    </Menu.SubMenu>
                    <Menu.SubMenu title='PNG'>
                      {imageSizes.map(size => (
                        <Menu.Item
                          disabled={downloading}
                          onClick={() => handleDownloadPixel('png', size)}
                        >
                          {size}
                        </Menu.Item>
                      ))}
                    </Menu.SubMenu>
                  </Menu>
                )}
              >
                <Button
                  type='default'
                  style={{
                    color: downloading ? 'grey' : appColors.green,
                    borderColor: appColors.green
                  }}
                  icon={downloading ? <LoadingOutlined /> : <DownloadOutlined />}
                  disabled={downloading}
                >
                  Download as
              </Button>
              </Dropdown>
            </Space>
          </>
        )}
      >
        <div style={{ overflow: 'hidden' }}>
          <Pixels
            ref={pixelRef}
            fullSize={presetData && presetData.fullSizeMode}
            showNumber={checkedList.includes('show-number')}
            presetPixels={presetData && presetData.pixelNumbers}
            showBackgroundColor={checkedList.includes('show-background')}
            thumbnailMode={!checkedList.includes('show-pixel-origin')}
          />
        </div>
        <div ref={containerRef}>

        </div>
      </Card>
    </Modal>
  )
}

export default PresetDetail
