import AsyncStorage from "@react-native-async-storage/async-storage";
import { createJSONStorage } from "zustand/middleware";

/** Shared zustand `persist` storage: AsyncStorage works in Expo Go and on both platforms. */
export const asyncJsonStorage = () => createJSONStorage(() => AsyncStorage);
