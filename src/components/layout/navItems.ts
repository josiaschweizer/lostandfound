import { ClipboardList, HandHelping, Inbox, Search, type LucideIcon } from 'lucide-react'
import { t } from '@/i18n/de-CH'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

/**
 * Die vier öffentlichen Einstiege – gleich auf Desktop (Kopfzeile) und Mobile (untere Leiste).
 * «Meine Meldungen» steht seit Test C hier statt nur im Footer (6 von 10 fanden es dort schwer).
 */
export const PUBLIC_NAV: NavItem[] = [
  { to: '/suche', label: t.nav.search, icon: Search },
  { to: '/verlust-melden', label: t.nav.reportLoss, icon: ClipboardList },
  { to: '/gefunden', label: t.nav.found, icon: HandHelping },
  { to: '/meine-meldungen', label: t.nav.myReports, icon: Inbox },
]
