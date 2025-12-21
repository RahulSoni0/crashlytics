import { useState, useEffect } from 'react'
import { collection, query, where, getDocs, addDoc, deleteDoc, doc, updateDoc, increment } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from './AuthProvider'

export default function ArticleEngagement({ articleId, initialLikes = 0 }) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(false)
  const [likeDocId, setLikeDocId] = useState(null)
  const [likesCount, setLikesCount] = useState(initialLikes)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    fetchLikeCount()
    if (user) {
      checkIfLiked()
    }
  }, [user, articleId])

  const fetchLikeCount = async () => {
    try {
      setFetching(true)
      const q = query(
        collection(db, 'likes'),
        where('article_id', '==', articleId)
      )
      const querySnapshot = await getDocs(q)
      const actualCount = querySnapshot.docs.length
      setLikesCount(actualCount)
      
      // Update article's likes_count to keep it in sync
      await updateDoc(doc(db, 'articles', articleId), {
        likes_count: actualCount
      }).catch(error => {
        // Silently fail if article doesn't exist or update fails
        console.error('Error updating article likes_count:', error)
      })
    } catch (error) {
      console.error('Error fetching like count:', error)
      // Fallback to initialLikes if fetch fails
      setLikesCount(initialLikes)
    } finally {
      setFetching(false)
    }
  }

  const checkIfLiked = async () => {
    if (!user) return

    try {
      const q = query(
        collection(db, 'likes'),
        where('article_id', '==', articleId),
        where('user_id', '==', user.uid)
      )
      const querySnapshot = await getDocs(q)

      if (!querySnapshot.empty) {
        setLiked(true)
        setLikeDocId(querySnapshot.docs[0].id)
      } else {
        setLiked(false)
        setLikeDocId(null)
      }
    } catch (error) {
      console.error('Error checking like status:', error)
    }
  }

  const handleLike = async () => {
    if (!user) {
      alert('Please sign in to like articles')
      return
    }

    setLoading(true)

    try {
      if (liked && likeDocId) {
        // Unlike
        await deleteDoc(doc(db, 'likes', likeDocId))
        setLiked(false)
        setLikeDocId(null)
        
        // Optimistic update
        const newCount = Math.max(0, likesCount - 1)
        setLikesCount(newCount)

        // Update article likes_count
        await updateDoc(doc(db, 'articles', articleId), {
          likes_count: increment(-1)
        }).catch(error => {
          console.error('Error updating article likes_count:', error)
          // Re-fetch count if update fails
          fetchLikeCount()
        })
      } else {
        // Check if like already exists (race condition protection)
        const existingLikeQuery = query(
          collection(db, 'likes'),
          where('article_id', '==', articleId),
          where('user_id', '==', user.uid)
        )
        const existingLikeSnapshot = await getDocs(existingLikeQuery)
        
        if (!existingLikeSnapshot.empty) {
          // Like already exists, just update state
          setLiked(true)
          setLikeDocId(existingLikeSnapshot.docs[0].id)
          fetchLikeCount()
        } else {
          // Create new like
          const likeDoc = await addDoc(collection(db, 'likes'), {
            article_id: articleId,
            user_id: user.uid,
            created_at: new Date().toISOString(),
          })

          setLiked(true)
          setLikeDocId(likeDoc.id)
          
          // Optimistic update
          setLikesCount(prev => prev + 1)

          // Update article likes_count
          await updateDoc(doc(db, 'articles', articleId), {
            likes_count: increment(1)
          }).catch(error => {
            console.error('Error updating article likes_count:', error)
            // Re-fetch count if update fails
            fetchLikeCount()
          })
        }
      }
    } catch (error) {
      console.error('Error toggling like:', error)
      // Re-fetch count on error to ensure accuracy
      fetchLikeCount()
    } finally {
      setLoading(false)
    }
  }

  const handleShare = async () => {
    const url = window.location.href

    if (navigator.share) {
      try {
        await navigator.share({
          title: document.title,
          url: url,
        })
      } catch (error) {
        if (error.name !== 'AbortError') {
          copyToClipboard(url)
        }
      }
    } else {
      copyToClipboard(url)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Link copied to clipboard!')
    })
  }

  return (
    <div className="flex items-center gap-6 py-6 border-y border-gray-200">
      {/* Like button */}
      <button
        onClick={handleLike}
        disabled={loading || fetching}
        className={`flex items-center gap-2 transition ${
          liked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
        } ${loading || fetching ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <svg
          className={`w-6 h-6 ${liked ? 'like-animation' : ''}`}
          fill={liked ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
        <span className="text-sm font-medium">
          {fetching ? '...' : likesCount}
        </span>
      </button>

      {/* Share button */}
      <button
        onClick={handleShare}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
          />
        </svg>
        <span className="text-sm font-medium">Share</span>
      </button>
    </div>
  )
}