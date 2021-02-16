import { MenuOutlined } from '@ant-design/icons'
import { Col, Menu, Row } from 'antd'
import React from 'react'
import { useHistory } from 'react-router-dom'
import { appColors } from '../../utils'

const { Item } = Menu

const menu = [
  {
    label: 'Pixels',
    path: '/',
  },
  {
    label: 'Preset List',
    path: '/preset-list',
  },
  {
    label: 'Animation Preset',
    path: '/animation-preset',
  },
]
const NavBar = () => {
  const history = useHistory()

  return (
    <Row justify='space-between' style={{ height: '100%' }}>
      <Col style={{ height: '100%' }}>
        <h3 style={{ fontSize: '1.2em', color: appColors.pink }}>Rina-chan Board {'>///<'}</h3>
      </Col>
      <Col
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          height: '100%',
        }}
        xs={4}
        sm={4}
        md={3}
        lg={8}
        xl={8}
        xxl={8}
      >
        <Menu
          mode='horizontal'
          style={{
            border: 'none',
            width: '100%',
            minWidth: 100,
            maxWidth: 400,
            display: 'flex'
          }}
          selectedKeys={[history.location.pathname]}
          overflowedIndicator={<MenuOutlined style={{ margin: 0 }} />}
        >
          {menu.map(({ label, path }, i) => {
            return (
              <Item
                key={path}
                style={{ flex: '1', textAlign: 'center' }}
                onClick={() => history.push(path)}
              >
                {label}
              </Item>
            )
          })}
        </Menu>
      </Col>
    </Row>
  )
}

export default NavBar
