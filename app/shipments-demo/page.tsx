/**
 * Ejemplo de Integración del Sistema de Pagos para Courier
 * Demuestra cómo utilizar ClientShipmentsTable con datos de prueba
 * Ruta: app/shipments-demo/page.tsx
 */

'use client'

import { useState } from 'react'
import { ClientShipmentsTable } from '@/components/dashboard/ClientShipmentsTable'
import type { Shipment } from '@/components/dashboard/ClientShipmentsTable'

// Datos de prueba - Envíos simulados
const DEMO_SHIPMENTS: Shipment[] = [
  {
    id: 'ship_001',
    clientId: 'client_001',
    weight: 2.5,
    category: 'standard',
    status: 'Ready',
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'ship_002',
    clientId: 'client_001',
    weight: 0.8,
    category: 'technology',
    status: 'Ready',
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'ship_003',
    clientId: 'client_001',
    weight: 1.2,
    category: 'clothing',
    status: 'Ready',
    createdAt: new Date('2024-01-16'),
  },
  {
    id: 'ship_004',
    clientId: 'client_001',
    weight: 5.0,
    category: '4x4',
    status: 'Ready',
    createdAt: new Date('2024-01-16'),
  },
  {
    id: 'ship_005',
    clientId: 'client_001',
    weight: 1.5,
    category: 'standard',
    status: 'Pagado',
    createdAt: new Date('2024-01-14'),
    paidAt: new Date('2024-01-14T14:30:00'),
    transactionId: 'TXN-1705257000000-abc123',
  },
]

export default function ShipmentsDemoPage() {
  const [shipments, setShipments] = useState<Shipment[]>(DEMO_SHIPMENTS)

  const handleShipmentUpdate = (shipmentId: string, updates: Partial<Shipment>) => {
    setShipments(prevShipments =>
      prevShipments.map(shipment =>
        shipment.id === shipmentId ? { ...shipment, ...updates } : shipment
      )
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Sistema de Pagos - Envíos</h1>
          <p className="text-gray-600 mt-2">
            Integración de tabla de envíos con pasarela de pago bancaria simulada
          </p>
        </div>

        {/* Cliente Info */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600 uppercase tracking-wide">Cliente</p>
              <p className="text-lg font-semibold text-gray-900 mt-1">García Import</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 uppercase tracking-wide">Email</p>
              <p className="text-lg font-semibold text-gray-900 mt-1">
                contacto@garcia-import.com
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 uppercase tracking-wide">Saldo Disponible</p>
              <p className="text-lg font-semibold text-green-600 mt-1">$3,500.00</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 uppercase tracking-wide">Total Envíos</p>
              <p className="text-lg font-semibold text-gray-900 mt-1">
                {shipments.length} envío(s)
              </p>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h3 className="font-semibold text-blue-900 mb-3">Instrucciones de Prueba:</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li>
              • Haz clic en <strong>Pagar</strong> en cualquier envío con estado "Ready"
            </li>
            <li>
              • Usa credenciales: <code className="bg-white px-2 py-1 rounded">
                garcia_import / secure_pass_001
              </code>
            </li>
            <li>
              • Confirma la transacción en el modal de pago
            </li>
            <li>
              • Haz clic en <strong>Pagar Todo</strong> para procesar múltiples envíos a la vez
            </li>
            <li>
              • El estado del envío se actualizará a "Pagado" después de completar el pago
            </li>
          </ul>
        </div>

        {/* Shipments Table */}
        <ClientShipmentsTable
          clientId="client_001"
          shipments={shipments}
          onShipmentUpdate={handleShipmentUpdate}
        />

        {/* Test Credentials Reference */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mt-8">
          <h3 className="font-semibold text-gray-900 mb-4">Credenciales de Prueba</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <p className="font-mono font-semibold text-gray-900 mb-1">
                garcia_import / secure_pass_001
              </p>
              <p className="text-sm text-gray-600">García Import - $3,500.00</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              <p className="font-mono font-semibold text-gray-900 mb-1">
                lopez_commerce / secure_pass_002
              </p>
              <p className="text-sm text-gray-600">López Commerce - $5,000.00</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              <p className="font-mono font-semibold text-gray-900 mb-1">
                mirador_dist / secure_pass_003
              </p>
              <p className="text-sm text-gray-600">Mirador Distribuciones - $2,750.00</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              <p className="font-mono font-semibold text-gray-900 mb-1">
                retail_solutions / secure_pass_004
              </p>
              <p className="text-sm text-gray-600">Retail Solutions - $4,200.00</p>
            </div>
          </div>
        </div>

        {/* Shipping Rates Reference */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mt-8">
          <h3 className="font-semibold text-gray-900 mb-4">Fórmula de Tarifas de Envío</h3>
          <p className="text-sm text-gray-600 mb-4">
            <strong>Costo Total:</strong> (Peso × Tarifa Base × Multiplicador Aduanero) + Tarifa de Manejo
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <p className="font-semibold text-gray-900">Standard</p>
              <div className="text-xs text-gray-600 mt-2 space-y-1">
                <p>Base: $2.50/kg</p>
                <p>Manejo: $5.00</p>
                <p>Aduanal: 1.0x</p>
              </div>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              <p className="font-semibold text-gray-900">Technology</p>
              <div className="text-xs text-gray-600 mt-2 space-y-1">
                <p>Base: $3.50/kg</p>
                <p>Manejo: $15.00</p>
                <p>Aduanal: 1.5x</p>
              </div>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              <p className="font-semibold text-gray-900">Clothing</p>
              <div className="text-xs text-gray-600 mt-2 space-y-1">
                <p>Base: $2.00/kg</p>
                <p>Manejo: $3.00</p>
                <p>Aduanal: 1.1x</p>
              </div>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              <p className="font-semibold text-gray-900">4x4</p>
              <div className="text-xs text-gray-600 mt-2 space-y-1">
                <p>Base: $5.00/kg</p>
                <p>Manejo: $25.00</p>
                <p>Aduanal: 2.0x</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
