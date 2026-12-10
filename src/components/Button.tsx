import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'ghost' | 'danger'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: 'md' | 'lg'
  children: ReactNode
}

const VARIANTS: Record<Variant, string> = {
  primary: 'btn-primary',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
}

export function Button({ variant = 'primary', size = 'lg', className = '', children, ...rest }: Props) {
  return (
    <button
      type="button"
      className={`btn ${VARIANTS[variant]} ${size === 'md' ? 'btn-sm' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
