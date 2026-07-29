import { defineConfig } from 'wxt';
import { rm } from 'fs/promises';
import { join } from 'path';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  hooks: {
    'build:done'(wxt) {
      const svg = join(wxt.config.outDir, 'wxt.svg');
      rm(svg, { force: true }).catch(() => {});
    },
  },
  manifest: {
    name: 'GxG CRM - LinkedIn Capture',
    description: 'Capture LinkedIn profiles and companies to your GxG CRM',
    version: '1.0.0',
    permissions: ['storage', 'cookies', 'activeTab'],
    host_permissions: ['*://*.linkedin.com/*', '*://*/*'],
    icons: {
      16: '/icon/16.png',
      32: '/icon/32.png',
      48: '/icon/48.png',
      96: '/icon/96.png',
      128: '/icon/128.png',
    },
  },
});
