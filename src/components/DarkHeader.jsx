import { Link } from 'react-router-dom'
import { useAuth } from './AuthProvider'

export default function DarkHeader({ activeTab = null, onTabChange = null }) {
  const { user } = useAuth()

  const handleTabClick = (tab) => {
    if (onTabChange) {
      onTabChange(tab)
    }
  }

  return (
    <header className="border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-xl font-bold text-white">
            crashlytics.in
          </Link>
          <nav className="flex items-center gap-6">
            {onTabChange ? (
              <>
                <button
                  onClick={() => handleTabClick('blogs')}
                  className={`transition ${
                    activeTab === 'blogs' ? 'text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Blogs
                </button>
                <button
                  onClick={() => handleTabClick('experts')}
                  className={`transition ${
                    activeTab === 'experts' ? 'text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Explore Experts
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/blogs"
                  className={`transition ${
                    activeTab === 'blogs' ? 'text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Blogs
                </Link>
                <Link
                  to="/explore-experts"
                  className={`transition ${
                    activeTab === 'experts' ? 'text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Explore Experts
                </Link>
              </>
            )}
            {user ? (
              <div className="flex items-center gap-4">
                <Link
                  to="/write"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition text-sm font-medium"
                >
                  Write Article
                </Link>
                <Link
                  to="/my-bookings"
                  className="text-gray-400 hover:text-white transition text-sm font-medium"
                >
                  Bookings
                </Link>
                <Link
                  to="/settings"
                  className="flex items-center gap-2 hover:opacity-80 transition"
                >
                  <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold">
                    {user.email?.[0]?.toUpperCase()}
                  </div>
                </Link>
              </div>
            ) : (
              <Link
                to="/login"
                className="text-gray-400 hover:text-white transition"
              >
                Sign in
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}

