"use client"

import {
  ArrowLeft,
  Package,
  Warehouse,
  Plane,
  Shield,
  Building2,
  CheckCircle2,
  Clock,
  Truck,
} from "lucide-react"
import { useEffect, useState } from "react"
import { packageService, type ShipmentPackage, type PackageStatus } from "@/lib/packageService"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface TrackingTimelineProps {
  trackingId: string
  onBack: () => void
}

const canonicalSteps: { key: PackageStatus; title: string; description: string }[] = [
  { key: 'registered', title: 'Registrado', description: 'Paquete registrado en el sistema' },
  { key: 'in_transit', title: 'En Tránsito', description: 'Paquete en tránsito hacia depósito' },
  { key: 'bodega_miami', title: 'En Bodega Miami', description: 'Paquete recibido en bodega de Miami' },
  { key: 'paid', title: 'Pagado', description: 'Pago registrado para el envío' },
  { key: 'enviado', title: 'Enviado a destino', description: 'Paquete enviado hacia destino final' },
  { key: 'entregado', title: 'Entregado', description: 'Paquete entregado al destinatario' },
]

export function TrackingTimeline({ trackingId, onBack }: TrackingTimelineProps) {
  const [pkg, setPkg] = useState<ShipmentPackage | null>(null)

  useEffect(() => {
    const existing = packageService.getById(trackingId)
    setPkg(existing)

    const unsub = packageService.subscribe((payload) => {
      if (payload.id === trackingId) {
        const updated = packageService.getById(trackingId)
        setPkg(updated)
      }
    })

    return () => unsub()
  }, [trackingId])

  const currentIndex = pkg
    ? canonicalSteps.findIndex((s) => s.key === pkg.status)
    : 0

  const timelineSteps = canonicalSteps.map((s, idx) => ({
    id: idx + 1,
    title: s.title,
    description: s.description,
    icon: idx === 2 ? Warehouse : idx === 1 ? Plane : idx === 5 ? CheckCircle2 : Package,
    date: pkg ? 'Pendiente' : 'Pendiente',
    time: '',
    status: idx < currentIndex ? 'completed' : idx === currentIndex ? 'current' : 'pending',
    location: idx === 2 ? 'Miami, FL' : idx === 1 ? 'En tránsito' : '—',
  }))

  const packageDetails = {
    description: pkg?.description ?? 'Sin información',
    weight: pkg?.weight ?? 'N/A',
    dimensions: 'N/D',
    declaredValue: 'N/D',
    estimatedDelivery: 'Pendiente',
    customer: 'Cliente',
    shippingMethod: 'Estándar',
  }

  const currentStepIndex = timelineSteps.findIndex((step) => step.status === 'current')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Seguimiento de Paquete</h1>
            <p className="text-muted-foreground font-mono">{trackingId}</p>
          </div>
        </div>
        <Badge
          variant="secondary"
          className="bg-accent text-accent-foreground w-fit text-sm px-4 py-1.5"
        >
          <Clock className="mr-2 h-4 w-4" />
          Estimado: {packageDetails.estimatedDelivery}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Timeline */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Progreso del Envío</CardTitle>
            <CardDescription>
              Sigue el viaje de tu paquete desde el origen hasta el destino
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              {timelineSteps.map((step, index) => {
                const isCompleted = step.status === 'completed'
                const isCurrent = step.status === 'current'
                const isPending = step.status === 'pending'
                const isLast = index === timelineSteps.length - 1

                return (
                  <div key={step.id} className="relative flex gap-4 pb-8 last:pb-0">
                    {/* Vertical Line */}
                    {!isLast && (
                      <div
                        className={`absolute left-5 top-10 h-[calc(100%-2rem)] w-0.5 ${
                          isCompleted || isCurrent ? 'bg-primary' : 'bg-border'
                        }`}
                      />
                    )}

                    {/* Icon */}
                    <div
                      className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        isCompleted
                          ? 'bg-primary text-primary-foreground'
                          : isCurrent
                          ? 'bg-accent text-accent-foreground ring-4 ring-accent/30'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      <step.icon className="h-5 w-5" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className={`font-semibold ${isPending ? 'text-muted-foreground' : ''}`}>
                          {step.title}
                        </h3>
                        {isCurrent && <Badge className="bg-accent text-accent-foreground">Actual</Badge>}
                        {isCompleted && <CheckCircle2 className="h-4 w-4 text-success" />}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                      <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {step.date} {step.time && `a las ${step.time}`}
                        </span>
                        <span className="flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {step.location}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Package Details */}
        <Card>
          <CardHeader>
            <CardTitle>Detalles del Paquete</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <DetailRow label="Descripción" value={packageDetails.description} />
              <Separator />
              <DetailRow label="Peso" value={packageDetails.weight} />
              <Separator />
              <DetailRow label="Dimensiones" value={packageDetails.dimensions} />
              <Separator />
              <DetailRow label="Valor Declarado" value={packageDetails.declaredValue} />
              <Separator />
              <DetailRow label="Cliente" value={packageDetails.customer} />
              <Separator />
              <DetailRow label="Método de Envío" value={packageDetails.shippingMethod} />
            </div>

            <div className="pt-4">
              <div className="rounded-lg bg-primary/10 p-4">
                <div className="flex items-center gap-2 text-primary">
                  <Package className="h-5 w-5" />
                  <span className="font-semibold">Progreso</span>
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Completado</span>
                    <span className="font-medium">
                      {Math.round(((currentStepIndex + 1) / timelineSteps.length) * 100)}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{
                        width: `${((currentStepIndex + 1) / timelineSteps.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  )
}
