import React from 'react'
import { Route } from 'react-router-dom'
import { HomePage, PresetListPage, AnimationPresetPage } from '../page'

const pages = [
  {
    name: 'Home Page',
    path: '/',
    exact: true,
    component: HomePage
  },
  {
    name: 'Preset List',
    path: '/preset-list',
    exact: true,
    component: PresetListPage
  },
  {
    name: 'Animation Preset',
    path: '/animation-preset',
    exact: false,
    component: AnimationPresetPage
  },
]

const Router = () => {
  return (
    <>
      {pages.map(({ path, exact, component }, i) => {
        return (
          <Route
            key={i}
            path={path}
            exact={exact}
            component={component}
          />
        )
      })}
    </>
  )
}

export default Router
