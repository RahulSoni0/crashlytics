import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthProvider'

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/')
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-bold text-gray-900">crashlytics.in</span>
          </Link>

          {/* Navigation */}
          <div className="flex items-center gap-6">
            {user ? (
              <>
                <Link
                  to="/write"
                  className="text-gray-600 hover:text-gray-900 transition"
                >
                  Write
                </Link>
                <Link
                  to="/my-bookings"
                  className="text-gray-600 hover:text-gray-900 transition"
                >
                  Bookings
                </Link>
                
                {/* User menu */}
                <div className="flex items-center gap-3">
                  <Link
                    to="/settings"
                    className="flex items-center gap-2 hover:opacity-80 transition"
                  >
                    <div className="w-8 h-8 rounded-full bg-accent-500 flex items-center justify-center text-white font-semibold">
                      {profile?.name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                    </div>
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="text-sm text-gray-600 hover:text-gray-900 transition"
                  >
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-600 hover:text-gray-900 transition"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

