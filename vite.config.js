import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { recipes } from './src/data/recipes.js'
import { categories } from './src/data/navigation.js'
import { mkdirSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'

// Прямые ссылки работают и на статическом сервере без перенаправления на index.html.
const staticRoutes = [
  'about',
  'recipes',
  ...Object.keys(categories),
  ...recipes.map((r) => 'recipe/' + r.id),
]
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'recipe-entry-points',
      apply: 'build',
      writeBundle({ dir }) {
        for (const route of staticRoutes) {
          const folder = join(dir, route)
          mkdirSync(folder, { recursive: true })
          copyFileSync(join(dir, 'index.html'), join(folder, 'index.html'))
        }
      },
    },
  ],
})
