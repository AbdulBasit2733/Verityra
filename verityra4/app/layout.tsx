import { Poppins, Plus_Jakarta_Sans, DM_Sans } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/components/auth-provider"
import { ConfirmDialogProvider } from "@/components/providers/confirm-dialog-provider"
import { ErrorDialogProvider } from "@/components/providers/error-dialog-provider"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"
import { SiteChrome } from "@/components/common/site-chrome"
import { BRAND_CONFIG } from "@/lib/brand"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
})
const dm = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
  display: "swap",
})
const poppins = Poppins({
  preload: false,
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
})

export const metadata = {
  title: BRAND_CONFIG.title,
  description: BRAND_CONFIG.description,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn(
        "antialiased",
        poppins.variable,
        jakarta.variable,
        dm.variable
      )}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-background font-sans text-foreground"
      >
        <AuthProvider>
          <ConfirmDialogProvider>
            <ErrorDialogProvider>
              <SiteChrome>{children}</SiteChrome>
              <Toaster />
            </ErrorDialogProvider>
          </ConfirmDialogProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
