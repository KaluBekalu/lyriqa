/* eslint-env jest */
// Native modules that have no JS fallback under jest-expo.
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
