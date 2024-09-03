import React, { useContext, useState } from "react";
import { ClockCircleOutlined, DeleteOutlined } from "@ant-design/icons";
import { Button, InputNumber, Popconfirm, Popover, Radio } from "antd";
import { AnimationContext } from "../../context/AnimationContext";

import styles from "./AnimationItem.module.css";
import { red } from "@ant-design/colors";
import { durationTypeOpt } from "../../constants";

const AnimationItem = ({ preset, duration, itemIndex, time }) => {
  const { handleEditAnimationItem, handleDeleteAnimationItem } =
    useContext(AnimationContext);

  const hasDuration = duration > 0;

  const [inputDuration, setInputDuration] = useState();
  const [durationType, setDurationType] = useState("ms");

  return (
    <div className={styles.itemContainer}>
      <Popover
        title="Set Duration"
        trigger="click"
        content={
          <div style={{ display: "flex", flexDirection: "column" }}>
            <InputNumber
              min={0}
              style={{ display: "block" }}
              defaultValue={duration}
              onChange={(value) => setInputDuration(value)}
            />
            <Radio.Group
              options={durationTypeOpt}
              onChange={({ target: { value } }) => setDurationType(value)}
              value={durationType}
              defaultValue="ms"
              optionType="button"
              buttonStyle="solid"
              style={{ marginTop: 10 }}
            />
            <Button
              type="primary"
              style={{ marginTop: 10 }}
              onClick={() => {
                const generateDuration = () => {
                  switch (durationType) {
                    case "m":
                      return inputDuration * 60;
                    case "s":
                      return inputDuration;
                    case "ms":
                      return inputDuration / 1000;
                    default:
                      return inputDuration;
                  }
                };

                const newAnimationItem = {
                  preset,
                  duration: generateDuration(),
                };

                handleEditAnimationItem(newAnimationItem, itemIndex);
              }}
            >
              Set Time
            </Button>
          </div>
        }
      >
        <img
          src={preset.image}
          alt={preset.name}
          className={styles.animationItem}
          // data-active={}
        />
      </Popover>
      <div
        style={{
          display: "flex",
          alignItems: "start",
          justifyContent: "space-between",
          fontSize: 20,
        }}
      >
        {hasDuration ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span className={styles.itemDetail}>Duration: {duration}s</span>
            {typeof time?.start === "number" && (
              <span className={styles.itemDetail}>Start: {time?.start}s</span>
            )}
            {typeof time?.end === "number" && (
              <span className={styles.itemDetail}>End: {time?.end}s</span>
            )}
          </div>
        ) : (
          <span
            style={{
              display: "flex",
              alignItems: "center",
              color: red.primary,
            }}
          >
            !
            <ClockCircleOutlined style={{ color: red.primary }} />
          </span>
        )}
        <Popconfirm
          title="Are you sure to delete this preset?"
          onConfirm={() => handleDeleteAnimationItem(itemIndex)}
          okText="Delete"
          cancelText="Cancel"
        >
          <DeleteOutlined style={{ color: red.primary }} />
        </Popconfirm>
      </div>
    </div>
  );
};

export default AnimationItem;
