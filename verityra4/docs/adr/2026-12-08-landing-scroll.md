# Use clipping for homepage horizontal overflow

Status: Accepted

`overflow-x: hidden` implicitly enables vertical scrolling on the landing wrapper. Use `overflow-x: clip` to preserve horizontal clipping while allowing vertical overflow into the document. Hiding scrollbars would conceal the symptom; locking the body would prevent normal page scrolling. The change is local to the homepage and leaves portal scroll containers intact.
