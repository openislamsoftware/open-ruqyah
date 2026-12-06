export function SuggestLink({ page, label }: { page: string; label?: string }) {
  return (
    <a class="suggest" href={`#/contribute?page=${encodeURIComponent(page)}`}>
      ✎ {label ?? 'Suggest a correction or addition for this page'}
    </a>
  )
}
