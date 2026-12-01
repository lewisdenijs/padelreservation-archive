// What this is: the big opening of the home page: a short line above the title (the tagline), the
// title, one or two sentences, the main actions and a photo. No slideshow: one clear message and the
// two things a user comes to do. On a phone the photo goes below the text.
//
// What to change for your own site: the TAGLINE below. The title, text and photo come from the home
// page's record and the media library in /admin; the actions from src/app/(site)/page.tsx.
import Image from 'next/image'
import type { ReactNode } from 'react'

// W4: put your own name in this tagline
const TAGLINE = 'Padel courts · coaching · matches · team T17-83DK'

type HeroProps = {
  title: string
  text?: string | null
  actions?: ReactNode
  image?: { src: string; alt: string; width: number; height: number } | null
}

export function Hero({ title, text, actions, image }: HeroProps) {
  return (
    <section className="relative isolate grid items-center gap-block overflow-hidden rounded-[2rem] bg-ink p-6 text-canvas shadow-[0_24px_80px_rgba(16,43,33,0.14)] sm:p-10 lg:min-h-[34rem] lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:p-14">
      <div aria-hidden="true" className="absolute top-0 right-0 h-40 w-40 rounded-full bg-mint opacity-20 blur-3xl" />
      <div className="grid gap-5">
        <p className="text-sm font-bold tracking-[0.14em] text-mint-tint uppercase">{TAGLINE}</p>
        <h1 className="max-w-[11ch] text-4xl text-canvas">{title}</h1>
        {text && <p className="max-w-[46ch] text-lg text-white/80">{text}</p>}
        {actions && <div className="mt-2 flex flex-wrap gap-3">{actions}</div>}
      </div>
      {image && (
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] border border-white/20">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            sizes="(min-width: 1024px) 34rem, 100vw"
            className="object-cover"
          />
        </div>
      )}
    </section>
  )
}
