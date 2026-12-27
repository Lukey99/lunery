import type { Inspiration, InspirationCategory } from './types'

export const CATEGORY_LABELS: Record<InspirationCategory, string> = {
  decor: 'Déco',
  menu: 'Menu',
  mood: 'Ambiance',
}

const HEIGHTS = [560, 420, 525] as const

const IMAGES: Record<string, { title: string; category: InspirationCategory }[]> = {
  'nuit-etoilee': [
    {
      title: 'Des bougies dans de simples bocaux',
      category: 'decor',
    },
    {
      title: 'Un chemin de lumière sur la table',
      category: 'decor',
    },
    {
      title: 'Dîner éclairé à la bougie',
      category: 'mood',
    },
  ],
  'annees-2000': [
    {
      title: 'La boule à facettes, pièce maîtresse',
      category: 'decor',
    },
    {
      title: 'De vieux CD en déco',
      category: 'decor',
    },
    {
      title: 'Reflets roses et bleus',
      category: 'mood',
    },
  ],
  guinguette: [
    {
      title: 'Des lampions de toutes les tailles',
      category: 'decor',
    },
    {
      title: 'Bouquet des champs en bocal',
      category: 'decor',
    },
    {
      title: 'Grenadine sur nappe à carreaux',
      category: 'menu',
    },
  ],
  'casino-maison': [
    {
      title: 'Des piles de jetons par joueur',
      category: 'mood',
    },
    {
      title: 'As et roi pour les cartons de table',
      category: 'decor',
    },
    {
      title: 'Un tapis vert suffit',
      category: 'decor',
    },
  ],
  'tour-du-monde': [
    {
      title: 'Un globe pour choisir le pays',
      category: 'mood',
    },
    {
      title: 'La valise comme décor d’entrée',
      category: 'decor',
    },
    {
      title: 'Carnet et boussole à chaque place',
      category: 'decor',
    },
  ],
  'soiree-pyjama': [
    {
      title: 'Chocolat chaud et guimauves',
      category: 'menu',
    },
    {
      title: 'Un nid de coussins',
      category: 'decor',
    },
    {
      title: 'Cookies à grignoter au lit',
      category: 'menu',
    },
  ],
  'jardin-tropical': [
    {
      title: 'Cocktail d’orange sans alcool',
      category: 'menu',
    },
    {
      title: 'Un ananas en centre de table',
      category: 'decor',
    },
    {
      title: 'Tranches d’orange fraîches',
      category: 'menu',
    },
  ],
  'defile-maison': [
    {
      title: 'Un portant doré plein de tenues',
      category: 'decor',
    },
    {
      title: 'Deux rangées de chaises',
      category: 'decor',
    },
    {
      title: 'Mélanger satin et velours',
      category: 'mood',
    },
  ],
  'soiree-jeux': [
    {
      title: 'Des dés géants à faire soi-même',
      category: 'mood',
    },
    {
      title: 'Un pion de couleur par équipe',
      category: 'mood',
    },
    {
      title: 'Le trophée des vainqueurs',
      category: 'decor',
    },
  ],
  karaoke: [
    {
      title: 'Le micro qui fait envie',
      category: 'mood',
    },
    {
      title: 'Lumières floues derrière la scène',
      category: 'decor',
    },
    {
      title: 'Un micro qui brille',
      category: 'mood',
    },
  ],
  'cine-maison': [
    {
      title: 'Un seau de pop-corn par personne',
      category: 'menu',
    },
    {
      title: 'Sortir un vieux projecteur',
      category: 'decor',
    },
    {
      title: 'Des tickets à l’entrée',
      category: 'decor',
    },
  ],
  'brunch-fleuri': [
    {
      title: 'Pancakes, sirop et myrtilles',
      category: 'menu',
    },
    {
      title: 'Bouquet de saison en vase',
      category: 'decor',
    },
    {
      title: 'Un café servi en tasse',
      category: 'menu',
    },
  ],
}

const VIDEOS: Record<string, string> = {
  'nuit-etoilee': 'Trois bougies, et la table change',
  'soiree-jeux': 'La table prête pour le tournoi',
  karaoke: 'La scène sous les lumières',
}

export function inspirationsFor(themeId: string): Inspiration[] {
  const items: Inspiration[] = (IMAGES[themeId] ?? []).map((image, index) => ({
    id: `${themeId}-${index + 1}`,
    ...image,
    image: `/img/inspirations/${themeId}-${index + 1}.webp`,
    height: HEIGHTS[index] ?? 560,
  }))
  const title = VIDEOS[themeId]
  if (title) {
    items.splice(1, 0, {
      id: `${themeId}-video`,
      title,
      category: 'mood',
      image: `/img/inspirations/${themeId}-video.webp`,
      video: `/img/inspirations/${themeId}.mp4`,
      height: 747,
    })
  }
  return items
}
