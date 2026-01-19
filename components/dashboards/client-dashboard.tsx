"use client"

import { useState } from "react"
import {
  Package,
  Plane,
  MapPin,
  DollarSign,
  Plus,
  Eye,
  CreditCard,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PreAlertModal } from "@/components/modals/pre-alert-modal"

interface ClientDashboardProps {
  onViewTracking: (trackingId: string) => void
}

const summaryCards = [
  {
    title: "Paquetes en Miami",
    value: "4",
    description: "Esperando consolidación",
    icon: Package,
    color: "bg-primary",
  },
  {
    title: "En Camino",
    value: "2",
    description: "En tránsito a Ecuador",
    icon: Plane,
    color: "bg-accent",
  },
  {
    title: "Listos para Retiro",
    value: "3",
    description: "En centro de distribución",
    icon: MapPin,
    color: "bg-success",
  },
  {
    title: "Deuda / Por Pagar",
    value: "$127.50",
    description: "Pago pendiente",
    icon: DollarSign,
    color: "bg-warning",
  },
]

const importPackages = [
  {
    id: "TRK-2024-001234",
    description: "Electrónicos - Amazon",
    weight: "2.5 kg",
    status: "En Miami",
    statusColor: "bg-primary",
  },
  {
    id: "TRK-2024-001235",
    description: "Ropa - Shein",
    weight: "1.2 kg",
    status: "En Tránsito",
    statusColor: "bg-accent",
  },
  {
    id: "TRK-2024-001236",
    description: "Libros - Amazon",
    weight: "3.8 kg",
    status: "Listo",
    statusColor: "bg-success",
  },
  {
    id: "TRK-2024-001237",
    description: "Suplementos - iHerb",
    weight: "0.8 kg",
    status: "Aduana",
    statusColor: "bg-warning",
  },
  {
    id: "TRK-2024-001238",
    description: "Accesorios Tech",
    weight: "1.5 kg",
    status: "Listo",
    statusColor: "bg-success",
  },
]

const nationalShipments = [
  {
    id: "NAT-2024-005678",
    description: "Documentos - Quito",
    weight: "0.3 kg",
    status: "Entregado",
    statusColor: "bg-success",
  },
  {
    id: "NAT-2024-005679",
    description: "Paquete - Guayaquil",
    weight: "2.1 kg",
    status: "En Tránsito",
    statusColor: "bg-accent",
  },
  {
    id: "NAT-2024-005680",
    description: "Frágil - Cuenca",
    weight: "4.5 kg",
    status: "Procesando",
    statusColor: "bg-primary",
  },
]

export function ClientDashboard({ onViewTracking }: ClientDashboardProps) {
  const [isPreAlertOpen, setIsPreAlertOpen] = useState(false)

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.title} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.color}`}
              >
                <card.icon className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pre-Alert Button */}
      <div className="flex justify-end">
        <Button onClick={() => setIsPreAlertOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Pre-alertar Paquete
        </Button>
      </div>

      {/* Tabs for Imports vs National */}
      <Tabs defaultValue="imports" className="space-y-4">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="imports">Mis Importaciones</TabsTrigger>
          <TabsTrigger value="national">Mis Envíos Nacionales</TabsTrigger>
        </TabsList>

        <TabsContent value="imports">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Importaciones Internacionales</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número de Guía</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead>Peso</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {importPackages.map((pkg) => (
                    <TableRow key={pkg.id}>
                      <TableCell className="font-mono text-sm">
                        {pkg.id}
                      </TableCell>
                      <TableCell>{pkg.description}</TableCell>
                      <TableCell>{pkg.weight}</TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={`${pkg.statusColor} text-white`}
                        >
                          {pkg.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onViewTracking(pkg.id)}
                          >
                            <Eye className="mr-1 h-3 w-3" />
                            Rastrear
                          </Button>
                          {pkg.status === "Listo" && (
                            <Button size="sm" className="bg-success hover:bg-success/90">
                              <CreditCard className="mr-1 h-3 w-3" />
                              Pagar
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="national">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Envíos Nacionales</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número de Guía</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead>Peso</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {nationalShipments.map((pkg) => (
                    <TableRow key={pkg.id}>
                      <TableCell className="font-mono text-sm">
                        {pkg.id}
                      </TableCell>
                      <TableCell>{pkg.description}</TableCell>
                      <TableCell>{pkg.weight}</TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={`${pkg.statusColor} text-white`}
                        >
                          {pkg.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onViewTracking(pkg.id)}
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          Rastrear
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Pre-Alert Modal */}
      <PreAlertModal open={isPreAlertOpen} onOpenChange={setIsPreAlertOpen} />
    </div>
  )
}
