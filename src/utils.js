import { presetPrimaryColors } from "@ant-design/colors";
import { toJpeg, toPng, toSvg } from "html-to-image";

export const appColors = { pink: "#ff1493", ...presetPrimaryColors };

export const exportDataFile = (data, name) => {
  const encodedPreset = encodeURIComponent(JSON.stringify(data, null, 2));
  const a = document.createElement("a");
  a.style.display = "none";
  a.href = `data:application/json;charset=utf-8,${encodedPreset}`;
  a.download = `${name}.json`;

  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

export const generateImagePixel = async (
  pixelElement,
  { format, size } = {}
) => {
  if (!pixelElement) return;

  try {
    const elementWidth = pixelElement?.clientWidth;
    const elementHeight = pixelElement?.clientHeight;

    const options = {
      quality: 1,
      pixelRatio: 1,
      canvasWidth: size,
      canvasHeight: (size * elementHeight) / elementWidth,
    };

    let pixelConverted;
    let contentType;
    if (format === "jpeg") {
      pixelConverted = await toJpeg(pixelElement, options);
      contentType = `image/${format}`;
    } else if (format === "png") {
      pixelConverted = await toPng(pixelElement, options);
      contentType = `image/${format}`;
    } else if (format === "svg") {
      pixelConverted = await toSvg(pixelElement, options);
      contentType = `image/${format}+xml`;
    } else if (format === "blob") {
      pixelConverted = await toSvg(pixelElement, options);
      contentType = null;
    }

    return { image: pixelConverted, format, contentType, size };
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export const b64toBlob = (b64Data, contentType = "", sliceSize = 512) => {
  const byteCharacters = atob(b64Data);
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
    const slice = byteCharacters.slice(offset, offset + sliceSize);

    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice?.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }

  const blob = new Blob(byteArrays, { type: contentType });
  return blob;
};