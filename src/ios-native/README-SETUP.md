# NDFM — iOS Native Swipe-Back Fix (Zero Black Flash)

## After exporting from Base44 and running `npx cap add ios`:

### Step 1: Copy `capacitor.config.json`
Replace the generated `capacitor.config.json` in your project root with the one from this export (update `appId` and `appName` if needed).

### Step 2: Add the Custom View Controller
1. Open the iOS project: `npx cap open ios`
2. In Xcode, navigate to `ios/App/App/`
3. Right-click → **New File** → **Swift File** → name it `MyViewController.swift`
4. Paste the contents of `MyViewController.swift` from this folder
5. If Xcode asks to create a Bridging Header, click **Create**

### Step 3: Wire it up in Storyboard
1. Open `ios/App/App/Main.storyboard`
2. Click on the **Bridge View Controller** scene
3. Open the **Identity Inspector** (right panel, ID icon)
4. Change **Class** from `CAPBridgeViewController` to `MyViewController`

### Step 4: Sync and Build
```bash
npx cap sync ios
npx cap run ios
```

## What this fixes
The WKWebView has its own native background color (defaults to white/black). During the iOS edge-swipe gesture, the browser briefly exposes this native layer underneath your web content. No CSS can paint on the native side — only this Swift override can set the WKWebView's actual backgroundColor to match your app (#171411), making the transition completely seamless.

## Color Reference
- App background hex: `#171411`
- RGB: `red: 23, green: 20, blue: 17