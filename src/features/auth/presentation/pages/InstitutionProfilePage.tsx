import {
  ProfileAccountActions,
} from '@/features/auth/presentation/components/profile/ProfileAccountActions'
import {
  InstitutionProfileIdentity,
} from '@/features/auth/presentation/components/profile/InstitutionProfileIdentity'
import {
  InstitutionActivitySummary,
} from '@/features/auth/presentation/components/profile/InstitutionActivitySummary'
import { useInstitutionProfile } from '@/features/auth/presentation/hooks/useInstitutionProfile'
import {
  AccountDeletionDialog,
} from '@/features/auth/presentation/components/AccountDeletionDialog'
import {
  EditInstitutionProfileDialog,
} from '@/features/auth/presentation/components/EditInstitutionProfileDialog'
import { PageHeading } from '@/shared/ui/PageHeading'

/**
 * Vista de Perfil de la Institución (/institution/profile).
 * Mantiene el nombre del colegio como solo lectura (no editable).
 */
export default function InstitutionProfilePage() {
  const {
    user,
    handleSaveProfile,
    copiedCode,
    statusNotice,
    showEditDialog,
    setShowEditDialog,
    showDeletionDialog,
    setShowDeletionDialog,
    deletionRequested,
    handleConfirmDeletion,
    userEmail,
    institutionName,
    isSchoolActive,
    resolvedCode,
    schoolTeachers,
    schoolClasses,
    activeStudentsCount,
    handleCopyCode,
    handleLogout,
  } = useInstitutionProfile()

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeading label="TU CUENTA · INSTITUCIÓN" title="Mi perfil">
        Consulta la información registrada de tu colegio, tu código institucional y el resumen de tu
        equipo docente.
      </PageHeading>

      {/* BLOQUE 1: Identidad institucional */}
      <InstitutionProfileIdentity
        user={user}
        copiedCode={copiedCode}
        setShowEditDialog={setShowEditDialog}
        userEmail={userEmail}
        institutionName={institutionName}
        isSchoolActive={isSchoolActive}
        resolvedCode={resolvedCode}
        handleCopyCode={handleCopyCode}
      />

      {/* BLOQUE 2: Resumen institucional ligero */}
      <InstitutionActivitySummary
        schoolTeachers={schoolTeachers}
        schoolClasses={schoolClasses}
        activeStudentsCount={activeStudentsCount}
      />

      {/* BLOQUE 3: Acciones de cuenta */}
      <ProfileAccountActions
        headingId="institution-account-heading"
        userEmail={userEmail}
        deletionRequested={deletionRequested}
        onLogout={handleLogout}
        onRequestDeletion={() => setShowDeletionDialog(true)}
        description="Puedes solicitar el cierre de la cuenta institucional y la gestión de sus datos."
      />

      {statusNotice ? (
        <div role="status" className="text-sm font-bold text-kin">
          {statusNotice}
        </div>
      ) : null}

      {/* Ventanas modales */}
      {showEditDialog ? (
        <EditInstitutionProfileDialog
          institutionName={institutionName}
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
