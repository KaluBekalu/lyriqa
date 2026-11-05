/* global jest */
// Native modules that have no JS fallback under jest-expo.
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

// Icon fonts are assets Metro registers at bundle time; under Jest render the glyph name as text.
jest.mock("@expo/vector-icons/Ionicons", () => {
  const React = require("react");
  const { Text } = require("react-native");
  const Icon = ({ name, ...rest }) => React.createElement(Text, rest, name);
  Icon.glyphMap = {};
  return { __esModule: true, default: Icon };
});

// Analytics are off under test (no EXPO_PUBLIC_POSTHOG_KEY), but the module still
// imports the SDK, which pulls native deps. Stub it.
jest.mock("posthog-react-native", () => ({
  __esModule: true,
  default: jest.fn(),
  PostHogProvider: ({ children }) => children,
}));
