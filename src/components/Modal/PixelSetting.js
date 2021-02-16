import React from 'react'
import { Checkbox, Popover } from 'antd'

const PixelSetting = ({
  children,
  style,
  position,
  settings,
  activeSetting,
  onChangeSetting,
  showModal,
  onShowModal
}) => {
  return (
    <Popover
      title='Setting'
      content={(
        <Checkbox.Group
          style={{ whiteSpace: 'nowrap', display: 'flex', flexDirection: 'column', ...style }}
          options={settings}
          value={activeSetting}
          onChange={onChangeSetting}
        />
      )}
      overlayStyle={{ width: 'min-width' }}
      trigger='click'
      placement={position}
      visible={showModal}
      onVisibleChange={onShowModal}
    >
      {children}
    </Popover>
  )
}

export default PixelSetting
