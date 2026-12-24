import { defaultWebSocketFactory } from "@corso/client/internal/daemon-client-websocket-transport";
import type { WebSocketFactory } from "@corso/client/internal/daemon-client-transport-types";

export function createAppWebSocketFactory(): WebSocketFactory {
  return defaultWebSocketFactory;
}
