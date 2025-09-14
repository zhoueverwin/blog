import './App.css'
import Pages from "@/pages/index.jsx"
import { Toaster } from "@/components/ui/toaster"
import { AuthProvider } from "@/context/AuthContext"
import { useEffect } from "react"

function App() {
  useEffect(() => {
    // Initialize analytics after app loads
    const initAnalytics = async () => {
      try {
        const { initPostHog } = await import("@/lib/posthog")
        initPostHog()
      } catch (error) {
        console.error('Analytics initialization failed:', error)
      }
    }
    
    initAnalytics()
  }, [])

  return (
    <AuthProvider>
      <Pages />
      <Toaster />
    </AuthProvider>
  )
}

export default App 