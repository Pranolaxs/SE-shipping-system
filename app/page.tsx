import { Layout } from "./components/layout"
import { Dashboard } from "@/pages/Dashboard"
import { ProtectedRoute } from "./components/protected-route"

export default function HomePage() {
  return (
    <ProtectedRoute>
      <Layout>
        <Dashboard />
      </Layout>
    </ProtectedRoute>
  )
}