import React from 'react'
import './App.less'
import { ConfigProvider } from 'antd'
import PixelProvider from './context/PixelContext'
import ThemeProvider from './context/ThemeContext'
import MainContainer from './MainContainer'
import { BrowserRouter as Router, Switch } from 'react-router-dom'


const App = () => {
  return (
    <ThemeProvider>
      <PixelProvider>
        <ConfigProvider
          getPopupContainer={node => {
            if (node) return node.parentNode

            return document.body
          }}
        >
          <Router>
            <Switch>
              <MainContainer />
            </Switch>
          </Router>
        </ConfigProvider>
      </PixelProvider>
    </ThemeProvider>
  );
}

export default App;
