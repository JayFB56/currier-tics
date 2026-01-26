/**
 * Hook - Lógica de Transacciones Bancarias
 * Maneja validación, transferencias y persistencia de estado
 * Ruta: hooks/useBankTransaction.ts
 */

'use client'

import { useState, useCallback, useRef } from 'react'
import {
  bankDataManager,
  ClientBankAccount,
  AdminWallet,
  TransactionResult,
  type AdminTransaction,
} from '@/data/mockBankData'

export interface BankLoginPayload {
  username: string
  password: string
}

export interface TransactionPayload {
  amount: number
  shipmentIds: string[]
  shipmentCount: number
}

export interface BankTransactionState {
  isLoading: boolean
  isAuthenticating: boolean
  isProcessing: boolean
  authenticatedClient: ClientBankAccount | null
  selectedAdminWallet: AdminWallet | null
  transactionResult: TransactionResult | null
  error: string | null
}

const TRANSACTION_DELAY_MS = 1500
const AUTH_DELAY_MS = 800

export function useBankTransaction() {
  const [state, setState] = useState<BankTransactionState>({
    isLoading: false,
    isAuthenticating: false,
    isProcessing: false,
    authenticatedClient: null,
    selectedAdminWallet: null,
    transactionResult: null,
    error: null,
  })

  const transactionIdRef = useRef<string>('')

  const generateTransactionId = useCallback((): string => {
    return `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
  }, [])

  const validateAuthentication = useCallback(
    async (payload: BankLoginPayload): Promise<ClientBankAccount | null> => {
      setState(prev => ({
        ...prev,
        isAuthenticating: true,
        error: null,
      }))

      // Simulate network latency
      await new Promise(resolve => setTimeout(resolve, AUTH_DELAY_MS))

      const client = bankDataManager.getClientByCredentials(
        payload.username,
        payload.password
      )

      if (!client) {
        setState(prev => ({
          ...prev,
          isAuthenticating: false,
          error: 'Credenciales bancarias inválidas. Intente nuevamente.',
        }))
        return null
      }

      setState(prev => ({
        ...prev,
        isAuthenticating: false,
        authenticatedClient: client,
        error: null,
      }))

      return client
    },
    []
  )

  const validateFunds = useCallback(
    (clientWallet: number, requiredAmount: number): boolean => {
      return clientWallet >= requiredAmount
    },
    []
  )

  const processTransaction = useCallback(
    async (
      payload: TransactionPayload,
      clientId: string
    ): Promise<TransactionResult> => {
      setState(prev => ({
        ...prev,
        isProcessing: true,
        error: null,
      }))

      transactionIdRef.current = generateTransactionId()

      // Simulate transaction processing
      await new Promise(resolve => setTimeout(resolve, TRANSACTION_DELAY_MS))

      const sourceClient = bankDataManager.getClientById(clientId)
      if (!sourceClient) {
        const errorResult: TransactionResult = {
          success: false,
          sourceWalletBefore: 0,
          sourceWalletAfter: 0,
          destinationWallet: bankDataManager.getRandomAdminWallet(),
          amount: payload.amount,
          error: 'Cliente no encontrado en el sistema.',
        }
        setState(prev => ({
          ...prev,
          isProcessing: false,
          error: errorResult.error ?? null,
          transactionResult: errorResult,
        }))
        return errorResult
      }

      if (!validateFunds(sourceClient.fundsWallet, payload.amount)) {
        const errorResult: TransactionResult = {
          success: false,
          sourceWalletBefore: sourceClient.fundsWallet,
          sourceWalletAfter: sourceClient.fundsWallet,
          destinationWallet: bankDataManager.getRandomAdminWallet(),
          amount: payload.amount,
          error: `Fondos insuficientes. Disponible: $${sourceClient.fundsWallet.toFixed(2)}, Requerido: $${payload.amount.toFixed(2)}`,
        }
        setState(prev => ({
          ...prev,
          isProcessing: false,
          error: errorResult.error ?? null,
          transactionResult: errorResult,
        }))
        return errorResult
      }

      // Select random admin wallet
      const destinationWallet = bankDataManager.getRandomAdminWallet()

      // Calculate new balances
      const sourceWalletBefore = sourceClient.fundsWallet
      const sourceWalletAfter = sourceWalletBefore - payload.amount
      const destinationWalletBefore = destinationWallet.balance
      const destinationWalletAfter = destinationWalletBefore + payload.amount

      // Create transaction record
      const adminTransaction: AdminTransaction = {
        transactionId: transactionIdRef.current,
        clientId,
        clientName: sourceClient.name,
        amount: payload.amount,
        timestamp: new Date().toISOString(),
        shipmentCount: payload.shipmentCount,
        status: 'completed',
      }

      // Update both wallets
      bankDataManager.updateClientWallet(clientId, sourceWalletAfter)
      bankDataManager.updateAdminWallet(
        destinationWallet.walletId,
        destinationWalletAfter,
        adminTransaction
      )

      // Update client last transaction
      sourceClient.lastTransaction = {
        date: new Date().toISOString(),
        amount: payload.amount,
        description: `Pago de ${payload.shipmentCount} envío(s)`,
      }

      const successResult: TransactionResult = {
        success: true,
        transactionId: transactionIdRef.current,
        sourceWalletBefore,
        sourceWalletAfter,
        destinationWallet,
        amount: payload.amount,
      }

      setState(prev => ({
        ...prev,
        isProcessing: false,
        selectedAdminWallet: destinationWallet,
        transactionResult: successResult,
        error: null,
      }))

      return successResult
    },
    [generateTransactionId]
  )

  const resetState = useCallback(() => {
    setState({
      isLoading: false,
      isAuthenticating: false,
      isProcessing: false,
      authenticatedClient: null,
      selectedAdminWallet: null,
      transactionResult: null,
      error: null,
    })
    transactionIdRef.current = ''
  }, [])

  const logout = useCallback(() => {
    setState(prev => ({
      ...prev,
      authenticatedClient: null,
    }))
  }, [])

  return {
    state,
    validateAuthentication,
    validateFunds,
    processTransaction,
    resetState,
    logout,
  }
}
