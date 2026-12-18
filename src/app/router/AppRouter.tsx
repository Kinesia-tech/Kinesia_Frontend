import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { RoleGuard } from '@/app/router/RoleGuard'
import { PageLoader } from '@/presentation/components/common/PageLoader'
import { StaffLayout } from '@/presentation/layouts/StaffLayout'
import { StudentLayout } from '@/presentation/layouts/StudentLayout'

// Carga perezosa (lazy loading) por página para mantener el bundle inicial ligero
const LandingPage = lazy(() =>
  import('@/presentation/pages/LandingPage').then((module) => ({ default: module.LandingPage })),
)
const AccessPage = lazy(() =>
  import('@/presentation/pages/AccessPage').then((module) => ({ default: module.AccessPage })),
)
const NotFoundPage = lazy(() =>
  import('@/presentation/pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })),
)

// Páginas del rol Estudiante
const StudentHomePage = lazy(() =>
  import('@/presentation/pages/student/StudentHomePage').then((module) => ({
    default: module.StudentHomePage,
  })),
)
const CoursesPage = lazy(() =>
  import('@/presentation/pages/student/CoursesPage').then((module) => ({
    default: module.CoursesPage,
  })),
)
const CourseDetailPage = lazy(() =>
  import('@/presentation/pages/student/CourseDetailPage').then((module) => ({
    default: module.CourseDetailPage,
  })),
)
const AlphabetPage = lazy(() =>
  import('@/presentation/pages/student/AlphabetPage').then((module) => ({
    default: module.AlphabetPage,
  })),
)
const GamesPage = lazy(() =>
  import('@/presentation/pages/student/GamesPage').then((module) => ({
    default: module.GamesPage,
  })),
)
const GamePlayPage = lazy(() =>
  import('@/presentation/pages/student/GamePlayPage').then((module) => ({
    default: module.GamePlayPage,
  })),
)
const CameraPracticePage = lazy(() =>
  import('@/presentation/pages/student/CameraPracticePage').then((module) => ({
    default: module.CameraPracticePage,
  })),
)
const ProfilePage = lazy(() =>
  import('@/presentation/pages/student/ProfilePage').then((module) => ({
    default: module.ProfilePage,
  })),
)

// Páginas del rol Profesor
const TeacherCoursesPage = lazy(() =>
  import('@/presentation/pages/staff/TeacherCoursesPage').then((module) => ({
    default: module.TeacherCoursesPage,
  })),
)
const TeacherProgressPage = lazy(() =>
  import('@/presentation/pages/staff/TeacherProgressPage').then((module) => ({
    default: module.TeacherProgressPage,
  })),
)
const TeacherStudentsPage = lazy(() =>
  import('@/presentation/pages/staff/TeacherStudentsPage').then((module) => ({
    default: module.TeacherStudentsPage,
  })),
)
const TeacherProfilePage = lazy(() =>
  import('@/presentation/pages/staff/TeacherProfilePage').then((module) => ({
    default: module.TeacherProfilePage,
  })),
)

// Páginas del rol Institución
const InstitutionOverviewPage = lazy(() =>
  import('@/presentation/pages/staff/InstitutionOverviewPage').then((module) => ({
    default: module.InstitutionOverviewPage,
  })),
)
const InstitutionTeachersPage = lazy(() =>
  import('@/presentation/pages/staff/InstitutionTeachersPage').then((module) => ({
    default: module.InstitutionTeachersPage,
  })),
)
const InstitutionManageTeachersPage = lazy(() =>
  import('@/presentation/pages/staff/InstitutionManageTeachersPage').then((module) => ({
    default: module.InstitutionManageTeachersPage,
  })),
)
const InstitutionProfilePage = lazy(() =>
  import('@/presentation/pages/staff/InstitutionProfilePage').then((module) => ({
    default: module.InstitutionProfilePage,
  })),
)

// Páginas del rol Administrador global
const AdminOverviewPage = lazy(() =>
  import('@/presentation/pages/staff/AdminOverviewPage').then((module) => ({
    default: module.AdminOverviewPage,
  })),
)
const AdminInstitutionsPage = lazy(() =>
  import('@/presentation/pages/staff/AdminInstitutionsPage').then((module) => ({
    default: module.AdminInstitutionsPage,
  })),
)
const AdminAccountsPage = lazy(() =>
  import('@/presentation/pages/staff/AdminAccountsPage').then((module) => ({
    default: module.AdminAccountsPage,
  })),
)
const AdminProfilePage = lazy(() =>
  import('@/presentation/pages/staff/AdminProfilePage').then((module) => ({
    default: module.AdminProfilePage,
  })),
)

/**
 * Definición centralizada de todas las rutas SPA de KINESIA.
 */
export function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AccessPage initialMode="login" />} />
        <Route path="/register" element={<AccessPage initialMode="register" />} />
        <Route path="/demo" element={<AccessPage initialMode="login" initialPreview />} />

        {/* Espacio Estudiante */}
        <Route
          path="/student"
          element={
            <RoleGuard allowedRole="student">
              <StudentLayout />
            </RoleGuard>
          }
        >
          <Route index element={<StudentHomePage />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="courses/:courseId" element={<CourseDetailPage />} />
          <Route path="games" element={<GamesPage />} />
          <Route path="games/:gameId" element={<GamePlayPage />} />
          <Route path="alphabet" element={<AlphabetPage />} />
          <Route path="camera" element={<CameraPracticePage />} />
          <Route path="camera/:letter" element={<CameraPracticePage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* Espacio Profesor */}
        <Route
          path="/teacher"
          element={
            <RoleGuard allowedRole="teacher">
              <StaffLayout role="teacher" />
            </RoleGuard>
          }
        >
          <Route index element={<Navigate to="/teacher/courses" replace />} />
          <Route path="courses" element={<TeacherCoursesPage />} />
          <Route path="progress" element={<TeacherProgressPage />} />
          <Route path="students" element={<TeacherStudentsPage />} />
          <Route path="profile" element={<TeacherProfilePage />} />
        </Route>

        {/* Espacio Institución */}
        <Route
          path="/institution"
          element={
            <RoleGuard allowedRole="institution">
              <StaffLayout role="institution" />
            </RoleGuard>
          }
        >
          <Route index element={<Navigate to="/institution/overview" replace />} />
          <Route path="overview" element={<InstitutionOverviewPage />} />
          <Route path="teachers" element={<InstitutionTeachersPage />} />
          <Route path="manage-teachers" element={<InstitutionManageTeachersPage />} />
          <Route path="profile" element={<InstitutionProfilePage />} />
        </Route>

        {/* Espacio Administrador global */}
        <Route
          path="/admin"
          element={
            <RoleGuard allowedRole="admin">
              <StaffLayout role="admin" />
            </RoleGuard>
          }
        >
          <Route index element={<Navigate to="/admin/overview" replace />} />
          <Route path="overview" element={<AdminOverviewPage />} />
          <Route path="institutions" element={<AdminInstitutionsPage />} />
          <Route path="accounts" element={<AdminAccountsPage />} />
          <Route path="profile" element={<AdminProfilePage />} />
        </Route>

        {/* Página 404 para cualquier ruta no definida */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
