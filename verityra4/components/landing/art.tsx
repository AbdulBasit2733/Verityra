import Image from "next/image"

type Illustration =
  | "students"
  | "classroom"
  | `exam-${number}`
  | `step-${number}`
  | `faculty-${number}`

// Native-sized WebP exports of the approved artwork. Reserve the exact ratio
// before loading and let the browser defer illustrations below the fold.
export function Art({
  name,
  className = "",
  priority = false,
}: {
  name: Illustration
  priority?: boolean
  className?: string
}) {
  const [width, height] =
    name === "students"
      ? [884, 537]
      : name === "classroom"
        ? [688, 366]
        : name.startsWith("exam-")
          ? [143, 140]
          : name.startsWith("step-")
            ? [152, 151]
            : [330, 282]
  return (
    <Image
      src={"/images/learn-grow/" + name + ".webp"}
      alt=""
      width={width}
      height={height}
      unoptimized
      preload={priority}
      className={"learn-art block h-auto " + className}
    />
  )
}
