import { requireNativeView } from "expo";
import { forwardRef, useCallback, type Ref } from "react";
import type { ViewProps } from "react-native";
import type {
  CorsoTerminalInputKeyEvent,
  CorsoTerminalInputViewHandle,
  CorsoTerminalInputViewProps,
} from "./terminal-input-view";

export type {
  CorsoTerminalInputKeyEvent,
  CorsoTerminalInputViewHandle,
  CorsoTerminalInputViewProps,
};

interface NativeCorsoTerminalInputViewProps extends ViewProps {
  ref?: Ref<CorsoTerminalInputViewHandle>;
  onTerminalInput?: (event: { nativeEvent: { data: string } }) => void;
  onTerminalKey?: (event: { nativeEvent: CorsoTerminalInputKeyEvent }) => void;
  onFocusChange?: (event: { nativeEvent: { focused: boolean } }) => void;
}

const NativeCorsoTerminalInputView = requireNativeView<NativeCorsoTerminalInputViewProps>(
  "CorsoTerminal",
  "CorsoTerminalInputView",
);

export const CorsoTerminalInputView = forwardRef<
  CorsoTerminalInputViewHandle,
  CorsoTerminalInputViewProps
>(function CorsoTerminalInputView(
  { onTerminalInput, onTerminalKey, onFocusChange, ...props },
  ref,
) {
  const handleTerminalInput = useCallback(
    (event: { nativeEvent: { data: string } }) => onTerminalInput?.(event.nativeEvent.data),
    [onTerminalInput],
  );
  const handleTerminalKey = useCallback(
    (event: { nativeEvent: CorsoTerminalInputKeyEvent }) => onTerminalKey?.(event.nativeEvent),
    [onTerminalKey],
  );
  const handleFocusChange = useCallback(
    (event: { nativeEvent: { focused: boolean } }) => onFocusChange?.(event.nativeEvent.focused),
    [onFocusChange],
  );

  return (
    <NativeCorsoTerminalInputView
      {...props}
      ref={ref}
      onTerminalInput={handleTerminalInput}
      onTerminalKey={handleTerminalKey}
      onFocusChange={handleFocusChange}
    />
  );
});
