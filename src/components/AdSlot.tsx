import { useEffect } from 'react'

interface AdSlotProps {
  slot: string
  format?: string
}

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

export function AdSlot({ slot, format = 'auto' }: AdSlotProps) {
  useEffect(() => {
    try {
      window.adsbygoogle = window.adsbygoogle ?? []
      window.adsbygoogle.push({})
    } catch {
      // Ad blockers or missing script can safely no-op here.
    }
  }, [])

  return (
    <section className="ad-shell" aria-label="Advertisement">
      <p className="ad-label">Advertisement</p>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-xxxxxxxxxxxxxxxx"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </section>
  )
}
