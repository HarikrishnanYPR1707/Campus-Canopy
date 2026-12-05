import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import App from './App.jsx'
import StudentApp from './system/StudentApp.jsx'
import Admin, { StationQRs } from './system/Admin.jsx'
import { parseStation } from './system/store'

// Hash routes for the borrowing system. Anything else (#how, #faq…) is the landing page.
//   #/app          student app
//   #/s/<station>  opened by scanning a station QR code
//   #/admin        staff loan list
//   #/admin/qr     printable station QR codes
const route = () => {
  const h = location.hash
  if (h.startsWith('#/s/')) return { page: 'app', station: parseStation(h), key: h }
  if (h === '#/app') return { page: 'app', key: h }
  if (h === '#/admin/qr') return { page: 'qr', key: h }
  if (h === '#/admin') return { page: 'admin', key: h }
  return { page: 'landing', key: 'landing' }
}

function Router() {
  const [r, setR] = useState(route)
  useEffect(() => {
    const on = () => setR((prev) => {
      const next = route()
      // Only #/s/ → #/app link tidying: keep the app as it is
      if (prev.page === 'app' && next.page === 'app' && !next.station) return prev
      return next
    })
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  useEffect(() => {
    if (r.page === 'landing') return
    // Leave nothing behind from the landing page's scroll lock or background
    document.documentElement.classList.remove('is-loading', 'lenis', 'lenis-stopped', 'lenis-smooth')
    document.body.style.backgroundColor = ''
    document.title = r.page === 'app' ? 'Borrow · Campus Canopy' : 'Staff · Campus Canopy'
    window.scrollTo(0, 0)
    return () => { document.title = 'Campus Canopy · Umbrella borrowing for Strathclyde students' }
  }, [r])
  if (r.page === 'app') return <StudentApp key={r.key} initialStation={r.station} />
  if (r.page === 'admin') return <Admin />
  if (r.page === 'qr') return <StationQRs />
  return <App />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router />
  </StrictMode>
)
