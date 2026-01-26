/**
 * Componente de Historial de Transacciones
 * Muestra el historial completo de pagos del usuario autenticado
 * Ruta: components/payment/TransactionHistory.tsx
 */

"use client"

import { useEffect, useState } from "react"
import { bankService, type Transaction } from "@/lib/bank-service"
import { useBank } from "@/context/BankContext"
import { AlertCircle, CheckCircle, Clock, DownloadCloud } from "lucide-react"

export const TransactionHistory = () => {
  const { user, transactions, setTransactions } = useBank()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Carga el historial de transacciones
   */
  const loadTransactions = async () => {
    if (!user) return

    setIsLoading(true)
    setError(null)

    try {
      const response = await bankService.getTransactionHistory()

      if (response.success && response.transactions) {
        setTransactions(response.transactions)
      } else {
        setError(response.error || "No se pudo cargar el historial")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Carga las transacciones cuando el componente monta o el usuario cambia
   */
  useEffect(() => {
    loadTransactions()
  }, [user])

  if (!user) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 text-center">
        <AlertCircle className="w-8 h-8 text-amber-600 mx-auto mb-2" />
        <p className="text-amber-800 font-semibold">
          Inicia sesión para ver tu historial
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Encabezado */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900">
          Historial de Transacciones
        </h3>
        <button
          onClick={loadTransactions}
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition flex items-center gap-2"
        >
          <DownloadCloud className="w-4 h-4" />
          Actualizar
        </button>
      </div>

      {/* Estado de carga */}
      {isLoading && (
        <div className="text-center py-8">
          <Clock className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
          <p className="text-gray-600">Cargando historial...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Tabla de transacciones */}
      {!isLoading && transactions.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  ID
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Descripción
                </th>
                <th className="px-4 py-3 text-right font-semibold text-gray-700">
                  Monto
                </th>
                <th className="px-4 py-3 text-center font-semibold text-gray-700">
                  Estado
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Fecha
                </th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(transaction => (
                <tr
                  key={transaction.id}
                  className="border-b hover:bg-gray-50 transition"
                >
                  <td className="px-4 py-3 font-mono text-gray-600">
                    #{transaction.id}
                  </td>
                  <td className="px-4 py-3 text-gray-900">
                    {transaction.description}
                  </td>
                  <td className={`px-4 py-3 text-right font-semibold ${
                    transaction.status === "success"
                      ? "text-red-600"
                      : "text-gray-600"
                  }`}>
                    -${transaction.amount.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {transaction.status === "success" ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                        <CheckCircle className="w-3 h-3" />
                        Exitosa
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                        <AlertCircle className="w-3 h-3" />
                        Fallida
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">
                    {new Date(transaction.timestamp).toLocaleDateString(
                      "es-ES",
                      {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !isLoading && (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-600">
              No hay transacciones en tu historial
            </p>
          </div>
        )
      )}

      {/* Resumen */}
      {!isLoading && transactions.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-900">
            <span className="font-semibold">Total transacciones:</span> {transactions.length}
            <span className="mx-3">|</span>
            <span className="font-semibold">Exitosas:</span>{" "}
            {transactions.filter(t => t.status === "success").length}
            <span className="mx-3">|</span>
            <span className="font-semibold">Fallidas:</span>{" "}
            {transactions.filter(t => t.status === "failed").length}
          </p>
        </div>
      )}
    </div>
  )
}
