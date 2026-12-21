import {
  ProfileAccountActions,
} from '@/features/auth/presentation/components/profile/ProfileAccountActions'
import {
  TeacherProfileIdentity,
} from '@/features/auth/presentation/components/profile/TeacherProfileIdentity'
import {
  TeacherActivitySummary,
} from '@/features/auth/presentation/components/profile/TeacherActivitySummary'
import { useTeacherProfile } from '@/features/auth/presentation/hooks/useTeacherProfile'
import {
  AccountDeletionDialog,
} from '@/features/auth/presentation/components/AccountDeletionDialog'
import { EditProfileDialog } from '@/features/auth/presentation/components/EditProfileDialog'
import { PageHeading } from '@/shared/ui/PageHeading'

/**
 * Vista de Perfil del Profesor (/teacher/profile).
 * Organizada en 3 bloques verticales consistentes con el perfil de estudiante:
 * 1. Identidad, código de profesor y vinculación institucional
 * 2. Resumen docente ligero (salas, estudiantes y progreso promedio)
 * 3. Acciones de cuenta (eliminación en modal y cerrar sesión solo en móvil/tablet)
 */
export default function TeacherProfilePage() {
  const {
    user,
    handleSaveProfile,
    copiedCode,
    statusNotice,
    confirmUnlink,
    setConfirmUnlink,
    showEditDialog,
    setShowEditDialog,
    showDeletionDialog,
    setShowDeletionDialog,
    deletionRequested,
    handleConfirmDeletion,
    teacherCode,
    displayName,
    userEmail,
    linkedSchool,
    activeCourses,
    teachingStudents,
    averageProgress,
    isLinked,
    handleCopyCode,
    handleConfirmUnlink,
    handleLogout,
  } = useTeacherProfile()

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeading label="TU CUENTA · PROFESOR" title="Mi perfil">
        Consulta tu código de vinculación institucional, tus salas activas y las acciones de tu
        cuenta.
      </PageHeading>

      {/* BLOQUE 1: Identidad y vinculación institucional */}
      <TeacherProfileIdentity
        user={user}
        copiedCode={copiedCode}
        confirmUnlink={confirmUnlink}
        setConfirmUnlink={setConfirmUnlink}
        setShowEditDialog={setShowEditDialog}
        teacherCode={teacherCode}
        displayName={displayName}
        userEmail={userEmail}
        linkedSchool={linkedSchool}
        isLinked={isLinked}
        handleCopyCode={handleCopyCode}
        handleConfirmUnlink={handleConfirmUnlink}
      />

      {/* BLOQUE 2: Resumen docente ligero */}
      <TeacherActivitySummary
        activeCourses={activeCourses}
        teachingStudents={teachingStudents}
        averageProgress={averageProgress}
      />

      {/* BLOQUE 3: Acciones de cuenta */}
      <ProfileAccountActions
        headingId="teacher-account-heading"
        userEmail={userEmail}
        deletionRequested={deletionRequested}
        onLogout={handleLogout}
        onRequestDeletion={() => setShowDeletionDialog(true)}
      />

      {statusNotice ? (
        <div role="status" className="text-sm font-bold text-kin">
          {statusNotice}
        </div>
      ) : null}

      {/* Ventanas modales */}
      {showEditDialog ? (
        <EditProfileDialog
          currentName={displayName}
          currentAvatarUrl={user?.avatarUrl}
          onSave={handleSaveProfile}
          onClose={() => setShowEditDialog(false)}
        />
      ) : null}

      {showDeletionDialog ? (
        <AccountDeletionDialog
          userEmail={userEmail}
          onConfirm={handleConfirmDeletion}
          onClose={() => setShowDeletionDialog(false)}
        />
      ) : null}
    </div>
  )
}
