import { describe, it, expect } from 'vitest'
import { cn } from '../utils'

describe('cn (class name helper)', () => {
  it('joins conditional class names', () => {
    expect(cn('a', true && 'b', false && 'c')).toBe('a b')
  })

  it('merges conflicting Tailwind utilities, last one wins', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
    expect(cn('text-sm text-slate-100', 'text-lg')).toBe('text-slate-100 text-lg')
  })

  it('handles undefined, null and empty inputs', () => {
    expect(cn()).toBe('')
    expect(cn(undefined, null, '', 'x')).toBe('x')
  })
})
