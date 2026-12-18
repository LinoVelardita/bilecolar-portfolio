import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: '1f99tgsv',
    dataset: 'production',
  },
  deployment: {
    // After the first `npm run deploy`, paste here the appId printed by the CLI:
    // appId: '...',
    autoUpdates: true,
  },
})
