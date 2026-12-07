import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { t } from '@/i18n/de-CH'
import { readSavedContact, saveLink } from '@/lib/savedLinks'
import { createClaim } from '@/services/public'
import { toUserMessage } from '@/services/errors'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Feedback'
import { Checkbox, Field, Input, RequiredLegend, Textarea } from '@/components/ui/Form'
import { StickyActions } from '@/components/ui/StickyActions'
import { claimSchema, type ClaimValues } from './claimSchema'

type FormValues = ClaimValues

/** E-Mail und Name aus der letzten Verlustmeldung in diesem Browser vorausfüllen (Befund Test C). */
const contactDefaults = (): FormValues => {
  const contact = readSavedContact()
  return { recognitionText: '', email: contact?.email ?? '', name: contact?.name ?? '', phone: '', message: '', pickupByOther: false, pickupPersonName: '' }
}

/**
 * «Das gehört mir» – Rückgabe-Anfrage ohne Konto. Fehler erst nach Absenden oder Verlassen des Felds.
 * Nach dem Absenden direkt weiter auf «Deine Anfrage» (Befund Test C: Bestätigung fehlte).
 */
export const ClaimForm = ({ itemId, itemTitle }: { itemId: string; itemTitle: string }) => {
  const navigate = useNavigate()
  const form = useForm<FormValues>({
    resolver: zodResolver(claimSchema),
    mode: 'onTouched',
    defaultValues: contactDefaults(),
  })
  const pickupByOther = useWatch({ control: form.control, name: 'pickupByOther' })
  const mutation = useMutation({
    mutationFn: (values: FormValues) => createClaim({ itemId, ...values }),
    onSuccess: (newToken) => {
      saveLink({ kind: 'claim', token: newToken, title: itemTitle, createdAt: new Date().toISOString() })
      navigate(`/anfrage/${newToken}?neu=1`)
    },
  })

  const { errors } = form.formState
  return (
    <form noValidate className="space-y-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
      <RequiredLegend />
      <Field label={t.claim.recognition} required hint={t.claim.recognitionHint} error={errors.recognitionText?.message}>
        {(p) => <Textarea {...p} rows={3} {...form.register('recognitionText')} />}
      </Field>
      <Field label={t.claim.email} required hint={t.claim.emailHint} error={errors.email?.message}>
        {(p) => <Input {...p} type="email" inputMode="email" enterKeyHint="next" autoComplete="email" {...form.register('email')} />}
      </Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={t.claim.name} required error={errors.name?.message}>
          {(p) => <Input {...p} autoComplete="name" {...form.register('name')} />}
        </Field>
        <Field label={`${t.claim.phone} (${t.common.optional})`} error={errors.phone?.message}>
          {(p) => <Input {...p} type="tel" inputMode="tel" autoComplete="tel" {...form.register('phone')} />}
        </Field>
      </div>
      <Field label={`${t.claim.message} (${t.common.optional})`} hint={t.claim.messageHint} error={errors.message?.message}>
        {(p) => <Textarea {...p} rows={2} {...form.register('message')} />}
      </Field>
      <Checkbox label={t.claim.pickupByOther} {...form.register('pickupByOther')} />
      {pickupByOther && (
        <Field label={t.claim.pickupPerson} required hint={t.claim.pickupPersonHint} error={errors.pickupPersonName?.message}>
          {(p) => <Input {...p} autoComplete="off" {...form.register('pickupPersonName')} />}
        </Field>
      )}
      {mutation.isError && <Alert tone="error">{toUserMessage(mutation.error)}</Alert>}
      <StickyActions>
        <Button type="submit" size="lg" className="w-full lg:w-auto" loading={mutation.isPending}>
          {t.claim.submit}
        </Button>
      </StickyActions>
    </form>
  )
}
