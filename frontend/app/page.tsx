import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { DashboardOverview } from "@/components/dashboard-overview"
import { HealthLogsList } from "@/components/health-logs-list"
import { AIRecommendations } from "@/components/ai-recommendations"
import { CommunityPosts } from "@/components/community-posts"
import { Footer } from "@/components/footer"

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <div className="container mx-auto px-4 py-8 space-y-8">
          <DashboardOverview />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <HealthLogsList />
            <AIRecommendations />
          </div>
          
          <CommunityPosts />
        </div>
      </main>
      <Footer />
    </div>
  )
}
