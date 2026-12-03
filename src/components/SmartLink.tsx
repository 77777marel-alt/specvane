'use client'
import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import type { ComponentProps } from 'react'

/**
 * Ссылка без автоматической предзагрузки при появлении на экране (иначе каждая карточка в списке
 * заставляет сервер собирать целую страницу и клики пользователя ждут в очереди).
 * Предзагрузка — только по намерению: наведение мышью, касание пальцем, фокус с клавиатуры.
 */
export default function Link({ prefetch, onMouseEnter, onTouchStart, onFocus, ...props }: ComponentProps<typeof NextLink>) {
  const router = useRouter()
  const href = typeof props.href === 'string' ? props.href : props.href.pathname ?? ''
  const warm = () => { if (href && prefetch !== false) router.prefetch(href) }
  return (
    <NextLink
      {...props}
      prefetch={false}
      onMouseEnter={(e) => { warm(); onMouseEnter?.(e) }}
      onTouchStart={(e) => { warm(); onTouchStart?.(e) }}
      onFocus={(e) => { warm(); onFocus?.(e) }}
    />
  )
}
