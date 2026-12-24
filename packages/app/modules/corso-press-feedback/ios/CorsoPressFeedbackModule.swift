import ExpoModulesCore
import UIKit

public class CorsoPressFeedbackModule: Module {
  public func definition() -> ModuleDefinition {
    Name("CorsoPressFeedback")
    View(CorsoPressFeedbackView.self) {
      Prop("tint") { (view: CorsoPressFeedbackView, color: UIColor) in view.tint = color }
      Prop("radius") { (view: CorsoPressFeedbackView, radius: Double) in view.radius = radius }
      Prop("resetKey") { (view: CorsoPressFeedbackView, key: String) in view.reset(key) }
      AsyncFunction("acknowledge") { (view: CorsoPressFeedbackView) in view.acknowledge() }
    }
  }
}

final class CorsoPressFeedbackView: ExpoView {
  var tint = UIColor.clear
  var radius: Double = 0
  private var acknowledged = false
  private var resetKey = ""
  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    isOpaque = false
    isUserInteractionEnabled = false
  }
  func acknowledge() { acknowledged = true; setNeedsDisplay() }
  func reset(_ key: String) {
    if key != resetKey { resetKey = key; acknowledged = false; setNeedsDisplay() }
  }
  override func draw(_ rect: CGRect) {
    if acknowledged { tint.setFill(); UIBezierPath(roundedRect: bounds, cornerRadius: radius).fill() }
  }
}
