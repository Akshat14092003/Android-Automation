/** @type {Detox.DetoxConfig} */
module.exports = {
  testRunner: {
    args: {
      '$0': 'jest',
      config: 'e2e/jest.config.js'
    },
    jest: {
      setupTimeout: 120000
    }
  },
  artifacts: {
    plugins: {
      log: 'all',
      screenshot: 'failing',
      video: 'failing'
    }
  },
  apps: {
    'android.debug': {
      type: 'android.apk',
      binaryPath: '../app-frontend/android/app/build/outputs/apk/debug/app-debug.apk',
      build: 'cd ../app-frontend && npx expo prebuild -p android && cd android && gradlew app:assembleDebug app:assembleAndroidTest -DtestBuildType=debug',
      reversePorts: [
        8081
      ]
    }
  },
  devices: {
    emulator: {
      type: 'android.emulator',
      device: {
        avdName: 'Pixel6_API33'
      }
    }
  },
  configurations: {
    'android.emu.debug': {
      device: 'emulator',
      app: 'android.debug'
    }
  }
};
