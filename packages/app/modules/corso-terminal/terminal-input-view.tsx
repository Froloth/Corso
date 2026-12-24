import { forwardRef, type Ref } from "react";
import type { ViewProps } from "react-native";

export interface CorsoTerminalInputViewHandle {
  focusInput: () => Promise<void>;
  showKeyboard: () => Promise<void>;
  blurInput: () => Promise<void>;
}

export interface CorsoTerminalInputKeyEvent {
  key: string;
  ctrl: boolean;
  shift: boolean;
  alt: boolean;
  meta: boolean;
}

export interface CorsoTerminalInputViewProps extends ViewProps {
  onTerminalInput?: (data: string) => void;
  onTerminalKey?: (event: CorsoTerminalInputKeyEvent) => void;
  onFocusChange?: (focused: boolean) => void;
}

export const CorsoTerminalInputView = forwardRef<
  CorsoTerminalInputViewHandle,
  CorsoTerminalInputViewProps
>(function CorsoTerminalInputView(
  _props: CorsoTerminalInputViewProps,
  _ref: Ref<CorsoTerminalInputViewHandle>,
) {
  return null;
});
