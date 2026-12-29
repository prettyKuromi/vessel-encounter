import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const baseURL = 'http://127.0.0.1:4298'
const chrome = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA]
  .some(root => root && existsSync(root + '/Google/Chrome/Application/chrome.exe'))

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  use: {
    baseURL,
    channel: chrome ? 'chrome' : undefined,
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'pnpm preview --host 127.0.0.1 --port 4298 --strictPort --bypass-lock',
    url: baseURL,
  },
})
