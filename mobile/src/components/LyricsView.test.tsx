import { render, screen } from "@testing-library/react-native";

import { colors, fontFamilies, type } from "@/theme/tokens";

import { BRIDGE, CRLF_WITH_CHORUS, CUSTOM_LABEL, EMPTY, THREE_VERSES } from "./lyrics-fixtures";
import { LyricsView } from "./LyricsView";

type Node = ReturnType<typeof screen.getByTestId>;

function flatStyle(node: Node): Record<string, unknown> {
  const s = node.props.style;
  return Object.assign({}, ...(Array.isArray(s) ? s.flat(Infinity) : [s]).filter(Boolean));
}

describe("LyricsView", () => {
  it("renders CRLF bodies with a labeled, highlighted, repeated chorus", async () => {
    await render(<LyricsView body={CRLF_WITH_CHORUS} font="menbere" textScale={1} />);
    const labels = screen.getAllByTestId("section-label");
    expect(labels.map((l) => l.props.children)).toEqual(["አዝማች · Chorus ×2"]);
    expect(screen.getByText("ሃሌ ሉያ ሃሌ ሉያ")).toBeTruthy();
    const chorus = screen.getByTestId("section-chorus");
    expect(flatStyle(chorus)).toMatchObject({
      borderLeftColor: colors.accent,
      backgroundColor: colors.paperDeep,
    });
    expect(flatStyle(labels[0])).toMatchObject({ color: colors.accent });
  });

  it("numbers headerless stanzas as bilingual verse labels", async () => {
    await render(<LyricsView body={THREE_VERSES} font="menbere" textScale={1} />);
    expect(screen.getAllByTestId("section-label").map((l) => l.props.children)).toEqual([
      "ቁጥር 1 · Verse 1",
      "ቁጥር 2 · Verse 2",
      "ቁጥር 3 · Verse 3",
    ]);
  });

  it("shows a one-off custom label in muted ink", async () => {
    await render(<LyricsView body={CUSTOM_LABEL} font="menbere" textScale={1} />);
    const label = screen.getByTestId("section-label");
    expect(label.props.children).toBe("ላቤል");
    expect(flatStyle(label)).toMatchObject({ color: colors.muted });
  });

  it("renders a bridge labeled but not highlighted", async () => {
    await render(<LyricsView body={BRIDGE} font="menbere" textScale={1} />);
    expect(screen.getByText("ድልድይ · Bridge")).toBeTruthy();
    expect(flatStyle(screen.getByTestId("section-bridge")).borderLeftColor).toBeUndefined();
  });

  it("caps system font scaling at 1.5× on every lyric line", async () => {
    await render(<LyricsView body={THREE_VERSES} font="menbere" textScale={1} />);
    const lines = screen.getAllByTestId("lyric-line");
    expect(lines).toHaveLength(6);
    for (const l of lines) expect(l.props.maxFontSizeMultiplier).toBe(1.5);
  });

  it("scales text size and switches reader font", async () => {
    await render(<LyricsView body={CUSTOM_LABEL} font="sadiss" textScale={1.6} />);
    const line = screen.getByTestId("lyric-line");
    const style = flatStyle(line);
    expect(style.fontSize as number).toBeCloseTo(type.body * 1.15 * 1.6, 1);
    expect(style.fontFamily).toBe(fontFamilies.sadiss);
  });

  it("uses the bold face for bold section types", async () => {
    const boldType = {
      slug: "shout", name: "ጩኸት", nameLatin: "Shout", labelShown: true, highlight: false,
      italic: false, bold: true, underline: false, color: null, indent: 1, builtin: false,
    };
    await render(
      <LyricsView body={"[shout]\nጩኸት መስመር"} font="menbere" textScale={1} types={[boldType]} />,
    );
    const style = flatStyle(screen.getByTestId("lyric-line"));
    expect(style.fontFamily).toBe(fontFamilies.menbereBold);
    expect(flatStyle(screen.getByTestId("section-shout")).marginLeft).toBe(22);
  });

  it("renders nothing for an empty body", async () => {
    await render(<LyricsView body={EMPTY} font="menbere" textScale={1} />);
    expect(screen.queryAllByTestId("lyric-line")).toHaveLength(0);
    expect(screen.queryAllByTestId("section-label")).toHaveLength(0);
  });
});
