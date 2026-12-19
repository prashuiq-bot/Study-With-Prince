import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.studywithprince.nursing',
  appName: 'Study With Prince',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#F4F8FE',
    allowMixedContent: false,
  },
};

export default config;
