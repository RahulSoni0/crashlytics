import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { format } from 'date-fns'
import { collection, query, where, getDocs, doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from '../components/AuthProvider'
import DarkHeader from '../components/DarkHeader'

export default function MyBookings() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [activeTab, setActiveTab] = useState('upcoming')
  const [loading, setLoading] = useState(true)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [showDeclineModal, setShowDeclineModal] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [meetingLink, setMeetingLink] = useState('')
  const [declineReason, setDeclineReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    // Wait for auth to finish loading before checking user
    if (authLoading) {
      return
    }
    
    if (!user) {
      navigate('/login')
      return
    }
    
    fetchBookings()
  }, [user, authLoading, navigate])

  const fetchBookings = async () => {
    if (!user) return

    try {
      setLoading(true)
      
      const asExpertQ = query(
        collection(db, 'bookings'),
        where('expert_id', '==', user.uid)
      )

      const asClientQ = query(
        collection(db, 'bookings'),
        where('client_id', '==', user.uid)
      )

      const [expertBookings, clientBookings] = await Promise.all([
        getDocs(asExpertQ),
        getDocs(asClientQ)
      ])

      const allBookingsData = []

      for (const docSnap of expertBookings.docs) {
        const bookingData = { id: docSnap.id, ...docSnap.data() }
        
        if (bookingData.client_id) {
          try {
            const clientDoc = await getDoc(doc(db, 'users', bookingData.client_id))
            if (clientDoc.exists()) {
              bookingData.client = { id: clientDoc.id, ...clientDoc.data() }
            } else {
              bookingData.client = { id: bookingData.client_id, name: 'Unknown User' }
            }
          } catch (error) {
            console.error('Error fetching client:', error)
            bookingData.client = { id: bookingData.client_id, name: 'Unknown User' }
          }
        }
        
        if (bookingData.expert_id) {
          try {
            const expertDoc = await getDoc(doc(db, 'users', bookingData.expert_id))
            if (expertDoc.exists()) {
              bookingData.expert = { id: expertDoc.id, ...expertDoc.data() }
            }
          } catch (error) {
            console.error('Error fetching expert:', error)
          }
        }
        
        allBookingsData.push(bookingData)
      }

      for (const docSnap of clientBookings.docs) {
        if (!allBookingsData.find(b => b.id === docSnap.id)) {
          const bookingData = { id: docSnap.id, ...docSnap.data() }
          
          if (bookingData.expert_id) {
            try {
              const expertDoc = await getDoc(doc(db, 'users', bookingData.expert_id))
              if (expertDoc.exists()) {
                bookingData.expert = { id: expertDoc.id, ...expertDoc.data() }
              } else {
                bookingData.expert = { id: bookingData.expert_id, name: 'Unknown Expert' }
              }
            } catch (error) {
              console.error('Error fetching expert:', error)
              bookingData.expert = { id: bookingData.expert_id, name: 'Unknown Expert' }
            }
          }
          
          if (bookingData.client_id) {
            try {
              const clientDoc = await getDoc(doc(db, 'users', bookingData.client_id))
              if (clientDoc.exists()) {
                bookingData.client = { id: clientDoc.id, ...clientDoc.data() }
              }
            } catch (error) {
              console.error('Error fetching client:', error)
            }
          }
          
          allBookingsData.push(bookingData)
        }
      }

      allBookingsData.sort((a, b) => {
        const dateA = a.booking_date?.toDate ? a.booking_date.toDate() : new Date(a.booking_date || 0)
        const dateB = b.booking_date?.toDate ? b.booking_date.toDate() : new Date(b.booking_date || 0)
        return dateA - dateB
      })

      setBookings(allBookingsData)
    } catch (error) {
      console.error('Error fetching bookings:', error)
      if (error.message.includes('index')) {
        console.log('Firestore index needed for bookings. Using workaround.')
      } else {
        alert(`Error loading bookings: ${error.message}`)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmClick = (booking) => {
    setSelectedBooking(booking)
    setMeetingLink('')
    setShowConfirmModal(true)
  }

  const handleDeclineClick = (booking) => {
    setSelectedBooking(booking)
    setDeclineReason('')
    setShowDeclineModal(true)
  }

  const handleConfirmBooking = async () => {
    if (!meetingLink.trim()) {
      alert('Please provide a Google Meet link or Google Calendar event link')
      return
    }

    const isValidLink = meetingLink.includes('meet.google.com') || 
                        meetingLink.includes('calendar.google.com') ||
                        meetingLink.includes('meet.google.com/') ||
                        meetingLink.startsWith('https://')
    
    if (!isValidLink) {
      alert('Please provide a valid Google Meet link (e.g., https://meet.google.com/xxx-xxxx-xxx) or Google Calendar event link')
      return
    }

    setSubmitting(true)

    try {
      await updateDoc(doc(db, 'bookings', selectedBooking.id), {
        status: 'confirmed',
        meeting_link: meetingLink.trim(),
        confirmed_at: new Date().toISOString()
      })

      setShowConfirmModal(false)
      setSelectedBooking(null)
      setMeetingLink('')
      fetchBookings()
      alert('Booking confirmed! The meeting link has been shared with the client.')
    } catch (error) {
      console.error('Error confirming booking:', error)
      alert('Failed to confirm booking')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeclineBooking = async () => {
    if (!declineReason.trim()) {
      alert('Please provide a reason for declining the booking')
      return
    }

    if (declineReason.trim().length < 10) {
      alert('Please provide a more detailed reason (at least 10 characters)')
      return
    }

    setSubmitting(true)

    try {
      await updateDoc(doc(db, 'bookings', selectedBooking.id), {
        status: 'cancelled',
        decline_reason: declineReason.trim(),
        declined_at: new Date().toISOString()
      })

      setShowDeclineModal(false)
      setSelectedBooking(null)
      setDeclineReason('')
      fetchBookings()
      alert('Booking declined. The client has been notified.')
    } catch (error) {
      console.error('Error declining booking:', error)
      alert('Failed to decline booking')
    } finally {
      setSubmitting(false)
    }
  }

  const updateBookingStatus = async (bookingId, newStatus) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: newStatus
      })

      fetchBookings()
      alert(`Booking ${newStatus}`)
    } catch (error) {
      console.error('Error updating booking:', error)
      alert('Failed to update booking')
    }
  }

  const now = new Date()
  const upcomingBookings = bookings.filter(
    (booking) => {
      const bookingDate = booking.booking_date?.toDate ? booking.booking_date.toDate() : new Date(booking.booking_date || 0)
      return bookingDate >= now
    }
  )
  const pastBookings = bookings.filter(
    (booking) => {
      const bookingDate = booking.booking_date?.toDate ? booking.booking_date.toDate() : new Date(booking.booking_date || 0)
      return bookingDate < now
    }
  )

  const displayBookings = activeTab === 'upcoming' ? upcomingBookings : pastBookings

  // Show loading while auth is checking or bookings are loading
  if (authLoading || loading) {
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
        <h1 className="text-3xl font-bold text-white mb-8">My Bookings</h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-800">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`pb-3 px-1 font-medium transition border-b-2 ${
              activeTab === 'upcoming'
                ? 'border-white text-white'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            Upcoming ({upcomingBookings.length})
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`pb-3 px-1 font-medium transition border-b-2 ${
              activeTab === 'past'
                ? 'border-white text-white'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            Past ({pastBookings.length})
          </button>
        </div>

      {/* Confirm Booking Modal */}
      {showConfirmModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-gray-700 rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-white mb-4">
              Confirm Booking
            </h2>
            
            <div className="mb-4 p-4 bg-gray-900 rounded-lg">
              <p className="text-sm text-gray-400 mb-1">Client</p>
              <p className="font-medium text-white">
                {selectedBooking.client?.name || 'Unknown User'}
              </p>
              <p className="text-sm text-gray-400 mt-2 mb-1">Date & Time</p>
              <p className="font-medium text-white">
                {format(
                  selectedBooking.booking_date?.toDate 
                    ? selectedBooking.booking_date.toDate() 
                    : new Date(selectedBooking.booking_date || 0),
                  'MMMM d, yyyy h:mm a'
                )}
              </p>
              <p className="text-sm text-gray-400 mt-2 mb-1">Duration</p>
              <p className="font-medium text-white">
                {selectedBooking.duration || 60} minutes
              </p>
            </div>

            <div className="mb-4">
              <label htmlFor="meeting_link" className="block text-sm font-medium text-gray-300 mb-2">
                Google Meet Link <span className="text-red-500">*</span>
              </label>
              <input
                id="meeting_link"
                type="url"
                required
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="https://meet.google.com/xxx-xxxx-xxx"
                className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-900 text-white placeholder-gray-400"
              />
              <p className="mt-1 text-xs text-gray-500">
                Share a Google Meet link or Google Calendar event link with the scheduled time
              </p>
              <div className="mt-2 text-xs text-gray-400">
                <p className="font-medium mb-1 text-gray-300">How to create a Google Meet link:</p>
                <ol className="list-decimal list-inside space-y-1 ml-2 text-gray-400">
                  <li>Go to <a href="https://meet.google.com" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300 underline">meet.google.com</a></li>
                  <li>Click "New meeting" → "Create meeting for later"</li>
                  <li>Set the date and time matching this booking</li>
                  <li>Copy the meeting link and paste it here</li>
                </ol>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => {
                  setShowConfirmModal(false)
                  setSelectedBooking(null)
                  setMeetingLink('')
                }}
                disabled={submitting}
                className="flex-1 border border-gray-600 text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-700 transition disabled:opacity-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmBooking}
                disabled={submitting || !meetingLink.trim()}
                className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {submitting ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decline Booking Modal */}
      {showDeclineModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-gray-700 rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-white mb-4">
              Decline Booking
            </h2>
            
            <div className="mb-4 p-4 bg-gray-900 rounded-lg">
              <p className="text-sm text-gray-400 mb-1">Client</p>
              <p className="font-medium text-white">
                {selectedBooking.client?.name || 'Unknown User'}
              </p>
              <p className="text-sm text-gray-400 mt-2 mb-1">Date & Time</p>
              <p className="font-medium text-white">
                {format(
                  selectedBooking.booking_date?.toDate 
                    ? selectedBooking.booking_date.toDate() 
                    : new Date(selectedBooking.booking_date || 0),
                  'MMMM d, yyyy h:mm a'
                )}
              </p>
              <p className="text-sm text-gray-400 mt-2 mb-1">Duration</p>
              <p className="font-medium text-white">
                {selectedBooking.duration || 60} minutes
              </p>
            </div>

            <div className="mb-4">
              <label htmlFor="decline_reason" className="block text-sm font-medium text-gray-300 mb-2">
                Reason for Declining <span className="text-red-400">*</span>
              </label>
              <textarea
                id="decline_reason"
                rows={4}
                required
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                placeholder="Please provide a reason for declining this booking request..."
                className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none bg-gray-900 text-white placeholder-gray-400"
              />
              <p className="mt-1 text-xs text-gray-500">
                Minimum 10 characters. This reason will be shared with the client.
              </p>
              <div className="mt-2 text-xs text-gray-400">
                <p className="font-medium mb-1 text-gray-300">Common reasons:</p>
                <ul className="list-disc list-inside space-y-1 ml-2 text-gray-400">
                  <li>Schedule conflict</li>
                  <li>Unavailable at requested time</li>
                  <li>Outside area of expertise</li>
                  <li>Other commitments</li>
                </ul>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => {
                  setShowDeclineModal(false)
                  setSelectedBooking(null)
                  setDeclineReason('')
                }}
                disabled={submitting}
                className="flex-1 border border-gray-600 text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-700 transition disabled:opacity-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDeclineBooking}
                disabled={submitting || !declineReason.trim() || declineReason.trim().length < 10}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {submitting ? 'Declining...' : 'Decline Booking'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bookings list */}
      {displayBookings.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">
            {activeTab === 'upcoming'
              ? 'No upcoming bookings'
              : 'No past bookings'}
          </p>
          <Link
            to="/explore-experts"
            className="text-purple-400 hover:text-purple-300 font-medium transition"
          >
            Explore experts
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {displayBookings.map((booking) => {
            const isExpert = booking.expert_id === user.uid
            const otherUser = isExpert ? booking.client : booking.expert
            
            if (!otherUser) {
              return null
            }

            const bookingDate = booking.booking_date?.toDate 
              ? booking.booking_date.toDate() 
              : new Date(booking.booking_date || 0)

            return (
              <div
                key={booking.id}
                className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-gray-600 transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <Link to={`/profile/${otherUser.id}`}>
                      <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold overflow-hidden">
                        {otherUser.profile_image_url ? (
                          <img
                            src={otherUser.profile_image_url}
                            alt={otherUser.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          otherUser.name?.[0]?.toUpperCase() || '?'
                        )}
                      </div>
                    </Link>
                    <div>
                      <Link
                        to={`/profile/${otherUser.id}`}
                        className="font-medium text-white hover:text-purple-400 transition"
                      >
                        {isExpert ? 'Session with' : 'Session with expert'}{' '}
                        {otherUser.name || 'Unknown User'}
                      </Link>
                      {otherUser.expertise_tags && otherUser.expertise_tags.length > 0 && (
                        <div className="flex gap-1 mt-1">
                          {otherUser.expertise_tags.slice(0, 3).map((tag, index) => (
                            <span
                              key={index}
                              className="bg-gray-700 text-gray-300 px-2 py-0.5 rounded text-xs"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      booking.status === 'confirmed'
                        ? 'bg-green-900/50 text-green-300 border border-green-700/50'
                        : booking.status === 'pending'
                        ? 'bg-yellow-900/50 text-yellow-300 border border-yellow-700/50'
                        : 'bg-gray-700 text-gray-300 border border-gray-600'
                    }`}
                  >
                    {booking.status || 'pending'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <p className="text-gray-400 mb-1">Date & Time</p>
                    <p className="font-medium text-white">
                      {format(bookingDate, 'MMMM d, yyyy')} at{' '}
                      {format(bookingDate, 'h:mm a')}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 mb-1">Duration</p>
                    <p className="font-medium text-white">
                      {booking.duration || 30} minutes
                    </p>
                  </div>
                </div>

                {/* Meeting Link Display */}
                {booking.meeting_link && (
                  <div className="mb-4 p-4 bg-blue-900/30 border border-blue-700/50 rounded-lg">
                    <p className="text-sm font-medium text-blue-300 mb-2">
                      📹 Meeting Link
                    </p>
                    <a
                      href={booking.meeting_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 underline break-all text-sm transition"
                    >
                      {booking.meeting_link}
                    </a>
                    <p className="text-xs text-blue-400 mt-1">
                      Click to join the Google Meet session
                    </p>
                  </div>
                )}

                {/* Decline Reason Display (for clients) */}
                {booking.decline_reason && !isExpert && (
                  <div className="mb-4 p-4 bg-red-900/30 border border-red-700/50 rounded-lg">
                    <p className="text-sm font-medium text-red-300 mb-2">
                      ⚠️ Booking Declined
                    </p>
                    <p className="text-sm text-red-300">
                      <span className="font-medium">Reason:</span> {booking.decline_reason}
                    </p>
                  </div>
                )}

                {booking.notes && (
                  <div className="mb-4">
                    <p className="text-gray-400 text-sm mb-1">Notes</p>
                    <p className="text-gray-300">{booking.notes}</p>
                  </div>
                )}

                {/* Actions for expert */}
                {isExpert && booking.status === 'pending' && activeTab === 'upcoming' && (
                  <div className="flex gap-2 pt-4 border-t border-gray-700">
                    <button
                      onClick={() => handleConfirmClick(booking)}
                      className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition text-sm font-medium"
                    >
                      Confirm & Add Meeting Link
                    </button>
                    <button
                      onClick={() => handleDeclineClick(booking)}
                      className="flex-1 border border-gray-600 text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-700 transition text-sm font-medium"
                    >
                      Decline
                    </button>
                  </div>
                )}

                {/* Actions for client */}
                {!isExpert && booking.status === 'pending' && activeTab === 'upcoming' && (
                  <div className="pt-4 border-t border-gray-700">
                    <button
                      onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                      className="text-red-400 hover:text-red-300 text-sm transition"
                    >
                      Cancel booking
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
      </div>
    </div>
  )
}