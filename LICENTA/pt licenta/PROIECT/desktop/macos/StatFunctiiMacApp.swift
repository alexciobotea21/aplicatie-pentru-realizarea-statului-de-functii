import Cocoa
import WebKit
import Foundation
import Darwin

private enum StartupError: LocalizedError {
    case missingResource(String)
    case processDidExit(Int32)
    case healthTimeout

    var errorDescription: String? {
        switch self {
        case .missingResource(let path):
            return "Lipseste componenta necesara: \(path)"
        case .processDidExit(let status):
            return "Backend-ul s-a oprit inainte de pornirea interfetei. Cod iesire: \(status)"
        case .healthTimeout:
            return "Backend-ul nu a raspuns in timp util."
        }
    }
}

@main
struct StatFunctiiMain {
    private static var delegate: AppDelegate?

    static func main() {
        let application = NSApplication.shared
        let appDelegate = AppDelegate()
        delegate = appDelegate
        application.delegate = appDelegate
        application.setActivationPolicy(.regular)
        application.run()
    }
}

private final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate, WKScriptMessageHandler {
    private var window: NSWindow!
    private var webView: WKWebView!
    private var statusLabel: NSTextField!
    private var backendProcess: Process?
    private var logHandle: FileHandle?
    private let fileManager = FileManager.default

    func applicationDidFinishLaunching(_ notification: Notification) {
        buildMenu()
        createWindow()
        startApplication()
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        true
    }

    func applicationWillTerminate(_ notification: Notification) {
        stopBackend()
        closeLog()
    }

    private func buildMenu() {
        let mainMenu = NSMenu()
        let appMenuItem = NSMenuItem()
        let appMenu = NSMenu()
        appMenu.addItem(NSMenuItem(
            title: "Quit StatFunctii",
            action: #selector(NSApplication.terminate(_:)),
            keyEquivalent: "q"
        ))
        appMenuItem.submenu = appMenu
        mainMenu.addItem(appMenuItem)
        NSApplication.shared.mainMenu = mainMenu
    }

    private func createWindow() {
        let contentView = NSView()

        let configuration = WKWebViewConfiguration()
        configuration.userContentController.addUserScript(downloadBridgeScript())
        configuration.userContentController.add(self, name: "statfunctiiDownload")

        webView = WKWebView(frame: .zero, configuration: configuration)
        webView.uiDelegate = self
        webView.navigationDelegate = self
        webView.translatesAutoresizingMaskIntoConstraints = false
        webView.isHidden = true

        statusLabel = NSTextField(labelWithString: "Pornesc aplicatia...")
        statusLabel.translatesAutoresizingMaskIntoConstraints = false
        statusLabel.alignment = .center
        statusLabel.font = NSFont.systemFont(ofSize: 17, weight: .regular)
        statusLabel.textColor = .labelColor
        statusLabel.lineBreakMode = .byWordWrapping
        statusLabel.maximumNumberOfLines = 0

        contentView.addSubview(webView)
        contentView.addSubview(statusLabel)

        NSLayoutConstraint.activate([
            webView.leadingAnchor.constraint(equalTo: contentView.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: contentView.trailingAnchor),
            webView.topAnchor.constraint(equalTo: contentView.topAnchor),
            webView.bottomAnchor.constraint(equalTo: contentView.bottomAnchor),

            statusLabel.leadingAnchor.constraint(greaterThanOrEqualTo: contentView.leadingAnchor, constant: 32),
            statusLabel.trailingAnchor.constraint(lessThanOrEqualTo: contentView.trailingAnchor, constant: -32),
            statusLabel.centerXAnchor.constraint(equalTo: contentView.centerXAnchor),
            statusLabel.centerYAnchor.constraint(equalTo: contentView.centerYAnchor)
        ])

        window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 1280, height: 820),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.title = "Stat de functii"
        window.minSize = NSSize(width: 1024, height: 680)
        window.contentView = contentView
        window.delegate = self
        window.center()
        window.makeKeyAndOrderFront(nil)
        NSApplication.shared.activate(ignoringOtherApps: true)
    }

    private func startApplication() {
        do {
            try openLog()
            let port = try findFreePort()
            log("Selected local port \(port)")
            try startBackend(port: port)

            DispatchQueue.global(qos: .userInitiated).async { [weak self] in
                guard let self else { return }
                do {
                    try self.waitForBackend(port: port)
                    DispatchQueue.main.async {
                        self.showUi(port: port)
                    }
                } catch {
                    DispatchQueue.main.async {
                        self.showStartupError(error)
                    }
                }
            }
        } catch {
            showStartupError(error)
        }
    }

    private func startBackend(port: Int) throws {
        guard let resourcesURL = Bundle.main.resourceURL else {
            throw StartupError.missingResource("Contents/Resources")
        }

        let serverExecutable = resourcesURL
            .appendingPathComponent("server")
            .appendingPathComponent("StatFunctiiServer.app")
            .appendingPathComponent("Contents")
            .appendingPathComponent("MacOS")
            .appendingPathComponent("StatFunctiiServer")

        guard fileManager.isExecutableFile(atPath: serverExecutable.path) else {
            throw StartupError.missingResource(serverExecutable.path)
        }

        let process = Process()
        process.executableURL = serverExecutable
        process.currentDirectoryURL = serverExecutable.deletingLastPathComponent()
        process.arguments = [
            "--spring.profiles.active=standalone",
            "--app.standalone.open-browser=false",
            "--server.address=127.0.0.1",
            "--server.port=\(port)"
        ]

        if let logHandle {
            process.standardOutput = logHandle
            process.standardError = logHandle
        }

        try process.run()
        backendProcess = process
        log("Backend process started. PID=\(process.processIdentifier)")
    }

    private func waitForBackend(port: Int) throws {
        for _ in 0..<90 {
            if let process = backendProcess, !process.isRunning {
                throw StartupError.processDidExit(process.terminationStatus)
            }

            if isBackendHealthy(port: port) {
                log("Backend health check OK")
                return
            }

            Thread.sleep(forTimeInterval: 0.5)
        }

        throw StartupError.healthTimeout
    }

    private func isBackendHealthy(port: Int) -> Bool {
        guard let url = URL(string: "http://127.0.0.1:\(port)/actuator/health") else {
            return false
        }

        var request = URLRequest(url: url)
        request.timeoutInterval = 2

        let semaphore = DispatchSemaphore(value: 0)
        var healthy = false

        URLSession.shared.dataTask(with: request) { _, response, _ in
            if let httpResponse = response as? HTTPURLResponse,
               (200..<300).contains(httpResponse.statusCode) {
                healthy = true
            }
            semaphore.signal()
        }.resume()

        _ = semaphore.wait(timeout: .now() + 2.5)
        return healthy
    }

    private func showUi(port: Int) {
        guard let url = URL(string: "http://127.0.0.1:\(port)") else {
            showStartupError(StartupError.healthTimeout)
            return
        }

        webView.load(URLRequest(url: url))
        webView.isHidden = false
        statusLabel.isHidden = true
        log("WebView navigates to \(url.absoluteString)")
    }

    private func showStartupError(_ error: Error) {
        let message = (error as? LocalizedError)?.errorDescription ?? error.localizedDescription
        statusLabel.stringValue = "Aplicatia nu a putut porni.\n\n\(message)"
        statusLabel.textColor = .systemRed
        webView.isHidden = true
        statusLabel.isHidden = false
        log("Startup failed: \(message)")
    }

    private func downloadBridgeScript() -> WKUserScript {
        let source = """
        (function () {
          if (window.__statfunctiiNativeDownloadInstalled) return;
          window.__statfunctiiNativeDownloadInstalled = true;

          const originalClick = HTMLAnchorElement.prototype.click;
          const originalRevokeObjectURL = URL.revokeObjectURL.bind(URL);
          const pendingBlobDownloads = new Set();
          const delayedRevokes = new Set();

          URL.revokeObjectURL = function (url) {
            if (pendingBlobDownloads.has(url)) {
              delayedRevokes.add(url);
              return;
            }
            return originalRevokeObjectURL(url);
          };

          function finishBlobUrl(url) {
            pendingBlobDownloads.delete(url);
            if (delayedRevokes.has(url)) {
              delayedRevokes.delete(url);
              originalRevokeObjectURL(url);
            }
          }

          function filenameFor(anchor) {
            const explicitName = anchor.getAttribute("download");
            if (explicitName && explicitName.trim()) return explicitName.trim();

            try {
              const path = new URL(anchor.href, document.baseURI).pathname;
              const lastPart = decodeURIComponent(path.split("/").filter(Boolean).pop() || "");
              if (lastPart) return lastPart;
            } catch (_) {}

            return "download";
          }

          function postDownload(filename, dataUrl) {
            window.webkit.messageHandlers.statfunctiiDownload.postMessage({
              type: "download",
              filename: filename,
              dataUrl: dataUrl
            });
          }

          function postError(filename, message) {
            window.webkit.messageHandlers.statfunctiiDownload.postMessage({
              type: "error",
              filename: filename,
              message: message || "Download failed"
            });
          }

          function handleDownloadAnchor(anchor) {
            if (!anchor || !anchor.hasAttribute("download")) return false;

            const href = anchor.href || anchor.getAttribute("href");
            if (!href) return false;

            const filename = filenameFor(anchor);
            const isBlobUrl = href.indexOf("blob:") === 0;
            if (isBlobUrl) pendingBlobDownloads.add(href);

            fetch(href, { credentials: "same-origin" })
              .then(function (response) {
                if (!response.ok && !isBlobUrl) {
                  throw new Error("HTTP " + response.status);
                }
                return response.blob();
              })
              .then(function (blob) {
                return new Promise(function (resolve, reject) {
                  const reader = new FileReader();
                  reader.onloadend = function () { resolve(reader.result); };
                  reader.onerror = function () { reject(reader.error || new Error("FileReader failed")); };
                  reader.readAsDataURL(blob);
                });
              })
              .then(function (dataUrl) {
                postDownload(filename, dataUrl);
              })
              .catch(function (error) {
                postError(filename, error && error.message ? error.message : String(error));
              })
              .finally(function () {
                if (isBlobUrl) finishBlobUrl(href);
              });

            return true;
          }

          HTMLAnchorElement.prototype.click = function () {
            if (handleDownloadAnchor(this)) return;
            return originalClick.call(this);
          };

          document.addEventListener("click", function (event) {
            const target = event.target;
            const anchor = target && target.closest ? target.closest("a[download]") : null;
            if (anchor && handleDownloadAnchor(anchor)) {
              event.preventDefault();
              event.stopImmediatePropagation();
            }
          }, true);
        })();
        """
        return WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: false)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "statfunctiiDownload",
              let payload = message.body as? [String: Any],
              let type = payload["type"] as? String else {
            return
        }

        let filename = payload["filename"] as? String ?? "download"
        if type == "download", let dataUrl = payload["dataUrl"] as? String {
            do {
                let url = try saveDataURL(dataUrl, suggestedFilename: filename)
                log("Saved browser download to \(url.path)")
            } catch {
                log("Download save failed: \(error.localizedDescription)")
                showErrorAlert(title: "Descarcarea a esuat", message: error.localizedDescription)
            }
        } else if type == "error" {
            let detail = payload["message"] as? String ?? "Nu am putut descarca fisierul."
            log("Browser download failed for \(filename): \(detail)")
            showErrorAlert(title: "Descarcarea a esuat", message: detail)
        }
    }

    func webView(
        _ webView: WKWebView,
        runOpenPanelWith parameters: WKOpenPanelParameters,
        initiatedByFrame frame: WKFrameInfo,
        completionHandler: @escaping ([URL]?) -> Void
    ) {
        let panel = NSOpenPanel()
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = parameters.allowsMultipleSelection

        panel.beginSheetModal(for: window) { response in
            completionHandler(response == .OK ? panel.urls : nil)
        }
    }

    func webView(
        _ webView: WKWebView,
        runJavaScriptAlertPanelWithMessage message: String,
        initiatedByFrame frame: WKFrameInfo,
        completionHandler: @escaping () -> Void
    ) {
        let alert = NSAlert()
        alert.messageText = "StatFunctii"
        alert.informativeText = message
        alert.addButton(withTitle: "OK")
        alert.beginSheetModal(for: window) { _ in completionHandler() }
    }

    func webView(
        _ webView: WKWebView,
        runJavaScriptConfirmPanelWithMessage message: String,
        initiatedByFrame frame: WKFrameInfo,
        completionHandler: @escaping (Bool) -> Void
    ) {
        let alert = NSAlert()
        alert.messageText = "StatFunctii"
        alert.informativeText = message
        alert.alertStyle = .warning
        alert.addButton(withTitle: "Continua")
        alert.addButton(withTitle: "Anuleaza")
        alert.beginSheetModal(for: window) { response in
            completionHandler(response == .alertFirstButtonReturn)
        }
    }

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        preferences: WKWebpagePreferences,
        decisionHandler: @escaping (WKNavigationActionPolicy, WKWebpagePreferences) -> Void
    ) {
        if navigationAction.shouldPerformDownload {
            decisionHandler(.download, preferences)
            return
        }
        decisionHandler(.allow, preferences)
    }

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationResponse: WKNavigationResponse,
        decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void
    ) {
        if let response = navigationResponse.response as? HTTPURLResponse,
           let disposition = response.value(forHTTPHeaderField: "Content-Disposition"),
           disposition.localizedCaseInsensitiveContains("attachment") {
            decisionHandler(.download)
            return
        }

        if !navigationResponse.canShowMIMEType {
            decisionHandler(.download)
            return
        }

        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = self
    }

    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) {
        download.delegate = self
    }

    func download(
        _ download: WKDownload,
        decideDestinationUsing response: URLResponse,
        suggestedFilename: String,
        completionHandler: @escaping (URL?) -> Void
    ) {
        let filename = filenameFromContentDisposition(response) ?? suggestedFilename
        do {
            let destination = try uniqueDownloadURL(for: filename)
            log("WKDownload destination \(destination.path)")
            completionHandler(destination)
        } catch {
            log("WKDownload destination failed: \(error.localizedDescription)")
            showErrorAlert(title: "Descarcarea a esuat", message: error.localizedDescription)
            completionHandler(nil)
        }
    }

    func downloadDidFinish(_ download: WKDownload) {
        log("WKDownload finished")
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        log("WKDownload failed: \(error.localizedDescription)")
        showErrorAlert(title: "Descarcarea a esuat", message: error.localizedDescription)
    }

    private func saveDataURL(_ dataUrl: String, suggestedFilename: String) throws -> URL {
        guard let commaIndex = dataUrl.firstIndex(of: ",") else {
            throw NSError(domain: "StatFunctiiDownload", code: 1, userInfo: [
                NSLocalizedDescriptionKey: "Format de fisier descarcat invalid."
            ])
        }

        let metadata = String(dataUrl[..<commaIndex])
        let payload = String(dataUrl[dataUrl.index(after: commaIndex)...])
        let data: Data?
        if metadata.localizedCaseInsensitiveContains(";base64") {
            data = Data(base64Encoded: payload)
        } else {
            data = payload.removingPercentEncoding?.data(using: .utf8)
        }

        guard let data else {
            throw NSError(domain: "StatFunctiiDownload", code: 2, userInfo: [
                NSLocalizedDescriptionKey: "Nu am putut decoda fisierul descarcat."
            ])
        }

        let destination = try uniqueDownloadURL(for: suggestedFilename)
        try data.write(to: destination, options: .atomic)
        return destination
    }

    private func uniqueDownloadURL(for suggestedFilename: String) throws -> URL {
        let directory = try downloadsDirectory()
        let cleanName = sanitizeFilename(suggestedFilename)
        let base = (cleanName as NSString).deletingPathExtension
        let ext = (cleanName as NSString).pathExtension

        var candidate = directory.appendingPathComponent(cleanName)
        var counter = 1
        while fileManager.fileExists(atPath: candidate.path) {
            let numbered = ext.isEmpty ? "\(base) \(counter)" : "\(base) \(counter).\(ext)"
            candidate = directory.appendingPathComponent(numbered)
            counter += 1
        }
        return candidate
    }

    private func downloadsDirectory() throws -> URL {
        if let url = fileManager.urls(for: .downloadsDirectory, in: .userDomainMask).first {
            try fileManager.createDirectory(at: url, withIntermediateDirectories: true)
            return url
        }

        let fallback = fileManager.homeDirectoryForCurrentUser.appendingPathComponent("Downloads", isDirectory: true)
        try fileManager.createDirectory(at: fallback, withIntermediateDirectories: true)
        return fallback
    }

    private func sanitizeFilename(_ filename: String) -> String {
        let cleaned = filename
            .replacingOccurrences(of: "/", with: "-")
            .replacingOccurrences(of: "\\", with: "-")
            .replacingOccurrences(of: "\0", with: "")
            .trimmingCharacters(in: .whitespacesAndNewlines)

        return cleaned.isEmpty ? "download" : cleaned
    }

    private func filenameFromContentDisposition(_ response: URLResponse) -> String? {
        guard let httpResponse = response as? HTTPURLResponse,
              let disposition = httpResponse.value(forHTTPHeaderField: "Content-Disposition") else {
            return nil
        }

        for part in disposition.split(separator: ";") {
            let trimmed = part.trimmingCharacters(in: .whitespacesAndNewlines)
            if trimmed.lowercased().hasPrefix("filename=") {
                var value = String(trimmed.dropFirst("filename=".count))
                if value.hasPrefix("\""), value.hasSuffix("\""), value.count >= 2 {
                    value.removeFirst()
                    value.removeLast()
                }
                return value
            }
        }

        return nil
    }

    private func showErrorAlert(title: String, message: String) {
        DispatchQueue.main.async {
            let alert = NSAlert()
            alert.messageText = title
            alert.informativeText = message
            alert.alertStyle = .warning
            alert.addButton(withTitle: "OK")
            if self.window != nil {
                alert.beginSheetModal(for: self.window)
            } else {
                alert.runModal()
            }
        }
    }

    private func stopBackend() {
        guard let process = backendProcess else { return }

        if process.isRunning {
            log("Stopping backend process PID=\(process.processIdentifier)")
            process.terminate()

            let deadline = Date().addingTimeInterval(3)
            while process.isRunning && Date() < deadline {
                RunLoop.current.run(mode: .default, before: Date().addingTimeInterval(0.05))
            }

            if process.isRunning {
                kill(process.processIdentifier, SIGKILL)
            }
        }

        backendProcess = nil
    }

    private func findFreePort() throws -> Int {
        let socketDescriptor = socket(AF_INET, SOCK_STREAM, 0)
        if socketDescriptor < 0 {
            throw NSError(domain: NSPOSIXErrorDomain, code: Int(errno))
        }
        defer { close(socketDescriptor) }

        var address = sockaddr_in()
        address.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
        address.sin_family = sa_family_t(AF_INET)
        address.sin_port = in_port_t(0).bigEndian
        address.sin_addr = in_addr(s_addr: in_addr_t(INADDR_LOOPBACK).bigEndian)

        let bindResult = withUnsafePointer(to: &address) {
            $0.withMemoryRebound(to: sockaddr.self, capacity: 1) {
                Darwin.bind(socketDescriptor, $0, socklen_t(MemoryLayout<sockaddr_in>.size))
            }
        }

        if bindResult != 0 {
            throw NSError(domain: NSPOSIXErrorDomain, code: Int(errno))
        }

        var boundAddress = sockaddr_in()
        var boundAddressLength = socklen_t(MemoryLayout<sockaddr_in>.size)
        let nameResult = withUnsafeMutablePointer(to: &boundAddress) {
            $0.withMemoryRebound(to: sockaddr.self, capacity: 1) {
                getsockname(socketDescriptor, $0, &boundAddressLength)
            }
        }

        if nameResult != 0 {
            throw NSError(domain: NSPOSIXErrorDomain, code: Int(errno))
        }

        return Int(UInt16(bigEndian: boundAddress.sin_port))
    }

    private func openLog() throws {
        let logsDirectory = try fileManager
            .url(for: .libraryDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
            .appendingPathComponent("Logs")
            .appendingPathComponent("StatFunctii", isDirectory: true)

        try fileManager.createDirectory(at: logsDirectory, withIntermediateDirectories: true)
        let logURL = logsDirectory.appendingPathComponent("statfunctii-macos.log")

        if !fileManager.fileExists(atPath: logURL.path) {
            fileManager.createFile(atPath: logURL.path, contents: nil)
        }

        logHandle = try FileHandle(forWritingTo: logURL)
        try logHandle?.seekToEnd()
        log("Wrapper starting. Bundle=\(Bundle.main.bundlePath)")
    }

    private func closeLog() {
        try? logHandle?.close()
        logHandle = nil
    }

    private func log(_ message: String) {
        guard let data = "\(Date()) \(message)\n".data(using: .utf8) else { return }
        try? logHandle?.write(contentsOf: data)
    }
}
