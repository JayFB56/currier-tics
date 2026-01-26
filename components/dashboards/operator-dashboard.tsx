"use client"

import { useState, useEffect } from "react"
import {
  Search,
  Package,
  AlertTriangle,
  CheckCircle2,
  Scale,
  DollarSign,
  FileWarning,
  Send,
  RefreshCw,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { packageService, type PackageStatus } from "@/lib/packageService"

interface PackageInfo {
  trackingId: string
  description: string
  customer: string
  prealerted: boolean
}

const statusOptions = [
  { value: "bodega_miami", label: "En Bodega Miami" },
  { value: "en_transito", label: "En Tránsito" },
  { value: "en_aduana", label: "En Aduana" },
  { value: "centro_distribucion", label: "En Centro de Distribución" },
  { value: "en_ruta", label: "En Ruta" },
  { value: "entregado", label: "Entregado" },
]

export function OperatorDashboard() {
  // Reception form state
  const [trackingNumber, setTrackingNumber] = useState("")
  const [weight, setWeight] = useState("")
  const [weightUnit, setWeightUnit] = useState("kg")
  const [value, setValue] = useState("")
  const [packageFound, setPackageFound] = useState<PackageInfo | null>(null)
  const [category, setCategory] = useState<"A" | "B" | "C" | null>(null)
  const [incidenceReason, setIncidenceReason] = useState("")
  const [showIncidence, setShowIncidence] = useState(false)

  // Status update state
  const [statusTrackingNumber, setStatusTrackingNumber] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("")
  const [statusUpdateSuccess, setStatusUpdateSuccess] = useState(false)

  const handleSearch = () => {
    if (trackingNumber) {
      const found = packageService.getById(trackingNumber)
      if (found) {
        setPackageFound({
          trackingId: found.id,
          description: found.description,
          customer: 'Cliente',
          prealerted: true,
        })
      } else {
        setPackageFound(null)
      }
    }
  }

  // Load and subscribe to package updates
  useEffect(() => {
    // nothing for now, subscription could populate search autocomplete
  }, [])

  const calculateCategory = () => {
    const weightNum = parseFloat(weight) || 0
    const valueNum = parseFloat(value) || 0
    
    // Convert to kg if in lb
    const weightKg = weightUnit === "lb" ? weightNum * 0.453592 : weightNum

    // Category logic based on weight and value
    if (weightKg <= 4 && valueNum <= 400) {
      setCategory("A")
    } else if (weightKg <= 4 && valueNum > 400) {
      setCategory("C")
    } else if (weightKg > 4) {
      setCategory("B")
    }
  }

  const handleSubmitIncidence = () => {
    // Handle incidence submission
    setShowIncidence(false)
    setIncidenceReason("")
  }

  const handleStatusUpdate = () => {
    if (statusTrackingNumber && selectedStatus) {
      // Persist status update via packageService
      const updated = packageService.updateStatus(statusTrackingNumber, selectedStatus as any)
      if (updated) {
        setStatusUpdateSuccess(true)
        setTimeout(() => {
          setStatusUpdateSuccess(false)
          setStatusTrackingNumber("")
          setSelectedStatus("")
        }, 1500)
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Reception Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Recepción de Paquetes
            </CardTitle>
            <CardDescription>
              Buscar y registrar paquetes entrantes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Tracking Search */}
            <div className="space-y-2">
              <Label htmlFor="tracking">Número de Guía</Label>
              <div className="flex gap-2">
                <Input
                  id="tracking"
                  placeholder="Ingrese número de guía..."
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleSearch}>
                  <Search className="mr-2 h-4 w-4" />
                  Buscar
                </Button>
              </div>
            </div>

            {/* Package Info Display */}
            {packageFound && (
              <div className="rounded-lg border bg-muted/50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-medium">
                    {packageFound.trackingId}
                  </span>
                  {packageFound.prealerted && (
                    <Badge className="bg-success text-success-foreground">
                      <CheckCircle2 className="mr-1 h-3 w-3" />
                      Pre-alertado
                    </Badge>
                  )}
                </div>
                <div className="text-sm text-muted-foreground">
                  <p><strong>Cliente:</strong> {packageFound.customer}</p>
                  <p><strong>Descripción:</strong> {packageFound.description}</p>
                </div>
              </div>
            )}

            <Separator />

            {/* Weight Input */}
            <div className="space-y-2">
              <Label htmlFor="weight" className="flex items-center gap-2">
                <Scale className="h-4 w-4" />
                Peso
              </Label>
              <div className="flex gap-2">
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  placeholder="0.00"
                  value={weight}
                  onChange={(e) => {
                    setWeight(e.target.value)
                    setCategory(null)
                  }}
                  className="flex-1"
                />
                <Select value={weightUnit} onValueChange={setWeightUnit}>
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="lb">lb</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Value Input */}
            <div className="space-y-2">
              <Label htmlFor="value" className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Valor Declarado (USD)
              </Label>
              <Input
                id="value"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value)
                  setCategory(null)
                }}
              />
            </div>

            {/* Calculate Button */}
            <Button
              onClick={calculateCategory}
              variant="secondary"
              className="w-full"
              disabled={!weight || !value}
            >
              Calcular Categoría
            </Button>
          </CardContent>
        </Card>

        {/* Status Update Card - NEW */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-primary" />
              Actualizar Estado
            </CardTitle>
            <CardDescription>
              Cambiar el estado de un paquete
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Tracking Number Input */}
            <div className="space-y-2">
              <Label htmlFor="statusTracking">Número de Guía</Label>
              <div className="flex gap-2">
                <Input
                  id="statusTracking"
                  placeholder="Ingrese número de guía..."
                  value={statusTrackingNumber}
                  onChange={(e) => setStatusTrackingNumber(e.target.value)}
                  className="flex-1"
                />
                <Button variant="outline" size="icon">
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Status Select */}
            <div className="space-y-2">
              <Label htmlFor="status">Nuevo Estado</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger id="status">
                  <SelectValue placeholder="Seleccione un estado..." />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Update Button */}
            <Button
              onClick={handleStatusUpdate}
              className="w-full"
              disabled={!statusTrackingNumber || !selectedStatus}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Actualizar Estado
            </Button>

            {/* Success Message */}
            {statusUpdateSuccess && (
              <div className="flex items-center gap-2 rounded-lg bg-success/10 p-4 text-success">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-medium">Estado actualizado correctamente</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Category Display */}
        <Card>
          <CardHeader>
            <CardTitle>Categoría del Paquete</CardTitle>
            <CardDescription>
              Basado en peso y valor declarado
            </CardDescription>
          </CardHeader>
          <CardContent>
            {category ? (
              <div className="space-y-4">
                <div
                  className={`flex items-center justify-center rounded-lg p-8 ${
                    category === "A"
                      ? "bg-success/10 border-2 border-success"
                      : category === "B"
                        ? "bg-warning/10 border-2 border-warning"
                        : "bg-destructive/10 border-2 border-destructive"
                  }`}
                >
                  <div className="text-center">
                    <div
                      className={`text-5xl font-bold ${
                        category === "A"
                          ? "text-success"
                          : category === "B"
                            ? "text-warning-foreground"
                            : "text-destructive"
                      }`}
                    >
                      Categoría {category}
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {category === "A" && "Procesamiento estándar - Sin impuestos adicionales"}
                      {category === "B" && "Regla 4x4 - Excede límite de peso"}
                      {category === "C" && "Requiere cálculo de impuestos"}
                    </p>
                  </div>
                </div>

                {category === "B" && (
                  <div className="flex items-start gap-3 rounded-lg bg-warning/10 p-4">
                    <AlertTriangle className="h-5 w-5 text-warning-foreground shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-warning-foreground">Regla 4x4 Aplicada</p>
                      <p className="text-muted-foreground">
                        El paquete excede el límite de 4kg. Se requiere procesamiento adicional para despacho aduanero.
                      </p>
                    </div>
                  </div>
                )}

                {category === "C" && (
                  <div className="flex items-start gap-3 rounded-lg bg-destructive/10 p-4">
                    <FileWarning className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-destructive">Cálculo de Impuestos Requerido</p>
                      <p className="text-muted-foreground">
                        El valor declarado excede $400 USD. Se calcularán impuestos de importación.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <Package className="h-12 w-12 mb-4 opacity-50" />
                <p>Ingrese peso y valor para calcular la categoría</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Incidence Reporting */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Reportar Incidencia
            </CardTitle>
            <CardDescription>
              Marcar paquete como retenido o reportar problemas
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!showIncidence ? (
              <Button
                variant="outline"
                className="w-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground bg-transparent"
                onClick={() => setShowIncidence(true)}
              >
                <AlertTriangle className="mr-2 h-4 w-4" />
                Marcar como Retenido
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reason">Motivo de Retención</Label>
                  <Textarea
                    id="reason"
                    placeholder="Ingrese el motivo de la retención..."
                    value={incidenceReason}
                    onChange={(e) => setIncidenceReason(e.target.value)}
                    rows={4}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowIncidence(false)}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleSubmitIncidence}
                    className="flex-1 bg-destructive hover:bg-destructive/90"
                    disabled={!incidenceReason}
                  >
                    <Send className="mr-2 h-4 w-4" />
                    Enviar
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
