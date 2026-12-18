import { useLayoutEffect } from 'react'

export function usePage(title, theme = 'base') {
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.title = title === 'Румянец' ? title : title + ' · Румянец'
  }, [title, theme])
}
