import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../components/AuthProvider'

export default function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [joinAsExpert, setJoinAsExpert] = useState(false)
  const [bio, setBio] = useState('')
  const [expertiseAreas, setExpertiseAreas] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    // Validate expert fields if joining as expert
    if (joinAsExpert) {
      if (!bio.trim()) {
        setError('Bio is required when joining as an expert')
        return
      }
      if (!expertiseAreas.trim()) {
        setError('Areas of expertise are required when joining as an expert')
        return
      }
    }
    
    setLoading(true)

    try {
      const expertiseAreasArray = joinAsExpert 
        ? expertiseAreas.split(',').map(area => area.trim()).filter(Boolean)
        : []
      
      await signUp(email, password, { 
        name,
        is_expert: joinAsExpert,
        bio: joinAsExpert ? bio : '',
        expertise_areas: expertiseAreasArray
      })
      navigate('/')
    } catch (err) {
      setError(err.message || 'Failed to create account')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Create your account</h1>
          <p className="text-gray-400">Join the community of experts and learners</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-900/30 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
              Full name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-800 text-white placeholder-gray-500"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-800 text-white placeholder-gray-500"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-800 text-white placeholder-gray-500"
              placeholder="••••••••"
              minLength={6}
            />
            <p className="mt-1 text-sm text-gray-500">Must be at least 6 characters</p>
          </div>

          {/* Join as Expert Option */}
          <div className="border-t border-gray-700 pt-6">
            <div className="flex items-center gap-3 mb-4">
              <input
                id="joinAsExpert"
                type="checkbox"
                checked={joinAsExpert}
                onChange={(e) => setJoinAsExpert(e.target.checked)}
                className="w-4 h-4 text-purple-600 bg-gray-800 border-gray-700 rounded focus:ring-purple-500"
              />
              <label htmlFor="joinAsExpert" className="text-sm font-medium text-gray-300 cursor-pointer">
                Join as an Expert
              </label>
            </div>
            
            {joinAsExpert && (
              <div className="space-y-4 pl-7 border-l-2 border-purple-500/30">
                <div>
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-300 mb-2">
                    Bio <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    id="bio"
                    rows={4}
                    required={joinAsExpert}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-800 text-white placeholder-gray-500"
                    placeholder="Tell us about yourself and your expertise..."
                  />
                </div>
                
                <div>
                  <label htmlFor="expertise" className="block text-sm font-medium text-gray-300 mb-2">
                    Areas of Expertise <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="expertise"
                    type="text"
                    required={joinAsExpert}
                    value={expertiseAreas}
                    onChange={(e) => setExpertiseAreas(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-800 text-white placeholder-gray-500"
                    placeholder="e.g., React, Node.js, System Design (comma separated)"
                  />
                  <p className="mt-1 text-sm text-gray-500">Separate multiple areas with commas</p>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-400">
          Already have an account?{' '}
          <Link to="/login" className="text-purple-400 hover:text-purple-300 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

