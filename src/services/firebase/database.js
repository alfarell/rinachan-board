import { ref, remove, set } from "firebase/database";
import { database } from "./firebaseSetup";

const presetRef = (id) => ref(database, `preset/${id}`);
const schemeRef = (id) => ref(database, `schame/${id}`);

export const uploadPresetData = async (payload) => {
  return set(presetRef(payload.id), payload);
};
export const uploadSchemeData = async (payload) => {
  return set(schemeRef(payload.id), payload);
};

export const deletePresetData = async (id) => await remove(presetRef(id));
export const deleteSchemeData = async (id) => await remove(schemeRef(id));
