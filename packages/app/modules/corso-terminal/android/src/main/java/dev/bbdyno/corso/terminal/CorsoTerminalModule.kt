package dev.bbdyno.corso.terminal

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class CorsoTerminalModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("CorsoTerminal")

    View(CorsoTerminalView::class) {
      Events("onCellMetrics")

      Prop("frame") { view: CorsoTerminalView, frame: TerminalFrameRecord -> view.setFrame(frame) }
      Prop("theme") { view: CorsoTerminalView, theme: TerminalThemeRecord -> view.setTheme(theme) }
      Prop("fontFamily") { view: CorsoTerminalView, family: String -> view.setFontFamily(family) }
      Prop("fontSize") { view: CorsoTerminalView, size: Double -> view.setFontSize(size) }
      Prop("customGlyphs") { view: CorsoTerminalView, glyphs: List<TerminalCustomGlyphRecord> ->
        view.setCustomGlyphs(glyphs)
      }

      OnViewDidUpdateProps { view: CorsoTerminalView -> view.commit() }
    }

    View(CorsoTerminalInputView::class) {
      Events("onTerminalInput", "onTerminalKey", "onFocusChange")

      AsyncFunction("focusInput") { view: CorsoTerminalInputView -> view.focusInput() }
      AsyncFunction("showKeyboard") { view: CorsoTerminalInputView -> view.showKeyboard() }
      AsyncFunction("blurInput") { view: CorsoTerminalInputView -> view.blurInput() }
    }
  }
}
