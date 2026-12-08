import { CheckCircle2, Info, ShieldCheck, UserPlus, Users, XCircle } from 'lucide-react'
import { Badge, Button, Card, Modal } from '../../components/ui'
import { ROLES } from '../../routes/menuConfig'
import { formatJam, formatTanggalPendek } from '../../utils/format'
import AccountFormDrawer from './AccountFormDrawer'
import { useKelolaAkun } from './useKelolaAkun'

function formatLastLogin(iso) {
  if (!iso) return 'Belum pernah masuk'
  return `${formatTanggalPendek(iso)} ${formatJam(iso)}`
}

function formatShiftCell(account) {
  if (account.role === ROLES.PEMILIK) return '—'
  return account.shift === 'Shift Sore' ? 'Sore' : 'Pagi'
}

export default function KelolaAkunPage() {
  const ka = useKelolaAkun()
  const activeAccounts = ka.accounts.filter((a) => a.active !== false).length
  const staffCount = ka.accounts.filter((a) => a.role === ROLES.PEGAWAI).length

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold leading-7 text-ink">Daftar Akun Pengguna</h2>
          <p className="mt-0.5 text-sm text-ink-muted">
            Atur akses pegawai shift pagi dan shift sore toko Sindoe 135.
          </p>
        </div>
        <Button leftIcon={UserPlus} onClick={ka.openCreateDrawer}>
          Tambah Akun Pegawai
        </Button>
      </div>

      {/* Mini KPI Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <Card padding="p-4" className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-ink-muted">Total Akun</p>
            <p className="mt-1 text-xl font-bold text-ink sm:text-2xl">{ka.accounts.length}</p>
          </div>
          <span className="hidden h-10 w-10 items-center justify-center rounded-control bg-brand-soft text-brand sm:flex">
            <Users size={18} aria-hidden="true" />
          </span>
        </Card>
        <Card padding="p-4" className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-ink-muted">Akun Aktif</p>
            <p className="mt-1 text-xl font-bold text-success sm:text-2xl">{activeAccounts}</p>
          </div>
          <span className="hidden h-10 w-10 items-center justify-center rounded-control bg-success-soft text-success sm:flex">
            <CheckCircle2 size={18} aria-hidden="true" />
          </span>
        </Card>
        <Card padding="p-4" className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-ink-muted">Akun Pegawai</p>
            <p className="mt-1 text-xl font-bold text-info sm:text-2xl">{staffCount}</p>
          </div>
          <span className="hidden h-10 w-10 items-center justify-center rounded-control bg-info-soft text-info sm:flex">
            <ShieldCheck size={18} aria-hidden="true" />
          </span>
        </Card>
      </div>

      <Card padding="p-4 sm:p-6">
        {/* Tabel Desktop */}
        <div className="hidden overflow-x-auto rounded-control border border-line lg:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-canvas">
              <tr className="border-b border-line text-xs font-semibold text-ink-muted">
                <th scope="col" className="px-4 py-3">Nama</th>
                <th scope="col" className="px-4 py-3">Username</th>
                <th scope="col" className="px-4 py-3">Peran</th>
                <th scope="col" className="px-4 py-3">Shift</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3">Terakhir Masuk</th>
                <th scope="col" className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ka.accounts.map((account) => {
                const isActive = account.active !== false
                const isOwner = account.role === ROLES.PEMILIK
                const allowDeactivate = ka.canDeactivate(account)
                return (
                  <tr key={account.id} className="transition hover:bg-canvas/60">
                    <td className="px-4 py-3.5 font-semibold text-ink">
                      {account.name}
                      {account.id === ka.currentUser?.id && (
                        <span className="ml-2 text-xs font-medium text-ink-muted">(Anda)</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-ink-muted">{account.username}</td>
                    <td className="px-4 py-3.5">
                      <Badge
                        tone={isOwner ? 'danger' : 'neutral'}
                        className={isOwner ? 'bg-brand-soft text-brand' : ''}
                      >
                        {account.roleLabel}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-ink-secondary">{formatShiftCell(account)}</td>
                    <td className="px-4 py-3.5">
                      <Badge
                        tone={isActive ? 'success' : 'neutral'}
                        icon={isActive ? CheckCircle2 : XCircle}
                      >
                        {isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-ink-muted">
                      {formatLastLogin(account.lastLoginAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => ka.openEditDrawer(account)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => ka.requestResetPassword(account)}
                        >
                          Reset Kata Sandi
                        </Button>
                        {isActive ? (
                          allowDeactivate && (
                            <Button
                              variant="secondary"
                              size="sm"
                              className="border-danger/50 text-danger hover:bg-danger-soft"
                              onClick={() => ka.requestToggleActive(account)}
                            >
                              Nonaktifkan
                            </Button>
                          )
                        ) : (
                          <Button
                            variant="soft"
                            size="sm"
                            onClick={() => ka.requestToggleActive(account)}
                          >
                            Aktifkan
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Kartu Mobile */}
        <div className="flex flex-col gap-3 lg:hidden">
          {ka.accounts.map((account) => {
            const isActive = account.active !== false
            const isOwner = account.role === ROLES.PEMILIK
            const allowDeactivate = ka.canDeactivate(account)
            return (
              <div
                key={account.id}
                className="flex flex-col gap-3 rounded-control border border-line bg-canvas p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">
                      {account.name}
                      {account.id === ka.currentUser?.id && (
                        <span className="ml-1.5 text-xs font-medium text-ink-muted">(Anda)</span>
                      )}
                    </p>
                    <p className="text-xs text-ink-muted">@{account.username}</p>
                  </div>
                  <Badge
                    tone={isActive ? 'success' : 'neutral'}
                    icon={isActive ? CheckCircle2 : XCircle}
                  >
                    {isActive ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <Badge
                    tone={isOwner ? 'danger' : 'neutral'}
                    className={isOwner ? 'bg-brand-soft text-brand' : ''}
                  >
                    {account.roleLabel}
                  </Badge>
                  <span>Shift: {formatShiftCell(account)}</span>
                  <span>• {formatLastLogin(account.lastLoginAt)}</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => ka.openEditDrawer(account)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => ka.requestResetPassword(account)}
                  >
                    Reset Sandi
                  </Button>
                  {isActive ? (
                    allowDeactivate && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="border-danger/50 text-danger hover:bg-danger-soft"
                        onClick={() => ka.requestToggleActive(account)}
                      >
                        Nonaktifkan
                      </Button>
                    )
                  ) : (
                    <Button
                      variant="soft"
                      size="sm"
                      onClick={() => ka.requestToggleActive(account)}
                    >
                      Aktifkan
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <div className="flex items-start gap-2.5 rounded-control bg-info-soft px-4 py-3 text-sm font-medium text-info">
        <Info size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
        <p>Pegawai hanya bisa membuka Kasir, Barang Masuk, dan Panduan.</p>
      </div>

      <AccountFormDrawer
        open={ka.drawerOpen}
        onClose={ka.closeDrawer}
        isEditing={Boolean(ka.editingAccount)}
        canDeactivateSelf={ka.editingAccount ? ka.canDeactivate(ka.editingAccount) : true}
        values={ka.formValues}
        errors={ka.formErrors}
        submitError={ka.submitError}
        isSaving={ka.isSaving}
        onFieldChange={ka.setField}
        onSubmit={ka.handleSave}
      />

      <Modal
        open={Boolean(ka.resetTarget)}
        onClose={ka.closeResetModal}
        title={`Reset kata sandi ${ka.resetTarget?.name ?? ''}?`}
        footer={
          <>
            <Button variant="secondary" disabled={ka.isResetting} onClick={ka.closeResetModal}>
              Batal
            </Button>
            <Button
              variant="danger"
              loading={ka.isResetting}
              loadingText="Mereset..."
              onClick={ka.confirmResetPassword}
            >
              Reset
            </Button>
          </>
        }
      >
        <p className="text-sm leading-6 text-ink-secondary">
          Kata sandi sementara baru akan dibuat untuk akun ini. Pegawai dapat masuk menggunakan
          kata sandi sementara tersebut.
        </p>
      </Modal>

      <Modal
        open={Boolean(ka.toggleTarget)}
        onClose={ka.closeToggleModal}
        title={
          ka.toggleTarget?.nextActive
            ? `Aktifkan akun ${ka.toggleTarget?.account.name}?`
            : `Nonaktifkan akun ${ka.toggleTarget?.account.name}?`
        }
        footer={
          <>
            <Button variant="secondary" disabled={ka.isToggling} onClick={ka.closeToggleModal}>
              Batal
            </Button>
            <Button
              variant={ka.toggleTarget?.nextActive ? 'primary' : 'danger'}
              loading={ka.isToggling}
              loadingText="Memproses..."
              onClick={ka.confirmToggleActive}
            >
              {ka.toggleTarget?.nextActive ? 'Aktifkan' : 'Nonaktifkan'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-6 text-ink-secondary">
          {ka.toggleTarget?.nextActive
            ? 'Akun ini akan dapat masuk kembali menggunakan username yang terdaftar.'
            : 'Akun tidak akan bisa masuk ke aplikasi sampai diaktifkan kembali oleh Pemilik.'}
        </p>
      </Modal>
    </div>
  )
}
