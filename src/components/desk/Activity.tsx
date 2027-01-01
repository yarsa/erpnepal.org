import { IconPlus } from '@tabler/icons-react'
import { type FormEvent, useState } from 'react'
import { cn } from '../../lib/cn'
import { Btn, control, heading } from './ui'

/** The comments and history below a form. */
export default function Activity({ items }: { items: [string, string][] }) {
  const [comments, setComments] = useState<{ id: number; text: string }[]>([])
  const [text, setText] = useState('')
  function add(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    setComments([{ id: comments.length, text: text.trim() }, ...comments])
    setText('')
  }
  return (
    <div className="pt-6">
      <p className={heading}>Comments</p>
      <form className="mt-3 flex items-center gap-2.5" onSubmit={add}>
        <span
          aria-hidden="true"
          className="grid size-7 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-800 text-sm dark:bg-emerald-950 dark:text-emerald-300"
        >
          A
        </span>
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label="Type a reply / comment"
          placeholder="Type a reply / comment"
          className={cn(control, 'h-8 min-w-0 flex-1')}
        />
        {text.trim() && (
          <button type="submit" className="h-7 rounded-lg bg-muted px-2.5 text-fg text-sm">
            Comment
          </button>
        )}
      </form>
      <div className="mt-6 flex items-center justify-between">
        <p className={heading}>Activity</p>
        <Btn label="New Email" icon={IconPlus} />
      </div>
      <ul className="mt-3 ml-3 space-y-4 border-line border-l text-fg text-sm leading-relaxed">
        {comments.map((comment) => (
          <li key={comment.id} className="ml-5 rounded-lg border border-line px-3 py-2">
            <span className="block text-[13px] text-fg-3">You commented · just now</span>
            {comment.text}
          </li>
        ))}
        {items.map(([what, when]) => (
          <li key={what} className="relative pl-5">
            <span aria-hidden="true" className="absolute top-2.5 -left-[2.5px] size-1 rounded-full bg-fg ring-4 ring-surface" />
            {what} <span className="text-fg-3">· {when}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
