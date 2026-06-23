"use client"

/**
 * Honeypot field component - invisible to real users but filled by bots.
 * Uses multiple deception strategies:
 * 1. A visually hidden input field with an enticing name
 * 2. CSS-based hiding (not display:none which bots might detect)
 * 3. Aria-hidden and tabIndex=-1 so screen readers and keyboard users skip it
 */
export function HoneypotField({
  nameField = "website_url",
  value,
  onChange,
}: {
  nameField?: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        left: "-9999px",
        top: "-9999px",
        width: 0,
        height: 0,
        overflow: "hidden",
        opacity: 0,
        pointerEvents: "none",
      }}
    >
      <label htmlFor={nameField}>
        Leave this empty
        <input
          type="text"
          id={nameField}
          name={nameField}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </label>
    </div>
  )
}
