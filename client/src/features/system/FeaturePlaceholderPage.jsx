import { Badge, Card } from '../../components/ui'

export default function FeaturePlaceholderPage({ item }) {
  const Icon = item.icon

  return (
    <Card padding="p-6 sm:p-8" className="flex flex-col items-start gap-4">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-control bg-brand-soft text-brand">
          <Icon size={24} aria-hidden="true" />
        </span>
        <div>
          <Badge tone="info">Tahap Fitur Berikutnya</Badge>
          <h2 className="mt-1 text-xl font-semibold text-ink">{item.label}</h2>
        </div>
      </div>
      <p className="max-w-xl text-sm leading-6 text-ink-muted">{item.description}</p>
    </Card>
  )
}
