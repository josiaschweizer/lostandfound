import { Link } from 'react-router'
import { t } from '@/i18n/de-CH'

export const Logo = () => (
  <Link to="/" className="flex min-h-11 min-w-0 shrink-0 items-center gap-2 text-lg font-semibold tracking-tight text-stone-900">
    <img src="/favicon.svg" alt="" className="size-8" />
    {/* Unter 360 px nur das Symbol, damit «Für Fundstellen» und «Hilfe» in die Kopfzeile passen */}
    <span className="max-[359px]:sr-only">{t.app.name}</span>
    <span className="sr-only"> – {t.nav.home}</span>
  </Link>
)
