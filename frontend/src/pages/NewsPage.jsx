import { useCallback, useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { Navigate, useParams } from 'react-router-dom'
import InfiniteScroll from 'react-infinite-scroll-component'
import NewsItem from '../components/NewsItem'
import LoadingStories from '../components/LoadingStories'
import { useAuth } from '../context/AuthContext'
import { errorMessage, getNews } from '../api/client'
import { CATEGORIES, capitalize } from '../constants/categories'

export default function NewsPage() {
  const { category } = useParams()
  if (!CATEGORIES.includes(category)) return <Navigate to="/news/general" replace />
  // The key resets the list when the category changes.
  return <NewsList key={category} category={category} />
}

function NewsList({ category }) {
  const { signOut } = useAuth()
  const [page, setPage] = useState(1)
  const [articles, setArticles] = useState([])
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  const addArticles = useCallback((incoming) => {
    // The provider can repeat an article on a later page.
    setArticles((current) => {
      const byUrl = new Map([...current, ...incoming].map((a) => [a.url, a]))
      return [...byUrl.values()]
    })
  }, [])

  useEffect(() => {
    document.title = `NewsOnTips - ${capitalize(category)}`
  }, [category])

  useEffect(() => {
    let cancelled = false
    getNews(category, page)
      .then((data) => {
        if (cancelled) return
        addArticles(data.articles)
        setHasMore(data.hasMore)
      })
      .catch((err) => {
        if (cancelled) return
        if (err.response?.status === 401) return signOut('Your session has ended. Please log in again.')
        setError(errorMessage(err))
        setHasMore(false)
      })
    return () => {
      cancelled = true
    }
  }, [category, page, attempt, addArticles, signOut])

  const retry = () => {
    setError('')
    setHasMore(true)
    setAttempt(attempt + 1)
  }

  return (
    <>
      <h1 className="page-title">{category === 'general' ? 'Top stories' : capitalize(category)}</h1>
      <InfiniteScroll
        dataLength={articles.length}
        next={() => setPage((current) => current + 1)}
        hasMore={hasMore}
        loader={<LoadingStories />}
        style={{ overflow: 'visible' }}
      >
        <div className="row g-4 gy-5">
          {articles.map((article, index) => (
            <div className={index === 0 ? 'col-12' : 'col-md-6 col-lg-4'} key={article.url}>
              <NewsItem article={article} category={category} lead={index === 0} />
            </div>
          ))}
        </div>
      </InfiniteScroll>
      {error && (
        <div className="alert alert-warning d-flex align-items-center justify-content-between mt-4" role="alert">
          {error}
          <button type="button" className="btn btn-sm btn-dark" onClick={retry}>Try again</button>
        </div>
      )}
      {!error && !hasMore && (
        <p className="text-secondary text-center mt-5">
          {articles.length > 0 ? 'You have reached the end of this section.' : 'No stories here right now.'}
        </p>
      )}
    </>
  )
}

NewsList.propTypes = { category: PropTypes.string.isRequired }
