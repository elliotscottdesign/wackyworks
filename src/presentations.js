// Client presentations. One entry per client; each client can hold
// MULTIPLE design options (e.g. London Course + 90s Music Course)
// so after the client unlocks with their code they choose which
// design they want to view. Add a client by appending an entry and
// sharing wackyworks.co.uk/present/<slug> with their access code.
import { londonCourseDesign } from './designs/londonCourse.js'
import { musicNinetiesCourseDesign } from './designs/musicNinetiesCourse.js'

export const PRESENTATIONS = {
  'live-nation': {
    client: 'Live Nation',
    code: '3456',
    tagline: 'Two course designs. One access code.',
    chooserHeadline: 'Pick a course design',
    chooserBody:
      'We have put together two concept directions for Live Nation. Open either to view the full proposal — hole breakdown, scale, costs. Switch between them any time from the header.',
    // First design = default; its CMS keys stay un-namespaced so
    // existing inline edits for the London course are preserved.
    designs: [londonCourseDesign, musicNinetiesCourseDesign],
  },
}

export function getPresentation(slug) {
  return PRESENTATIONS[slug] || null
}

export function getDesign(slug, designId) {
  const p = getPresentation(slug)
  if (!p?.designs?.length) return null
  if (!designId) return p.designs[0]
  return p.designs.find((d) => d.id === designId) || null
}
