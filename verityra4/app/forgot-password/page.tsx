import { AuthScreen, type AuthQuery } from "@/components/auth/auth-screen"
export default function Page({ searchParams }: { searchParams: AuthQuery }) {
  return <AuthScreen mode="forgot-password" searchParams={searchParams} />
}
