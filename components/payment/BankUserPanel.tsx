/**
 * Componente de Panel de Usuario Bancario
 * Muestra información del usuario autenticado y saldo actual
 * Ruta: components/payment/BankUserPanel.tsx
 */

"use client"

import { useEffect, useState } from "react"
import { bankService } from "@/lib/bank-service"
import { useBank } from "@/context/BankContext"
import { LogOut, RefreshCw, User, Wallet } from "lucide-react"

export const BankUserPanel = () => {
  const { user, setUser, updateBalance } = useBank()
  const [isLoading, setIsLoading] = useState(false)
  const [balance, setBalance] = useState<number | null>(null)

  /**
   * Actualiza el balance actual del usuario
   */
  const refreshBalance = async () => {
    if (!user) return

    setIsLoading(true)
    try {
      const newBalance = await bankService.getBalance()
      setBalance(newBalance)
      updateBalance(newBalance)
    } catch (error) {
      console.error("Error al actualizar balance:", error)
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Carga el balance cuando el usuario se autentica
   */
  useEffect(() => {
    if (user) {
      refreshBalance()
    }
  }, [user])

  /**
   * Cierra la sesión
   */
  const handleLogout = () => {
    bankService.logout()
    setUser(null)
    setBalance(null)
  }

  if (!user) {
    return (
      <div className="bg-gray-100 rounded-lg p-6 text-center">
        <User className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-gray-600">No hay sesión activa</p>
      </div>
    )
  }

  const displayBalance = balance !== null ? balance : user.balance

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6 shadow-md">
      {/* Encabezado con usuario */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs text-gray-600 uppercase tracking-wide">Usuario</p>
            <p className="text-lg font-bold text-gray-900">{user.username}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
          title="Cerrar sesión"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      <hr className="my-4 border-blue-200" />

      {/* Saldo actual */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wallet className="w-5 h-5 text-blue-600" />
          <span className="text-sm text-gray-700 font-medium">Saldo disponible</span>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-green-600">
            ${displayBalance.toFixed(2)}
          </p>
          <p className="text-xs text-gray-600">
            ID: {user.id}
          </p>
        </div>
      </div>

      {/* Botón para actualizar balance */}
      <button
        onClick={refreshBalance}
        disabled={isLoading}
        className="w-full mt-4 px-3 py-2 bg-white border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 disabled:opacity-50 transition flex items-center justify-center gap-2 text-sm font-medium"
      >
        <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
        Actualizar saldo
      </button>
    </div>
  )
}
