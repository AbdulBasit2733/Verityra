import { Art } from "./art"
export function PreparationSection() {
  return (
    <section id="how-it-works" className="wrap learn-band text-center">
      <h2>From practice to progress.</h2>
      <ol
        data-reveal=""
        className="steps learn-gap grid grid-cols-2 gap-y-8 lg:grid-cols-4"
      >
        {[
          "Choose your exam.",
          "Select a test series.",
          "Attempt the mock paper.",
          "Review your performance.",
        ].map((label, i) => (
          <li key={label}>
            <Art
              className="mx-auto w-[48%] max-w-38"
              box={[[166, 516, 866, 1216][i], 2107, 152, 151]}
            />
            <div className="mt-4 mb-2 font-bold text-primary">0{i + 1}</div>
            <h3>{label}</h3>
          </li>
        ))}
      </ol>
    </section>
  )
}
