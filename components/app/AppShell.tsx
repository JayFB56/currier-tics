"use client"

import { useState } from "react"
import { packageService } from '@/lib/packageService'
import { LandingPage } from "@/components/landing-page"
import { AppSidebar } from "@/components/app-sidebar"
import { ClientDashboard } from "@/components/dashboards/client-dashboard"
import { OperatorDashboard } from "@/components/dashboards/operator-dashboard"
import { TrackingTimeline } from "@/components/dashboards/tracking-timeline"
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"

export type UserRole = "client" | "operator" | "tracking"

export function AppShell() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentRole, setCurrentRole] = useState<UserRole>("client")
  const [selectedTrackingId, setSelectedTrackingId] = useState<string | null>(null)

  const roleLabels: Record<UserRole, string> = {
    client: "Panel del Cliente",
    operator: "Operador / Bodega",
    tracking: "Seguimiento de Envío",
  }

  if (!isLoggedIn) {
    return (
      <LandingPage
        onLogin={() => setIsLoggedIn(true)}
        onTrack={(id) => {
          // If package exists, open tracking view even if not logged in
          const found = packageService.getById(id)
          if (found) {
            setSelectedTrackingId(id)
            setCurrentRole('tracking')
          } else {
            // simple feedback for now
            // eslint-disable-next-line no-alert
            alert(`Guía no encontrada: ${id}`)
          }
        }}
      />
    )
  }

  return (
    <SidebarProvider>
      <AppSidebar
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        onLogout={() => {
          setIsLoggedIn(false)
          setCurrentRole("client")
        }}
      />

      <SidebarInset>
        <header className="flex h-16 items-center gap-2 border-b bg-card px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage className="font-medium">
                  {roleLabels[currentRole]}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <main className="flex-1 overflow-auto p-4 md:p-6">
          {currentRole === "client" && (
            <ClientDashboard
              onViewTracking={(id) => {
                setSelectedTrackingId(id)
                setCurrentRole("tracking")
              }}
            />
          )}

          {currentRole === "operator" && <OperatorDashboard />}

          {currentRole === "tracking" && (
            <TrackingTimeline
              trackingId={selectedTrackingId ?? "TRK-2024-001234"}
              onBack={() => setCurrentRole("client")}
            />
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
