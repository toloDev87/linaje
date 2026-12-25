import { useState } from 'react'
import { t } from '../i18n/index.js'
import { mergeDetails } from '../utils/mergeCandidates.js'
import { shortNameLabel, treeNameLabel } from '../utils/personName.js'
import { Button, Dialog, RadioGroup } from '../ui'

const MAX_RADIOS = 5

export default function MergeDialog({ person, candidates, onMerge, onClose }) {
  const [targetId, setTargetId] = useState(candidates.length === 1 ? String(candidates[0].id) : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const target = candidates.find((candidate) => String(candidate.id) === targetId)
  const label = t('Avec quelle fiche ?')

  const merge = async () => {
    setBusy(true)
    setError('')
    const failure = await onMerge(person, target)
    if (!failure) return
    setError(failure)
    setBusy(false)
  }

  return (
    <Dialog
      open
      busy={busy}
      onClose={onClose}
      closeLabel={t('Fermer')}
      eyebrow={t('Fusionner avec un doublon')}
      title={[treeNameLabel(person), mergeDetails(person)].filter(Boolean).join(' · ')}
      description={t('Tout ce que contient la fiche de {name} passe à celle que vous choisissez, puis elle disparaît. C’est définitif.', { name: shortNameLabel(person) })}
      actions={<>
        <Button variant="ghost" onClick={onClose} disabled={busy}>{t('Annuler')}</Button>
        <Button variant="danger" onClick={merge} disabled={!target} loading={busy} loadingLabel={t('Fusion en cours')}>{t('Fusionner')}</Button>
      </>}
    >
      {candidates.length <= MAX_RADIOS ? (
        <RadioGroup
          label={label}
          value={targetId}
          onChange={setTargetId}
          disabled={busy}
          options={candidates.map((candidate) => ({
            value: String(candidate.id),
            label: treeNameLabel(candidate),
            description: mergeDetails(candidate) || t('Sans date ni lieu'),
          }))}
        />
      ) : (
        <div className="pz-field">
          <label htmlFor="merge-target">{label}</label>
          <select id="merge-target" value={targetId} onChange={(event) => setTargetId(event.target.value)} disabled={busy}>
            <option value="" disabled>{t('Choisissez une fiche')}</option>
            {candidates.map((candidate) => (
              <option key={candidate.id} value={String(candidate.id)}>
                {[treeNameLabel(candidate), mergeDetails(candidate)].filter(Boolean).join(' · ')}
              </option>
            ))}
          </select>
        </div>
      )}
      {error && <p className="pz-error" role="alert">{error}</p>}
    </Dialog>
  )
}
