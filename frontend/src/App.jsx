// Two pages: the pickup scheduler (/, what khdentallab.com links to) and
// Kings Highway's own case tracking page (/track-case). vercel.json sends
// every other path to index.html so /track-case loads this app.
import { useLocation } from 'react-router-dom'
import ContactPickupSection from '../pages/ContactPickupSection.example.jsx'
import TrackCase from '../pages/TrackCase.jsx'

export default function App() {
  const { pathname } = useLocation()
  if (pathname.replace(/\/+$/, '') === '/track-case') return <TrackCase />
  return (
    <main className="min-h-screen pb-24">
      <ContactPickupSection />
    </main>
  )
}
