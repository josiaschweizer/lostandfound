import type { HTMLAttributes } from 'react'
import { cn } from './cn'

/** Primäre Formularaktionen: unter lg immer über der mobilen Navigation sichtbar. */
export const StickyActions = ({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) => (
  <div
    data-sticky-bar
    className={cn(
      'fixed inset-x-0 bottom-(--bottom-nav) z-30 flex gap-2 border-t border-stone-200 bg-white/95 py-3 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none',
      className,
    )}
    {...rest}
  >
    {children}
  </div>
)
