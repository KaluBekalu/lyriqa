import { render, screen } from "@testing-library/react-native";

import { DEFAULT_SETTINGS, useSettings } from "@/store/settings";
import { fontFamilies } from "@/theme/tokens";

import { ScriptText } from "./ScriptText";

type Node = ReturnType<typeof screen.getByTestId>;
const flat = (n: Node): Record<string, unknown> =>
  Object.assign({}, ...[n.props.style].flat(Infinity).filter(Boolean));

beforeEach(() => useSettings.setState({ ...DEFAULT_SETTINGS }));

describe("ScriptText", () => {
  it("renders a pure Ge'ez string in the reader face", async () => {
    await render(<ScriptText kind="serifBold" testID="t">መዝሙር</ScriptText>);
    expect(flat(screen.getByTestId("t")).fontFamily).toBe(fontFamilies.menbereBold);
  });

  it("renders a pure Latin string in the Latin counterpart", async () => {
    await render(<ScriptText kind="serifBold" testID="t">Lyriqa</ScriptText>);
    expect(flat(screen.getByTestId("t")).fontFamily).toBe(fontFamilies.latinSerifBold);
    await render(<ScriptText kind="ui" testID="u">Mezmur</ScriptText>);
    expect(flat(screen.getByTestId("u")).fontFamily).toBe(fontFamilies.latinSans);
  });

  it("nests Latin runs of a mixed string in the Latin face, keeping the outer reader face", async () => {
    useSettings.setState({ font: "brana" });
    await render(<ScriptText kind="serif" testID="t">ሊሪቃ · Lyrics</ScriptText>);
    const outer = screen.getByTestId("t");
    expect(flat(outer).fontFamily).toBe(fontFamilies.brana);
    const latin = screen.getByText(" · Lyrics");
    expect(flat(latin).fontFamily).toBe(fontFamilies.latinSerif);
  });

  it("honours an explicit Ge'ez face", async () => {
    await render(<ScriptText kind="serif" face={fontFamilies.sadiss} testID="t">መዝሙር</ScriptText>);
    expect(flat(screen.getByTestId("t")).fontFamily).toBe(fontFamilies.sadiss);
  });
});
