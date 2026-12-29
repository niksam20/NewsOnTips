import { Outlet } from 'react-router-dom'
import Header from './Header'

export default function Layout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <main className="container flex-grow-1 py-4">
        <Outlet />
      </main>
      <footer className="container py-4 text-secondary small">
        NewsOnTips. Headlines from NewsAPI.org.
      </footer>
    </div>
  )
}
