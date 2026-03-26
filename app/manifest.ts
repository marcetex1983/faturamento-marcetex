
import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Marcetex Faturamento',
    short_name: 'Marcetex',
    description: 'Sistema de Controle de Faturamento Marcetex',
    start_url: '/',
    display: 'standalone',
    background_color: '#f5f5f4',
    theme_color: '#181499',
    scope: '/',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      }
    ],
  }
}
