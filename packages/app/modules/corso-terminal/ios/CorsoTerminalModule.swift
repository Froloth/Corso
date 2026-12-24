import ExpoModulesCore

public class CorsoTerminalModule: Module {
  public func definition() -> ModuleDefinition {
    Name("CorsoTerminal")

    View(CorsoTerminalView.self) {
      Events("onCellMetrics")

      Prop("frame") { (view: CorsoTerminalView, frame: TerminalFrameRecord) in view.setFrame(frame) }
      Prop("theme") { (view: CorsoTerminalView, theme: TerminalThemeRecord) in view.setTheme(theme) }
      Prop("fontFamily") { (view: CorsoTerminalView, family: String) in view.setFontFamily(family) }
      Prop("fontSize") { (view: CorsoTerminalView, size: Double) in view.setFontSize(size) }
      Prop("customGlyphs") { (view: CorsoTerminalView, glyphs: [TerminalCustomGlyphRecord]) in
        view.setCustomGlyphs(glyphs)
      }

      OnViewDidUpdateProps { (view: CorsoTerminalView) in view.commit() }
    }
  }
}
