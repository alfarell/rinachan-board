import React from "react";
import { Route } from "react-router-dom";
import {
  HomePage,
  PresetListPage,
  AnimationPresetPage,
  FaceList,
} from "../page";

const pages = [
  {
    name: "Home Page",
    path: "/",
    exact: true,
    component: HomePage,
  },
  {
    name: "Preset List",
    path: "/preset-list",
    exact: true,
    component: PresetListPage,
  },
  // {
  //   name: "Face List",
  //   path: "/face-list",
  //   exact: false,
  //   component: FaceList,
  // },
];

const Router = () => {
  return (
    <>
      {pages.map(({ path, exact, component }, i) => {
        return (
          <Route key={i} path={path} exact={exact} component={component} />
        );
      })}
    </>
  );
};

export default Router;
