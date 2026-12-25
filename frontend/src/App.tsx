import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

// Pages
import LandingPage from '@/pages/LandingPage'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'

// Dashboard layouts
import OrganizerLayout from '@/layouts/OrganizerLayout'
import SponsorLayout from '@/layouts/SponsorLayout'
import AdminLayout from '@/layouts/AdminLayout'

// Organizer pages
import OrganizerDashboard from '@/pages/organizer/Dashboard'
import EventsPage from '@/pages/organizer/EventsPage'
import EventDetailPage from '@/pages/organizer/EventDetailPage'
import CreateEventPage from '@/pages/organizer/CreateEventPage'
import ProposalsPage from '@/pages/organizer/ProposalsPage'

// Sponsor pages
import SponsorDashboard from '@/pages/sponsor/Dashboard'
import InboxPage from '@/pages/sponsor/InboxPage'
import SponsorProfilePage from '@/pages/sponsor/ProfilePage'
import SponsorEventDetailPage from '@/pages/sponsor/EventDetailPage'

// Admin pages
import AdminDashboard from '@/pages/admin/Dashboard'
import AuditLogPage from '@/pages/admin/AuditLogPage'
import ObservabilityPage from '@/pages/admin/ObservabilityPage'
import UsersPage from '@/pages/admin/UsersPage'

function ProtectedRoute({
  children,
  roles,
}: {
  children: React.ReactNode
  roles: string[]
}) {
  const { user, token } = useAuthStore()
  if (!token || !user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Organizer */}
      <Route
        path="/organizer"
        element={
          <ProtectedRoute roles={['organizer', 'admin']}>
            <OrganizerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OrganizerDashboard />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="events/new" element={<CreateEventPage />} />
        <Route path="events/:id" element={<EventDetailPage />} />
        <Route path="proposals" element={<ProposalsPage />} />
      </Route>

      {/* Sponsor */}
      <Route
        path="/sponsor"
        element={
          <ProtectedRoute roles={['sponsor', 'admin']}>
            <SponsorLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<SponsorDashboard />} />
        <Route path="inbox" element={<InboxPage />} />
        <Route path="profile" element={<SponsorProfilePage />} />
        <Route path="events/:id" element={<SponsorEventDetailPage />} />
      </Route>

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="audit" element={<AuditLogPage />} />
        <Route path="observability" element={<ObservabilityPage />} />
        <Route path="users" element={<UsersPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
