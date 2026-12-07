// Records ONE window (the largest on-screen window owned by <pid>) with ScreenCaptureKit's
// desktopIndependentWindow filter, plus that app's audio. Nothing else on screen can appear.
// usage: winrec <pid> <out.mov> <seconds>   (also stops early if <out.mov>.stop exists)
import AppKit
import Foundation
import ScreenCaptureKit

let args = CommandLine.arguments
let pid = pid_t(args[1])!
let out = URL(fileURLWithPath: args[2])
let seconds = Double(args[3])!
_ = NSApplication.shared

final class Delegate: NSObject, SCRecordingOutputDelegate {
  func recordingOutputDidStartRecording(_ r: SCRecordingOutput) { print("recording started"); fflush(stdout) }
  func recordingOutput(_ r: SCRecordingOutput, didFailWithError e: Error) { print("record error: \(e)"); exit(1) }
  func recordingOutputDidFinishRecording(_ r: SCRecordingOutput) { print("saved \(out.path)"); exit(0) }
}
let delegate = Delegate()

Task {
  do {
    let content = try await SCShareableContent.excludingDesktopWindows(true, onScreenWindowsOnly: true)
    let wins = content.windows.filter { $0.owningApplication?.processID == pid && $0.frame.width > 300 }
    guard let w = wins.max(by: { $0.frame.width * $0.frame.height < $1.frame.width * $1.frame.height }) else {
      print("no window for pid \(pid)"); exit(2)
    }
    print("window '\(w.title ?? "")' \(Int(w.frame.width))x\(Int(w.frame.height)) owner pid \(pid)")
    let filter = SCContentFilter(desktopIndependentWindow: w)
    let cfg = SCStreamConfiguration()
    cfg.width = Int(w.frame.width * 2); cfg.height = Int(w.frame.height * 2)
    cfg.minimumFrameInterval = CMTime(value: 1, timescale: 30)
    cfg.showsCursor = true
    cfg.capturesAudio = true
    cfg.excludesCurrentProcessAudio = true
    let stream = SCStream(filter: filter, configuration: cfg, delegate: nil)
    let rc = SCRecordingOutputConfiguration()
    rc.outputURL = out
    rc.outputFileType = .mov
    rc.videoCodecType = .h264
    let rec = SCRecordingOutput(configuration: rc, delegate: delegate)
    try stream.addRecordingOutput(rec)
    try await stream.startCapture()
    let stopFile = out.path + ".stop"
    let start = Date()
    while Date().timeIntervalSince(start) < seconds && !FileManager.default.fileExists(atPath: stopFile) {
      try await Task.sleep(nanoseconds: 200_000_000)
    }
    try await stream.stopCapture()
    try await Task.sleep(nanoseconds: 3_000_000_000)
    print("stopped"); exit(0)
  } catch { print("error: \(error)"); exit(1) }
}
RunLoop.main.run()
