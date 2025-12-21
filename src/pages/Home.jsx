import { Link } from 'react-router-dom'
import DarkHeader from '../components/DarkHeader'
import { useAuth } from '../components/AuthProvider'

export default function Home() {
  const { user, profile } = useAuth()
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <DarkHeader />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div>
            {/* Hero Section */}
            <div className="mb-20 md:mb-24">
              <div className="animate-fade-in mb-8 md:mb-10">
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 md:mb-8 bg-gradient-to-r from-white via-purple-200 to-purple-400 bg-clip-text text-transparent animate-gradient leading-tight">
                  Learn from experts.<br />
                  Turn insights into action.
                </h1>
              </div>
              
              <div className="animate-slide-up delay-100 mb-8 md:mb-10">
                <p className="text-lg sm:text-xl md:text-2xl text-gray-300 max-w-3xl leading-relaxed">
                  Practical, experience-backed content — with <span className="text-purple-400 font-semibold">direct access to the experts</span> who can help you apply it.
                </p>
              </div>

              {/* Main CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mb-16 md:mb-20 animate-slide-up delay-300">
                <Link
                  to="/blogs"
                  className="group flex-1 bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30 flex items-center justify-center gap-3"
                >
                  <svg className="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  <span>Explore Articles</span>
                  <span className="text-sm opacity-70">→</span>
                </Link>
                
                <Link
                  to="/explore-experts"
                  className="group flex-1 bg-gray-800 hover:bg-gray-700 border-2 border-gray-700 hover:border-purple-500 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20 flex items-center justify-center gap-3"
                >
                  <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <span>Schedule an Expert Session</span>
                  <span className="text-sm opacity-70">→</span>
                </Link>
              </div>
            </div>

            {/* Why this platform exists */}
            <section className="mb-16 md:mb-20 animate-slide-up delay-400">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 md:mb-8">
                Why this platform exists
              </h2>
              <div className="space-y-4 text-lg md:text-xl text-gray-300 leading-relaxed max-w-4xl">
                <p>
                  Reading great content shouldn't end in confusion or guesswork.
                </p>
                <p>
                  Across engineering teams, people learn from articles, blogs, and posts — but when it's time to apply those insights, they're left alone to figure things out. Finding the right expert, validating credibility, and getting real help takes time and effort.
                </p>
                <p className="text-purple-400 font-semibold">
                  This platform exists to close that gap.
                </p>
              </div>
            </section>

            {/* What makes it different */}
            <section className="mb-16 md:mb-20 animate-slide-up delay-500">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 md:mb-8">
                What makes it different
              </h2>
              <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700 rounded-xl p-6 md:p-8 mb-6">
                <p className="text-xl md:text-2xl text-gray-300 mb-6 font-semibold">
                  Deep technical content meets direct expert access — in one place.
                </p>
                <ul className="space-y-4 text-gray-300">
                  <li className="flex items-start gap-3">
                    <span className="text-purple-400 mt-1">✓</span>
                    <span>Articles written by verified practitioners</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-purple-400 mt-1">✓</span>
                    <span>Clear ownership behind every piece of content</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-purple-400 mt-1">✓</span>
                    <span>Direct access to the expert who wrote it</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-purple-400 mt-1">✓</span>
                    <span>A clear path from learning to implementation</span>
                  </li>
                </ul>
              </div>
              <p className="text-gray-400 italic">
                No anonymous forums. No juggling profiles. Just expertise you can act on.
              </p>
            </section>

            {/* Value Props - Prominent */}
            <section className="mb-16 md:mb-20 animate-slide-up delay-550">
              <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-2 border-purple-500/30 rounded-xl p-6 md:p-8 shadow-lg shadow-purple-500/10">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8">
                  <div className="flex flex-col items-center text-center group">
                    <div className="text-4xl md:text-5xl mb-3 group-hover:scale-110 transition-transform duration-300">🚫</div>
                    <h3 className="text-lg md:text-xl font-bold text-white mb-2">No profile hunting</h3>
                    <p className="text-sm md:text-base text-gray-400">Find experts directly from articles</p>
                  </div>
                  <div className="flex flex-col items-center text-center group">
                    <div className="text-4xl md:text-5xl mb-3 group-hover:scale-110 transition-transform duration-300">💬</div>
                    <h3 className="text-lg md:text-xl font-bold text-white mb-2">No cold DMs</h3>
                    <p className="text-sm md:text-base text-gray-400">Book sessions through the platform</p>
                  </div>
                  <div className="flex flex-col items-center text-center group">
                    <div className="text-4xl md:text-5xl mb-3 group-hover:scale-110 transition-transform duration-300">👥</div>
                    <h3 className="text-lg md:text-xl font-bold text-white mb-2">No anonymous advice</h3>
                    <p className="text-sm md:text-base text-gray-400">Real experts, verified profiles</p>
                  </div>
                </div>
              </div>
            </section>

            {/* How it works */}
            <section className="mb-16 md:mb-20 animate-slide-up delay-600">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 md:mb-12 text-center">
                How it works
              </h2>
              
              <div className="grid md:grid-cols-3 gap-8 md:gap-12 mb-12">
                <div className="text-center group">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:bg-purple-500 transition-all duration-300">
                    <span className="text-3xl md:text-4xl">📖</span>
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-white mb-2">1. Read</div>
                  <p className="text-gray-400 leading-relaxed">
                    Explore practical articles based on real-world experience — covering problem-solving, trade-offs, failures, and lessons learned.
                  </p>
                </div>
                
                <div className="text-center group">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:bg-purple-500 transition-all duration-300">
                    <svg className="w-8 h-8 md:w-10 md:h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-white mb-2">2. Connect</div>
                  <p className="text-gray-400 leading-relaxed">
                    Each article is authored by a verified expert. View their profile, expertise, and availability directly from the article.
                  </p>
                </div>
                
                <div className="text-center group">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:bg-purple-500 transition-all duration-300">
                    <svg className="w-8 h-8 md:w-10 md:h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-white mb-2">3. Implement</div>
                  <p className="text-gray-400 leading-relaxed">
                    Book a session to consult, review, or improve your work with guidance from the person who's already solved similar problems.
                  </p>
                </div>
              </div>

              {/* Flow Indicator */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6 mb-8">
                <div className="flex items-center gap-3">
                  <span className="text-xl md:text-2xl font-semibold text-white">Read</span>
                  <svg className="w-6 h-6 md:w-8 md:h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xl md:text-2xl font-semibold text-white">Connect</span>
                  <svg className="w-6 h-6 md:w-8 md:h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xl md:text-2xl font-semibold text-white">Implement</span>
                </div>
              </div>
            </section>

            {/* What you can do here */}
            <section className="mb-16 md:mb-20 animate-slide-up delay-700">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 md:mb-10">
                What you can do here
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {[
                  'Learn from real production experiences',
                  'Discover and follow experts',
                  'Book 1:1 consultation sessions',
                  'Get reviews, guidance, and second opinions',
                  'Move faster with confidence'
                ].map((item, index) => (
                  <div key={index} className="flex items-start gap-3 bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-purple-500 transition-colors">
                    <span className="text-purple-400 mt-0.5">•</span>
                    <span className="text-gray-300">{item}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Built for people */}
            <section className="mb-16 md:mb-20 animate-slide-up delay-800">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 md:mb-10">
                Built for people who care about outcomes
              </h2>
              <div className="grid sm:grid-cols-2 gap-6 md:gap-8">
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                  <h3 className="text-xl font-semibold text-white mb-3">Engineers and developers</h3>
                  <p className="text-gray-400">Learn from those who've solved similar problems</p>
                </div>
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                  <h3 className="text-xl font-semibold text-white mb-3">Tech leads and architects</h3>
                  <p className="text-gray-400">Get expert guidance on system design and architecture</p>
                </div>
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                  <h3 className="text-xl font-semibold text-white mb-3">Teams shipping and scaling systems</h3>
                  <p className="text-gray-400">Learn from production experiences at scale</p>
                </div>
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                  <h3 className="text-xl font-semibold text-white mb-3">Experts who want to share knowledge</h3>
                  <p className="text-gray-400">Turn your experience into impact and consulting opportunities</p>
                </div>
              </div>
            </section>

            {/* Simple, transparent access */}
            <section className="mb-16 md:mb-20 animate-slide-up delay-900">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 md:mb-10">
                Simple, transparent access
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { title: 'Book sessions in minutes', icon: '⏱️' },
                  { title: 'Clear pricing and availability', icon: '💰' },
                  { title: 'Secure scheduling and payments', icon: '🔒' },
                  { title: 'Focused, outcome-driven conversations', icon: '🎯' }
                ].map((item, index) => (
                  <div key={index} className="text-center group">
                    <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">{item.icon}</div>
                    <p className="text-gray-300 font-medium">{item.title}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Share your experience */}
            {(!user || !profile?.is_expert) && (
              <section className="mb-16 md:mb-20 animate-slide-up delay-1000">
                <div className="bg-gradient-to-br from-purple-900/30 to-gray-900 border border-purple-700/50 rounded-xl p-8 md:p-12 text-center">
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
                    Share your experience. Help others move faster.
                  </h2>
                  <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
                    If you've solved hard problems and want to turn your experience into impact — and consulting opportunities — you can join as an expert.
                  </p>
                  {user ? (
                    <Link
                      to="/settings"
                      className="inline-flex items-center gap-3 bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                      </svg>
                      <span>Join as an Expert</span>
                    </Link>
                  ) : (
                    <Link
                      to="/signup"
                      className="inline-flex items-center gap-3 bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                      </svg>
                      <span>Join as an Expert</span>
                    </Link>
                  )}
                </div>
              </section>
            )}

            {/* Final CTA */}
            <section className="mb-16 md:mb-20 animate-slide-up delay-1100 text-center">
              <p className="text-2xl md:text-3xl font-semibold text-gray-300 mb-2 italic">
                Knowledge is only useful when applied
              </p>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-8 md:mb-12 bg-gradient-to-r from-white via-purple-200 to-purple-400 bg-clip-text text-transparent">
                Learn from experts. Turn insight into action.
              </h2>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/blogs"
                  className="group bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30 flex items-center justify-center gap-3"
                >
                  <svg className="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  <span>Explore Articles</span>
                </Link>
                
                <Link
                  to="/explore-experts"
                  className="group bg-gray-800 hover:bg-gray-700 border-2 border-gray-700 hover:border-purple-500 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20 flex items-center justify-center gap-3"
                >
                  <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <span>Find an Expert</span>
                </Link>
              </div>
            </section>

        </div>
      </main>
    </div>
  )
}
