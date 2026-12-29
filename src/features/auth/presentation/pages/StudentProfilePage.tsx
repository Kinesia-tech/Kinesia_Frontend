import {
  ProfileAccountActions,
} from '@/features/auth/presentation/components/profile/ProfileAccountActions'
import {
  StudentProfileIdentity,
} from '@/features/auth/presentation/components/profile/StudentProfileIdentity'
import {
  StudentProgressSummary,
} from '@/features/auth/presentation/components/profile/StudentProgressSummary'
import { useStudentProfile } from '@/features/auth/presentation/hooks/useStudentProfile'
import {
  AccountDeletionDialog,
} from '@/features/auth/presentation/components/AccountDeletionDialog'
import { EditProfileDialog } from '@/features/auth/presentation/components/EditProfileDialog'
import { PageHeading } from '@/shared/ui/PageHeading'

/**
 * Vista de Perfil del Estudiante / Independiente (/student/profile).
 * Organizada en 3 bloques verticales limpios:
 * 1. Identidad y vinculación (con modal de Editar perfil)
 * 2. Resumen de progreso ligero
 * 3. Acciones de cuenta (eliminación de cuenta/datos y cerrar sesión solo en móvil/tablet)
 */
export default function StudentProfilePage() {
  // El hook devuelve un objeto; esta desestructuración toma sus datos y acciones por nombre.
  // La página decide cómo componer las secciones, mientras el hook resuelve cálculos y actualizaciones.
  const {
    user,
    handleSaveProfile,
    overallPercentage,
    copiedCode,
    statusNotice,
    confirmLeaveCode,
    setConfirmLeaveCode,
    showEditDialog,
    setShowEditDialog,
    showDeletionDialog,
    setShowDeletionDialog,
    deletionRequested,
    handleConfirmDeletion,
    displayName,
    userEmail,
    userCode,
    enrolledClasses,
    isLinked,
    primaryInstitution,
    levelProgress,
    quickMetrics,
    handleCopyCode,
    handleConfirmLeaveClass,
    handleLogout,
  } = useStudentProfile()

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeading label="TU CUENTA" title="Mi perfil">
        Consulta tu código de vinculación, tus clases y tu avance general en KINESIA.
      </PageHeading>

      {/* BLOQUE 1: Identidad y vinculación */}
      {/* Las props entregan datos a la sección y callbacks para comunicar las acciones del usuario. */}
      <StudentProfileIdentity
        user={user}
        copiedCode={copiedCode}
        confirmLeaveCode={confirmLeaveCode}
        setConfirmLeaveCode={setConfirmLeaveCode}
        setShowEditDialog={setShowEditDialog}
        displayName={displayName}
        userEmail={userEmail}
        userCode={userCode}
        enrolledClasses={enrolledClasses}
        isLinked={isLinked}
        primaryInstitution={primaryInstitution}
        handleCopyCode={handleCopyCode}
        handleConfirmLeaveClass={handleConfirmLeaveClass}
      />

      {/* BLOQUE 2: Resumen de progreso (ligero) */}
      <StudentProgressSummary
        overallPercentage={overallPercentage}
        levelProgress={levelProgress}
        quickMetrics={quickMetrics}
      />

      {/* BLOQUE 3: Acciones de cuenta */}
      <ProfileAccountActions
        headingId="profile-account-heading"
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
