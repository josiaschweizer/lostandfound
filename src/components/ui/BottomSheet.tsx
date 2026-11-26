import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { t } from '@/i18n/de-CH'
import { cn } from './cn'

interface BottomSheetProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  className?: string
}

/** Mobiles, modales Bottom-Sheet auf Basis des nativen dialog-Elements. */
export const BottomSheet = ({ open, onClose, title, children, className }: BottomSheetProps) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const touchStart = useRef<number | null>(null)

  useEffect(() => {
    const node = dialog.current
    if (!node) return
    if (open && !node.open) node.showModal()
    if (!open && node.open) node.close()
  }, [open])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
      className="fixed inset-0 z-50 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-black/35 p-0 backdrop:bg-black/35 lg:hidden"
    >
      <div
        className={cn(
          'absolute inset-x-0 bottom-0 flex max-h-[min(88dvh,52rem)] flex-col overflow-hidden rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl',
          className,
        )}
        onTouchStart={(event) => {
          touchStart.current = event.touches[0]?.clientY ?? null
        }}
        onTouchEnd={(event) => {
          const end = event.changedTouches[0]?.clientY
          if (touchStart.current !== null && end !== undefined && end - touchStart.current > 80) onClose()
          touchStart.current = null
        }}
      >
        <div className="mx-auto mt-2 h-1.5 w-12 shrink-0 rounded-full bg-stone-300" aria-hidden />
        <div className="flex min-w-0 items-center justify-between gap-3 border-b border-stone-200 px-4 py-3">
          <h2 id={titleId} className="min-w-0 text-lg font-semibold break-words text-stone-900">
            {title}
          </h2>
          <button type="button" onClick={onClose} className="flex size-11 shrink-0 items-center justify-center rounded-full text-stone-700 hover:bg-stone-100" aria-label={t.common.close}>
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
