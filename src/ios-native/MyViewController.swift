import UIKit
import Capacitor

class MyViewController: CAPBridgeViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        
        // Match exact app background — eliminates the last micro-flash during iOS swipe-back
        // Follows the device appearance like the web app's default theme:
        // night #1C1A18 / day cream #F8F5F0 (the current remodel palette, never white behind a swipe).
        let bgColor = UIColor { traits in
            traits.userInterfaceStyle == .dark
                ? UIColor(red: 28/255, green: 26/255, blue: 24/255, alpha: 1.0)
                : UIColor(red: 248/255, green: 245/255, blue: 240/255, alpha: 1.0)
        }
        
        webView?.backgroundColor = bgColor
        webView?.isOpaque = true
        webView?.scrollView.backgroundColor = bgColor
        // Draw the page behind system safe areas; web content handles its own insets.
        webView?.scrollView.contentInsetAdjustmentBehavior = .never
        webView?.scrollView.contentInset = .zero
        webView?.scrollView.scrollIndicatorInsets = .zero
        webView?.allowsBackForwardNavigationGestures = true
        // Tight, non-rubber-band scrolling: pages stop exactly at their edges.
        webView?.scrollView.bounces = false
        webView?.scrollView.alwaysBounceVertical = false
        
        // Also set the view background for the absolute last layer
        view.backgroundColor = bgColor
        
        // Request push notification permissions on launch
        registerForPushNotifications()
    }
    
    // MARK: - Push Notifications
    private func registerForPushNotifications() {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .badge, .sound]) { granted, error in
            if granted {
                DispatchQueue.main.async {
                    UIApplication.shared.registerForRemoteNotifications()
                }
            }
            if let error = error {
                print("NDFM Push Notification Error: \(error.localizedDescription)")
            }
        }
    }
}