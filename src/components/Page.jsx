import { memo } from 'react'
import { site } from '../site.config.js'
import { DrawnHeart } from './Heart.jsx'
import Flourish from './Flourish.jsx'
import Affirmation from './Affirmation.jsx'
import Frame from './Frame.jsx'
import Note from './Note.jsx'

// What sits on each page of the book.

function Cover({ total }) {
  return (
    <div className="page-inner cloth">
      <div className="cover-rule" />
      <div className="plate">
        {site.kicker && <p className="plate-kicker hand">{site.kicker}</p>}
        <h1 className="plate-title">{site.title}</h1>
        <DrawnHeart className="plate-heart" />
        <Flourish className="plate-flourish" />
        <p className="plate-sub hand">{site.subtitle ?? `${total} little moments, in no particular order`}</p>
      </div>
    </div>
  )
}

function Back({ total }) {
  return (
    <div className="page-inner cloth">
      <div className="cover-rule" />
      <div className="plate plate-back">
        <DrawnHeart className="plate-heart" />
        {site.closingLine && <p className="back-love hand">{site.closingLine}</p>}
        {site.signedBy && <p className="back-sign">{site.signedBy}</p>}
        <Flourish className="plate-flourish" />
        <p className="plate-sub hand">{total} little moments</p>
      </div>
    </div>
  )
}

function Endpaper({ side }) {
  return (
    <div className="page-inner endpaper">
      {side === 'front' ? (
        <div className="bookplate">
          <p className="hand bookplate-small">this little book is</p>
          <p className="bookplate-title">{site.title}</p>
          <Flourish className="bookplate-flourish" />
        </div>
      ) : (
        <div className="bookplate bookplate-end">
          <Flourish className="bookplate-flourish" />
        </div>
      )}
    </div>
  )
}

function MediaPage({ page }) {
  return (
    <div className="page-inner paper">
      <div className={`layout l-${page.layout}`}>
        {page.slots.map((slot, i) => (
          <div key={slot.key} className="slot">
            {slot.kind === 'card' ? (
              <Affirmation card={slot} delay={i * 110} />
            ) : (
              <Frame entry={slot.entry} delay={i * 110} sizes="(min-width: 760px) 24vw, 46vw" />
            )}
          </div>
        ))}
      </div>
      <p className="folio hand">{page.number}</p>
    </div>
  )
}

function NotePage({ page }) {
  return (
    <div className="page-inner paper note-page">
      <Note note={page.note} />
      <p className="folio hand">{page.number}</p>
    </div>
  )
}

function Page({ page }) {
  switch (page.kind) {
    case 'cover':
      return <Cover total={page.total} />
    case 'back':
      return <Back total={page.total} />
    case 'endpaper':
      return <Endpaper side={page.side} />
    case 'note':
      return <NotePage page={page} />
    default:
      return <MediaPage page={page} />
  }
}

export default memo(Page)
