interface Props {
  pendingCount: number
}

export function SyncBadge({ pendingCount }: Props) {
  if (pendingCount === 0) {
    return (
      <div className="flex items-center gap-1 text-[11px] text-gray-400">
        <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
        <span>synced</span>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-1 text-[11px] text-gray-400">
      <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
      <span>{pendingCount} pending</span>
    </div>
  )
}
