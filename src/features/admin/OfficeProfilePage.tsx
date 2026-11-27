import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ExternalLink } from 'lucide-react'
import { t } from '@/i18n/de-CH'
import { useStaff } from '@/app/auth'
import { updateOfficeProfile } from '@/services/staff'
import { toUserMessage } from '@/services/errors'
import { OfficeInfo } from '@/components/items/OfficeInfo'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Feedback'
import { Field, Input, RequiredLegend, Textarea } from '@/components/ui/Form'
import { PageHeader, Section } from '@/components/ui/Layout'
import { StickyActions } from '@/components/ui/StickyActions'
import { officeProfileSchema, type OfficeProfileInput, type OfficeProfileValues } from './officeProfileSchema'

type FormInput = OfficeProfileInput
type FormValues = OfficeProfileValues

/** Fundstellen-Profil (nur Admin): Abgabeort, Öffnungszeiten, Abholregeln, Aufbewahrungsfrist. */
export const OfficeProfilePage = () => {
  const { organisation, isAdmin } = useStaff()
  const queryClient = useQueryClient()
  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(officeProfileSchema),
    defaultValues: {
      dropOffLocation: organisation.dropOffLocation,
      openingHours: organisation.openingHours,
      pickupRules: organisation.pickupRules ?? '',
      contactEmail: organisation.contactEmail,
      contactPhone: organisation.contactPhone ?? '',
      retentionDays: String(organisation.retentionDays),
    },
  })
  const save = useMutation({
    mutationFn: updateOfficeProfile,
    onSuccess: () => queryClient.invalidateQueries(),
  })
  const { errors } = form.formState

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title={t.admin.office.title}
        lead={t.admin.office.lead}
        actions={
          <ButtonLink to={`/o/${organisation.slug}`} variant="ghost" icon={<ExternalLink className="size-4" aria-hidden />}>
            {t.admin.office.publicPage}
          </ButtonLink>
        }
      />
      {!isAdmin ? (
        <Section title={organisation.name} description={t.admin.office.onlyAdmins}>
          <OfficeInfo office={organisation} linkName={false} />
        </Section>
      ) : (
        <Section title={organisation.name}>
          <form noValidate className="space-y-4" onSubmit={form.handleSubmit((values) => save.mutate(values))}>
            <RequiredLegend />
            <Field label={t.admin.office.dropOff} required error={errors.dropOffLocation?.message}>
              {(p) => <Input {...p} {...form.register('dropOffLocation')} />}
            </Field>
            <Field label={t.admin.office.hours} required error={errors.openingHours?.message}>
              {(p) => <Input {...p} {...form.register('openingHours')} />}
            </Field>
            <Field label={t.admin.office.rules} error={errors.pickupRules?.message}>
              {(p) => <Textarea {...p} rows={3} {...form.register('pickupRules')} />}
            </Field>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={t.admin.office.email} required error={errors.contactEmail?.message}>
                {(p) => <Input {...p} type="email" inputMode="email" autoComplete="email" {...form.register('contactEmail')} />}
              </Field>
              <Field label={t.admin.office.phone} error={errors.contactPhone?.message}>
                {(p) => <Input {...p} type="tel" inputMode="tel" autoComplete="tel" {...form.register('contactPhone')} />}
              </Field>
            </div>
            <Field label={t.admin.office.retention} required error={errors.retentionDays?.message}>
              {(p) => <Input {...p} type="number" min={1} max={3650} className="max-w-40" {...form.register('retentionDays')} />}
            </Field>
            {save.isSuccess && <Alert tone="success">{t.admin.office.saved}</Alert>}
            {save.isError && <Alert tone="error">{toUserMessage(save.error)}</Alert>}
            <StickyActions>
              <Button type="submit" size="lg" className="w-full lg:w-auto" loading={save.isPending}>
                {t.common.save}
              </Button>
            </StickyActions>
          </form>
        </Section>
      )}
    </div>
  )
}
