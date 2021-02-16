import React from 'react'
import { Layout } from 'antd'
import Router from './router'
import { NavBar } from './components'

const { Header, Content } = Layout

const MainContainer = () => {
  return (
    <Layout style={{ height: '100%' }}>
      <Header style={{ backgroundColor: '#fff', padding: 0 }}>
        <Header style={{
          backgroundColor: '#fff',
          width: '100%',
          padding: '0 10px',
          boxShadow: '0 -2px 5px grey',
          position: 'fixed',
          zIndex: 1
        }}>
          <NavBar />
        </Header>
      </Header>
      <Content style={{ backgroundColor: '#fff', height: '100%' }}>
        <Router />
      </Content>
    </Layout>
  )
}

export default MainContainer
