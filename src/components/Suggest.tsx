import { Pencil } from './Icons'

export function SuggestLink({ page, label }: { page: string; label?: string }) {
  return (
    <a class="suggest" href={`#/contribute?page=${encodeURIComponent(page)}`}>
      <Pencil size={15} /> {label ?? 'Suggest a correction or addition for this page'}
    </a>
  )
}
