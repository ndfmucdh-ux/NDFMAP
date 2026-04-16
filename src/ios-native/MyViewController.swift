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
        webView?.allowsBackForwardNavigationGestures = true
        
        // Also set the view background for the absolute last layer
        view.backgroundColor = bgColor
    }
}