import { useState, useEffect } from 'react'
import { collection, getDocs, query, where, limit } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { Link } from 'react-router-dom'
import DarkHeader from '../components/DarkHeader'

export default function ExploreExperts() {
  const [experts, setExperts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchExperts()
  }, [])

  const fetchExperts = async () => {
    try {
      setLoading(true)
      const q = query(
        collection(db, 'users'),
        where('is_expert', '==', true),
        limit(50)
      )
      const querySnapshot = await getDocs(q)
      
      const expertsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))

      setExperts(expertsData)
    } catch (error) {
      console.error('Error fetching experts:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <DarkHeader activeTab="experts" />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-5xl font-bold mb-6">Explore Experts</h1>
        <p className="text-xl text-gray-300 mb-12 max-w-3xl">
          Connect with experienced Android engineers and learn from their expertise.
        </p>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-gray-700 border-t-white rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {experts.map((expert) => (
              <Link
                key={expert.id}
                to={`/profile/${expert.id}`}
                className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-gray-600 transition"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold text-xl overflow-hidden">
                    {expert.profile_image_url ? (
                      <img src={expert.profile_image_url} alt={expert.name} className="w-full h-full object-cover" />
                    ) : (
                      expert.name?.[0]?.toUpperCase() || expert.email?.[0]?.toUpperCase()
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{expert.name || expert.email}</h3>
                    {expert.bio && (
                      <p className="text-sm text-gray-400">{expert.bio}</p>
                    )}
                  </div>
                </div>
                {expert.expertise_areas && expert.expertise_areas.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {expert.expertise_areas.slice(0, 3).map((tag, idx) => (
                      <span key={idx} className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}

        {!loading && experts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No experts found yet.</p>
          </div>
        )}
      </main>
    </div>
  )
}

