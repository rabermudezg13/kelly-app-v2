import { lazy, Suspense } from 'react'

const TalentContact = lazy(() => import('../talent-contact/TalentContact'))

export default function TalentContactPanel({active}: {active: boolean}) {
  if (!active) return null
  return <section aria-label="Talent Contact">
    <Suspense fallback={<p role="status">Loading Talent Contact…</p>}><TalentContact /></Suspense>
  </section>
}
