import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.fiume.magazin',
  appName: 'Fiume Magazin',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // For live reload during development, uncomment:
    // url: 'http://YOUR_LOCAL_IP:3000',
    // cleartext: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#1a1a1a',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      iosSpinnerStyle: 'large',
      spinnerColor: '#d4af37',
    },
    Haptics: {},
  },
  android: {
    backgroundColor: '#1a1a1a',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
    buildOptions: {
      keystorePath: 'release.keystore',
      keystoreAlias: 'fiume',
    },
  },
  ios: {
    contentInset: 'automatic',
    backgroundColor: '#1a1a1a',
  },
}

export default config
