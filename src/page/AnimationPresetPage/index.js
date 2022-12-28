import React, { useEffect } from "react";
import { Result } from "antd";
import { SmileOutlined } from "@ant-design/icons";
import { trackPage } from "../../services/firebase/analytics";

const AnimationPresetPage = () => {
  useEffect(() => {
    trackPage("Animation Page");
  }, []);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Result icon={<SmileOutlined />} title="Coming Soon" />
    </div>
  );
};

export default AnimationPresetPage;
