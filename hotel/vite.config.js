import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const rawBase = env.VITE_BASE_PATH || '/'
  // Ensure leading and trailing slash
  const basePath = `/${rawBase.replace(/^\/+|\/+$/g, '')}/`.replace(/\/+/g, '/')

  return {
    plugins: [
      react(),
      {
        name: 'generate-htaccess',
        closeBundle() {
          const htaccess = `<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase ${basePath}
  RewriteRule ^index\\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . ${basePath}index.html [L]
</IfModule>
`
          fs.writeFileSync(path.resolve(__dirname, 'dist/.htaccess'), htaccess, 'utf-8')
        },
      },
    ],
    base: basePath,
  }
})