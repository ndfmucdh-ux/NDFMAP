/**
 * NDFM Native Capabilities — thin wrappers around Capacitor plugins.
 * Falls back gracefully when running in a regular browser (non-native).
 *
 * Usage:
 *   import { nativeCamera, nativeHaptics, nativeBiometrics, nativePush } from '@/lib/native';
 */

/* ── Helpers ── */
const isNative = () => typeof window !== 'undefined' && !!window.Capacitor?.isNativePlatform?.();

/* Plugin cache — avoids repeated dynamic imports from esm.sh on every tap */
const _pluginCache = {};

async function getPlugin(name) {
  if (!isNative()) return null;
  if (_pluginCache[name] !== undefined) return _pluginCache[name];
  try {
    const mod = await import(`https://esm.sh/@capacitor/${name.toLowerCase()}`);
    _pluginCache[name] = mod[name] || null;
  } catch {
    _pluginCache[name] = null;
  }
  return _pluginCache[name];
}

/* ═══════════════════════════════════════════
   📷 CAMERA
   ═══════════════════════════════════════════ */
export const nativeCamera = {
  /** Take a photo and return { dataUrl, format } */
  async takePhoto() {
    const Camera = await getPlugin('Camera');
    if (!Camera) {
      // Fallback: use HTML file input
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.capture = 'environment';
        input.onchange = (e) => {
          const file = e.target.files?.[0];
          if (!file) return resolve(null);
          const reader = new FileReader();
          reader.onload = () => resolve({ dataUrl: reader.result, format: file.type });
          reader.readAsDataURL(file);
        };
        input.click();
      });
    }
    const photo = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: 'dataUrl',
      source: 'CAMERA',
    });
    return { dataUrl: photo.dataUrl, format: photo.format };
  },

  /** Pick from gallery */
  async pickFromGallery() {
    const Camera = await getPlugin('Camera');
    if (!Camera) {
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
          const file = e.target.files?.[0];
          if (!file) return resolve(null);
          const reader = new FileReader();
          reader.onload = () => resolve({ dataUrl: reader.result, format: file.type });
          reader.readAsDataURL(file);
        };
        input.click();
      });
    }
    const photo = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: 'dataUrl',
      source: 'PHOTOS',
    });
    return { dataUrl: photo.dataUrl, format: photo.format };
  },
};

/* ═══════════════════════════════════════════
   📳 HAPTICS
   ═══════════════════════════════════════════ */
export const nativeHaptics = {
  /** Light tap feedback */
  async impact(style = 'Light') {
    const Haptics = await getPlugin('Haptics');
    if (!Haptics) return;
    await Haptics.impact({ style });
  },

  /** Notification haptic (success, warning, error) */
  async notification(type = 'Success') {
    const Haptics = await getPlugin('Haptics');
    if (!Haptics) return;
    await Haptics.notification({ type });
  },

  /** Single vibration */
  async vibrate() {
    const Haptics = await getPlugin('Haptics');
    if (Haptics) {
      await Haptics.vibrate();
    } else if (navigator.vibrate) {
      navigator.vibrate(50);
    }
  },
};

/* ═══════════════════════════════════════════
   🔐 BIOMETRICS (Face ID / Touch ID)
   ═══════════════════════════════════════════ */
export const nativeBiometrics = {
  /** Check if biometric auth is available */
  async isAvailable() {
    if (!isNative()) return false;
    try {
      const { NativeBiometric } = await import('https://esm.sh/capacitor-native-biometric');
      const result = await NativeBiometric.isAvailable();
      return result.isAvailable;
    } catch {
      return false;
    }
  },

  /** Prompt for biometric verification — returns true/false */
  async verify(reason = 'Verifica tu identidad') {
    if (!isNative()) return true; // skip in browser
    try {
      const { NativeBiometric } = await import('https://esm.sh/capacitor-native-biometric');
      await NativeBiometric.verifyIdentity({ reason, title: 'NDFM' });
      return true;
    } catch {
      return false;
    }
  },
};

/* ═══════════════════════════════════════════
   🔔 PUSH NOTIFICATIONS
   ═══════════════════════════════════════════ */
export const nativePush = {
  /** Register for push and return the device token */
  async register() {
    const PushNotifications = await getPlugin('PushNotifications');
    if (!PushNotifications) {
      // Fallback: try web Notification API
      if ('Notification' in window) {
        const perm = await Notification.requestPermission();
        return { granted: perm === 'granted', token: null, platform: 'web' };
      }
      return { granted: false, token: null, platform: 'web' };
    }

    const permResult = await PushNotifications.requestPermissions();
    if (permResult.receive !== 'granted') {
      return { granted: false, token: null, platform: 'ios' };
    }

    await PushNotifications.register();

    return new Promise((resolve) => {
      PushNotifications.addListener('registration', (token) => {
        resolve({ granted: true, token: token.value, platform: 'ios' });
      });
      PushNotifications.addListener('registrationError', () => {
        resolve({ granted: true, token: null, platform: 'ios' });
      });
    });
  },

  /** Listen for incoming push notifications */
  async onNotificationReceived(callback) {
    const PushNotifications = await getPlugin('PushNotifications');
    if (!PushNotifications) return () => {};
    const listener = await PushNotifications.addListener('pushNotificationReceived', callback);
    return () => listener.remove();
  },

  /** Listen for push notification tapped */
  async onNotificationTapped(callback) {
    const PushNotifications = await getPlugin('PushNotifications');
    if (!PushNotifications) return () => {};
    const listener = await PushNotifications.addListener('pushNotificationActionPerformed', callback);
    return () => listener.remove();
  },
};