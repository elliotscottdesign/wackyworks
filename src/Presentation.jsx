// Client-facing, code-gated presentation. One URL per client:
//   wackyworks.co.uk/present/<slug>
// Access code stored (plaintext for v1) at
//   present.<slug>.code
// Everything else is editable via inline edit mode + the admin
// Content pages under page = "present.<slug>".
import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { X, ArrowUpRight, ChevronRight, ArrowLeft } from 'lucide-react'
import { getPresentation, getDesign } from './presentations.js'
import { useContent, parseImageValue } from './lib/content.jsx'
import Editable from './edit/Editable.jsx'
import EditableImage from './edit/EditableImage.jsx'
import AdminBar from './edit/AdminBar.jsx'
import { useEditMode } from './edit/EditModeProvider.jsx'
import { supabase } from './lib/supabase.js'

const TABS = [
  { id: 'intro', label: 'Intro' },
  { id: 'photos', label: 'The Course' },
  { id: 'holes', label: 'The Nine Holes' },
  { id: 'scale', label: 'Scale & Install' },
  { id: 'costs', label: 'Costs' },
]

// A design can opt out of the "photos" tab (unbuilt concept decks have
// nothing to photograph). We hide the tab when the design has no
// photos.holes array, or an explicit photos: false flag.
function visibleTabs(fallback) {
  const hasPhotos =
    fallback?.photos !== false && Array.isArray(fallback?.photos?.holes) && fallback.photos.holes.length > 0
  return hasPhotos ? TABS : TABS.filter((t) => t.id !== 'photos')
}

// The first design in a client's designs[] keeps the historical flat
// CMS keys (present.<slug>.X) so existing inline edits survive.
// Additional designs are scoped under their id (present.<slug>.<id>.X)
// so their content never clashes with the primary design.
function buildKeyBase(slug, client, designId) {
  const first = client?.designs?.[0]
  if (!first || !designId) return `present.${slug}`
  if (designId === first.id) return `present.${slug}`
  return `present.${slug}.${designId}`
}

export default function Presentation({ slug: slugProp }) {
  const params = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  // Allow routes like /livenation to pass slug as a prop; routes like
  // /present/:slug use the URL param.
  const slug = slugProp || params.slug
  const client = getPresentation(slug)
  const c = useContent()
  const { canEdit } = useEditMode()

  // Admin bypass: if logged in, skip the code gate.
  const [signedIn, setSignedIn] = useState(false)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data?.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(!!s))
    return () => sub?.subscription?.unsubscribe?.()
  }, [])

  const expectedCode = c(`present.${slug}.code`, client?.code || '').trim()
  const unlockedKey = `wackyworks.present.${slug}.unlocked`
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(unlockedKey) === '1'
    } catch {
      return false
    }
  })

  // Design selection, URL ?design=<id> overrides, else sessionStorage,
  // else null (show chooser when there are multiple designs).
  const designStorageKey = `wackyworks.present.${slug}.design`
  const urlDesignId = searchParams.get('design') || ''
  const [designId, setDesignIdState] = useState(() => {
    if (urlDesignId) return urlDesignId
    try {
      return sessionStorage.getItem(designStorageKey) || ''
    } catch {
      return ''
    }
  })
  useEffect(() => {
    if (urlDesignId && urlDesignId !== designId) setDesignIdState(urlDesignId)
  }, [urlDesignId]) // eslint-disable-line react-hooks/exhaustive-deps

  const pickDesign = (id) => {
    setDesignIdState(id)
    try {
      sessionStorage.setItem(designStorageKey, id)
    } catch {}
    const next = new URLSearchParams(searchParams)
    if (id) next.set('design', id)
    else next.delete('design')
    setSearchParams(next, { replace: true })
    setActive('intro')
  }

  const [active, setActive] = useState('intro')
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setLightbox(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!client) {
    return (
      <div style={missingWrap}>
        <div style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--lime)' }}>
          Wacky Works
        </div>
        <h1 className="display" style={{ fontSize: 48, marginTop: 8, color: 'var(--cream)' }}>
          Presentation not found
        </h1>
        <p style={{ color: 'var(--cream-dim)', maxWidth: 420, marginTop: 10 }}>
          No presentation is configured at this URL.
        </p>
        <Link to="/" style={{ marginTop: 20, color: 'var(--lime)' }}>
          ← Back to wackyworks.co.uk
        </Link>
      </div>
    )
  }

  const gateOpen = unlocked || signedIn
  if (!gateOpen) {
    return (
      <CodeGate
        slug={slug}
        fallback={{ ...(client.designs?.[0] || {}), client: client.client, tagline: client.tagline }}
        expectedCode={expectedCode}
        onUnlock={() => {
          try {
            sessionStorage.setItem(unlockedKey, '1')
          } catch {}
          setUnlocked(true)
        }}
      />
    )
  }

  // Show the chooser when the client has more than one design and
  // the viewer hasn't picked one yet.
  const multi = (client.designs?.length || 0) > 1
  const effectiveDesignId = designId || (multi ? '' : client.designs?.[0]?.id || '')
  const fallback = getDesign(slug, effectiveDesignId)

  if (multi && !effectiveDesignId) {
    return <DesignChooser slug={slug} client={client} onPick={pickDesign} />
  }

  const keyBase = buildKeyBase(slug, client, effectiveDesignId)

  return (
    <>
      <Header
        slug={slug}
        keyBase={keyBase}
        client={client}
        fallback={fallback}
        active={active}
        setActive={setActive}
        multi={multi}
        onPickDesign={pickDesign}
      />
      <main style={{ minHeight: '60vh', padding: '36px 24px 100px' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <div key={`${effectiveDesignId}-${active}`} className="fade-up">
            {active === 'intro' && <IntroTab slug={slug} keyBase={keyBase} fallback={fallback} onImage={setLightbox} />}
            {active === 'photos' && fallback?.photos !== false && Array.isArray(fallback?.photos?.holes) && fallback.photos.holes.length > 0 && (
              <PhotosTab slug={slug} keyBase={keyBase} fallback={fallback} onImage={setLightbox} />
            )}
            {active === 'photos' && !(fallback?.photos !== false && Array.isArray(fallback?.photos?.holes) && fallback.photos.holes.length > 0) && (
              <IntroTab slug={slug} keyBase={keyBase} fallback={fallback} onImage={setLightbox} />
            )}
            {active === 'holes' && <HolesTab slug={slug} keyBase={keyBase} fallback={fallback} onImage={setLightbox} />}
            {active === 'scale' && <ScaleTab slug={slug} keyBase={keyBase} fallback={fallback} onImage={setLightbox} />}
            {active === 'costs' && <CostsTab slug={slug} keyBase={keyBase} fallback={fallback} />}
          </div>
        </div>
      </main>
      <Footer slug={slug} keyBase={keyBase} client={client} fallback={fallback} />
      {lightbox && <Lightbox src={lightbox} onClose={() => setLightbox(null)} />}
      <AdminBar />
    </>
  )
}

// ─────────────── Code gate ───────────────

function CodeGate({ slug, fallback, expectedCode, onUnlock }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (value.trim().toUpperCase() === (expectedCode || '').toUpperCase()) {
      onUnlock()
    } else {
      setError(true)
    }
  }

  return (
    <div style={gateWrap}>
      <div className="fade-up" style={{ width: '100%', maxWidth: 400, textAlign: 'center' }}>
        <div className="eyebrow" style={{ marginBottom: 14 }}>
          Wacky Works · Private Presentation
        </div>
        <h1 className="display" style={{ fontSize: 34, lineHeight: 1.1, color: 'var(--cream)' }}>
          {fallback.client}
        </h1>
        <p style={{ color: 'var(--cream-dim)', marginTop: 10, fontSize: 14 }}>
          {fallback.tagline}
        </p>
        <hr style={{ height: 1, border: 0, background: 'var(--line)', margin: '28px 0' }} />
        <form onSubmit={submit}>
          <label style={{ display: 'block', fontSize: 13, color: 'var(--cream-dim)', marginBottom: 10 }}>
            Enter your access code
          </label>
          <input
            autoFocus
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setError(false)
            }}
            placeholder="Access code"
            style={{
              width: '100%',
              padding: '13px 16px',
              fontSize: 16,
              letterSpacing: '0.18em',
              textAlign: 'center',
              textTransform: 'uppercase',
              background: 'var(--ink-2)',
              border: `1px solid ${error ? '#c2533f' : 'var(--line)'}`,
              borderRadius: 10,
              color: 'var(--cream)',
              outline: 'none',
              fontFamily: 'inherit',
            }}
          />
          {error && (
            <div style={{ color: '#e0876f', fontSize: 13, marginTop: 10 }}>
              That code didn't match.
            </div>
          )}
          <button
            type="submit"
            style={{
              width: '100%',
              marginTop: 14,
              padding: '13px 16px',
              fontSize: 13,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              background: 'var(--lime)',
              color: '#0e0f0c',
              border: 'none',
              borderRadius: 10,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Unlock
          </button>
        </form>
        <div style={{ marginTop: 22, fontSize: 11, color: 'var(--cream-dim)', letterSpacing: '0.1em' }}>
          Prepared by Wacky Works Ltd
        </div>
      </div>
    </div>
  )
}

