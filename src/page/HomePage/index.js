import React, { useContext, useEffect, useState } from 'react'
import { Pixels, PixelSetting } from '../../components'
import { PixelContext } from '../../context/PixelContext'
import { AlignLeftOutlined, CheckOutlined, ClearOutlined, EditOutlined, SaveOutlined, SettingOutlined } from '@ant-design/icons'
import styles from './HomePage.module.css'
import { Alert, Button, Checkbox, Dropdown, Input, Menu, message, Modal, Popover } from 'antd'
import { logEvent, trackPage } from '../../services/analytics'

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
    label: 'Full size mode',
    value: 'fullsize-mode',
  }
]

const HomePage = ({ location }) => {
  const {
    pixelTool,
    selectPixel,
    addPreset,
    loadPreset,
  } = useContext(PixelContext)
  const {
    activeSetting,
    setActiveSetting,
    showPreview,
    setShowPreview,
    showActionPixel,
    setShowActionPixel,
    result,
    setResult,
  } = pixelTool
  const [showSetting, setShowSetting] = useState(false)
  const [presetName, setPresetName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    trackPage('Home Page')
  }, [])

  useEffect(() => {
    const { state } = location

    if (state) {
      if (!result.length) return loadPreset(state.activate)

      Modal.confirm({
        title: 'Warning!',
        content: (
          <p>Do you want to replace current active pixels?</p>
        ),
        onOk: () => loadPreset(state.activate)
      })
    }
  }, [location, loadPreset])

  const showWarningModal = setting => {
    Modal.confirm({
      title: 'Warning',
      content: (
        <>
          <p>You have unsaved preset pixels!</p>
        </>
      ),
      okText: 'Clear and change mode',
      onOk: () => {
        setResult([])
        setActiveSetting(setting)
      }
    })
  }

  const handleSetting = setting => {
    if (result.length) {
      const commonSetting = setting.includes('fullsize-mode')
      const currentSetting = activeSetting.includes('fullsize-mode')
      if ((commonSetting && !currentSetting) || (!commonSetting && currentSetting)) {
        return showWarningModal(setting)
      }
    }

    setActiveSetting(setting)
  }

  const handleSavePreset = async () => {
    setLoading(true)
    setError('')

    try {
      const res = await addPreset(presetName, activeSetting.includes('fullsize-mode'))

      console.log(res)
      setShowActionPixel(false)
      setPresetName('')

      message.success('Preset Saved')

      logEvent('success_add_preset', {
        presetName: res.presetName,
        fullSizeMode: res.fullSizeMode,
        presetLength: res.presetLength
      })
    } catch (err) {
      console.log(err)
      setError(err)

      logEvent('failed_add_preset', { error: err.message })
    } finally {
      setLoading(false)
    }
  }

  useState(() => {
    setActiveSetting(['show-number', 'show-background'])
  }, [])

  const checkBoxGroup = (
    <Checkbox.Group
      style={{ display: 'flex', flexDirection: 'column' }}
      options={[
        {
          label: 'Show number',
          value: 'show-number',
          style: { whiteSpace: 'nowrap' }
        },
        {
          label: 'Show background',
          value: 'show-background',
          style: { whiteSpace: 'nowrap' }
        },
        {
          label: 'Full size mode',
          value: 'fullsize-mode',
          style: { whiteSpace: 'nowrap' }
        }
      ]}
      value={activeSetting}
      onChange={e => setActiveSetting(e)}
    />
  )

  return (
    <>
      <div style={{
        width: '100%',
        maxWidth: '900px',
        height: '100%',
        padding: '10px',
        display: 'flex',
        alignItems: 'center',
        margin: 'auto'
      }}>
        <Pixels
          fullSize={activeSetting.includes('fullsize-mode')}
          showNumber={activeSetting.includes('show-number')}
          presetPixels={result}
          handleSelectPixel={selectPixel}
          showBackgroundColor={activeSetting.includes('show-background')}
          selectable
        />
      </div>

      <div className={styles.fabContainer}>
        {!!result.length && (
          <Dropdown
            placement='topCenter'
            trigger={['click']}
            overlay={() => (
              <Menu multiple selectedKeys={activeSetting}>
                <Menu.Item onClick={() => setShowPreview(true)}>
                  <AlignLeftOutlined style={{ fontSize: 16 }} />
                  See Detail
                </Menu.Item>
                <Menu.Item onClick={() => setShowActionPixel(true)}>
                  <SaveOutlined style={{ fontSize: 16 }} />
                  Save Preset
                </Menu.Item>
                <Menu.Item onClick={() => Modal.confirm({
                  title: 'Clear all active pixel?',
                  okText: 'Clear',
                  onOk: () => setResult([])
                })}>
                  <ClearOutlined style={{ fontSize: 16 }} />
                  Clear Pixel
                </Menu.Item>
              </Menu>
            )}>
            <div className={styles.floatButton}>
              <EditOutlined className={styles.icon} style={{ color: '#fff' }} />
            </div>
          </Dropdown>
        )}
        {/* <Popover
          title='Setting'
          content={checkBoxGroup}
          overlayStyle={{ width: 'min-width' }}
          trigger='click'
          placement='topRight'
          visible={showSetting}
          onVisibleChange={() => setShowSetting(state => !state)}
        >
          <div className={styles.floatButton}>
            <SettingOutlined className={styles.icon} style={{ color: '#fff' }} />
          </div>
        </Popover> */}
        <PixelSetting
          settings={pixelSettings}
          activeSetting={activeSetting}
          onChangeSetting={handleSetting}
          position='topRight'
          showModal={showSetting}
          onShowModal={() => setShowSetting(state => !state)}
        >
          <div className={styles.floatButton}>
            <SettingOutlined className={styles.icon} style={{ color: '#fff' }} />
          </div>
        </PixelSetting>
      </div>

      <Modal
        visible={showPreview}
        title='Preset Preview'
        zIndex='99'
        onCancel={() => setShowPreview(false)}
        footer={[
          <Button type='primary' onClick={() => setShowActionPixel(true)}>
            Save Preset
          </Button>
        ]}
      >
        <div className={styles.resultBox}>
          {result.join(', ')}
        </div>
        <p className={styles.presetLength}>Preset length : {result.length}</p>
      </Modal>
      <Modal
        visible={showActionPixel}
        title='Save Preset'
        zIndex='100'
        okText='Save'
        onOk={handleSavePreset}
        confirmLoading={loading}
        onCancel={() => {
          setShowActionPixel(false)
          setPresetName('')
          setError()
        }}
      >
        <h4>Preset Name</h4>
        <Input
          placeholder='Input preset name'
          allowClear
          autoFocus
          value={presetName}
          onChange={(e) => setPresetName(e.target.value)}
          onPressEnter={handleSavePreset}
        />
        {error && (
          <Alert
            message='Error'
            description={error.message}
            closable
          />
        )}
      </Modal>
    </>
  )
}

export default HomePage
