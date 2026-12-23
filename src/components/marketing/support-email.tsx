// Public address only. The support form's recipients can include private admin addresses.
const address = "support@getpersonalbrand.com"

export function SupportEmail() {
  return (
    <a href={`mailto:${address}`} className="break-all underline underline-offset-4 hover:decoration-2">
      {address}
    </a>
  )
}
