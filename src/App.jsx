import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useEffect } from "react"
import { AuthProvider } from './components/AuthProvider'
import { inject } from "@vercel/analytics"
import { injectSpeedInsights } from "@vercel/speed-insights"

import Home from './pages/Home'
import Blogs from './pages/Blogs'
import ArticleDetail from './pages/ArticleDetail'
import WriteArticle from './pages/WriteArticle'
import ExpertProfile from './pages/ExpertProfile'
import ExploreExperts from './pages/ExploreExperts'
import MyBookings from './pages/MyBookings'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Profile from './pages/Profile'

function App() {
  useEffect(() => {
    inject()
    injectSpeedInsights()
  }, [])

  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-900">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/article/:id" element={<ArticleDetail />} />
            <Route path="/write" element={<WriteArticle />} />
            <Route path="/edit/:id" element={<WriteArticle />} />
            <Route path="/profile/:userId" element={<ExpertProfile />} />
            <Route path="/explore-experts" element={<ExploreExperts />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/settings" element={<Profile />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  )
}

export default App
