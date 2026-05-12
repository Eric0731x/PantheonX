import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Dropdown } from 'antd'
import { useAuthStore } from '@/stores/authStore'
import { useTranslation } from 'react-i18next'
import LangSwitch from './LangSwitch'
import ThemeToggle from './ThemeToggle'
import styles from './Navbar.module.css'
import { useState, useEffect } from 'react'
import type { MenuProps } from 'antd'

const NAV_LINKS = [
  { label: 'nav.members', href: '/#members' },
  { label: 'nav.activities', href: '/activities' },
  { label: 'nav.benefits', href: '/benefits' },
  { label: 'nav.about', href: '/#about' },
]

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 100)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const userMenuItems: MenuProps['items'] = [
    { key: 'home', label: t('nav.myProfile'), onClick: () => navigate('/home') },
    { key: 'orders', label: t('nav.myOrders'), onClick: () => navigate('/orders') },
    ...(user && (user.role === 'operator' || user.role === 'admin')
      ? [{ key: 'operator', label: t('nav.operatorPanel'), onClick: () => navigate('/operator') }]
      : []),
    ...(user?.role === 'admin'
      ? [{ key: 'admin', label: t('nav.adminPanel'), onClick: () => navigate('/admin/levels') }]
      : []),
    { type: 'divider' as const },
    { key: 'logout', label: t('nav.signout'), onClick: () => { logout(); navigate('/') }, danger: true },
  ]

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>
      <div className={styles.container}>
        <Link to="/" className={styles.brand}>
          <img src="/pantheonx-logo.png" alt="PantheonX" height={28} />
          <span>Panthe<span className={styles.x}>onX</span></span>
          <small>AI Community</small>
        </Link>

        <div className={`${styles.links} ${mobileOpen ? styles.open : ''}`}>
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              to={l.href}
              className={`${styles.link} ${location.pathname === l.href ? styles.active : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {t(l.label)}
            </Link>
          ))}
          <div className={styles.mobileControls}>
            <LangSwitch />
            <ThemeToggle />
          </div>
        </div>

        <div className={styles.cta}>
          <LangSwitch />
          <ThemeToggle />
          {user ? (
            <Dropdown menu={{ items: userMenuItems }} trigger={['click']}>
              <button className={styles.userBtn}>
                <span className={styles.avatar}>{user.nickname.slice(0, 1).toUpperCase()}</span>
                <span className={styles.userName}>{user.nickname}</span>
                <span className={styles.userLevel}>{user.member_level}</span>
              </button>
            </Dropdown>
          ) : (
            <>
              <button className="btn btn-ghost" onClick={() => navigate('/login')}>{t('nav.signin')}</button>
              <button className="btn btn-primary" onClick={() => navigate('/register')}>
                {t('nav.join')} <span className="arrow">→</span>
              </button>
            </>
          )}
          <button className={styles.burger} onClick={() => setMobileOpen(!mobileOpen)} aria-label="menu">
            <span /><span /><span />
          </button>
        </div>
      </div>
    </nav>
  )
}
