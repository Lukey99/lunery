import type { NextConfig } from 'next'

const embeds = 'https://www.tiktok.com https://www.instagram.com https://assets.pinterest.com'

const config: NextConfig = {
  serverExternalPackages: ['@electric-sql/pglite'],
  poweredByHeader: false,
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        {
          key: 'Content-Security-Policy',
          value: `frame-src ${embeds}; object-src 'none'; base-uri 'self'; frame-ancestors 'self'`,
        },
      ],
    },
  ],
}

export default config
