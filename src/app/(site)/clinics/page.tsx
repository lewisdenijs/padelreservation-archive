// The padel-court list page, where the menu's "Book a court" link goes. It lists every court
// with a link to its own page. Until an editor adds a clinic in /admin, it says so honestly and
// explains what the clinic will be, instead of showing an empty page.
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import { ButtonLink } from '@/components/site/ButtonLink'
import { FramedCard } from '@/components/site/FramedCard'
import { Notice } from '@/components/site/Notice'
import { PageTitle } from '@/components/site/PageTitle'
import { imageFrom } from '@/lib/format'
import config from '@/payload.config'
import { COURT_CLOSE_TIME, COURT_OPEN_TIME } from '@/tasks/book-slot/courtAvailability'

export const dynamic = 'force-dynamic'

// The clinic's picture, from the media library (the seed uploads it). To use another one, upload it
// in /admin and put its file name here.
const CLINIC_IMAGE = 'clinic-tools'

export const metadata: Metadata = {
  title: 'Padel courts',
  description: 'Reserve an available padel court at Rally Padel Club.',
}

export default async function ClinicsPage() {
  const payload = await getPayload({ config })
  // Newest first: keep a clear default, while grouping every court by environment below.
  const clinics = (await payload.find({ collection: 'clinics', sort: '-createdAt', depth: 0, limit: 20 })).docs
  const picture = (await payload.find({ collection: 'media', where: { filename: { contains: CLINIC_IMAGE } }, limit: 1 })).docs[0]

  return (
    <div className="pb-6">
      <PageTitle
        title="Padel courts"
        intro="Choose from five indoor courts or five outdoor courts. Courts are open every day from 08:00 to 22:00."
        image={imageFrom(picture)}
      />
      {clinics.length === 0 ? (
        <Notice tone="warning" label="Not open yet" className="max-w-3xl">
          <p className="font-heading text-xl font-extrabold">Court availability opens soon</p>
          <p>Choose a court and reserve a time once the schedule is published.</p>
          <p>Until then, explore a padel training.</p>
          <ButtonLink href="/workshops" variant="secondary" className="mt-2 w-fit">Find a training</ButtonLink>
        </Notice>
      ) : (
        <div className="grid gap-section">
          {[
            { label: 'Indoor courts', match: 'Indoor' },
            { label: 'Outdoor courts', match: 'Outdoor' },
          ].map((group) => (
            <section key={group.label} aria-labelledby={group.match.toLowerCase()} className="grid gap-block">
              <h2 id={group.match.toLowerCase()} className="text-2xl">{group.label}</h2>
              <ul className="grid gap-block md:grid-cols-2">
                {clinics.filter((clinic) => clinic.name?.startsWith(group.match)).map((clinic) => (
                  <li key={clinic.id} className="grid">
                    <FramedCard title={clinic.name} href={`/clinics/${clinic.slug}`} accent={group.match === 'Indoor' ? 'purple' : 'mint'} headingLevel="h3">
                      <p className="font-semibold">{`Every day, ${clinic.startTime || COURT_OPEN_TIME}–${clinic.endTime || COURT_CLOSE_TIME}`}</p>
                      <p>{clinic.summary}</p>
                      <ButtonLink href={`/clinics/${clinic.slug}`} className="w-fit">Reserve court</ButtonLink>
                    </FramedCard>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
