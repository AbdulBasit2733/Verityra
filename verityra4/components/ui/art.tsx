export function Art({ n }: { n: number }) {
  return (
    <i
      aria-hidden="true"
      data-art={n}
      style={{
        backgroundPosition:
          ((n % 4) * 100) / 3 + "% " + (Math.floor(n / 4) * 100) / 3 + "%",
      }}
    />
  )
}
