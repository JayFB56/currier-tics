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
import { PaymentButton } from "@/components/payment/PaymentButton"
import { bankDataManager } from "@/data/mockBankData"
import { useEffect } from "react"
import { packageService, type ShipmentPackage } from "@/lib/packageService"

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

// We'll source packages from packageService to keep operator/client in sync
// Client will split into import vs national by prefix
const splitPackages = (all: ShipmentPackage[]) => {
  const imports = all.filter((p) => p.id.startsWith('TRK'))
  const nationals = all.filter((p) => p.id.startsWith('NAT'))
  return { imports, nationals }
}

export function ClientDashboard({ onViewTracking }: ClientDashboardProps) {
  const [isPreAlertOpen, setIsPreAlertOpen] = useState(false)
  const [importPackages, setImportPackages] = useState<ShipmentPackage[]>([])
  const [nationalShipments, setNationalShipments] = useState<ShipmentPackage[]>([])

  useEffect(() => {
    const all = packageService.getAll()
    const { imports, nationals } = splitPackages(all)
    setImportPackages(imports)
    setNationalShipments(nationals)

    const unsub = packageService.subscribe(() => {
      const updated = packageService.getAll()
      const { imports: i2, nationals: n2 } = splitPackages(updated)
      setImportPackages(i2)
      setNationalShipments(n2)
    })

    return () => unsub()
  }, [])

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
                  <div className="flex items-center justify-between w-full">
                    <CardTitle className="text-lg">Importaciones Internacionales</CardTitle>
                    {/* Pagar Todo para importaciones */}
                    <PaymentButton
                      amount={importPackages
                        .filter((p) => p.status === 'bodega_miami')
                        .reduce((sum, p) => {
                          const w = parseFloat(String(p.weight).replace(/[^0-9.]/g, '')) || 0
                          return sum + bankDataManager.calculateShippingCost(w, 'standard')
                        }, 0)}
                      description="Pagar Todo"
                      shipmentIds={importPackages.filter((p) => p.status === 'bodega_miami').map((p) => p.id)}
                      shipmentCount={importPackages.filter((p) => p.status === 'bodega_miami').length}
                      className="ml-4"
                    />
                  </div>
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
                          <Badge variant="secondary" className={`text-white`}>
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
                          {/* Payment only available when package is in 'bodega_miami' */}
                          <PaymentButton
                            amount={bankDataManager.calculateShippingCost(
                              parseFloat(String(pkg.weight).replace(/[^0-9.]/g, "")) || 0,
                              'standard'
                            )}
                            description="Pagar"
                            shipmentIds={[pkg.id]}
                            shipmentCount={1}
                            className="px-3 py-1 text-xs"
                            disabled={pkg.status !== 'bodega_miami'}
                          />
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
              <div className="flex items-center justify-between w-full">
                <CardTitle className="text-lg">Envíos Nacionales</CardTitle>
                {/* Pagar Todo para nacionales (calcula solo si hay status 'Listo') */}
                <PaymentButton
                  amount={nationalShipments
                    .filter((p) => p.status === 'bodega_miami')
                    .reduce((sum, p) => {
                      const w = parseFloat(String(p.weight).replace(/[^0-9.]/g, '')) || 0
                      return sum + bankDataManager.calculateShippingCost(w, 'standard')
                    }, 0)}
                  description="Pagar Todo"
                  shipmentIds={nationalShipments.filter((p) => p.status === 'bodega_miami').map((p) => p.id)}
                  shipmentCount={nationalShipments.filter((p) => p.status === 'bodega_miami').length}
                  className="ml-4"
                />
              </div>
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
                          <Badge variant="secondary" className={`text-white`}>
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
                          <PaymentButton
                            amount={bankDataManager.calculateShippingCost(
                              parseFloat(String(pkg.weight).replace(/[^0-9.]/g, "")) || 0,
                              'standard'
                            )}
                            description="Pagar"
                            shipmentIds={[pkg.id]}
                            shipmentCount={1}
                            className="px-3 py-1 text-xs"
                            disabled={pkg.status !== 'bodega_miami'}
                          />
                        </div>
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
