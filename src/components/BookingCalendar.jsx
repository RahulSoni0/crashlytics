import { useState } from 'react'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'

export default function BookingCalendar({ onDateSelect, selectedDate }) {
  const [date, setDate] = useState(selectedDate || new Date())

  const handleDateChange = (newDate) => {
    setDate(newDate)
    onDateSelect(newDate)
  }

  const tileDisabled = ({ date }) => {
    // Disable past dates
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return date < today
  }

  return (
    <div className="booking-calendar">
      <style>{`
        .react-calendar {
          border: 1px solid #374151;
          border-radius: 0.5rem;
          padding: 1rem;
          font-family: inherit;
          width: 100%;
          background-color: #1f2937;
          color: #f3f4f6;
        }
        
        .react-calendar__navigation {
          display: flex;
          margin-bottom: 1rem;
        }
        
        .react-calendar__navigation button {
          font-size: 1rem;
          font-weight: 600;
          color: #f3f4f6;
          background-color: transparent;
          border: none;
          padding: 0.5rem;
          border-radius: 0.375rem;
        }
        
        .react-calendar__navigation button:enabled:hover {
          background-color: #374151;
        }
        
        .react-calendar__navigation button:disabled {
          opacity: 0.5;
        }
        
        .react-calendar__month-view__weekdays {
          text-align: center;
          font-weight: 600;
          font-size: 0.875rem;
          color: #9ca3af;
          margin-bottom: 0.5rem;
        }
        
        .react-calendar__month-view__weekdays__weekday {
          padding: 0.5rem;
        }
        
        .react-calendar__month-view__days {
          display: grid !important;
          grid-template-columns: repeat(7, 1fr);
        }
        
        .react-calendar__tile {
          padding: 0.75rem 0.5rem;
          border-radius: 0.375rem;
          background-color: transparent;
          color: #f3f4f6;
          border: none;
        }
        
        .react-calendar__tile:enabled:hover {
          background-color: #374151;
        }
        
        .react-calendar__tile--active {
          background-color: #7c3aed !important;
          color: white !important;
        }
        
        .react-calendar__tile--now {
          background-color: #4b5563;
          color: #f3f4f6;
        }
        
        .react-calendar__tile:disabled {
          background-color: #111827;
          color: #4b5563;
          opacity: 0.5;
        }
        
        .react-calendar__tile--hasActive {
          background-color: #7c3aed;
        }
        
        .react-calendar__tile--hasActive:enabled:hover {
          background-color: #8b5cf6;
        }
      `}</style>
      
      <Calendar
        onChange={handleDateChange}
        value={date}
        tileDisabled={tileDisabled}
        minDate={new Date()}
      />
    </div>
  )
}

