import React, { createContext, useCallback, useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";

export const AnimationContext = createContext();

const AnimationProvider = ({ children }) => {
  const [savedAnimation, setSavedAnimation] = useState(() => {
    const animationList = localStorage.getItem("saved-animation");

    return animationList ? JSON.parse(animationList) : [];
  });
  const [activeAnimation, setActiveAnimation] = useState();
  const [loadedAudio, setLoadedAudio] = useState();

  useEffect(() => {
    localStorage.setItem("saved-animation", JSON.stringify(savedAnimation));
  }, [savedAnimation]);

  const createAnimation = (data) => {
    const newAnimation = {
      id: uuidv4(),
      animationPreset: [],
      ...data,
    };

    setSavedAnimation([...savedAnimation, newAnimation]);
    setActiveAnimation(newAnimation);
  };

  const updateAnimationData = useCallback(
    (editedData) => {
      const editedAnimation = savedAnimation?.map((item) => {
        if (item.id === editedData.id) {
          return editedData;
        }

        return item;
      });

      setSavedAnimation(editedAnimation);
    },
    [savedAnimation]
  );

  const handleAddAnimationItem = (preset) => {
    const newData = {
      ...activeAnimation,
      animationPreset: [
        ...activeAnimation.animationPreset,
        {
          preset: {
            id: preset.id,
            name: preset.name,
            image: preset.presetImage.url,
          },
          duration: 0,
          time: {
            start: 0,
            end: 0,
          },
        },
      ],
    };

    setActiveAnimation(newData);
    updateAnimationData(newData);
  };

  const handleEditAnimationItem = async (newData, itemIndex) => {
    const fixData = await (itemIndex > 0
      ? activeAnimation.animationPreset?.slice(0, itemIndex)
      : []);
    const updatedTime = [];
    const updateTime = await activeAnimation.animationPreset
      ?.slice(fixData.length)
      ?.forEach((item, index, arr) => {
        if (index === 0) {
          const lastItemEnd = fixData?.[fixData?.length - 1]?.time?.end || 0;
          const itemStart = lastItemEnd || 0;
          const itemEnd = itemStart + newData.duration;

          return {
            ...item,
            duration: newData.duration,
            time: {
              start: itemStart,
              end: itemEnd,
            },
          };
        }

        const itemStart = arr?.[index - 1]?.time?.end || 0;
        const itemEnd = itemStart + item.duration;

        return {
          ...item,
          time: {
            start: itemStart,
            end: itemEnd,
          },
        };
      });

    console.log("data", newData, updateTime);

    const editData = {
      ...activeAnimation,
      animationPreset: [...fixData, ...updateTime],
    };

    setActiveAnimation(editData);
    updateAnimationData(editData);
  };

  const handleDeleteAnimationItem = (index) => {
    const editData = {
      ...activeAnimation,
      animationPreset: activeAnimation.animationPreset.filter(
        (_, i) => i !== index
      ),
    };

    setActiveAnimation(editData);
    updateAnimationData(editData);
  };

  return (
    <AnimationContext.Provider
      value={{
        savedAnimation,
        setSavedAnimation,
        createAnimation,
        activeAnimation,
        loadedAudio,
        handleLoadAudio: setLoadedAudio,
        handleActiveAnimation: setActiveAnimation,
        handleAddAnimationItem,
        handleEditAnimationItem,
        handleDeleteAnimationItem,
      }}
    >
      {children}
    </AnimationContext.Provider>
  );
};

export default AnimationProvider;
