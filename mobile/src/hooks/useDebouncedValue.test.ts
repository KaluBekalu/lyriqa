import { act, renderHook } from "@testing-library/react-native";

import { useDebouncedValue } from "./useDebouncedValue";

jest.useFakeTimers();

describe("useDebouncedValue", () => {
  it("updates only after the delay, and the latest value wins", async () => {
    const { result, rerender } = await renderHook(({ v }: { v: string }) => useDebouncedValue(v, 250), {
      initialProps: { v: "" },
    });
    expect(result.current).toBe("");

    await rerender({ v: "e" });
    await act(async () => {
      jest.advanceTimersByTime(100);
    });
    expect(result.current).toBe("");

    await rerender({ v: "ey" });
    await act(async () => {
      jest.advanceTimersByTime(200);
    });
    expect(result.current).toBe(""); // timer restarted on "ey"

    await act(async () => {
      jest.advanceTimersByTime(60);
    });
    expect(result.current).toBe("ey");
  });
});
