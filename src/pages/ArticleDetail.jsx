import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { doc, getDoc, updateDoc, increment, collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore'
import { db, formatDate, calculateReadTime } from '../lib/firebase'
import { useAuth } from '../components/AuthProvider'
import ArticleEngagement from '../components/ArticleEngagement'
import CommentSection from '../components/CommentSection'
import SimilarArticles from '../components/SimilarArticles'
import DarkHeader from '../components/DarkHeader'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'

export default function ArticleDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [viewCount, setViewCount] = useState(0)

  useEffect(() => {
    if (id) {
      fetchArticle()
    }
  }, [id])

  const fetchArticle = async () => {
    try {
      setLoading(true)
      const articleDoc = await getDoc(doc(db, 'articles', id))

      if (!articleDoc.exists()) {
        console.log('Article not found:', id)
        setArticle(null)
        setLoading(false)
        return
      }

      const data = { id: articleDoc.id, ...articleDoc.data() }

      // Fetch actual view count from views collection
      await fetchViewCount(data.id)

      // Fetch author data with error handling
      if (data.author_id) {
        try {
          const authorDoc = await getDoc(doc(db, 'users', data.author_id))
          if (authorDoc.exists()) {
            data.author = { id: authorDoc.id, ...authorDoc.data() }
          } else {
            console.warn('Author not found:', data.author_id)
            data.author = { id: data.author_id, name: 'Unknown Author' }
          }
        } catch (error) {
          console.error('Error fetching author:', error)
          data.author = { id: data.author_id, name: 'Unknown Author' }
        }
      } else {
        console.warn('Article missing author_id:', data)
        data.author = { id: 'unknown', name: 'Unknown Author' }
      }

      setArticle(data)

      // Track view (only once per user per session)
      await trackView(data.id)
    } catch (error) {
      console.error('Error fetching article:', error)
      setArticle(null)
    } finally {
      setLoading(false)
    }
  }

  const fetchViewCount = async (articleId) => {
    try {
      const q = query(
        collection(db, 'views'),
        where('article_id', '==', articleId)
      )
      const querySnapshot = await getDocs(q)
      const actualCount = querySnapshot.docs.length
      setViewCount(actualCount)
      
      // Update article's views field to keep it in sync
      await updateDoc(doc(db, 'articles', articleId), {
        views: actualCount
      }).catch(error => {
        console.error('Error updating article views:', error)
      })
    } catch (error) {
      console.error('Error fetching view count:', error)
      if (article) {
        setViewCount(article.views || 0)
      }
    }
  }

  const trackView = async (articleId) => {
    try {
      const viewKey = `viewed_${articleId}`
      const hasViewed = sessionStorage.getItem(viewKey)
      
      if (hasViewed) {
        return
      }

      if (user) {
        const existingViewQuery = query(
          collection(db, 'views'),
          where('article_id', '==', articleId),
          where('user_id', '==', user.uid)
        )
        const existingViewSnapshot = await getDocs(existingViewQuery)
        
        if (!existingViewSnapshot.empty) {
          sessionStorage.setItem(viewKey, 'true')
          return
        }

        await addDoc(collection(db, 'views'), {
          article_id: articleId,
          user_id: user.uid,
          created_at: serverTimestamp(),
        })
      } else {
        await addDoc(collection(db, 'views'), {
          article_id: articleId,
          user_id: null,
          session_id: sessionStorage.getItem('session_id') || `anon_${Date.now()}`,
          created_at: serverTimestamp(),
        })
      }

      sessionStorage.setItem(viewKey, 'true')
      
      if (!user && !sessionStorage.getItem('session_id')) {
        sessionStorage.setItem('session_id', `anon_${Date.now()}`)
      }

      setViewCount(prev => prev + 1)
      
      await updateDoc(doc(db, 'articles', articleId), {
        views: increment(1)
      }).catch(error => {
        console.error('Error updating article views:', error)
        fetchViewCount(articleId)
      })
    } catch (error) {
      console.error('Error tracking view:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <DarkHeader />
        <div className="flex justify-center items-center min-h-[calc(100vh-4rem)]">
          <div className="w-12 h-12 border-4 border-gray-700 border-t-white rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-gray-900 text-white">
        <DarkHeader />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Article not found</h1>
          <p className="text-gray-400 mb-4">The article you're looking for doesn't exist.</p>
          <Link to="/" className="text-purple-400 hover:text-purple-300">
            Go back home
          </Link>
        </div>
      </div>
    )
  }

  const readTime = article.content ? Math.ceil(article.content.split(' ').length / 200) : 0

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <DarkHeader />
      <article className="max-w-4xl mx-auto px-4 py-12">
      {/* Article header */}
      <header className="mb-8">
        <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
          {article.title}
        </h1>

        {/* Author info */}
        {article.author && (
          <div className="flex items-center gap-4 mb-6">
            <Link
              to={`/profile/${article.author.id}`}
              className="flex items-center gap-3 hover:opacity-80 transition"
            >
              <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold overflow-hidden">
                {article.author?.profile_image_url ? (
                  <img src={article.author.profile_image_url} alt={article.author.name} className="w-full h-full object-cover" />
                ) : (
                  article.author?.name?.[0]?.toUpperCase() || '?'
                )}
              </div>
              <div>
                <div className="font-medium text-white">{article.author.name || 'Unknown'}</div>
                <div className="text-sm text-gray-400">
                  {formatDate(article.created_at)} · {readTime} min read · {viewCount} views
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {article.tags.map((tag, index) => (
              <span
                key={index}
                className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full text-sm border border-gray-700"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Cover image */}
        {article.cover_image_url && (
          <img
            src={article.cover_image_url}
            alt={article.title}
            className="w-full h-auto rounded-lg mb-8"
          />
        )}
      </header>

      {/* Article content - Render markdown */}
      <div className="mb-8 prose prose-lg max-w-none prose-invert">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            code({ node, inline, className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '')
              return !inline && match ? (
                <SyntaxHighlighter
                  style={vscDarkPlus}
                  language={match[1]}
                  PreTag="div"
                  {...props}
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              ) : (
                <code className={className} {...props}>
                  {children}
                </code>
              )
            }
          }}
        >
          {article.content || ''}
        </ReactMarkdown>
      </div>

      {/* Engagement (likes, shares) */}
      <ArticleEngagement articleId={article.id} initialLikes={article.likes_count || 0} />

      {/* Author bio */}
      {article.author && (
        <div className="my-12 p-6 bg-gray-800 border border-gray-700 rounded-lg">
          <div className="flex gap-4">
            <Link to={`/profile/${article.author.id}`}>
              <div className="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-white text-xl font-semibold overflow-hidden flex-shrink-0">
                {article.author?.profile_image_url ? (
                  <img src={article.author.profile_image_url} alt={article.author.name} className="w-full h-full object-cover" />
                ) : (
                  article.author?.name?.[0]?.toUpperCase() || '?'
                )}
              </div>
            </Link>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <Link to={`/profile/${article.author.id}`} className="text-xl font-bold text-white hover:text-gray-300">
                  {article.author.name || 'Unknown Author'}
                </Link>
                <Link
                  to={`/profile/${article.author.id}`}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition text-sm"
                >
                  View Profile
                </Link>
              </div>
              {article.author.bio && (
                <p className="text-gray-300 mb-3">{article.author.bio}</p>
              )}
              {article.author.expertise_tags && article.author.expertise_tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {article.author.expertise_tags.map((tag, index) => (
                    <span
                      key={index}
                      className="bg-gray-700 border border-gray-600 text-gray-300 px-2 py-1 rounded text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Comments */}
      <CommentSection articleId={article.id} />

      {/* Similar articles */}
      <SimilarArticles currentArticleId={article.id} tags={article.tags || []} />
      </article>
    </div>
  )
}