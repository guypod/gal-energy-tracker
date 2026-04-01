import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  open: boolean
  onSave: (notes: string) => void
  onSkip: () => void
}

export function NotesSheet({ open, onSave, onSkip }: Props) {
  const [text, setText] = useState('')
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (open) {
      setText('')
      setTimeout(() => ref.current?.focus(), 300)
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Dim overlay */}
          <motion.div
            className="fixed inset-0 bg-black/20 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onTap={onSkip}
          />

          {/* Sheet */}
          <motion.div
            className="fixed left-0 right-0 bottom-0 z-50 bg-white rounded-t-3xl px-5 pb-10 pt-0 shadow-2xl"
            style={{ maxWidth: 480, margin: '0 auto' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 80) onSkip()
            }}
          >
            {/* Handle */}
            <div className="w-9 h-1 bg-gray-200 rounded-full mx-auto mt-2.5 mb-4" />

            <h2 className="text-lg font-medium text-gray-900 mb-3">Anything on your mind?</h2>

            <textarea
              ref={ref}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Optional notes…"
              rows={4}
              className="w-full bg-gray-50 rounded-xl px-3.5 py-3 text-sm text-gray-700 placeholder-gray-300 resize-none outline-none mb-4"
            />

            <div className="flex items-center justify-between">
              <button onClick={onSkip} className="text-sm text-gray-400 py-2">
                Skip
              </button>
              <button
                onClick={() => onSave(text)}
                className="text-sm font-semibold text-white px-6 py-2.5 rounded-xl transition-opacity active:opacity-70"
                style={{ backgroundColor: '#A3C4BC' }}
              >
                Save
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
