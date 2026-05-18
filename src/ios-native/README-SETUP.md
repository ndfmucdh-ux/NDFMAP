# NDFM — iOS Native Setup Guide

## After exporting from Base44 and running `npx cap add ios`:

---

## Step 1: Install Capacitor Plugins

```bash
npm install @capacitor/camera @capacitor/haptics @capacitor/push-notifications capacitor-native-biometric
npx cap sync ios
```

## Step 2: Copy `capacitor.config.json`
Replace the generated `capacitor.config.json` in your project root with the one from this export.

## Step 3: Add the Custom View Controller
1. Open the iOS project: `npx cap open ios`
2. In Xcode, navigate to `ios/App/App/`
3. Right-click → **New File** → **Swift File** → name it `MyViewController.swift`
4. Paste the contents of `MyViewController.swift` from this folder
5. If Xcode asks to create a Bridging Header, click **Create**

## Step 4: Wire it up in Storyboard
1. Open `ios/App/App/Main.storyboard`
2. Click on the **Bridge View Controller** scene
3. Open the **Identity Inspector** (right panel, ID icon)
4. Change **Class** from `CAPBridgeViewController` to `MyViewController`

## Step 5: Add iOS Permissions to Info.plist
Open `ios/App/App/Info.plist` and add these entries:

```xml
<!-- Camera -->
<key>NSCameraUsageDescription</key>
<string>NDFM necesita acceso a la cámara para tomar fotos de perfil, testimonios y eventos.</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>NDFM necesita acceso a tus fotos para subir imágenes de perfil y contenido.</string>
<key>NSPhotoLibraryAddUsageDescription</key>
<string>NDFM necesita guardar fotos en tu biblioteca.</string>

<!-- Biometrics (Face ID) -->
<key>NSFaceIDUsageDescription</key>
<string>NDFM usa Face ID para acceso seguro a tu cuenta.</string>

<!-- Push Notifications — no Info.plist entry needed, but enable the capability: -->
<!-- In Xcode: Target → Signing & Capabilities → + Capability → Push Notifications -->
```

## Step 6: Enable Push Notifications Capability
1. In Xcode, select your app target
2. Go to **Signing & Capabilities**
3. Click **+ Capability**
4. Add **Push Notifications**
5. Add **Background Modes** → check **Remote notifications**

## Step 7: Sync and Build
```bash
npx cap sync ios
npx cap run ios
```

---

## Using Native Features in Your Code

Import from the wrapper utility:

```javascript
import { nativeCamera, nativeHaptics, nativeBiometrics, nativePush } from '@/lib/native';

// 📷 Camera
const photo = await nativeCamera.takePhoto();
// photo.dataUrl → base64 image

// 📳 Haptics
await nativeHaptics.impact('Medium');        // Light, Medium, Heavy
await nativeHaptics.notification('Success'); // Success, Warning, Error
await nativeHaptics.vibrate();

// 🔐 Biometrics (Face ID / Touch ID)
const available = await nativeBiometrics.isAvailable();
const verified = await nativeBiometrics.verify('Confirma tu identidad');

// 🔔 Push Notifications
const { granted, token, platform } = await nativePush.register();
// Send `token` to your backend to target this device

await nativePush.onNotificationReceived((notification) => {
  console.log('Push received:', notification);
});
```

All functions **gracefully fall back** when running in a browser (non-native):
- Camera → uses HTML file input
- Haptics → uses `navigator.vibrate()` if available
- Biometrics → returns `true` (skips verification)
- Push → uses Web Notification API

---

## Color Reference
- App background hex: `#171411`
- RGB: `red: 23, green: 20, blue: 17`

## What the Custom ViewController Fixes
The WKWebView has its own native background color (defaults to white/black). During the iOS edge-swipe gesture, the browser briefly exposes this native layer. The Swift override sets the WKWebView's actual backgroundColor to `#171411`, making transitions seamless.