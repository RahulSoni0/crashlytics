import { useState, useEffect, useMemo } from 'react'
import { format } from 'date-fns'
import { collection, addDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from './AuthProvider'

export default function BookingForm({ expertId, selectedDate, onSuccess, onCancel }) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    time: '09:00',
    duration: '60',
    notes: '',
  })

  const timeSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00',
    '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
  ]

  // Check if selected date is today
  const isToday = (date1, date2) => {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate()
  }

  // Get available time slots (disable past times if today is selected)
  const getAvailableTimeSlots = () => {
    const now = new Date()
    const selected = new Date(selectedDate)
    
    // Check if selected date is today
    if (isToday(selected, now)) {
      // If today, only show future time slots (at least 1 hour from now)
      const currentHour = now.getHours()
      const currentMinute = now.getMinutes()
      const currentTimeInMinutes = currentHour * 60 + currentMinute
      
      const available = timeSlots.filter(time => {
        const [hours, minutes] = time.split(':').map(Number)
        const timeInMinutes = hours * 60 + minutes
        
        // Only allow times that are at least 1 hour in the future
        return timeInMinutes > currentTimeInMinutes + 60
      })
      
      return available
    }
    
    // Check if selected date is in the past
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    selected.setHours(0, 0, 0, 0)
    
    if (selected < today) {
      // Past date, no available slots
      return []
    }
    
    // If future date, show all time slots
    return timeSlots
  }

  const availableTimeSlots = useMemo(() => getAvailableTimeSlots(), [selectedDate])
  
  // If selected time is not available, reset to first available
  useEffect(() => {
    if (availableTimeSlots.length > 0 && !availableTimeSlots.includes(formData.time)) {
      setFormData(prev => ({ ...prev, time: availableTimeSlots[0] }))
    }
  }, [selectedDate, availableTimeSlots, formData.time])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!user) {
      alert('Please sign in to book a session')
      return
    }

    if (user.uid === expertId) {
      alert('You cannot book a session with yourself')
      return
    }

    // Validate that booking is not in the past (must be at least 1 hour from now)
    const bookingDateTime = new Date(selectedDate)
    const [hours, minutes] = formData.time.split(':')
    bookingDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)
    
    const now = new Date()
    const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000) // Add 1 hour
    
    if (bookingDateTime <= oneHourFromNow) {
      alert('Bookings must be at least 1 hour in the future. Please select a future time.')
      return
    }

    setLoading(true)

    try {
      await addDoc(collection(db, 'bookings'), {
        expert_id: expertId,
        client_id: user.uid,
        booking_date: bookingDateTime.toISOString(),
        duration: parseInt(formData.duration),
        status: 'pending',
        notes: formData.notes,
        created_at: new Date().toISOString(),
      })

      alert('Booking request sent successfully!')
      onSuccess()
    } catch (error) {
      console.error('Error creating booking:', error)
      alert('Failed to create booking')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 max-w-md">
      <h3 className="text-xl font-bold text-white mb-4">
        Schedule an Expert Session
      </h3>

      <div className="mb-4">
        <p className="text-sm text-gray-400">
          Selected date: <span className="font-medium text-white">
            {format(selectedDate, 'MMMM d, yyyy')}
          </span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Time selection */}
        <div>
          <label htmlFor="time" className="block text-sm font-medium text-gray-300 mb-2">
            Time
          </label>
          <select
            id="time"
            value={formData.time}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-900 text-white"
            disabled={availableTimeSlots.length === 0}
          >
            {availableTimeSlots.length === 0 ? (
              <option value="" className="bg-gray-900">No available times today</option>
            ) : (
              availableTimeSlots.map((time) => (
                <option key={time} value={time} className="bg-gray-900">
                  {time}
                </option>
              ))
            )}
          </select>
          {isToday(new Date(selectedDate), new Date()) && availableTimeSlots.length > 0 && (
            <p className="mt-1 text-xs text-gray-500">
              Only time slots at least 1 hour in the future are available for today
            </p>
          )}
          {isToday(new Date(selectedDate), new Date()) && availableTimeSlots.length === 0 && (
            <p className="mt-1 text-xs text-red-400">
              No more time slots available for today. Please select a future date or time.
            </p>
          )}
        </div>

        {/* Duration */}
        <div>
          <label htmlFor="duration" className="block text-sm font-medium text-gray-300 mb-2">
            Duration
          </label>
          <select
            id="duration"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
            className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-900 text-white"
          >
            <option value="30" className="bg-gray-900">30 minutes</option>
            <option value="60" className="bg-gray-900">1 hour</option>
            <option value="90" className="bg-gray-900">1.5 hours</option>
            <option value="120" className="bg-gray-900">2 hours</option>
          </select>
        </div>

        {/* Notes */}
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-300 mb-2">
            Notes (optional)
          </label>
          <textarea
            id="notes"
            rows={3}
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none bg-gray-900 text-white placeholder-gray-400"
            placeholder="What would you like to discuss?"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 border border-gray-700 text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-700 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </form>
    </div>
  )
}
