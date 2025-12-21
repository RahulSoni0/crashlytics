import { useEffect } from 'react'

export default function CalComWidget({ username, config = {} }) {
  useEffect(() => {
    // Load Cal.com embed script
    const script = document.createElement('script')
    script.src = 'https://app.cal.com/embed/embed.js'
    script.async = true
    document.body.appendChild(script)

    return () => {
      // Cleanup
      document.body.removeChild(script)
    }
  }, [])

  if (!username) {
    return (
      <div className="text-center py-8 text-gray-500">
        Cal.com username not configured
      </div>
    )
  }

  const embedUrl = `https://cal.com/${username}`
  
  return (
    <div className="cal-com-widget">
      <div
        data-cal-link={username}
        data-cal-config={JSON.stringify(config)}
        className="w-full"
      >
        {/* Fallback link */}
        <a 
          href={embedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center bg-gray-900 text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition"
        >
          Book a Session
        </a>
      </div>
    </div>
  )
}

