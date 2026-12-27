/* eslint-disable @next/next/no-img-element -- images déjà optimisées en WebP à la bonne taille */
export function Photo({ src, className }: { src: string; className?: string }) {
  return <img src={src} className={className} alt="" />
}
