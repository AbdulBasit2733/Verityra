import { getImageProps } from "next/image"
import type { CSSProperties } from "react"
function imageUrl(width: number) {
  return getImageProps({
    src: "/images/learn-grow.png",
    alt: "",
    width,
    height: Math.round((width * 7167) / 1536),
  }).props.src
}
export const artUrl = imageUrl(768)
export const phoneArtUrl = imageUrl(375)
// Native bounds of the supplied artwork. Only illustrations and photos appear in these windows.
export type Bounds = readonly [number, number, number, number]
export function Art({
  box: [x, y, w, h],
  className = "",
}: {
  box: Bounds
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={"learn-art block " + className}
      style={
        {
          aspectRatio: w + "/" + h,
          "--art-wide": "url(" + artUrl + ")",
          "--art-phone": "url(" + phoneArtUrl + ")",
          backgroundSize: (1536 / w) * 100 + "% " + (7167 / h) * 100 + "%",
          backgroundPosition:
            (x / (1536 - w)) * 100 + "% " + (y / (7167 - h)) * 100 + "%",
        } as CSSProperties
      }
    />
  )
}
export function Students() {
  return <Art box={[640, 104, 884, 537]} className="lg-students w-full" />
}
