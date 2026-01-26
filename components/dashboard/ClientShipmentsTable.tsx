/**
 * Tabla de Envíos con Integración de Pago
 * Gestiona pagos individuales y por lotes
 * Ruta: components/dashboard/ClientShipmentsTable.tsx
 */

'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { BankLoginModal } from '@/components/payment/BankLoginModalV2'
import { BankDataManager } from '@/data/mockBankData'

export interface Shipment {
  id: string
  clientId: string
  weight: number
  category: 'standard' | 'technology' | 'clothing' | '4x4'
  status: 'Ready' | 'Processing' | 'Pagado' | 'Delivered'
  createdAt: Date
  paidAt?: Date
  transactionId?: string
}

export interface ClientShipmentsTableProps {
  clientId: string
  shipments: Shipment[]
  onShipmentUpdate?: (shipmentId: string, updates: Partial<Shipment>) => void
}

export function ClientShipmentsTable({
  clientId,
  shipments,
  onShipmentUpdate,
}: ClientShipmentsTableProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedShipmentIds, setSelectedShipmentIds] = useState<string[]>([])
  const [paymentMode, setPaymentMode] = useState<'individual' | 'batch'>('individual')
  const [updatingShipments, setUpdatingShipments] = useState<Set<string>>(new Set())
  const [updatedShipments, setUpdatedShipments] = useState<Shipment[]>(shipments)

  const bankDataManager = BankDataManager.getInstance()

  // Calcular costo de un envío individual
  const calculateShipmentCost = (shipment: Shipment): number => {
    return bankDataManager.calculateShippingCost(shipment.weight, shipment.category)
  }

  // Obtener envíos listos para pagar
  const readyShipments = updatedShipments.filter(s => s.status === 'Ready')

  // Calcular costo total para envíos seleccionados
  const calculateTotalCost = (shipmentIds: string[]): number => {
    return shipmentIds.reduce((total, id) => {
      const shipment = updatedShipments.find(s => s.id === id)
      return total + (shipment ? calculateShipmentCost(shipment) : 0)
    }, 0)
  }

  // Abrir modal para pago individual
  const handleIndividualPayment = (shipmentId: string) => {
    setPaymentMode('individual')
    setSelectedShipmentIds([shipmentId])
    setIsModalOpen(true)
  }

  // Abrir modal para pago por lotes
  const handleBatchPayment = () => {
    if (readyShipments.length === 0) {
      return
    }

    setPaymentMode('batch')
    setSelectedShipmentIds(readyShipments.map(s => s.id))
    setIsModalOpen(true)
  }

  // Procesar resultado de transacción
  const handleTransactionComplete = async (
    success: boolean,
    transactionId?: string
  ) => {
    if (!success) {
      setIsModalOpen(false)
      return
    }

    // Actualizar estado de envíos pagados
    setUpdatingShipments(new Set(selectedShipmentIds))

    try {
      const now = new Date()
      const updatedList = updatedShipments.map(shipment => {
        if (selectedShipmentIds.includes(shipment.id)) {
          const updated: Shipment = {
            ...shipment,
            status: 'Pagado',
            paidAt: now,
            transactionId,
          }
          onShipmentUpdate?.(shipment.id, updated)
          return updated
        }
        return shipment
      })

      setUpdatedShipments(updatedList)
    } finally {
      setUpdatingShipments(new Set())
      setSelectedShipmentIds([])
      setIsModalOpen(false)
    }
  }

  const totalReadyCost = calculateTotalCost(readyShipments.map(s => s.id))
  const totalReadyCount = readyShipments.length

  return (
    <div className="w-full space-y-4">
      {/* Header con Botón de Pagar Todo */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Envíos Pendientes</h2>
          <p className="text-sm text-gray-600 mt-1">
            {totalReadyCount} envío(s) listo(s) · Total: ${totalReadyCost.toFixed(2)}
          </p>
        </div>

        <button
          onClick={handleBatchPayment}
          disabled={totalReadyCount === 0}
          className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold px-6 py-2 rounded-lg transition flex items-center gap-2"
        >
          {updatingShipments.size > 0 && (
            <Loader2 className="w-4 h-4 animate-spin" />
          )}
          Pagar Todo ${totalReadyCost.toFixed(2)}
        </button>
      </div>

      {/* Tabla de Envíos */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-4 py-3 text-left font-semibold text-gray-700">ID</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">Peso</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">Categoría</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-700">
                Costo
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">Estado</th>
              <th className="px-4 py-3 text-center font-semibold text-gray-700">
                Acción
              </th>
            </tr>
          </thead>
          <tbody>
            {updatedShipments.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No hay envíos registrados
                </td>
              </tr>
            ) : (
              updatedShipments.map(shipment => {
                const cost = calculateShipmentCost(shipment)
                const isUpdating = updatingShipments.has(shipment.id)
                const isReady = shipment.status === 'Ready'

                return (
                  <tr
                    key={shipment.id}
                    className={`border-b border-gray-200 hover:bg-gray-50 transition ${
                      shipment.status === 'Pagado' ? 'bg-green-50' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-mono text-gray-700">
                      {shipment.id.slice(0, 8)}...
                    </td>
                    <td className="px-4 py-3 text-gray-700">{shipment.weight} kg</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                        {shipment.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">
                      ${cost.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            shipment.status === 'Ready'
                              ? 'bg-yellow-100 text-yellow-800'
                              : shipment.status === 'Pagado'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {shipment.status}
                        </span>
                        {shipment.transactionId && (
                          <span className="text-xs text-gray-500 font-mono">
                            {shipment.transactionId.slice(0, 12)}...
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {shipment.status === 'Pagado' ? (
                        <span className="text-green-600 text-xs font-semibold">✓ Pagado</span>
                      ) : (
                        <button
                          onClick={() => handleIndividualPayment(shipment.id)}
                          disabled={!isReady || isUpdating}
                          className={`px-3 py-1 rounded text-xs font-semibold transition ${
                            isReady && !isUpdating
                              ? 'bg-blue-600 hover:bg-blue-700 text-white'
                              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          }`}
                        >
                          {isUpdating ? (
                            <Loader2 className="w-3 h-3 animate-spin inline" />
                          ) : (
                            'Pagar'
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de Pago */}
      <BankLoginModal
        isOpen={isModalOpen}
        totalAmount={calculateTotalCost(selectedShipmentIds)}
        shipmentCount={selectedShipmentIds.length}
        shipmentIds={selectedShipmentIds}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedShipmentIds([])
        }}
        onTransactionComplete={handleTransactionComplete}
      />
    </div>
  )
}
