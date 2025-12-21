import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { useAuth } from '../components/AuthProvider'
import { storage, db } from '../lib/firebase'
import DarkHeader from '../components/DarkHeader'

export default function Profile() {
  const { user, profile, updateProfile, signOut, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [myArticles, setMyArticles] = useState([])
  const [loadingArticles, setLoadingArticles] = useState(false)
  const [showArticles, setShowArticles] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    expertise_tags: '',
    hourly_rate: '',
    availability_settings: '',
  })
  const [expertFormData, setExpertFormData] = useState({
    bio: '',
    expertise_areas: '',
  })
  const [joiningAsExpert, setJoiningAsExpert] = useState(false)
  const [expertLoading, setExpertLoading] = useState(false)

  useEffect(() => {
    // Wait for auth to finish loading before checking user
    if (authLoading) {
      return
    }
    
    if (!user) {
      navigate('/login')
      return
    }

    if (profile) {
      setFormData({
        name: profile.name || '',
        bio: profile.bio || '',
        expertise_tags: profile.expertise_tags?.join(', ') || profile.expertise_areas?.join(', ') || '',
        hourly_rate: profile.hourly_rate || '',
        availability_settings: profile.availability_settings || '',
      })
      setExpertFormData({
        bio: profile.bio || '',
        expertise_areas: profile.expertise_areas?.join(', ') || '',
      })
    }
  }, [user, profile, navigate, authLoading])

  useEffect(() => {
    if (user) {
      fetchMyArticles()
    }
  }, [user])

  const fetchMyArticles = async () => {
    if (!user) return
    
    try {
      setLoadingArticles(true)
      const q = query(
        collection(db, 'articles'),
        where('author_id', '==', user.uid)
      )
      
      const querySnapshot = await getDocs(q)
      const articlesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      
      articlesData.sort((a, b) => {
        const dateA = a.created_at?.toDate ? a.created_at.toDate() : new Date(a.created_at || 0)
        const dateB = b.created_at?.toDate ? b.created_at.toDate() : new Date(b.created_at || 0)
        return dateB - dateA
      })
      
      setMyArticles(articlesData)
    } catch (error) {
      console.error('Error fetching articles:', error)
    } finally {
      setLoadingArticles(false)
    }
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploading(true)
      const storageRef = ref(storage, `profiles/${user.uid}/${file.name}`)
      await uploadBytes(storageRef, file)
      const imageUrl = await getDownloadURL(storageRef)
      
      await updateProfile({ profile_image_url: imageUrl })
    } catch (error) {
      console.error('Error uploading image:', error)
      alert('Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const tags = formData.expertise_tags
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean)

      await updateProfile({
        name: formData.name,
        bio: formData.bio,
        expertise_tags: tags,
        hourly_rate: formData.hourly_rate ? parseFloat(formData.hourly_rate) : null,
        availability_settings: formData.availability_settings,
      })

      alert('Profile updated successfully!')
    } catch (error) {
      console.error('Error updating profile:', error)
      alert('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handleJoinAsExpert = async (e) => {
    e.preventDefault()
    
    if (!expertFormData.bio.trim()) {
      alert('Bio is required to join as an expert')
      return
    }
    if (!expertFormData.expertise_areas.trim()) {
      alert('Areas of expertise are required to join as an expert')
      return
    }

    setExpertLoading(true)

    try {
      const expertiseAreasArray = expertFormData.expertise_areas
        .split(',')
        .map(area => area.trim())
        .filter(Boolean)

      await updateProfile({
        is_expert: true,
        bio: expertFormData.bio,
        expertise_areas: expertiseAreasArray,
      })

      alert('You are now an expert! Your profile will appear in the Explore Experts section.')
      setJoiningAsExpert(false)
      // Update formData to reflect changes
      setFormData(prev => ({
        ...prev,
        bio: expertFormData.bio,
      }))
    } catch (error) {
      console.error('Error joining as expert:', error)
      alert('Failed to join as expert')
    } finally {
      setExpertLoading(false)
    }
  }

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      try {
        await signOut()
        navigate('/')
      } catch (error) {
        console.error('Error signing out:', error)
        alert('Failed to logout')
      }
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
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-white">Profile Settings</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            Logout
          </button>
        </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile Image */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Profile Photo
          </label>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-purple-600 flex items-center justify-center text-white text-2xl font-semibold overflow-hidden">
              {profile?.profile_image_url ? (
                <img src={profile.profile_image_url} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                profile?.name?.[0]?.toUpperCase() || user.email[0].toUpperCase()
              )}
            </div>
            <label className="cursor-pointer bg-gray-800 border border-gray-700 px-4 py-2 rounded-lg hover:bg-gray-700 transition text-white">
              {uploading ? 'Uploading...' : 'Change photo'}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        {/* Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
            Full Name
          </label>
          <input
            id="name"
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400"
          />
        </div>

        {/* Bio */}
        <div>
          <label htmlFor="bio" className="block text-sm font-medium text-gray-300 mb-2">
            Bio
          </label>
          <textarea
            id="bio"
            rows={4}
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400"
            placeholder="Tell us about yourself and your expertise..."
          />
        </div>

        {/* Expertise Tags */}
        <div>
          <label htmlFor="expertise" className="block text-sm font-medium text-gray-300 mb-2">
            Areas of Expertise
          </label>
          <input
            id="expertise"
            type="text"
            value={formData.expertise_tags}
            onChange={(e) => setFormData({ ...formData, expertise_tags: e.target.value })}
            className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400"
            placeholder="e.g., React, Node.js, System Design (comma separated)"
          />
        </div>

        {/* Hourly Rate */}
        <div>
          <label htmlFor="rate" className="block text-sm font-medium text-gray-300 mb-2">
            Hourly Rate (USD)
          </label>
          <input
            id="rate"
            type="number"
            min="0"
            step="0.01"
            value={formData.hourly_rate}
            onChange={(e) => setFormData({ ...formData, hourly_rate: e.target.value })}
            className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400"
            placeholder="e.g., 100"
          />
        </div>

        {/* Availability */}
        <div>
          <label htmlFor="availability" className="block text-sm font-medium text-gray-300 mb-2">
            Availability Notes
          </label>
          <textarea
            id="availability"
            rows={3}
            value={formData.availability_settings}
            onChange={(e) => setFormData({ ...formData, availability_settings: e.target.value })}
            className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400"
            placeholder="e.g., Available Mon-Fri, 9am-5pm EST"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      {/* Join as Expert Section */}
      {!profile?.is_expert && (
        <div className="border-t border-gray-800 pt-8 mt-8">
          <div className="bg-gradient-to-br from-purple-900/20 to-gray-800/50 border-2 border-purple-500/30 rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Join as an Expert</h2>
                <p className="text-gray-400">
                  Become an expert and help others by sharing your knowledge. You'll appear in the Explore Experts section.
                </p>
              </div>
              {!joiningAsExpert && (
                <button
                  onClick={() => setJoiningAsExpert(true)}
                  className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition font-medium whitespace-nowrap"
                >
                  Join as Expert
                </button>
              )}
            </div>

            {joiningAsExpert && (
              <form onSubmit={handleJoinAsExpert} className="space-y-4 mt-6">
                <div>
                  <label htmlFor="expert-bio" className="block text-sm font-medium text-gray-300 mb-2">
                    Bio <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    id="expert-bio"
                    rows={4}
                    required
                    value={expertFormData.bio}
                    onChange={(e) => setExpertFormData({ ...expertFormData, bio: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400"
                    placeholder="Tell us about yourself and your expertise..."
                  />
                </div>

                <div>
                  <label htmlFor="expert-areas" className="block text-sm font-medium text-gray-300 mb-2">
                    Areas of Expertise <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="expert-areas"
                    type="text"
                    required
                    value={expertFormData.expertise_areas}
                    onChange={(e) => setExpertFormData({ ...expertFormData, expertise_areas: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400"
                    placeholder="e.g., React, Node.js, System Design (comma separated)"
                  />
                  <p className="mt-1 text-sm text-gray-500">Separate multiple areas with commas</p>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={expertLoading}
                    className="bg-purple-600 text-white py-2 px-6 rounded-lg hover:bg-purple-700 transition disabled:opacity-50 font-medium"
                  >
                    {expertLoading ? 'Joining...' : 'Join as Expert'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setJoiningAsExpert(false)
                      setExpertFormData({ bio: '', expertise_areas: '' })
                    }}
                    className="bg-gray-700 text-white py-2 px-6 rounded-lg hover:bg-gray-600 transition font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Expert Badge */}
      {profile?.is_expert && (
        <div className="border-t border-gray-800 pt-8 mt-8">
          <div className="bg-gradient-to-br from-purple-900/20 to-gray-800/50 border-2 border-purple-500/30 rounded-xl p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">You're an Expert!</h3>
                <p className="text-sm text-gray-400">Your profile appears in the Explore Experts section</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* My Articles Section */}
      <div className="border-t border-gray-800 pt-8 mt-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">My Articles</h2>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setShowArticles(!showArticles)
                if (!showArticles && myArticles.length === 0) {
                  fetchMyArticles()
                }
              }}
              className="text-sm text-gray-300 hover:text-white px-3 py-1.5 border border-gray-700 rounded-lg hover:bg-gray-800 transition"
            >
              {showArticles ? 'Hide' : 'Show'} Articles ({myArticles.length})
            </button>
            <Link
              to="/write"
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition text-sm"
            >
              + New Article
            </Link>
          </div>
        </div>

        {showArticles && (
          <div>
            {loadingArticles ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-4 border-gray-700 border-t-white rounded-full animate-spin" />
              </div>
            ) : myArticles.length === 0 ? (
              <div className="text-center py-8 bg-gray-800 border border-gray-700 rounded-lg">
                <p className="text-gray-400 mb-4">You haven't written any articles yet.</p>
                <Link
                  to="/write"
                  className="text-purple-400 hover:text-purple-300 font-medium"
                >
                  Write your first article
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {myArticles.map((article) => (
                  <div
                    key={article.id}
                    className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-gray-600 transition"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-white">
                            {article.title || 'Untitled'}
                          </h3>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              article.published
                                ? 'bg-green-900 text-green-300'
                                : 'bg-yellow-900 text-yellow-300'
                            }`}
                          >
                            {article.published ? 'Published' : 'Draft'}
                          </span>
                        </div>
                        {article.tags && article.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-2">
                            {article.tags.slice(0, 3).map((tag, index) => (
                              <span
                                key={index}
                                className="bg-gray-700 text-gray-300 px-2 py-0.5 rounded text-xs"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="flex items-center gap-4 text-sm text-gray-400">
                          {article.created_at && (
                            <span>
                              Created: {new Date(
                                article.created_at?.toDate 
                                  ? article.created_at.toDate() 
                                  : article.created_at
                              ).toLocaleDateString()}
                            </span>
                          )}
                          {article.views > 0 && (
                            <span>{article.views} views</span>
                          )}
                          {article.likes_count > 0 && (
                            <span>{article.likes_count} likes</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        {article.published && (
                          <Link
                            to={`/article/${article.id}`}
                            className="text-sm text-gray-300 hover:text-white px-3 py-1.5 border border-gray-700 rounded-lg hover:bg-gray-700 transition"
                          >
                            View
                          </Link>
                        )}
                        <Link
                          to={`/edit/${article.id}`}
                          className="text-sm bg-purple-600 text-white px-3 py-1.5 rounded-lg hover:bg-purple-700 transition"
                        >
                          Edit
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      </div>
    </div>
  )
}