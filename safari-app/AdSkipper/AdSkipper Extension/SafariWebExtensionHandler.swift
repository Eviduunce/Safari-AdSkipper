//
//  SafariWebExtensionHandler.swift
//  AdSkipper Extension
//

import SafariServices

// AdSkipper does not use native messaging (browser.runtime.sendNativeMessage),
// so any request gets an empty reply.
class SafariWebExtensionHandler: NSObject, NSExtensionRequestHandling {

    func beginRequest(with context: NSExtensionContext) {
        context.completeRequest(returningItems: [], completionHandler: nil)
    }

}
