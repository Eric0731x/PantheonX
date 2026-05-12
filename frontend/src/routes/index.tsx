import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import AppLayout from '@/components/global/AppLayout'
import RouteGuard from './RouteGuard'

// Public
import Landing from '@/pages/public/Landing'
import Login from '@/pages/public/Login'
import Register from '@/pages/public/Register'
import NotFound from '@/pages/public/NotFound'
import Forbidden from '@/pages/public/Forbidden'

// Member
import MemberHome from '@/pages/member/MemberHome'
import Activities from '@/pages/member/Activities'
import ActivityDetail from '@/pages/member/ActivityDetail'
import Records from '@/pages/member/Records'
import ScoreDetails from '@/pages/member/ScoreDetails'
import Benefits from '@/pages/member/Benefits'
import BenefitDetail from '@/pages/member/BenefitDetail'
import Redeem from '@/pages/member/Redeem'
import Orders from '@/pages/member/Orders'
import Profile from '@/pages/member/Profile'
import NewActivity from '@/pages/member/NewActivity'

// Operator
import OperatorDashboard from '@/pages/operator/OperatorDashboard'
import OperatorActivities from '@/pages/operator/OperatorActivities'
import OperatorRecords from '@/pages/operator/OperatorRecords'
import OperatorBenefits from '@/pages/operator/OperatorBenefits'
import OperatorOrders from '@/pages/operator/OperatorOrders'
import OperatorMembers from '@/pages/operator/OperatorMembers'

// Admin
import AdminLevels from '@/pages/admin/AdminLevels'
import AdminMembers from '@/pages/admin/AdminMembers'

const member = (el: React.ReactNode) => (
  <RouteGuard requiredRole="member">{el}</RouteGuard>
)
const operator = (el: React.ReactNode) => (
  <RouteGuard requiredRole="operator">{el}</RouteGuard>
)
const admin = (el: React.ReactNode) => (
  <RouteGuard requiredRole="admin">{el}</RouteGuard>
)

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Landing /> },
      { path: '/login', element: <Login /> },
      { path: '/register', element: <Register /> },
      { path: '/403', element: <Forbidden /> },
      { path: '/404', element: <NotFound /> },
      { path: '/home', element: member(<MemberHome />) },
      { path: '/activities', element: member(<Activities />) },
      { path: '/activities/new', element: member(<NewActivity />) },
      { path: '/activities/:id', element: member(<ActivityDetail />) },
      { path: '/records', element: member(<Records />) },
      { path: '/score-details', element: member(<ScoreDetails />) },
      { path: '/benefits', element: member(<Benefits />) },
      { path: '/benefits/:id', element: member(<BenefitDetail />) },
      { path: '/benefits/:id/redeem', element: member(<Redeem />) },
      { path: '/orders', element: member(<Orders />) },
      { path: '/profile', element: member(<Profile />) },
      { path: '/operator', element: operator(<OperatorDashboard />) },
      { path: '/operator/activities', element: operator(<OperatorActivities />) },
      { path: '/operator/records', element: operator(<OperatorRecords />) },
      { path: '/operator/benefits', element: operator(<OperatorBenefits />) },
      { path: '/operator/orders', element: operator(<OperatorOrders />) },
      { path: '/operator/members', element: operator(<OperatorMembers />) },
      { path: '/admin/levels', element: admin(<AdminLevels />) },
      { path: '/admin/members', element: admin(<AdminMembers />) },
      { path: '*', element: <Navigate to="/404" replace /> },
    ],
  },
])

export default function AppRouter() {
  return <RouterProvider router={router} />
}
