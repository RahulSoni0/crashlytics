import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore'
import { db } from '../lib/firebase'
import ArticleCard from '../components/ArticleCard'
import BookingCalendar from '../components/BookingCalendar'
import BookingForm from '../components/BookingForm'
import DarkHeader from '../components/DarkHeader'

export default function ExpertProfile() {
  const { userId } = useParams()
  const [expert, setExpert] = useState(null)
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(null)
  const [showBookingForm, setShowBookingForm] = useState(false)

  useEffect(() => {
    if (userId) {
      fetchExpertData()
    }
  }, [userId])

  const fetchExpertData = async () => {
    try {
      setLoading(true)
      
      // Fetch expert profile
      const expertDoc = await getDoc(doc(db, 'users', userId))

      if (!expertDoc.exists()) {
        setLoading(false)
        return
      }

      setExpert({ id: expertDoc.id, ...expertDoc.data() })

      // Fetch expert's articles - workaround without orderBy to avoid index requirement
      const q = query(
        collection(db, 'articles'),
        where('author_id', '==', userId)
      )

      const querySnapshot = await getDocs(q)
      
      // Filter published articles and sort in memory
      const articlesData = querySnapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          author: { id: expertDoc.id, ...expertDoc.data() }
        }))
        .filter(article => article.published === true)
        .sort((a, b) => {
          // Sort by created_at (newest first)
          const dateA = a.created_at?.toDate ? a.created_at.toDate() : new Date(a.created_at || 0)
          const dateB = b.created_at?.toDate ? b.created_at.toDate() : new Date(b.created_at || 0)
          return dateB - dateA
        })

      setArticles(articlesData)
    } catch (error) {
      console.error('Error fetching expert data:', error)
      if (error.message.includes('index')) {
        console.log('Firestore index needed. Using workaround.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDateSelect = (date) => {
    setSelectedDate(date)
    setShowBookingForm(true)
  }

  const handleBookingSuccess = () => {
    setShowBookingForm(false)
    setSelectedDate(null)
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

  if (!expert) {
    return (
      <div className="min-h-screen bg-gray-900 text-white">
        <DarkHeader />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Expert not found</h1>
          <Link to="/" className="text-purple-400 hover:text-purple-300">
            Go back home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <DarkHeader />
      <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid lg:grid-cols-3 gap-12">
        {/* Left column - Profile info */}
        <div className="lg:col-span-2">
          {/* Profile header */}
          <div className="mb-12">
            <div className="flex items-start gap-6 mb-6">
              <div className="w-24 h-24 rounded-full bg-purple-600 flex items-center justify-center text-white text-3xl font-semibold overflow-hidden flex-shrink-0">
                {expert.profile_image_url ? (
                  <img src={expert.profile_image_url} alt={expert.name} className="w-full h-full object-cover" />
                ) : (
                  expert.name?.[0]?.toUpperCase()
                )}
              </div>
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-white mb-2">{expert.name}</h1>
                {(expert.expertise_areas && expert.expertise_areas.length > 0) || (expert.expertise_tags && expert.expertise_tags.length > 0) ? (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {(expert.expertise_areas || expert.expertise_tags || []).map((tag, index) => (
                      <span
                        key={index}
                        className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full text-sm border border-gray-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
                {expert.hourly_rate && (
                  <p className="text-lg text-gray-300 font-medium">
                    ${expert.hourly_rate}/hour
                  </p>
                )}
              </div>
            </div>

            {expert.bio && (
              <p className="text-gray-300 text-lg mb-4">{expert.bio}</p>
            )}

            {expert.availability_settings && (
              <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
                <p className="text-sm font-medium text-gray-300 mb-1">Availability</p>
                <p className="text-gray-400">{expert.availability_settings}</p>
              </div>
            )}
          </div>

          {/* Articles */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">
              Articles ({articles.length})
            </h2>
            {articles.length > 0 ? (
              <div className="space-y-0 border-t border-gray-800">
                {articles.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            ) : (
              <p className="text-gray-400 py-8">No articles published yet.</p>
            )}
          </div>
        </div>

        {/* Right column - Booking */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <h2 className="text-xl font-bold text-white mb-4">
                Schedule an Expert Session
              </h2>

              {/* Platform Booking */}
              {!showBookingForm ? (
                <BookingCalendar
                  onDateSelect={handleDateSelect}
                  selectedDate={selectedDate}
                />
              ) : (
                <BookingForm
                  expertId={expert.id}
                  selectedDate={selectedDate}
                  onSuccess={handleBookingSuccess}
                  onCancel={() => {
                    setShowBookingForm(false)
                    setSelectedDate(null)
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}