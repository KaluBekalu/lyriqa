import { renderHook } from "@testing-library/react-native";
import * as RN from "react-native";

import { DEFAULT_SETTINGS, useSettings } from "@/store/settings";
import { dark, useColors } from "@/theme/theme";
import { colors as light } from "@/theme/tokens";

const scheme = jest.spyOn(RN, "useColorScheme");

beforeEach(() => useSettings.setState({ ...DEFAULT_SETTINGS }));
afterAll(() => scheme.mockRestore());

describe("useColors", () => {
  it("follows the system in System mode", async () => {
    scheme.mockReturnValue("dark");
    const { result } = await renderHook(() => useColors());
    expect(result.current).toBe(dark);
  });

  it("an explicit Light choice ignores a dark system", async () => {
    scheme.mockReturnValue("dark");
    useSettings.setState({ theme: "light" });
    const { result } = await renderHook(() => useColors());
    expect(result.current).toBe(light);
  });
});
