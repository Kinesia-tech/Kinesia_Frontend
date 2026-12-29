// Estas importaciones son estáticas: el router necesita estas herramientas desde el inicio.
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { GuestGuard } from '@/app/router/GuestGuard'
import { RoleGuard } from '@/app/router/RoleGuard'
import { PageLoader } from '@/shared/ui/PageLoader'
import { StaffLayout } from '@/app/layouts/StaffLayout'
import { StudentLayout } from '@/app/layouts/StudentLayout'

// Las páginas se cargan cuando React necesita mostrarlas, para reducir la descarga inicial.
// import('...') es una importación dinámica: devuelve una promesa con el módulo de la página.
// lazy transforma esa carga en un componente que podemos escribir como <LandingPage />.
// Cada página usa export default; por eso no necesitamos adaptar la respuesta con .then().
const LandingPage = lazy(() =>
  import('@/app/pages/LandingPage'),
)
const AccessPage = lazy(() =>
  import('@/features/auth/presentation/pages/AccessPage'),
)
const NotFoundPage = lazy(() =>
  import('@/app/pages/NotFoundPage'),
)

// Páginas del rol Estudiante
// Aquí se define cómo cargar StudentHomePage; su archivo no se descarga en esta declaración.
const StudentHomePage = lazy(() =>
  import('@/features/learning/presentation/pages/StudentHomePage'),
)
const CoursesPage = lazy(() =>
  import('@/features/learning/presentation/pages/CoursesPage'),
)
const CourseDetailPage = lazy(() =>
  import('@/features/learning/presentation/pages/CourseDetailPage'),
)
const DictionaryPage = lazy(() =>
  import('@/features/learning/presentation/pages/DictionaryPage'),
)
const GamesPage = lazy(() =>
  import('@/features/learning/presentation/pages/GamesPage'),
)
const GamePlayPage = lazy(() =>
  import('@/features/learning/presentation/pages/GamePlayPage'),
)
const CameraPracticePage = lazy(() =>
  import('@/features/learning/presentation/pages/CameraPracticePage'),
)
const StudentProfilePage = lazy(() =>
  import('@/features/auth/presentation/pages/StudentProfilePage'),
)

// Páginas del rol Profesor
const TeacherCoursesPage = lazy(() =>
  import('@/features/staff/presentation/pages/TeacherCoursesPage'),
)
const TeacherProgressPage = lazy(() =>
  import('@/features/staff/presentation/pages/TeacherProgressPage'),
)
const TeacherStudentsPage = lazy(() =>
  import('@/features/staff/presentation/pages/TeacherStudentsPage'),
)
const TeacherProfilePage = lazy(() =>
  import('@/features/auth/presentation/pages/TeacherProfilePage'),
)

// Páginas del rol Institución
const InstitutionOverviewPage = lazy(() =>
  import('@/features/staff/presentation/pages/InstitutionOverviewPage'),
)
const InstitutionTeachersPage = lazy(() =>
  import('@/features/staff/presentation/pages/InstitutionTeachersPage'),
)
const InstitutionManageTeachersPage = lazy(() =>
  import('@/features/staff/presentation/pages/InstitutionManageTeachersPage'),
)
const InstitutionProfilePage = lazy(() =>
  import('@/features/auth/presentation/pages/InstitutionProfilePage'),
)

// Páginas del rol Administrador global
const AdminOverviewPage = lazy(() =>
  import('@/features/staff/presentation/pages/AdminOverviewPage'),
)
const AdminInstitutionsPage = lazy(() =>
  import('@/features/staff/presentation/pages/AdminInstitutionsPage'),
)
const AdminAccountsPage = lazy(() =>
  import('@/features/staff/presentation/pages/AdminAccountsPage'),
)
const AdminProfilePage = lazy(() =>
  import('@/features/auth/presentation/pages/AdminProfilePage'),
)

/**
 * Definición centralizada de todas las rutas SPA de KINESIA.
 */
export function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      {/* Suspense muestra PageLoader mientras se resuelve la carga de una página lazy. */}
      <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={<LandingPage />} />
        {/* Este padre no añade una URL: aplica GuestGuard a las tres rutas hijas. */}
        <Route element={<GuestGuard />}>
          <Route path="/login" element={<AccessPage initialMode="login" />} />
          <Route path="/register" element={<AccessPage initialMode="register" />} />
          <Route path="/demo" element={<AccessPage initialMode="login" initialPreview />} />
        </Route>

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
          {/* :courseId es un dato variable de la URL; el hook del detalle lo lee con useParams. */}
          <Route path="courses/:courseId" element={<CourseDetailPage />} />
          <Route path="games" element={<GamesPage />} />
          <Route path="games/:gameId" element={<GamePlayPage />} />
          <Route path="alphabet" element={<DictionaryPage />} />
          <Route path="camera" element={<CameraPracticePage />} />
          <Route path="camera/:letter" element={<CameraPracticePage />} />
          <Route path="profile" element={<StudentProfilePage />} />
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
          {/* index se usa al visitar /teacher sin una ruta hija. replace sustituye esa URL. */}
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
