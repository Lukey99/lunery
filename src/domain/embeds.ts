export type Platform = 'TikTok' | 'Instagram' | 'Pinterest'

export interface LinkInfo {
  /** Nom affiché : la plateforme, sinon le domaine. */
  source: string
  /** Adresse du lecteur officiel, ou null si le lien ne désigne pas un contenu précis. */
  embedUrl: string | null
}

const isHost = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`)

export function parseLink(raw: string): LinkInfo {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return { source: 'Lien', embedUrl: null }
  }
  const host = url.hostname.toLowerCase()

  if (isHost(host, 'tiktok.com')) {
    const id = url.pathname.match(/\/video\/(\d+)/)?.[1]
    return {
      source: 'TikTok',
      embedUrl: id ? `https://www.tiktok.com/player/v1/${id}` : null,
    }
  }
  if (isHost(host, 'instagram.com')) {
    const match = url.pathname.match(/\/(p|reel)\/([\w-]+)/)
    return {
      source: 'Instagram',
      embedUrl: match ? `https://www.instagram.com/${match[1]}/${match[2]}/embed` : null,
    }
  }
  if (/(^|\.)pinterest\.(com|fr|ca|ch|de|es|it|co\.uk)$/.test(host) || host === 'pin.it') {
    const id = url.pathname.match(/\/pin\/(?:[\w-]*--)?(\d+)/)?.[1]
    return {
      source: 'Pinterest',
      embedUrl: id ? `https://assets.pinterest.com/ext/embed.html?id=${id}` : null,
    }
  }
  return { source: host.replace(/^www\./, ''), embedUrl: null }
}

export function searchUrl(platform: Platform, themeName: string): string {
  const query = encodeURIComponent(`déco soirée ${themeName.toLowerCase()}`)
  switch (platform) {
    case 'TikTok':
      return `https://www.tiktok.com/search?q=${query}`
    case 'Instagram':
      return `https://www.instagram.com/explore/search/keyword/?q=${query}`
    case 'Pinterest':
      return `https://www.pinterest.com/search/pins/?q=${query}`
  }
}
