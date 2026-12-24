import { requireNativeView } from "expo";
import { useCallback, useMemo } from "react";
import type { StyleProp, ViewStyle } from "react-native";

import type { CorsoTerminalCellMetrics, CorsoTerminalFrame, CorsoTerminalTheme } from "./contract";
import { encodeTerminalCustomGlyphs, type CorsoTerminalCustomGlyph } from "./custom-glyphs";
import { encodeTerminalFrame, type NativeCorsoTerminalFrame } from "./frame-encoding";

export * from "./contract";

export interface CorsoTerminalViewProps {
  frame: CorsoTerminalFrame;
  theme: CorsoTerminalTheme;
  fontFamily: string;
  /** Font size in points after the system font scale is applied. */
  fontSize: number;
  onCellMetrics?: (metrics: CorsoTerminalCellMetrics) => void;
  style?: StyleProp<ViewStyle>;
}

interface NativeCorsoTerminalViewProps extends Omit<
  CorsoTerminalViewProps,
  "frame" | "onCellMetrics"
> {
  frame: NativeCorsoTerminalFrame;
  customGlyphs: CorsoTerminalCustomGlyph[];
  onCellMetrics?: (event: { nativeEvent: CorsoTerminalCellMetrics }) => void;
}

const NativeCorsoTerminalView = requireNativeView<NativeCorsoTerminalViewProps>("CorsoTerminal");
const CUSTOM_GLYPHS = encodeTerminalCustomGlyphs();

export function CorsoTerminalView({ frame, onCellMetrics, ...props }: CorsoTerminalViewProps) {
  const nativeFrame = useMemo(() => encodeTerminalFrame(frame), [frame]);
  const handleCellMetrics = useCallback(
    (event: { nativeEvent: CorsoTerminalCellMetrics }) => onCellMetrics?.(event.nativeEvent),
    [onCellMetrics],
  );
  return (
    <NativeCorsoTerminalView
      {...props}
      frame={nativeFrame}
      customGlyphs={CUSTOM_GLYPHS}
      onCellMetrics={handleCellMetrics}
    />
  );
}
