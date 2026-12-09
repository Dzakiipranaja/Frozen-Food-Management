import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Button, Input, Modal, Select } from '../../components/ui'
import { ROLES } from '../../routes/menuConfig'

const ROLE_OPTIONS = [
  { value: ROLES.PEGAWAI, label: 'Pegawai' },
  { value: ROLES.PEMILIK, label: 'Pemilik' },
]

const SHIFT_OPTIONS = [
  { value: 'Pagi', label: 'Pagi' },
  { value: 'Sore', label: 'Sore' },
]

export default function AccountFormDrawer({
  open,
  onClose,
  isEditing,
  canDeactivateSelf,
  values,
  errors,
  submitError,
  isSaving,
  onFieldChange,
  onSubmit,
}) {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Akun Pengguna' : 'Tambah Akun Pegawai'}
      variant="drawer"
      footer={
        <>
          <Button variant="secondary" disabled={isSaving} onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            form="account-master-form"
            loading={isSaving}
            loadingText="Menyimpan..."
          >
            Simpan Akun
          </Button>
        </>
      }
    >
      <form id="account-master-form" noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        <Input
          label="Nama Lengkap"
          required
          placeholder="Contoh: Budi Santoso"
          value={values.name}
          onChange={(e) => onFieldChange('name', e.target.value)}
          error={errors.name}
          disabled={isSaving}
        />

        <Input
          label="Username"
          required
          placeholder="Contoh: budi.s"
          value={values.username}
          onChange={(e) => onFieldChange('username', e.target.value)}
          error={errors.username}
          disabled={isSaving}
        />

        {!isEditing && (
          <Input
            label="Kata Sandi Sementara"
            required
            type={showPassword ? 'text' : 'password'}
            placeholder="Minimal 6 karakter"
            value={values.password}
            onChange={(e) => onFieldChange('password', e.target.value)}
            error={errors.password}
            hint="Hanya untuk demo; hashing kata sandi dilakukan di backend nanti."
            disabled={isSaving}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                className="flex h-10 w-10 items-center justify-center rounded-md text-ink-muted transition hover:bg-surface-subtle"
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            }
          />
        )}

        <Select
          label="Peran"
          required
          options={ROLE_OPTIONS}
          value={values.role}
          onChange={(e) => onFieldChange('role', e.target.value)}
          disabled={isSaving || (isEditing && !canDeactivateSelf)}
        />

        {values.role === ROLES.PEGAWAI && (
          <Select
            label="Shift"
            required
            options={SHIFT_OPTIONS}
            value={values.shift}
            onChange={(e) => onFieldChange('shift', e.target.value)}
            disabled={isSaving}
          />
        )}

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-control border border-line bg-canvas px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-ink">Aktif</p>
            <p className="text-xs text-ink-muted">
              Akun nonaktif tidak dapat masuk ke aplikasi.
            </p>
          </div>
          <input
            type="checkbox"
            checked={values.active}
            onChange={(e) => onFieldChange('active', e.target.checked)}
            disabled={isSaving || (isEditing && !canDeactivateSelf)}
            className="h-5 w-5 accent-brand"
          />
        </label>

        {submitError && (
          <p role="alert" className="rounded-control bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">
            {submitError}
          </p>
        )}
      </form>
    </Modal>
  )
}
