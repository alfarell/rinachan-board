import { DeleteOutlined } from '@ant-design/icons'
import { Alert, Button, Card, Col, Collapse, Row } from 'antd'
import React from 'react'
import { Pixels } from '..'


const PreviewExportPreset = ({ presetsData, warningData, errorData, onRemove }) => {
  const RenderPresetList = ({ presets, removePreset }) => {
    return (
      <Row gutter={[8, 8]}>
        {presets.map((data) => {
          return (
            <Col key={data.id} xs={24} sm={12}>
              <Card
                title={data.presetName}
                bodyStyle={{ padding: 0 }}
                cover={
                  <div style={{ width: '100%' }}>
                    <Pixels
                      showNumber={false}
                      presetPixels={data.pixelNumbers}
                      showBackgroundColor={true}
                      thumbnailMode
                    />
                  </div>
                }
                extra={(
                  <Button
                    type='link'
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => removePreset(data.id)}
                  >
                    Remove
                  </Button>
                )}
              >
              </Card>
            </Col>
          )
        })}
      </Row>
    )
  }


  return (
    <Collapse defaultActiveKey={!!presetsData?.length && ['1']}>
      <Collapse.Panel
        key='1'
        header={`No duplicate preset: ${presetsData?.length}`}
        collapsible={presetsData?.length ? 'header' : 'disabled'}
      >
        {!!presetsData?.length && (
          <RenderPresetList
            presets={presetsData}
            removePreset={(id) => {
              const filtered = {
                presets: presetsData.filter(item => item.id !== id),
                warning: warningData,
                error: errorData
              }
              onRemove(filtered)
            }}
          />
        )}
      </Collapse.Panel>
      <Collapse.Panel
        key='2'
        header={`Has the same name with preset in the list: ${warningData && warningData.length}`}
        collapsible={warningData && warningData.length ? 'header' : 'disabled'}
      // extra={(
      //   <Button
      //     type='link'
      //     danger
      //     disabled={warningData && !warningData.length}
      //     icon={<DeleteOutlined />}
      //     onClick={() => onRemove(state => {
      //       state.warning = []
      //       return state
      //     })}
      //   >
      //     Remove all
      //   </Button>
      // )}
      >
        <Alert
          type='warning'
          message='Warning'
          description={(
            <>
              <span style={{ display: 'block' }}>{`Found ${warningData && warningData.length} preset that has the same name with preset in the list.`}</span>
              <span>If this preset is imported it will give additional numbers in the same name</span>
            </>
          )}
        />
        <RenderPresetList
          presets={warningData && warningData.map(item => item.preset)}
          removePreset={(id) => {
            const filtered = {
              presets: presetsData,
              warning: warningData.filter(item => item.preset.id !== id),
              error: errorData
            }
            onRemove(filtered)
          }}
        />
      </Collapse.Panel>
      <Collapse.Panel
        key='3'
        header={`Duplicate presets: ${errorData && errorData.length}`}
        collapsible={errorData && errorData.length ? 'header' : 'disabled'}
      >
        <Alert
          message='Error'
          description={`Found ${errorData && errorData.length} preset that has the same pixel numbers or both name and pixel number with preset in the list`}
        />
      </Collapse.Panel>
    </Collapse>
  )
}

export default PreviewExportPreset
