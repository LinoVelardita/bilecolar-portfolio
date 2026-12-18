import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: '1f99tgsv',
    dataset: 'production',
  },
  deployment: {
    // Hosted Studio: https://bilecolar.sanity.studio
    appId: 'x35k8bebdd4ed9snda578yhl',
    autoUpdates: true,
  },
})
