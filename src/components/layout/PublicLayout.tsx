import { Link, NavLink, Outlet } from 'react-router'
import { Building2, CircleHelp } from 'lucide-react'
import { t } from '@/i18n/de-CH'
import { cn } from '@/components/ui/cn'
import { Logo } from './Logo'
import { PUBLIC_NAV } from './navItems'

/**
 * Öffentlicher Rahmen: Kopfzeile mit vier Einstiegen, «Für Fundstellen» und «Hilfe», auf Mobile
 * eine untere Leiste mit Symbol und Beschriftung (kein Hamburger-Menü, KONZEPT 4). Der dezente
 * Link «Für Fundstellen» oben rechts führt zur Anmeldung (Befund Test C: im Footer kaum gefunden),
 * der Footer-Link bleibt zusätzlich.
 */
export const PublicLayout = () => (
  <div className="flex min-h-dvh flex-col">
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
        <Logo />
        <nav aria-label={t.nav.main} className="hidden items-center gap-1 lg:flex">
          {PUBLIC_NAV.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center rounded-lg px-3 font-medium transition',
                  isActive ? 'bg-brand-50 text-brand-800' : 'text-stone-700 hover:bg-stone-100',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex shrink-0 items-center">
          <NavLink
            to="/verwaltung"
            className={({ isActive }) =>
              cn(
                'flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium whitespace-nowrap transition sm:px-3',
                isActive ? 'bg-brand-50 text-brand-800' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
              )
            }
          >
            <Building2 className="hidden size-4 shrink-0 sm:block" aria-hidden />
            {t.nav.forOffices}
          </NavLink>
          <NavLink
            to="/hilfe"
            aria-label={t.nav.help}
            className={({ isActive }) =>
              cn(
                'flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2 font-medium transition sm:px-3',
                isActive ? 'bg-brand-50 text-brand-800' : 'text-stone-700 hover:bg-stone-100',
              )
            }
          >
            <CircleHelp className="size-5" aria-hidden />
            <span className="hidden sm:inline">{t.nav.help}</span>
          </NavLink>
        </div>
      </div>
    </header>

    <main className="mx-auto w-full max-w-6xl flex-1 pt-6 pr-[max(1rem,env(safe-area-inset-right))] pb-10 pl-[max(1rem,env(safe-area-inset-left))] lg:pt-10">
      <Outlet />
    </main>

    <footer className="border-t border-stone-200 bg-white pb-(--bottom-nav)">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 py-6 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] text-sm text-stone-600">
        <p>{t.footer.project}</p>
        <nav aria-label={t.nav.forOffices} className="flex flex-wrap gap-x-4">
          <Link to="/fundstellen" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-stone-900 hover:underline">
            {t.nav.offices}
          </Link>
          <Link to="/meine-meldungen" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-stone-900 hover:underline">
            {t.nav.myReports}
          </Link>
          <Link to="/hilfe" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-stone-900 hover:underline">
            {t.nav.help}
          </Link>
          <Link to="/verwaltung" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-stone-900 hover:underline">
            {t.nav.forOffices}
          </Link>
        </nav>
      </div>
    </footer>

    <nav
      data-bottom-nav
      aria-label={t.nav.main}
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-stone-200 bg-white pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {PUBLIC_NAV.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cn(
              'flex h-16 min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 text-center text-xs leading-tight font-medium transition min-[400px]:text-sm',
              isActive ? 'text-brand-700' : 'text-stone-600 hover:text-stone-900',
            )
          }
        >
          <Icon className="size-6 shrink-0" aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  </div>
)
