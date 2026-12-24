package dev.bbdyno.corso.compression

import android.util.Base64
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class CorsoCompressionModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("CorsoCompression")

    Function("decodeBase64") { input: String ->
      Base64.decode(input, Base64.DEFAULT)
    }

    AsyncFunction("deflateRaw") { input: ByteArray, level: Int? ->
      DeflateRawCodec.deflate(input, level ?: DeflateRawCodec.DEFAULT_LEVEL)
    }

    AsyncFunction("inflateRaw") { input: ByteArray, maxOutputBytes: Int ->
      DeflateRawCodec.inflate(input, maxOutputBytes)
    }
  }
}
