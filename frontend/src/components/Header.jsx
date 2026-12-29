import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CATEGORIES, capitalize } from '../constants/categories'

export default function Header() {
  const { user, signOut } = useAuth()

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Link className="brand" to="/news/general">NewsOnTips</Link>
        <nav className="sections" aria-label="News sections">
          {CATEGORIES.map((category) => (
            <NavLink key={category} to={`/news/${category}`}>{capitalize(category)}</NavLink>
          ))}
        </nav>
        <div className="account">
          <span className="account-name" title={user.email}>{user.name}</span>
          <button type="button" onClick={() => signOut()}>Log out</button>
        </div>
      </div>
    </header>
  )
}
