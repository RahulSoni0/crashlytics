import { useState, useEffect } from 'react'
import { collection, query, where, orderBy, getDocs, addDoc, deleteDoc, doc, getDoc } from 'firebase/firestore'
import { db, formatDate } from '../lib/firebase'
import { useAuth } from './AuthProvider'

export default function CommentSection({ articleId }) {
  const { user, profile } = useAuth()
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchComments()
  }, [articleId])
  const fetchComments = async () => {
    try {
      // Fetch all comments for this article first
      const q = query(
        collection(db, 'comments'),
        where('article_id', '==', articleId),
        orderBy('created_at', 'desc')
      )
  
      const querySnapshot = await getDocs(q)
      const commentsData = []
      const repliesMap = {}
  
      // First pass: separate top-level comments and replies
      for (const docSnap of querySnapshot.docs) {
        const commentData = { id: docSnap.id, ...docSnap.data() }
  
        // Fetch user data
        if (commentData.user_id) {
          try {
            const userDoc = await getDoc(doc(db, 'users', commentData.user_id))
            if (userDoc.exists()) {
              commentData.user = { id: userDoc.id, ...userDoc.data() }
            } else {
              commentData.user = { id: commentData.user_id, name: 'Unknown User' }
            }
          } catch (error) {
            console.error('Error fetching user:', error)
            commentData.user = { id: commentData.user_id, name: 'Unknown User' }
          }
        } else {
          commentData.user = { id: 'unknown', name: 'Unknown User' }
        }
  
        // Check if it's a reply or top-level comment
        // Handle both null and undefined, and also check if it's an empty string
        const parentId = commentData.parent_comment_id
        const isReply = parentId && parentId !== null && parentId !== ''
  
        if (isReply) {
          // It's a reply
          if (!repliesMap[parentId]) {
            repliesMap[parentId] = []
          }
          repliesMap[parentId].push(commentData)
        } else {
          // It's a top-level comment
          commentData.replies = []
          commentsData.push(commentData)
        }
      }
  
      // Second pass: attach replies to their parent comments
      commentsData.forEach(comment => {
        if (repliesMap[comment.id]) {
          // Sort replies by created_at
          comment.replies = repliesMap[comment.id].sort((a, b) => {
            const dateA = a.created_at?.toDate ? a.created_at.toDate() : new Date(a.created_at)
            const dateB = b.created_at?.toDate ? b.created_at.toDate() : new Date(b.created_at)
            return dateA - dateB
          })
        }
      })
  
      setComments(commentsData)
    } catch (error) {
      console.error('Error fetching comments:', error)
      // Check if it's an index error
      if (error.message.includes('index')) {
        console.log('Firestore index needed for comments. Check console for link.')
        // Try a simpler query without orderBy
        try {
          const simpleQ = query(
            collection(db, 'comments'),
            where('article_id', '==', articleId)
          )
          const simpleSnapshot = await getDocs(simpleQ)
          // Process same as above but sort in memory
          const commentsData = []
          const repliesMap = {}
  
          for (const docSnap of simpleSnapshot.docs) {
            const commentData = { id: docSnap.id, ...docSnap.data() }
  
            if (commentData.user_id) {
              try {
                const userDoc = await getDoc(doc(db, 'users', commentData.user_id))
                if (userDoc.exists()) {
                  commentData.user = { id: userDoc.id, ...userDoc.data() }
                } else {
                  commentData.user = { id: commentData.user_id, name: 'Unknown User' }
                }
              } catch (err) {
                commentData.user = { id: commentData.user_id, name: 'Unknown User' }
              }
            } else {
              commentData.user = { id: 'unknown', name: 'Unknown User' }
            }
  
            const parentId = commentData.parent_comment_id
            const isReply = parentId && parentId !== null && parentId !== ''
  
            if (isReply) {
              if (!repliesMap[parentId]) {
                repliesMap[parentId] = []
              }
              repliesMap[parentId].push(commentData)
            } else {
              commentData.replies = []
              commentsData.push(commentData)
            }
          }
  
          // Sort comments by created_at in memory
          commentsData.sort((a, b) => {
            const dateA = a.created_at?.toDate ? a.created_at.toDate() : new Date(a.created_at)
            const dateB = b.created_at?.toDate ? b.created_at.toDate() : new Date(b.created_at)
            return dateB - dateA // Descending
          })
  
          // Sort replies
          commentsData.forEach(comment => {
            if (repliesMap[comment.id]) {
              comment.replies = repliesMap[comment.id].sort((a, b) => {
                const dateA = a.created_at?.toDate ? a.created_at.toDate() : new Date(a.created_at)
                const dateB = b.created_at?.toDate ? b.created_at.toDate() : new Date(b.created_at)
                return dateA - dateB // Ascending
              })
            }
          })
  
          setComments(commentsData)
        } catch (fallbackError) {
          console.error('Fallback query also failed:', fallbackError)
        }
      }
    }
  }

  const handleSubmitComment = async (e) => {
    e.preventDefault()
    if (!user || !newComment.trim()) return

    setLoading(true)

    try {
      await addDoc(collection(db, 'comments'), {
        article_id: articleId,
        user_id: user.uid,
        content: newComment.trim(),
        parent_comment_id: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

      setNewComment('')
      fetchComments()
    } catch (error) {
      console.error('Error posting comment:', error)
      alert('Failed to post comment')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitReply = async (parentId) => {
    if (!user || !replyText.trim()) return

    setLoading(true)

    try {
      await addDoc(collection(db, 'comments'), {
        article_id: articleId,
        user_id: user.uid,
        content: replyText.trim(),
        parent_comment_id: parentId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

      setReplyText('')
      setReplyingTo(null)
      fetchComments()
    } catch (error) {
      console.error('Error posting reply:', error)
      alert('Failed to post reply')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return

    try {
      await deleteDoc(doc(db, 'comments', commentId))
      fetchComments()
    } catch (error) {
      console.error('Error deleting comment:', error)
      alert('Failed to delete comment')
    }
  }

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold text-white mb-6">
        Comments ({comments.length})
      </h2>

      {/* Comment form */}
      {user ? (
        <form onSubmit={handleSubmitComment} className="mb-8">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your thoughts..."
            rows={4}
            className="w-full px-4 py-3 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none bg-gray-800 text-white placeholder-gray-400"
          />
          <div className="flex justify-end mt-2">
            <button
              type="submit"
              disabled={loading || !newComment.trim()}
              className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 mb-8 text-center">
          <p className="text-gray-300">
            Please{' '}
            <a href="/login" className="text-purple-400 hover:text-purple-300 font-medium">
              sign in
            </a>{' '}
            to comment
          </p>
        </div>
      )}

      {/* Comments list */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
            {/* Comment */}
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold overflow-hidden">
                  {comment.user?.profile_image_url ? (
                    <img src={comment.user.profile_image_url} alt={comment.user.name} className="w-full h-full object-cover" />
                  ) : (
                    comment.user?.name?.[0]?.toUpperCase()
                  )}
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium text-white">{comment.user?.name}</span>
                  <span className="text-sm text-gray-400">{formatDate(comment.created_at)}</span>
                </div>
                <p className="text-gray-300 mb-3 leading-relaxed">{comment.content}</p>
                <div className="flex items-center gap-4 text-sm">
                  <button
                    onClick={() => setReplyingTo(comment.id)}
                    className="text-gray-400 hover:text-white transition"
                  >
                    Reply
                  </button>
                  {user?.uid === comment.user_id && (
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="text-red-400 hover:text-red-300 transition"
                    >
                      Delete
                    </button>
                  )}
                </div>

                {/* Reply form */}
                {replyingTo === comment.id && (
                  <div className="mt-4 pt-4 border-t border-gray-700">
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a reply..."
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm bg-gray-900 text-white placeholder-gray-400"
                    />
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleSubmitReply(comment.id)}
                        disabled={loading || !replyText.trim()}
                        className="bg-purple-600 text-white px-4 py-1.5 rounded-lg hover:bg-purple-700 transition text-sm disabled:opacity-50"
                      >
                        Reply
                      </button>
                      <button
                        onClick={() => {
                          setReplyingTo(null)
                          setReplyText('')
                        }}
                        className="text-gray-400 hover:text-white px-4 py-1.5 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-700 space-y-3">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="flex gap-3 bg-gray-900 rounded-lg p-3 border border-gray-800">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-semibold overflow-hidden">
                            {reply.user?.profile_image_url ? (
                              <img src={reply.user.profile_image_url} alt={reply.user.name} className="w-full h-full object-cover" />
                            ) : (
                              reply.user?.name?.[0]?.toUpperCase()
                            )}
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-white text-sm">
                              {reply.user?.name}
                            </span>
                            <span className="text-xs text-gray-400">
                              {formatDate(reply.created_at)}
                            </span>
                          </div>
                          <p className="text-gray-300 text-sm leading-relaxed">{reply.content}</p>
                          {user?.uid === reply.user_id && (
                            <button
                              onClick={() => handleDelete(reply.id)}
                              className="text-xs text-red-400 hover:text-red-300 transition mt-1"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {comments.length === 0 && (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center">
            <p className="text-gray-400">
              No comments yet. Be the first to share your thoughts!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}