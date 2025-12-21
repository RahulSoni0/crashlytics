import { useState, useEffect } from 'react'
import { collection, query, orderBy, limit, getDocs, startAfter, doc, getDoc } from 'firebase/firestore'
import { Link } from 'react-router-dom'
import { db } from '../lib/firebase'
import ArticleCard from '../components/ArticleCard'
import DarkHeader from '../components/DarkHeader'
import { useAuth } from '../components/AuthProvider'

export default function Blogs() {
  const { user } = useAuth()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastVisible, setLastVisible] = useState(null)
  const [hasMore, setHasMore] = useState(true)
  const ITEMS_PER_PAGE = 10

  useEffect(() => {
    fetchArticles()
  }, [])

  const fetchArticles = async (loadMore = false) => {
    try {
      setLoading(true)
      
      let q = query(
        collection(db, 'articles'),
        orderBy('created_at', 'desc'),
        limit(50)
      )

      if (loadMore && lastVisible) {
        q = query(
          collection(db, 'articles'),
          orderBy('created_at', 'desc'),
          startAfter(lastVisible),
          limit(50)
        )
      }

      const querySnapshot = await getDocs(q)
      const articlesData = []

      for (const docSnap of querySnapshot.docs) {
        const articleData = { id: docSnap.id, ...docSnap.data() }
        
        if (articleData.published !== true) continue
        
        if (articleData.author_id) {
          try {
            const authorDoc = await getDoc(doc(db, 'users', articleData.author_id))
            if (authorDoc.exists()) {
              articleData.author = { id: authorDoc.id, ...authorDoc.data() }
            } else {
              articleData.author = { id: articleData.author_id, name: 'Unknown Author' }
            }
          } catch (error) {
            console.error('Error fetching author:', error)
            articleData.author = { id: articleData.author_id, name: 'Unknown Author' }
          }
        } else {
          articleData.author = { id: 'unknown', name: 'Unknown Author' }
        }
        
        articlesData.push(articleData)
      }

      const limitedArticles = articlesData.slice(0, ITEMS_PER_PAGE)

      if (loadMore) {
        setArticles(prev => [...prev, ...limitedArticles])
      } else {
        setArticles(limitedArticles)
      }

      setLastVisible(querySnapshot.docs[querySnapshot.docs.length - 1])
      setHasMore(articlesData.length >= ITEMS_PER_PAGE)
    } catch (error) {
      console.error('Error fetching articles:', error)
      if (error.message.includes('index')) {
        console.log('Index is building. Articles will appear once index is ready.')
        // Fallback: fetch all and filter/sort in memory
        try {
          const allDocs = await getDocs(collection(db, 'articles'))
          const allArticles = []
          
          for (const docSnap of allDocs.docs) {
            const articleData = { id: docSnap.id, ...docSnap.data() }
            if (articleData.published === true) {
              if (articleData.author_id) {
                try {
                  const authorDoc = await getDoc(doc(db, 'users', articleData.author_id))
                  if (authorDoc.exists()) {
                    articleData.author = { id: authorDoc.id, ...authorDoc.data() }
                  }
                } catch (err) {
                  console.error('Error fetching author:', err)
                }
              }
              allArticles.push(articleData)
            }
          }
          
          allArticles.sort((a, b) => {
            const dateA = a.created_at?.toDate ? a.created_at.toDate() : new Date(a.created_at || 0)
            const dateB = b.created_at?.toDate ? b.created_at.toDate() : new Date(b.created_at || 0)
            return dateB - dateA
          })
          
          const limitedArticles = allArticles.slice(0, ITEMS_PER_PAGE)
          
          if (loadMore) {
            setArticles(prev => [...prev, ...limitedArticles])
          } else {
            setArticles(limitedArticles)
          }
          
          setHasMore(allArticles.length > articles.length + limitedArticles.length)
        } catch (fallbackError) {
          console.error('Fallback fetch error:', fallbackError)
        }
      }
    } finally {
      setLoading(false)
    }
  }

  const loadMore = () => {
    fetchArticles(true)
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <DarkHeader activeTab="blogs" />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12 flex items-start justify-between">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Explore Articles
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl">
              Discover practical, experience-backed content from verified experts.
            </p>
          </div>
          {user && (
            <Link
              to="/write"
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition font-medium text-sm whitespace-nowrap flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Write Article
            </Link>
          )}
        </div>

        {/* Articles feed */}
        <div className="space-y-6">
          {loading && articles.length === 0 ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-gray-700 border-t-white rounded-full animate-spin" />
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg mb-4">No articles yet. Be the first to write!</p>
            </div>
          ) : (
            <>
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}

              {hasMore && (
                <div className="text-center pt-8 pb-4">
                  <button
                    onClick={loadMore}
                    disabled={loading}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Loading...' : 'Load more articles'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}

