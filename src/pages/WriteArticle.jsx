import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { doc, getDoc, updateDoc, serverTimestamp, collection, addDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from '../components/AuthProvider'
import RichTextEditor from '../components/RichTextEditor'
import DarkHeader from '../components/DarkHeader'

export default function WriteArticle() {
  const { id } = useParams()
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tags: '',
    cover_image_url: '',
  })

  useEffect(() => {
    // Wait for auth to finish loading before checking user
    if (authLoading) {
      return
    }
    
    if (!user) {
      navigate('/login')
      return
    }
    
    if (id && user) {
      fetchArticle()
    }
  }, [id, user, authLoading, navigate])

  const fetchArticle = async () => {
    try {
      const articleDoc = await getDoc(doc(db, 'articles', id))
      if (articleDoc.exists()) {
        const data = articleDoc.data()
        if (data.author_id !== user.uid) {
          alert('You can only edit your own articles')
          navigate('/write')
          return
        }
        setFormData({
          title: data.title || '',
          content: data.content || '',
          tags: data.tags?.join(', ') || '',
          cover_image_url: data.cover_image_url || '',
        })
      }
    } catch (error) {
      console.error('Error fetching article:', error)
      alert('Failed to load article')
    }
  }

  const handleSave = async (publish = false) => {
    if (!user) {
      alert('Please sign in to save articles')
      navigate('/login')
      return
    }

    if (!formData.title.trim()) {
      alert('Please enter a title')
      return
    }

    if (!formData.content.trim()) {
      alert('Please write some content')
      return
    }

    setLoading(true)

    try {
      const tags = formData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean)

      const slug = formData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')

      const articleData = {
        title: formData.title,
        slug,
        content: formData.content,
        tags,
        cover_image_url: formData.cover_image_url,
        published: publish,
        author_id: user.uid,
        likes_count: 0,
        shares_count: 0,
        views: 0,
        updated_at: serverTimestamp(),
      }

      if (id) {
        await updateDoc(doc(db, 'articles', id), articleData)
        alert(publish ? 'Article published!' : 'Article saved as draft')
        navigate(`/article/${id}`)
      } else {
        const articleRef = await addDoc(collection(db, 'articles'), {
          ...articleData,
          created_at: serverTimestamp(),
        })
        alert(publish ? 'Article published!' : 'Article saved as draft')
        navigate(`/article/${articleRef.id}`)
      }
    } catch (error) {
      console.error('Error saving article:', error)
      alert('Failed to save article')
    } finally {
      setLoading(false)
    }
  }

  // Show loading while auth is checking
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <DarkHeader />
        <div className="flex justify-center items-center min-h-[calc(100vh-4rem)]">
          <div className="w-12 h-12 border-4 border-gray-700 border-t-white rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  // If auth finished loading and no user, show nothing (redirect will happen)
  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <DarkHeader />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-white mb-8">
          {id ? 'Edit Article' : 'Write Article'}
        </h1>

        <div className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
              Title
            </label>
            <input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400"
              placeholder="Enter article title..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Cover Image URL (optional)
            </label>
            <input
              type="url"
              value={formData.cover_image_url}
              onChange={(e) => setFormData({ ...formData, cover_image_url: e.target.value })}
              className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div>
            <label htmlFor="tags" className="block text-sm font-medium text-gray-300 mb-2">
              Tags (comma separated)
            </label>
            <input
              id="tags"
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400"
              placeholder="React, JavaScript, Web Development"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Content
            </label>
            <RichTextEditor
              content={formData.content}
              onChange={(markdown) => setFormData({ ...formData, content: markdown })}
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              onClick={() => handleSave(false)}
              disabled={loading}
              className="flex-1 border border-gray-700 text-gray-300 px-6 py-2 rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Draft'}
            </button>
            <button
              onClick={() => handleSave(true)}
              disabled={loading}
              className="flex-1 bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
            >
              {loading ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}