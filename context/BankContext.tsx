"use client"

import { createContext, useContext, useState } from "react"
import { type BankUser, type Transaction } from "@/lib/bank-service"

/**
 * Contexto de Banco
 * Gestiona el estado global del usuario autenticado y su historial de transacciones
 * Ruta: context/BankContext.tsx
 */

export type BankContextType = {
  user: BankUser | null
  transactions: Transaction[]
  isLoading: boolean
  setUser: (user: BankUser | null) => void
  setTransactions: (transactions: Transaction[]) => void
  setIsLoading: (loading: boolean) => void
  updateBalance: (newBalance: number) => void
  clearContext: () => void
}

const BankContext = createContext<BankContextType | undefined>(undefined)

/**
 * Provider del contexto de Banco
 * Debe envolver la aplicación para proporcionar acceso al estado bancario
 */
export const BankProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUserState] = useState<BankUser | null>(null)
  const [transactions, setTransactionsState] = useState<Transaction[]>([])
  const [isLoading, setIsLoadingState] = useState(false)

  /**
   * Establece el usuario y valida sus datos
   */
  const setUser = (newUser: BankUser | null) => {
    if (newUser && (!newUser.id || !newUser.username)) {
      console.error("Usuario inválido:", newUser)
      return
    }
    setUserState(newUser)
  }

  /**
   * Establece el historial de transacciones
   */
  const setTransactions = (newTransactions: Transaction[]) => {
    if (Array.isArray(newTransactions)) {
      setTransactionsState(newTransactions)
    }
  }

  /**
   * Establece el estado de carga
   */
  const setIsLoading = (loading: boolean) => {
    setIsLoadingState(loading)
  }

  /**
   * Actualiza el balance del usuario actual
   */
  const updateBalance = (newBalance: number) => {
    if (user && newBalance >= 0) {
      setUserState({
        ...user,
        balance: newBalance,
      })
    }
  }

  /**
   * Limpia todo el contexto (logout)
   */
  const clearContext = () => {
    setUserState(null)
    setTransactionsState([])
    setIsLoadingState(false)
  }

  const value: BankContextType = {
    user,
    transactions,
    isLoading,
    setUser,
    setTransactions,
    setIsLoading,
    updateBalance,
    clearContext,
  }

  return (
    <BankContext.Provider value={value}>
      {children}
    </BankContext.Provider>
  )
}

/**
 * Hook para usar el contexto de Banco
 * Debe ser llamado dentro de un componente que está dentro de BankProvider
 */
export const useBank = () => {
  const context = useContext(BankContext)
  if (!context) {
    throw new Error(
      "useBank debe usarse dentro de un componente BankProvider"
    )
  }
  return context
}
