import React from "react";
import "./App.less";
import { ConfigProvider } from "antd";
import PixelProvider from "./context/PixelContext";
import ThemeProvider from "./context/ThemeContext";
import MainContainer from "./MainContainer";
import { BrowserRouter as Router, Route, Switch } from "react-router-dom";
import AnimationProvider from "./context/AnimationContext";
import { FaceList } from "./page";

const App = () => {
  return (
    <ThemeProvider>
      <PixelProvider>
        <AnimationProvider>
          <ConfigProvider
            getPopupContainer={(node) => {
              if (node) return node.parentNode;

              return document.body;
            }}
          >
            <Router>
              <Switch>
                <Route path={"/face-list"} exact={true} component={FaceList} />
                <MainContainer />
              </Switch>
            </Router>
          </ConfigProvider>
        </AnimationProvider>
      </PixelProvider>
    </ThemeProvider>
  );
};

export default App;
