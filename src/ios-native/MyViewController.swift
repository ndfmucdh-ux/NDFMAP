import UIKit
import Capacitor

class MyViewController: CAPBridgeViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        
        // Match exact app background — eliminates the last micro-flash during iOS swipe-back
        let bgColor = UIColor(red: 23/255, green: 20/255, blue: 17/255, alpha: 1.0) // #171411
        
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