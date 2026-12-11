const WIDTHS = ['62%', '48%', '70%', '40%']

export function SkeletonList({ label }: { label: string }) {
  return (
    <ul aria-busy="true" aria-label={label} className="rounded-xl border border-line bg-white">
      {WIDTHS.map((width, i) => (
        <li key={width} className={`flex h-13 items-center gap-3 px-4 ${i > 0 ? 'border-t border-line' : ''}`}>
          <span className="h-3 animate-pulse rounded-md bg-line" style={{ width }} />
          <span className="ml-auto h-3 w-12 animate-pulse rounded-md bg-fill" />
        </li>
      ))}
    </ul>
  )
}
