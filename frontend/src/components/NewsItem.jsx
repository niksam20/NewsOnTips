import { useState } from 'react'
import PropTypes from 'prop-types'
import { saveClick } from '../api/client'
import { cleanTitle, timeAgo } from '../utils/format'

export default function NewsItem({ article, category, lead = false }) {
  const { title, description, url, imageUrl, source, publishedAt } = article
  const [imageFailed, setImageFailed] = useState(false)

  // The article opens in a new tab, so saving the click never delays the reader.
  const recordClick = () => {
    saveClick({ title, description, category, url }).catch((err) =>
      console.error('Could not save click:', err.message)
    )
  }

  return (
    <article className={`story ${lead ? 'story-lead' : ''}`}>
      {imageUrl && !imageFailed ? (
        <img
          className="story-image"
          src={imageUrl}
          alt=""
          loading={lead ? 'eager' : 'lazy'}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="story-image" aria-hidden="true">{source}</div>
      )}
      <div>
        <p className="story-meta">
          <strong>{source}</strong> <time dateTime={publishedAt}>{timeAgo(publishedAt)}</time>
        </p>
        <h2 className="story-title">
          {/* stretched-link makes the whole story clickable */}
          <a href={url} target="_blank" rel="noreferrer" className="stretched-link" onClick={recordClick}>
            {cleanTitle(title, source)}
          </a>
        </h2>
        <p className="story-text">{description}</p>
      </div>
    </article>
  )
}

NewsItem.propTypes = {
  category: PropTypes.string.isRequired,
  lead: PropTypes.bool,
  article: PropTypes.shape({
    title: PropTypes.string,
    description: PropTypes.string,
    url: PropTypes.string,
    imageUrl: PropTypes.string,
    source: PropTypes.string,
    publishedAt: PropTypes.string,
  }).isRequired,
}
