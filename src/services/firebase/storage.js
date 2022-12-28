import { deleteObject, ref, uploadBytes } from "firebase/storage";
import { b64toBlob } from "../../utils";
import { storage } from "./firebaseSetup";

export const presetImageRef = ref(storage, "preset");
export const schemeImageRef = ref(storage, "scheme");

export const uploadPresetImage = async (filename, file) => {
  const blobFile = b64toBlob(file.image.split(",")?.[1], file.contentType);
  const uploadPresetRef = ref(presetImageRef, filename);
  return uploadBytes(uploadPresetRef, blobFile, {
    contentType: file.contentType,
  });
};

export const uploadSchemeImage = async (filename, file) => {
  const blobFile = b64toBlob(file.image.split(",")?.[1], file.contentType);
  const uploadSchemeRef = ref(schemeImageRef, filename);
  return uploadBytes(uploadSchemeRef, blobFile, {
    contentType: file.contentType,
  });
};

export const deletePresetImage = async (imageName) => {
  await deleteObject(ref(presetImageRef, imageName));
};

export const deleteSchemeImage = async (imageName) => {
  await deleteObject(ref(schemeImageRef, imageName));
};
