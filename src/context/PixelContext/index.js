import React, { createContext, useCallback, useEffect, useState } from "react";
import lodash from "lodash";
import { v4 as uuidv4 } from "uuid";
import { usePixelTool } from "../../hooks";
import { logEvent } from "../../services/firebase/analytics";
import {
  deletePresetData,
  deleteSchemeData,
  uploadPresetData,
  uploadSchemeData,
} from "../../services/firebase/database";
import {
  deletePresetImage,
  deleteSchemeImage,
  uploadPresetImage,
  uploadSchemeImage,
} from "../../services/firebase/storage";

export const PixelContext = createContext();

const PixelProvider = ({ children }) => {
  const pixelTool = usePixelTool();
  const {
    result,
    setResult,
    settings: { actions: settingActions },
    setActiveScheme,
  } = pixelTool;
  const [pixelScheme, setPixelScheme] = useState([]);
  const [savedScheme, setSavedScheme] = useState(() => {
    const savedSchemes = localStorage.getItem("saved-schemes");

    return savedSchemes ? JSON.parse(savedSchemes) : [];
  });
  const [savedPresets, setSavedPresets] = useState(() => {
    const savedPreset = localStorage.getItem("saved-presets");

    return savedPreset ? JSON.parse(savedPreset) : [];
  });

  useState(() => {
    // dispatch(["show-number", "show-background"]);
    settingActions.shownumber.on();
    settingActions.background.on();
  }, []);

  useEffect(() => {
    localStorage.setItem("saved-presets", JSON.stringify(savedPresets));
  }, [savedPresets]);

  useEffect(() => {
    localStorage.setItem("saved-schemes", JSON.stringify(savedScheme));
  }, [savedScheme]);

  const selectPixel = (data) => {
    const check = result.find((item) => item.pixel === data.pixel);

    if (check)
      setResult((val) => val.filter((item) => item.pixel !== data.pixel));
    else setResult((val) => [...val, data].sort((x, y) => x - y));
  };

  const checkExistingPreset = useCallback(
    async (inPreset) => {
      let checkPreset;

      checkPreset = await lodash.find(savedPresets, inPreset);
      if (checkPreset) {
        return {
          message: "Preset with current configuration is already exist",
          code: "configuration",
        };
      }

      // checkPreset = await lodash.find(savedPresets, (preset) => {
      //   const savedPixel = preset.pixelNumbers.sort((x, y) => x - y).join(",");
      //   const newPixel = inPreset.pixelNumbers.sort((x, y) => x - y).join(",");

      //   return savedPixel === newPixel;
      // });
      // if (checkPreset) {
      //   return {
      //     message: `Preset with current pixel numbers is already exist, preset name "${checkPreset.presetName}"`,
      //     code: "pixel",
      //   };
      // }

      checkPreset = await lodash.find(
        savedPresets,
        (item) => item.presetName === inPreset.presetName
      );
      if (checkPreset) {
        return {
          message: `Preset with name "${checkPreset.presetName}" already exist`,
          code: "name",
          preset: inPreset,
        };
      }

      return inPreset;
    },
    [savedPresets]
  );

  const addPreset = async (presetName, pixelImage, pixelScheme = null) => {
    if (!presetName) throw Error("Please fill the preset name");

    const imageName = `preset-${presetName}-${uuidv4()}.${pixelImage.format}`;
    const encodeName = encodeURIComponent(imageName);
    const baseImageURL =
      "https://firebasestorage.googleapis.com/v0/b/rinachanboard.appspot.com/o/preset%2F";
    const baseImageParams =
      "?alt=media&token=2acf8fb1-b0cb-4b43-bb0e-2f7f011bc0c2";

    // localStorage.setItem(imageId, pixelImage);

    const newPreset = {
      id: uuidv4(),
      presetName,
      pixelNumbers: result,
      presetLength: result.length,
      pixelScheme: pixelScheme && {
        id: pixelScheme.id,
        name: pixelScheme.name,
      },
      presetImage: {
        name: imageName,
        url: `${baseImageURL}${encodeName}${baseImageParams}`,
      },
    };

    if (savedPresets) {
      const check = await checkExistingPreset(newPreset);

      if (check && check.message) {
        const error = new Error();
        error.message = check.message;
        error.code = check.code;
        throw error;
      }
    }

    // await uploadPresetImage(imageName, pixelImage);
    // await uploadPresetData(newPreset);

    setSavedPresets([...savedPresets, newPreset]);
    return newPreset;
  };

  const loadPreset = useCallback(
    (presetIndex) => {
      setResult(savedPresets[presetIndex].pixelNumbers);
    },
    [savedPresets, setResult]
  );

  const editPreset = (presetIndex, newPreset) => {
    const newPresets = savedPresets;
    newPreset[presetIndex] = newPreset;
    setSavedPresets(newPresets);

    logEvent("edit_preset", {
      presetName: newPreset.presetName,
      pixelScheme: newPreset.pixelScheme,
      presetLength: newPreset.presetLength,
    });
  };

  const deletePreset = async (preset) => {
    setSavedPresets((presets) => presets.filter(({ id }) => id !== preset.id));
    await deletePresetData(preset.id);
    await deletePresetImage(preset.presetImage.name);

    logEvent("delete_preset");
    return "deleted";
  };

  const deleteAllPreset = () => {
    setSavedPresets([]);

    logEvent("delete_all_preset");
  };

  const handleSetScheme = (pixelData) => {
    const lastNumber = pixelScheme.length;
    const checkExisting = pixelScheme.find((item) => item.pixel === pixelData);

    if (checkExisting) {
      return setPixelScheme(
        pixelScheme.filter((item) => item.pixel !== pixelData)
      );
    }

    setPixelScheme([...pixelScheme, { pixel: pixelData, number: lastNumber }]);
  };

  const handleSaveScheme = async (schemeName, schemeImage) => {
    const imageName = `scheme-${schemeName}-${uuidv4()}.${schemeImage.format}`;
    const encodeName = encodeURIComponent(imageName);
    const baseImageURL =
      "https://firebasestorage.googleapis.com/v0/b/rinachanboard.appspot.com/o/scheme%2F";
    const baseImageParams =
      "?alt=media&token=22309ff2-07f6-4701-bbc8-b97bda999463";

    const newScheme = {
      id: uuidv4(),
      name: schemeName,
      scheme: pixelScheme,
      schemeImage: {
        name: imageName,
        url: `${baseImageURL}${encodeName}${baseImageParams}`,
      },
    };
    const newSchemeData = [...savedScheme, newScheme];

    setSavedScheme(newSchemeData);

    await uploadSchemeData(newScheme);
    await uploadSchemeImage(imageName, schemeImage);

    setActiveScheme(newScheme);
    settingActions.scheme.off();
    handleSetScheme([]);
  };

  const handleImportScheme = (schemes) => {
    const newSchemeData = [...savedScheme, ...schemes];
    setSavedScheme(newSchemeData);
  };

  const handleResetScheme = () => setPixelScheme([]);

  const handleCancelScheme = () => {
    setPixelScheme([]);
    settingActions.scheme.off();
  };

  const handleDeleteScheme = async (scheme) => {
    setSavedScheme(savedScheme?.filter((item) => item.id !== scheme.id));
    await deleteSchemeData(scheme.id);
    await deleteSchemeImage(scheme.schemeImage.name);
  };

  return (
    <PixelContext.Provider
      value={{
        pixelTool,
        savedPresets,
        setSavedPresets,
        selectPixel,
        checkExistingPreset,
        addPreset,
        loadPreset,
        editPreset,
        deletePreset,
        deleteAllPreset,
        pixelScheme,
        savedScheme,
        handleSetScheme,
        handleSaveScheme,
        handleResetScheme,
        handleCancelScheme,
        handleImportScheme,
        handleDeleteScheme,
      }}
    >
      {children}
    </PixelContext.Provider>
  );
};

export default PixelProvider;
