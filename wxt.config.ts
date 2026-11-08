import { defineConfig } from 'wxt'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'

export default defineConfig({
  srcDir: 'src',
  manifest: {
    name: 'Markdown Sider',
    description: 'Render Markdown in place, with an outline & folder sidebar.',
    icons: {
      16: 'icon/16.png',
      32: 'icon/32.png',
      48: 'icon/48.png',
      128: 'icon/128.png',
    },
    action: {
      default_title: 'Markdown Sider',
      default_icon: {
        16: 'icon/16.png',
        32: 'icon/32.png',
        48: 'icon/48.png',
        128: 'icon/128.png',
      },
    },
    permissions: ['storage'],
    // required to fetch file:// URLs (directory listing); the user must also
    // enable "Allow access to file URLs" on the extension details page
    host_permissions: ['file:///*'],
    web_accessible_resources: [
      { matches: ['<all_urls>'], resources: ['icon/*', 'fonts/*'] },
    ],
  },
  vite: () => ({ plugins: [vue(), UnoCSS()] }),
})
