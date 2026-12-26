import { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import CommandPalette from '@/components/CommandPalette'

// Lazy-loaded pages & layouts for code-splitting
const LandingPage = lazy(() => import('@/pages/LandingPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const ToolsPage = lazy(() => import('@/pages/ToolsPage'))

const OrganizerLayout = lazy(() => import('@/layouts/OrganizerLayout'))
const SponsorLayout = lazy(() => import('@/layouts/SponsorLayout'))
const AdminLayout = lazy(() => import('@/layouts/AdminLayout'))

const OrganizerDashboard = lazy(() => import('@/pages/organizer/Dashboard'))
const EventsPage = lazy(() => import('@/pages/organizer/EventsPage'))
const EventDetailPage = lazy(() => import('@/pages/organizer/EventDetailPage'))
const CreateEventPage = lazy(() => import('@/pages/organizer/CreateEventPage'))
const ProposalsPage = lazy(() => import('@/pages/organizer/ProposalsPage'))

const SponsorDashboard = lazy(() => import('@/pages/sponsor/Dashboard'))
const InboxPage = lazy(() => import('@/pages/sponsor/InboxPage'))
const SponsorProfilePage = lazy(() => import('@/pages/sponsor/ProfilePage'))
const SponsorEventDetailPage = lazy(() => import('@/pages/sponsor/EventDetailPage'))

const AdminDashboard = lazy(() => import('@/pages/admin/Dashboard'))
const AuditLogPage = lazy(() => import('@/pages/admin/AuditLogPage'))
const ObservabilityPage = lazy(() => import('@/pages/admin/ObservabilityPage'))
const UsersPage = lazy(() => import('@/pages/admin/UsersPage'))

function PageFallback() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="flex items-center gap-2.5 text-sm text-cyan-300">
        <Loader2 className="w-5 h-5 animate-spin" />
        Loading SponsorAI…
      </div>
    </div>
  )
}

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
    <>
      <CommandPalette />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/tools" element={<ToolsPage />} />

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
      </Suspense>
    </>
  )
}
