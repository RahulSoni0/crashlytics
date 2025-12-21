import { useState, useEffect } from 'react'
import { collection, query, where, orderBy, limit, getDocs, doc, getDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import ArticleCard from './ArticleCard'

export default function SimilarArticles({ currentArticleId, tags }) {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (tags && tags.length > 0) {
      fetchSimilarArticles()
    } else {
      setLoading(false)
    }
  }, [currentArticleId, tags])

  const fetchSimilarArticles = async () => {
    try {
      // Find articles with any matching tags
      const q = query(
        collection(db, 'articles'),
        where('published', '==', true),
        orderBy('created_at', 'desc'),
        limit(20) // Get more to filter out current article
      )

      const querySnapshot = await getDocs(q)
      const articlesData = []

      for (const docSnap of querySnapshot.docs) {
        // Skip current article
        if (docSnap.id === currentArticleId) continue

        const articleData = { id: docSnap.id, ...docSnap.data() }

        // Check if article has overlapping tags
        const articleTags = articleData.tags || []
        const hasOverlap = articleTags.some(tag => tags.includes(tag))

        if (hasOverlap) {
          // Fetch author data
          if (articleData.author_id) {
            const authorDoc = await getDoc(doc(db, 'users', articleData.author_id))
            if (authorDoc.exists()) {
              articleData.author = { id: authorDoc.id, ...authorDoc.data() }
            }
          }

          articlesData.push(articleData)

          // Stop at 5 similar articles
          if (articlesData.length >= 5) break
        }
      }

      setArticles(articlesData)
    } catch (error) {
      console.error('Error fetching similar articles:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading || articles.length === 0) {
    return null
  }

  return (
    <div className="mt-16 pt-12 border-t border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Similar Articles</h2>
      <div className="space-y-8">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </div>
  )
}
