'use client'

import { Button, useForm, useFormFields, useFormProcessing } from '@payloadcms/ui'

type Decision = 'accepted' | 'rejected'

/** Source link and one-click review buttons for a `version-checks` entry. */
export function VersionCheckActions() {
  const { submit } = useForm()
  const processing = useFormProcessing()
  const status = useFormFields(([fields]) => fields.status?.value)
  const foundVersion = useFormFields(([fields]) => fields.foundVersion?.value)
  const sourceUrl = useFormFields(([fields]) => fields.sourceUrl?.value)

  const canReject = status === 'pending'
  // A rejected version can still be accepted later.
  const canAccept = (canReject || status === 'rejected') && Boolean(foundVersion)

  const decide = (decision: Decision) => {
    void submit({ overrides: { status: decision } })
  }

  return (
    <div className="field-type version-check-actions">
      {canAccept && (
        <Button margin={false} disabled={processing} onClick={() => decide('accepted')}>
          Accept
        </Button>
      )}
      {canReject && (
        <Button
          margin={false}
          buttonStyle="secondary"
          disabled={processing}
          onClick={() => decide('rejected')}
        >
          Reject
        </Button>
      )}
      {typeof sourceUrl === 'string' && sourceUrl && (
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
          Check the source
        </a>
      )}
    </div>
  )
}