// ─────────────── Design chooser ───────────────
// Shown after the code gate when the client has more than one design
// option. Each card previews a design; click to open the full deck.

function DesignChooser({ slug, client, onPick }) {
  const c = useContent()
  const designs = client.designs || []
  return (
    <div style={gateWrap}>
      <div className="fade-up" style={{ width: '100%', maxWidth: 1080 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div className="eyebrow" style={{ marginBottom: 14 }}>
            Wacky Works · {client.client}
          </div>
          <h1
            className="display"
            style={{ fontSize: 'clamp(30px, 5vw, 44px)', lineHeight: 1.05, color: 'var(--cream)' }}
          >
            <Editable k={`present.${slug}.chooser.headline`} fallback={client.chooserHeadline || 'Pick a design'} as="span" />
          </h1>
          <p
            style={{
              color: 'var(--cream-dim)',
              marginTop: 14,
              fontSize: 15,
              maxWidth: 620,
              marginLeft: 'auto',
              marginRight: 'auto',
            }}
          >
            <Editable
              k={`present.${slug}.chooser.body`}
              fallback={
                client.chooserBody ||
                'Pick a design below to view the full proposal. You can switch between them from the header.'
              }
              as="span"
              multiline
            />
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gap: 20,
            gridTemplateColumns:
              designs.length >= 2 ? 'repeat(2, minmax(0, 1fr))' : '1fr',
          }}
          className="chooser-grid"
        >
          {designs.map((d) => {
            const img = c(`present.${slug}.${d.id}.chooser.image`, d.chooserImage || d.heroImage || '')
            const parsed = parseImageValue(img)
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onPick(d.id)}
                className="card"
                style={{
                  textAlign: 'left',
                  background: 'var(--ink-2)',
                  border: '1px solid var(--line)',
                  borderRadius: 16,
                  overflow: 'hidden',
                  padding: 0,
                  color: 'var(--cream)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '4 / 3',
                    overflow: 'hidden',
                    background: 'var(--ink-3)',
                  }}
                >
                  {parsed?.src && (
                    <img
                      src={parsed.src}
                      alt={d.title}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: parsed.fit || 'cover',
                        objectPosition: `${parsed.x ?? 50}% ${parsed.y ?? 50}%`,
                        transform: `scale(${parsed.zoom ?? 1})`,
                      }}
                    />
                  )}
                </div>
                <div style={{ padding: '22px 22px 24px' }}>
                  <div
                    className="eyebrow"
                    style={{ color: 'var(--lime)', marginBottom: 8 }}
                  >
                    Design option
                  </div>
                  <h2
                    className="display"
                    style={{ fontSize: 28, lineHeight: 1, color: 'var(--cream)' }}
                  >
                    <Editable k={`present.${slug}.${d.id}.chooser.title`} fallback={d.title} as="span" />
                  </h2>
                  <p
                    style={{
                      color: 'var(--cream-dim)',
                      marginTop: 12,
                      fontSize: 14,
                      lineHeight: 1.5,
                    }}
                  >
                    <Editable
                      k={`present.${slug}.${d.id}.chooser.blurb`}
                      fallback={d.chooserBlurb || ''}
                      as="span"
                      multiline
                    />
                  </p>
                  <div
                    style={{
                      marginTop: 18,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: 'var(--lime)',
                      fontWeight: 700,
                    }}
                  >
                    Open proposal <ChevronRight size={14} />
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        <div
          style={{
            marginTop: 32,
            textAlign: 'center',
            fontSize: 11,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--cream-dim)',
          }}
        >
          Prepared by Wacky Works Ltd
        </div>
      </div>
      <style>{`
        @media (max-width: 720px) {
          .chooser-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
      <AdminBar />
    </div>
  )
}

// ─────────────── Header ───────────────

function Header({ slug, keyBase, client, fallback, active, setActive, multi, onPickDesign }) {
  const c = useContent()
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 30,
        background: 'rgba(14, 15, 12, 0.92)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--line)',
      }}
    >
      <div
        style={{
          maxWidth: 1180,
          margin: '0 auto',
          padding: '14px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, minWidth: 0, flexWrap: 'wrap' }}>
          <span className="display" style={{ fontSize: 20, color: 'var(--lime)' }}>
            WACKY <span style={{ color: 'var(--cream)' }}>WORKS</span>
          </span>
          <span style={{ fontSize: 11, color: 'var(--cream-dim)', letterSpacing: '0.16em', textTransform: 'uppercase' }}>
            ·{' '}
            <Editable k={`present.${slug}.client_name`}>
              {c(`present.${slug}.client_name`, client?.client || '')}
            </Editable>
          </span>
          {fallback?.shortTitle && (
            <span
              style={{
                fontSize: 11,
                color: 'var(--lime)',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                padding: '3px 10px',
                border: '1px solid rgba(200, 241, 58, 0.35)',
                borderRadius: 999,
              }}
            >
              {fallback.shortTitle}
            </span>
          )}
        </div>
        {multi && (
          <button
            onClick={() => onPickDesign('')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 999,
              border: '1px solid var(--line)',
              background: 'transparent',
              color: 'var(--cream-dim)',
              fontSize: 11,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <ArrowLeft size={12} /> Switch design
          </button>
        )}
      </div>

      <nav
        className="present-tabs"
        style={{
          maxWidth: 1180,
          margin: '0 auto',
          padding: '0 12px',
          display: 'flex',
          gap: 2,
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        {visibleTabs(fallback).map((t) => {
          const on = t.id === active
          return (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              style={{
                background: 'transparent',
                border: 'none',
                color: on ? 'var(--lime)' : 'var(--cream-dim)',
                padding: '10px 12px',
                borderBottom: `2px solid ${on ? 'var(--lime)' : 'transparent'}`,
                whiteSpace: 'nowrap',
                fontSize: 11.5,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {t.label}
            </button>
          )
        })}
      </nav>
    </header>
  )
}

// ─────────────── Tabs ───────────────

function IntroTab({ slug, keyBase, fallback, onImage }) {
  const c = useContent()
  const heroRaw = c(`${keyBase}.hero_image`, fallback.heroImage)
  const heroD = parseImg(heroRaw)
  const heroVideo = c(`${keyBase}.hero_video`, fallback.heroVideo || '')
  const body = c(`${keyBase}.intro.body`, fallback.intro.body)
  return (
    <div>
      {/* Two-column on desktop (copy left, portrait video right).
          Stacks to single column on narrow screens, copy first,
          video below, because source order is copy → video. */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 40,
          alignItems: 'start',
        }}
      >
        {/* LEFT, copy column */}
        <div>
          <div className="eyebrow">
            <Editable k={`${keyBase}.intro.eyebrow`}>
              {c(`${keyBase}.intro.eyebrow`, fallback.intro.eyebrow)}
            </Editable>
          </div>
          <h1
            className="display"
            style={{ fontSize: 'clamp(32px, 4.5vw, 52px)', lineHeight: 1.05, margin: '14px 0 10px', color: 'var(--cream)' }}
          >
            <Editable k={`${keyBase}.intro.headline`}>
              {c(`${keyBase}.intro.headline`, fallback.intro.headline)}
            </Editable>
          </h1>
          {(fallback.intro.subhead || c(`${keyBase}.intro.subhead`, '')) && (
            <div
              className="display"
              style={{
                fontSize: 'clamp(16px, 1.8vw, 22px)',
                lineHeight: 1.15,
                color: 'var(--cream-dim)',
                margin: '0 0 22px',
                letterSpacing: '0.01em',
              }}
            >
              <Editable k={`${keyBase}.intro.subhead`}>
                {c(`${keyBase}.intro.subhead`, fallback.intro.subhead || '')}
              </Editable>
            </div>
          )}
          <Editable k={`${keyBase}.intro.body`} multiline>
            <div style={{ whiteSpace: 'pre-wrap', color: 'var(--cream)', opacity: 0.92, fontSize: 16, lineHeight: 1.6 }}>
              {body}
            </div>
          </Editable>
        </div>

        {/* RIGHT, portrait media. Video wins if set, else still image. */}
        {heroVideo ? (
          <figure
            style={{
              borderRadius: 16,
              overflow: 'hidden',
              border: '1px solid var(--line)',
              background: '#000',
              margin: 0,
              maxWidth: 420,
              justifySelf: 'center',
              width: '100%',
            }}
          >
            <HeroVideo src={heroVideo} poster={heroD.src} />
          </figure>
        ) : (
          <figure
            onClick={() => onImage(heroD.src)}
            style={{
              cursor: 'zoom-in',
              borderRadius: 16,
              overflow: 'hidden',
              border: '1px solid var(--line)',
              margin: 0,
              maxWidth: fallback.heroAspect && fallback.heroAspect.startsWith('1') ? 560 : 420,
              justifySelf: 'center',
              width: '100%',
            }}
          >
            <EditableImage k={`${keyBase}.hero_image`} aspect={fallback.heroAspect || '9/16'} currentValue={heroRaw}>
              <div style={{ aspectRatio: (fallback.heroAspect || '9 / 16').replace('/', ' / '), overflow: 'hidden', background: 'var(--ink-3)' }}>
                <img src={heroD.src} alt="" style={imgStyle(heroD)} />
              </div>
            </EditableImage>
          </figure>
        )}
      </div>
    </div>
  )
}

// Autoplay-on-load video. `autoplay` alone fails on some browsers
// (Safari throttles until user interaction, Chrome occasionally
// defers). Calling play() explicitly on mount, while muted, forces
// playback the moment the element is in the DOM.
function HeroVideo({ src, poster }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = true
    v.playsInline = true
    const kick = () => v.play().catch(() => {})
    kick()
    // Retry once the element has enough data, in case the first call
    // happened before the stream was ready.
    v.addEventListener('loadeddata', kick, { once: true })
    v.addEventListener('canplay', kick, { once: true })
    return () => {
      v.removeEventListener('loadeddata', kick)
      v.removeEventListener('canplay', kick)
    }
  }, [src])
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      controls={false}
      preload="auto"
      disablePictureInPicture
      disableRemotePlayback
      style={{ width: '100%', display: 'block', aspectRatio: '9 / 16', objectFit: 'cover', background: '#000' }}
    />
  )
}

function PhotosTab({ slug, keyBase, fallback, onImage }) {
  const c = useContent()
  const holes = fallback.photos.holes || []
  return (
    <div>
      <SectionHead slug={slug} keyBase={keyBase}
        titleKey={`${keyBase}.photos.title`}
        titleFallback="The London Course"
        introKey={`${keyBase}.photos.intro`}
        introFallback={fallback.photos.intro}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
        {holes.map((h) => {
          const imageKey = `${keyBase}.photos.hole_${h.n}.image`
          const nameKey = `${keyBase}.photos.hole_${h.n}.name`
          const copyKey = `${keyBase}.photos.hole_${h.n}.copy`
          const raw = c(imageKey, h.image)
          const d = parseImg(raw)
          return (
            <div
              key={h.n}
              className="card"
              style={{
                background: 'var(--ink-2)',
                border: '1px solid var(--line)',
                borderRadius: 12,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{ cursor: 'zoom-in', aspectRatio: '3 / 2', background: 'var(--ink-3)', overflow: 'hidden' }}
                onClick={() => onImage(d.src)}
              >
                <EditableImage k={imageKey} aspect="3/2" currentValue={raw}>
                  <img src={d.src} alt="" style={imgStyle(d)} />
                </EditableImage>
              </div>
              <div style={{ padding: '14px 18px 18px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span
                    className="display"
                    style={{
                      fontSize: 12,
                      color: 'var(--lime)',
                      letterSpacing: '0.14em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Hole {h.n}
                  </span>
                  <span style={{ fontSize: 15, color: 'var(--cream)', fontWeight: 600, lineHeight: 1.2 }}>
                    <Editable k={nameKey}>{c(nameKey, h.name)}</Editable>
                  </span>
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--cream-dim)', lineHeight: 1.55 }}>
                  <Editable k={copyKey} multiline>{c(copyKey, h.copy || '')}</Editable>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function HolesTab({ slug, keyBase, fallback, onImage }) {
  const c = useContent()
  return (
    <div>
      <SectionHead slug={slug} keyBase={keyBase}
        titleKey={`${keyBase}.holes.title`}
        titleFallback="The Nine Holes"
        introKey={`${keyBase}.holes.intro`}
        introFallback={fallback.holes.intro}
      />
      <div className="holes-grid">
        {fallback.holes.items.map((h) => {
          const imageKey = `${keyBase}.holes.item_${h.n}.image`
          const nameKey = `${keyBase}.holes.item_${h.n}.name`
          const copyKey = `${keyBase}.holes.item_${h.n}.copy`
          const titleKey = `${keyBase}.holes.item_${h.n}.catalogue_title`
          const raw = c(imageKey, h.image)
          const d = parseImg(raw)
          return (
            <div
              key={h.n}
              className="card"
              style={{
                background: 'var(--ink-2)',
                border: '1px solid var(--line)',
                borderRadius: 12,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Catalogue title above the image */}
              <div style={{ padding: '16px 18px 10px' }}>
                <h3
                  className="display"
                  style={{
                    fontSize: 22,
                    color: 'var(--cream)',
                    lineHeight: 1.05,
                    textTransform: 'uppercase',
                    letterSpacing: '0.01em',
                  }}
                >
                  <Editable k={titleKey}>{c(titleKey, h.catalogueTitle || h.name)}</Editable>
                </h3>
              </div>

              {/* 3D render only, on white. Contain-fit so varying
                  per-render aspect ratios all show whole, never cropped. */}
              <div
                style={{ cursor: 'zoom-in', aspectRatio: '1 / 1', background: '#fff', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}
                onClick={() => onImage(d.src)}
              >
                <EditableImage k={imageKey} aspect="1/1" currentValue={raw}>
                  <img src={d.src} alt="" style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain', display: 'block' }} />
                </EditableImage>
              </div>

              {/* Hole N · Name · copy */}
              <div style={{ padding: '14px 18px 18px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span
                    className="display"
                    style={{
                      fontSize: 12,
                      color: 'var(--lime)',
                      letterSpacing: '0.14em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Hole {h.n}
                  </span>
                  <span style={{ fontSize: 15, color: 'var(--cream)', fontWeight: 600, lineHeight: 1.2 }}>
                    <Editable k={nameKey}>{c(nameKey, h.name)}</Editable>
                  </span>
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--cream-dim)', lineHeight: 1.55 }}>
                  <Editable k={copyKey} multiline>{c(copyKey, h.copy || '')}</Editable>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <p
        style={{
          marginTop: 40,
          padding: '22px 24px',
          borderTop: '1px solid var(--line)',
          borderBottom: '1px solid var(--line)',
          fontSize: 17,
          lineHeight: 1.5,
          color: 'var(--cream)',
          textAlign: 'center',
          maxWidth: 820,
          marginLeft: 'auto',
          marginRight: 'auto',
        }}
      >
        <Editable k={`${keyBase}.holes.disclaimer`} multiline>
          {c(
            `${keyBase}.holes.disclaimer`,
            'These are concept art pictures and not final deliverable artworks. The course is handmade and hand-painted, so some variables will be present.'
          )}
        </Editable>
      </p>
    </div>
  )
}

function ScaleTab({ slug, keyBase, fallback, onImage }) {
  const c = useContent()
  const planRaw = c(`${keyBase}.scale.plan_image`, fallback.scale.planImage)
  const planD = parseImg(planRaw)
  const isoRaw = c(`${keyBase}.scale.plan_iso_image`, fallback.scale.planIsoImage || '')
  const isoD = parseImg(isoRaw)
  return (
    <div>
      <SectionHead slug={slug} keyBase={keyBase}
        eyebrowKey={`${keyBase}.scale.eyebrow`}
        eyebrowFallback={fallback.scale.eyebrow}
        titleKey={`${keyBase}.scale.headline`}
        titleFallback={fallback.scale.headline}
      />
      {/* Copy sits full-width on top. */}
      <div style={{ maxWidth: 820, marginBottom: 28 }}>
        <Editable k={`${keyBase}.scale.body`} multiline>
          <div style={{ whiteSpace: 'pre-wrap', color: 'var(--cream)', opacity: 0.9, fontSize: 15.5, lineHeight: 1.6 }}>
            {c(`${keyBase}.scale.body`, fallback.scale.body)}
          </div>
        </Editable>
      </div>

      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 16px',
          borderRadius: 999,
          border: '1px solid rgba(200, 241, 58, 0.35)',
          background: 'rgba(200, 241, 58, 0.06)',
          color: 'var(--lime)',
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          marginBottom: 20,
        }}
      >
        Footprint ·{' '}
        <Editable k={`${keyBase}.scale.dimensions`}>
          {c(`${keyBase}.scale.dimensions`, fallback.scale.dimensions || '')}
        </Editable>
      </div>

      {/* Plan + iso side by side on desktop, stacked on narrow screens.
          Plan is first in source order so it loads first on phone. */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
        <figure
          onClick={() => onImage(planD.src)}
          style={{ cursor: 'zoom-in', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--line)', margin: 0 }}
        >
          <EditableImage k={`${keyBase}.scale.plan_image`} aspect="16/9" currentValue={planRaw}>
            <div style={{ aspectRatio: '16 / 9', background: '#eaf3e6', overflow: 'hidden' }}>
              <img src={planD.src} alt="Course plan, top view" style={imgStyle(planD)} />
            </div>
          </EditableImage>
          <figcaption style={{ padding: '10px 14px', fontSize: 12, color: 'var(--cream-dim)', background: 'var(--ink-2)' }}>
            Plan view, top-down course layout
          </figcaption>
        </figure>
        {isoD.src && (
          <figure
            onClick={() => onImage(isoD.src)}
            style={{ cursor: 'zoom-in', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--line)', margin: 0 }}
          >
            <EditableImage k={`${keyBase}.scale.plan_iso_image`} aspect="16/9" currentValue={isoRaw}>
              <div style={{ aspectRatio: '16 / 9', background: '#eaf3e6', overflow: 'hidden' }}>
                <img src={isoD.src} alt="Course plan, isometric view" style={imgStyle(isoD)} />
              </div>
            </EditableImage>
            <figcaption style={{ padding: '10px 14px', fontSize: 12, color: 'var(--cream-dim)', background: 'var(--ink-2)' }}>
              Isometric view, course in 3D
            </figcaption>
          </figure>
        )}
      </div>

      <StorageSection slug={slug} keyBase={keyBase} fallback={fallback} onImage={onImage} />
    </div>
  )
}

function StorageSection({ slug, keyBase, fallback, onImage }) {
  const c = useContent()
  const storage = fallback.scale?.storage
  if (!storage) return null
  const raw = c(`${keyBase}.scale.storage.image`, storage.image)
  const d = parseImg(raw)
  return (
    <section style={{ marginTop: 56, paddingTop: 36, borderTop: '1px solid var(--line)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 36, alignItems: 'center' }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            <Editable k={`${keyBase}.scale.storage.eyebrow`}>
              {c(`${keyBase}.scale.storage.eyebrow`, storage.eyebrow)}
            </Editable>
          </div>
          <h3
            className="display"
            style={{ fontSize: 'clamp(24px, 3.5vw, 36px)', color: 'var(--cream)', marginBottom: 14, lineHeight: 1.1 }}
          >
            <Editable k={`${keyBase}.scale.storage.headline`}>
              {c(`${keyBase}.scale.storage.headline`, storage.headline)}
            </Editable>
          </h3>
          <Editable k={`${keyBase}.scale.storage.body`} multiline>
            <div style={{ whiteSpace: 'pre-wrap', color: 'var(--cream)', opacity: 0.9, fontSize: 15.5, lineHeight: 1.6 }}>
              {c(`${keyBase}.scale.storage.body`, storage.body)}
            </div>
          </Editable>
          <div style={{ display: 'flex', gap: 18, marginTop: 20, flexWrap: 'wrap' }}>
            <LegendSwatch color="#ffffff" border="var(--line)" label="Course stored" />
            <LegendSwatch color="#1dd2e1" label="Bar fit-out" />
          </div>
        </div>
        <figure
          onClick={() => onImage(d.src)}
          style={{ cursor: 'zoom-in', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--line)', margin: 0 }}
        >
          <EditableImage k={`${keyBase}.scale.storage.image`} aspect="1/1" currentValue={raw}>
            <div style={{ aspectRatio: '1 / 1', background: '#ffffff', overflow: 'hidden' }}>
              <img src={d.src} alt="40ft container plan" style={imgStyle(d)} />
            </div>
          </EditableImage>
          <figcaption style={{ padding: '10px 14px', fontSize: 12, color: 'var(--cream-dim)', background: 'var(--ink-2)' }}>
            <Editable k={`${keyBase}.scale.storage.caption`}>
              {c(`${keyBase}.scale.storage.caption`, storage.caption)}
            </Editable>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

function LegendSwatch({ color, border, label }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--cream-dim)' }}>
      <span
        style={{
          width: 14,
          height: 14,
          borderRadius: 3,
          background: color,
          border: border ? `1px solid ${border}` : 'none',
          display: 'inline-block',
        }}
      />
      {label}
    </div>
  )
}

function CostsTab({ slug, keyBase, fallback }) {
  const c = useContent()
  const deliverables = fallback.costs?.deliverables
  const barContainer = fallback.costs?.barAndContainer
  const priceNote = fallback.costs?.priceNote
  // Hit After Hit swaps the Archivo Black display face for Audiowide
  // on numeric displays (package total, tranche %, grand total) so
  // the big caps carry the 80s synth vibe of the artwork.
  const synth = fallback.id === 'hit-after-hit'
  const displayClass = synth ? 'display synth-caps' : 'display'
  return (
    <div>
      {priceNote && (
        <section
          style={{
            marginBottom: 36,
            padding: '22px 26px',
            borderRadius: 14,
            background: 'rgba(200, 241, 58, 0.08)',
            border: '1px solid rgba(200, 241, 58, 0.45)',
          }}
        >
          <h3
            className="display"
            style={{ fontSize: 'clamp(20px, 2.6vw, 26px)', color: 'var(--lime)', lineHeight: 1.1, marginBottom: 10 }}
          >
            <Editable k={`${keyBase}.costs.priceNote.headline`}>
              {c(`${keyBase}.costs.priceNote.headline`, priceNote.headline)}
            </Editable>
          </h3>
          <p style={{ color: 'var(--cream)', fontSize: 15, lineHeight: 1.55 }}>
            <Editable k={`${keyBase}.costs.priceNote.body`} multiline>
              {c(`${keyBase}.costs.priceNote.body`, priceNote.body)}
            </Editable>
          </p>
        </section>
      )}
      {deliverables && (
        <section style={{ marginBottom: 48 }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            <Editable k={`${keyBase}.costs.deliverables.eyebrow`}>
              {c(`${keyBase}.costs.deliverables.eyebrow`, deliverables.eyebrow)}
            </Editable>
          </div>
          <h2
            className="display"
            style={{ fontSize: 'clamp(28px, 4vw, 40px)', color: 'var(--cream)', marginBottom: 20 }}
          >
            <Editable k={`${keyBase}.costs.deliverables.headline`}>
              {c(`${keyBase}.costs.deliverables.headline`, deliverables.headline)}
            </Editable>
          </h2>
          <div
            style={{
              background: 'var(--ink-2)',
              border: '1px solid var(--line)',
              borderRadius: 14,
              padding: '22px 26px',
            }}
          >
            <Editable k={`${keyBase}.costs.deliverables.items`} multiline>
              <ul style={{ listStyle: 'none', display: 'grid', gap: 10, margin: 0, padding: 0 }}>
                {(c(`${keyBase}.costs.deliverables.items`, deliverables.items.join('\n'))
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean)
                ).map((item, i) => (
                  <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', color: 'var(--cream)', fontSize: 15, lineHeight: 1.55 }}>
                    <span style={{ color: 'var(--lime)', flexShrink: 0, lineHeight: 1.55 }}>◆</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Editable>
            {deliverables.optionalPackItems && deliverables.optionalPackItems.length > 0 && (
              <>
                <div
                  style={{
                    marginTop: 18,
                    paddingTop: 14,
                    borderTop: '1px solid var(--line)',
                    fontSize: 12,
                    letterSpacing: '0.18em',
                    textTransform: 'uppercase',
                    color: 'var(--lime)',
                    fontWeight: 700,
                    marginBottom: 10,
                  }}
                >
                  <Editable k={`${keyBase}.costs.deliverables.optional_label`}>
                    {c(`${keyBase}.costs.deliverables.optional_label`, deliverables.optionalPackLabel || 'Optional Equipment Pack')}
                  </Editable>
                </div>
                <Editable k={`${keyBase}.costs.deliverables.optional_items`} multiline>
                  <ul style={{ listStyle: 'none', display: 'grid', gap: 10, margin: 0, padding: 0 }}>
                    {(c(`${keyBase}.costs.deliverables.optional_items`, deliverables.optionalPackItems.join('\n'))
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean)
                    ).map((item, i) => (
                      <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', color: 'var(--cream)', fontSize: 15, lineHeight: 1.55 }}>
                        <span style={{ color: 'var(--lime)', flexShrink: 0, lineHeight: 1.55 }}>◆</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Editable>
              </>
            )}
          </div>
        </section>
      )}

      <SectionHead slug={slug} keyBase={keyBase}
        eyebrowKey={`${keyBase}.costs.eyebrow`}
        eyebrowFallback={fallback.costs.eyebrow}
        titleKey={`${keyBase}.costs.headline`}
        titleFallback={fallback.costs.headline}
        introKey={`${keyBase}.costs.body`}
        introFallback={fallback.costs.body}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
        {fallback.costs.packages.map((p, i) => {
          const n = i + 1
          return (
            <div
              key={n}
              style={{
                background: i === 1 ? 'rgba(200, 241, 58, 0.06)' : 'var(--ink-2)',
                border: i === 1 ? '1px solid rgba(200, 241, 58, 0.35)' : '1px solid var(--line)',
                borderRadius: 14,
                padding: '22px 22px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--lime)' }}>
                    Option {n}
                  </div>
                  <h3 className="display" style={{ fontSize: 22, color: 'var(--cream)', marginTop: 4 }}>
                    <Editable k={`${keyBase}.costs.pkg_${n}.name`}>
                      {c(`${keyBase}.costs.pkg_${n}.name`, p.name)}
                    </Editable>
                  </h3>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div className={displayClass} style={{ fontSize: 'clamp(28px, 4vw, 40px)', color: 'var(--lime)', lineHeight: 1 }}>
                    <Editable k={`${keyBase}.costs.pkg_${n}.total`}>
                      {c(`${keyBase}.costs.pkg_${n}.total`, p.total)}
                    </Editable>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--cream-dim)', marginTop: 4 }}>+ VAT</div>
                </div>
              </div>
              <div style={{ color: 'var(--cream-dim)', fontSize: 14, lineHeight: 1.55 }}>
                <Editable k={`${keyBase}.costs.pkg_${n}.blurb`} multiline>
                  {c(`${keyBase}.costs.pkg_${n}.blurb`, p.blurb)}
                </Editable>
              </div>
              {p.lines && p.lines.length > 0 && (
                <ul style={{ listStyle: 'none', display: 'grid', gap: 7, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
                  {p.lines.map((l, li) => (
                    <li key={li} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13 }}>
                      <span style={{ color: 'var(--cream-dim)' }}>
                        {l.item}
                        {l.optional && (
                          <span style={{ color: 'var(--lime)', marginLeft: 6 }}>(Optional)</span>
                        )}
                      </span>
                      <span style={{ color: 'var(--cream)', whiteSpace: 'nowrap' }}>{l.amount}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
      {barContainer && (
        <section style={{ marginTop: 36 }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            <Editable k={`${keyBase}.costs.barcontainer.eyebrow`}>
              {c(`${keyBase}.costs.barcontainer.eyebrow`, barContainer.eyebrow)}
            </Editable>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
            <h2 className="display" style={{ fontSize: 'clamp(28px, 4vw, 40px)', color: 'var(--cream)' }}>
              <Editable k={`${keyBase}.costs.barcontainer.headline`}>
                {c(`${keyBase}.costs.barcontainer.headline`, barContainer.headline)}
              </Editable>
            </h2>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span className="display" style={{ fontSize: 'clamp(28px, 4vw, 40px)', color: 'var(--lime)', lineHeight: 1 }}>
                <Editable k={`${keyBase}.costs.barcontainer.price`}>
                  {c(`${keyBase}.costs.barcontainer.price`, barContainer.price)}
                </Editable>
              </span>
              <span style={{ fontSize: 13, color: 'var(--cream-dim)' }}>
                <Editable k={`${keyBase}.costs.barcontainer.price_note`}>
                  {c(`${keyBase}.costs.barcontainer.price_note`, barContainer.priceNote || '+ VAT')}
                </Editable>
              </span>
            </div>
          </div>
          <div
            style={{
              background: 'var(--ink-2)',
              border: '1px solid var(--line)',
              borderRadius: 14,
              padding: '22px 26px',
            }}
          >
            {barContainer.intro && (
              <div style={{ color: 'var(--cream-dim)', fontSize: 15, lineHeight: 1.55, marginBottom: 18 }}>
                <Editable k={`${keyBase}.costs.barcontainer.intro`} multiline>
                  {c(`${keyBase}.costs.barcontainer.intro`, barContainer.intro)}
                </Editable>
              </div>
            )}
            <Editable k={`${keyBase}.costs.barcontainer.items`} multiline>
              <ul style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10, margin: 0, padding: 0 }}>
                {(c(`${keyBase}.costs.barcontainer.items`, barContainer.items.join('\n'))
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean)
                ).map((item, i) => (
                  <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', color: 'var(--cream)', fontSize: 14.5, lineHeight: 1.5 }}>
                    <span style={{ color: 'var(--lime)', flexShrink: 0 }}>◆</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Editable>
          </div>
        </section>
      )}
      {fallback.costs.paymentSchedule && (
        <div
          style={{
            marginTop: 36,
            padding: 24,
            borderRadius: 16,
            background: 'var(--ink-2)',
            border: '1px solid var(--line)',
          }}
        >
          <div className="eyebrow" style={{ marginBottom: 8 }}>
            {fallback.costs.paymentSchedule.eyebrow}
          </div>
          <h3
            className="display"
            style={{ fontSize: 24, color: 'var(--cream)', lineHeight: 1.05, marginBottom: 10 }}
          >
            {fallback.costs.paymentSchedule.headline}
          </h3>
          <p style={{ color: 'var(--cream-dim)', fontSize: 14, lineHeight: 1.55, marginBottom: 18, whiteSpace: 'pre-wrap' }}>
            {fallback.costs.paymentSchedule.intro}
          </p>
          <ul style={{ listStyle: 'none', display: 'grid', gap: 10 }}>
            {fallback.costs.paymentSchedule.tranches.map((t, ti) => (
              <li
                key={ti}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '54px 1fr auto',
                  gap: 14,
                  alignItems: 'baseline',
                  padding: '12px 0',
                  borderTop: ti === 0 ? '1px solid var(--line)' : 'none',
                  borderBottom: '1px solid var(--line)',
                }}
              >
                <span
                  className={displayClass}
                  style={{ fontSize: 20, color: 'var(--lime)', lineHeight: 1 }}
                >
                  {t.pct}
                </span>
                <span style={{ color: 'var(--cream)', fontSize: 14 }}>{t.when}</span>
                <span style={{ color: 'var(--cream)', fontSize: 14, textAlign: 'right' }}>
                  <strong>{t.gross}</strong>
                  <span style={{ color: 'var(--cream-dim)', marginLeft: 8, fontSize: 12 }}>
                    ({t.net} {t.vat})
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <div
            style={{
              marginTop: 16,
              display: 'grid',
              gridTemplateColumns: '1fr auto',
              gap: 14,
              alignItems: 'baseline',
              fontSize: 14,
              color: 'var(--cream)',
            }}
          >
            <span style={{ color: 'var(--cream-dim)' }}>
              {fallback.costs.paymentSchedule.totalLabel}
            </span>
            <span style={{ textAlign: 'right' }}>
              <strong className={synth ? 'synth-caps' : undefined} style={{ color: 'var(--lime)', fontSize: synth ? 18 : undefined }}>
                {fallback.costs.paymentSchedule.totalGross}
              </strong>
              <span style={{ color: 'var(--cream-dim)', marginLeft: 8, fontSize: 12 }}>
                ({fallback.costs.paymentSchedule.totalNet}{' '}
                {fallback.costs.paymentSchedule.totalVat})
              </span>
            </span>
          </div>
        </div>
      )}
      <p style={{ color: 'var(--cream-dim)', fontSize: 13, marginTop: 20, fontStyle: 'italic', textAlign: 'center' }}>
        <Editable k={`${keyBase}.costs.footnote`} multiline>
          {c(`${keyBase}.costs.footnote`, fallback.costs.footnote)}
        </Editable>
      </p>
    </div>
  )
}

// ─────────────── Shared ───────────────

function SectionHead({ slug, keyBase, eyebrowKey, eyebrowFallback, titleKey, titleFallback, introKey, introFallback }) {
  const c = useContent()
  return (
    <div style={{ marginBottom: 28, maxWidth: 820 }}>
      {eyebrowKey && c(eyebrowKey, eyebrowFallback) && (
        <div className="eyebrow" style={{ marginBottom: 10 }}>
          <Editable k={eyebrowKey}>{c(eyebrowKey, eyebrowFallback)}</Editable>
        </div>
      )}
      <h2 className="display" style={{ fontSize: 'clamp(28px, 4.5vw, 44px)', color: 'var(--cream)', marginBottom: 12 }}>
        <Editable k={titleKey}>{c(titleKey, titleFallback)}</Editable>
      </h2>
      {introKey && (
        <div style={{ color: 'var(--cream-dim)', fontSize: 15.5, lineHeight: 1.55 }}>
          <Editable k={introKey} multiline>
            {c(introKey, introFallback)}
          </Editable>
        </div>
      )}
    </div>
  )
}

function Footer({ slug, keyBase, client, fallback }) {
  const c = useContent()
  return (
    <footer style={{ borderTop: '1px solid var(--line)', padding: '26px 20px', textAlign: 'center' }}>
      <div className="display" style={{ fontSize: 16, color: 'var(--lime)' }}>
        WACKY <span style={{ color: 'var(--cream)' }}>WORKS</span>
      </div>
      <div style={{ fontSize: 11, color: 'var(--cream-dim)', marginTop: 6, letterSpacing: '0.1em' }}>
        Private presentation for{' '}
        <Editable k={`present.${slug}.client_name`}>
          {c(`present.${slug}.client_name`, client?.client || '')}
        </Editable>
        {' · '}
        <Link to="/" style={{ color: 'var(--cream-dim)', textDecoration: 'none' }}>
          wackyworks.co.uk
        </Link>
      </div>
    </footer>
  )
}

function Lightbox({ src, onClose }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(4, 5, 3, 0.92)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        zIndex: 100,
        cursor: 'zoom-out',
      }}
    >
      <button
        onClick={onClose}
        aria-label="Close"
        style={{ position: 'absolute', top: 18, right: 18, background: 'transparent', color: 'var(--cream)', border: 'none', cursor: 'pointer' }}
      >
        <X size={26} />
      </button>
      <img src={src} alt="" style={{ maxWidth: '100%', maxHeight: '92vh', borderRadius: 10, boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }} />
    </div>
  )
}

// ─────────────── Styles ───────────────

const gateWrap = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 24,
  background: 'radial-gradient(120% 90% at 50% 0%, rgba(200, 241, 58, 0.06) 0%, var(--ink) 55%)',
}

const missingWrap = {
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 24,
  textAlign: 'center',
}

function parseImg(v) {
  return parseImageValue(v)
}
function imgStyle(d) {
  return {
    width: '100%',
    height: '100%',
    objectFit: d.fit,
    objectPosition: `${d.x}% ${d.y}%`,
    transform: d.zoom && d.zoom !== 1 ? `scale(${d.zoom})` : undefined,
    transformOrigin: `${d.x}% ${d.y}%`,
  }
}
