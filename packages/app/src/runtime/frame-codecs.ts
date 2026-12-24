import type { FrameCodec } from "@corso/protocol/frame-transport";
import { createNativeDeflateRawCodec } from "../../modules/corso-compression";

let cached: readonly FrameCodec[] | null = null;

/** Native iOS/Android host codecs; empty when the native module is absent in the binary. */
export function createAppFrameCodecs(): readonly FrameCodec[] {
  if (cached !== null) return cached;
  const deflate = createNativeDeflateRawCodec();
  cached = deflate ? [deflate] : [];
  return cached;
}
