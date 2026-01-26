/**
 * Modal de Login y Confirmación Bancaria
 * Gestiona fases de autenticación y procesamiento de transacciones
 * Ruta: components/payment/BankLoginModalV2.tsx
 */

'use client'

import { useState, useEffect } from 'react'
import { AlertCircle, CheckCircle, Loader2, Eye, EyeOff, X } from 'lucide-react'
import { useBankTransaction } from '@/hooks/useBankTransaction'
import type { TransactionPayload } from '@/hooks/useBankTransaction'

export type BankModalPhase = 'login' | 'confirmation' | 'processing' | 'success' | 'error'

export interface BankLoginModalProps {
  isOpen: boolean
  totalAmount: number
  shipmentCount: number
  shipmentIds: string[]
  onClose: () => void
  onTransactionComplete: (success: boolean, transactionId?: string) => void
}

export function BankLoginModal({
  isOpen,
  totalAmount,
  shipmentCount,
  shipmentIds,
  onClose,
  onTransactionComplete,
}: BankLoginModalProps) {
  const [phase, setPhase] = useState<BankModalPhase>('login')
  const [bankUsername, setBankUsername] = useState('')
  const [bankPassword, setBankPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const {
    state,
    validateAuthentication,
    validateFunds,
    processTransaction,
    resetState,
    logout,
  } = useBankTransaction()

  useEffect(() => {
    if (!isOpen) {
      setPhase('login')
      setBankUsername('')
      setBankPassword('')
      setShowPassword(false)
      resetState()
    }
  }, [isOpen, resetState])

  const handleAuthenticationAttempt = async () => {
    if (!bankUsername.trim() || !bankPassword) {
      return
    }

    const client = await validateAuthentication({
      username: bankUsername,
      password: bankPassword,
    })

    if (client) {
      setPhase('confirmation')
    } else {
      setPhase('error')
    }
  }

  const handleConfirmPayment = async () => {
    if (!state.authenticatedClient) {
      return
    }

    const payload: TransactionPayload = {
      amount: totalAmount,
      shipmentIds,
      shipmentCount,
    }

    setPhase('processing')
    const result = await processTransaction(payload, state.authenticatedClient.id)

    if (result.success) {
      setPhase('success')
    } else {
      setPhase('error')
    }
  }

  const handleRetry = () => {
    setPhase('login')
    setBankUsername('')
    setBankPassword('')
    logout()
  }

  const handleClose = () => {
    if (phase !== 'processing') {
      resetState()
      onClose()
    }
  }

  if (!isOpen) {
    return null
  }

  const isLoading = state.isAuthenticating || state.isProcessing
  const canConfirm =
    state.authenticatedClient &&
    validateFunds(state.authenticatedClient.fundsWallet, totalAmount)

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-md rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Pasarela de Pago</h2>
            <p className="text-blue-100 text-sm mt-1">
              {phase === 'login' && 'Autenticación Bancaria'}
              {phase === 'confirmation' && 'Confirmar Transacción'}
              {phase === 'processing' && 'Procesando...'}
              {phase === 'success' && 'Transacción Completada'}
              {phase === 'error' && 'Error en Transacción'}
            </p>
          </div>
          <button
            onClick={handleClose}
            disabled={isLoading}
            aria-label="Cerrar modal"
            className="text-white hover:text-blue-100 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Amount Display */}
          {phase !== 'error' && phase !== 'success' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-gray-600 uppercase tracking-wide">
                Monto Total a Pagar
              </p>
              <p className="text-3xl font-bold text-blue-600 mt-1">
                ${totalAmount.toFixed(2)}
              </p>
              <p className="text-xs text-gray-600 mt-2">
                {shipmentCount} envío(s) • {shipmentIds.length} paquete(s)
              </p>
            </div>
          )}

          {/* Login Phase */}
          {phase === 'login' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Usuario Bancario
                </label>
                <input
                  type="text"
                  value={bankUsername}
                  onChange={e => setBankUsername(e.target.value)}
                  disabled={state.isAuthenticating}
                  placeholder="Ingrese su usuario"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={bankPassword}
                    onChange={e => setBankPassword(e.target.value)}
                    disabled={state.isAuthenticating}
                    placeholder="Ingrese su contraseña"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={state.isAuthenticating}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Test Credentials Info */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-xs text-amber-900 font-semibold mb-2">
                  Credenciales de Prueba:
                </p>
                <div className="space-y-1 text-xs text-amber-800">
                  <p>• garcia_import / secure_pass_001</p>
                  <p>• lopez_commerce / secure_pass_002</p>
                  <p>• mirador_dist / secure_pass_003</p>
                  <p>• retail_solutions / secure_pass_004</p>
                </div>
              </div>

              <button
                onClick={handleAuthenticationAttempt}
                disabled={
                  !bankUsername.trim() || !bankPassword || state.isAuthenticating
                }
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-2 rounded-lg transition flex items-center justify-center gap-2"
              >
                {state.isAuthenticating && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                {state.isAuthenticating ? 'Validando...' : 'Continuar'}
              </button>
            </div>
          )}

          {/* Confirmation Phase */}
          {phase === 'confirmation' && state.authenticatedClient && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <p className="text-sm font-semibold text-green-900">
                    Autenticación Exitosa
                  </p>
                </div>
                <p className="text-sm text-green-700">
                  {state.authenticatedClient.name}
                </p>
              </div>

              <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Saldo Disponible:</span>
                  <span className="font-semibold text-gray-900">
                    ${state.authenticatedClient.fundsWallet.toFixed(2)}
                  </span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Monto a Debitar:</span>
                    <span className="font-semibold text-red-600">
                      -${totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-sm font-semibold text-gray-700">
                      Saldo Proyectado:
                    </span>
                    <span
                      className={`font-bold ${
                        state.authenticatedClient.fundsWallet - totalAmount >= 0
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      ${(
                        state.authenticatedClient.fundsWallet - totalAmount
                      ).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {!canConfirm && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <p className="text-sm text-red-700">
                    Fondos insuficientes para procesar esta transacción.
                  </p>
                </div>
              )}

              <button
                onClick={handleConfirmPayment}
                disabled={!canConfirm}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-2 rounded-lg transition"
              >
                Confirmar Pago
              </button>

              <button
                onClick={handleRetry}
                className="w-full text-gray-700 hover:text-gray-900 font-medium py-2"
              >
                Cambiar Cuenta
              </button>
            </div>
          )}

          {/* Processing Phase */}
          {phase === 'processing' && (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
              <p className="text-lg font-semibold text-gray-900">
                Procesando Transacción...
              </p>
              <p className="text-sm text-gray-600 mt-2">
                Por favor, aguarde mientras validamos los fondos
              </p>
            </div>
          )}

          {/* Success Phase */}
          {phase === 'success' && state.transactionResult?.success && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex flex-col items-center text-center">
                <CheckCircle className="w-12 h-12 text-green-600 mb-3" />
                <p className="text-lg font-bold text-green-900">
                  Transacción Completada
                </p>
                <p className="text-sm text-green-700 mt-1">
                  El pago ha sido procesado exitosamente
                </p>
              </div>

              {state.transactionResult && (
                <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">ID Transacción:</span>
                    <span className="font-mono font-semibold text-gray-900">
                      {state.transactionResult.transactionId}
                    </span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Monto Debitado:</span>
                      <span className="font-semibold text-red-600">
                        -${state.transactionResult.amount.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Nuevo Saldo:</span>
                      <span className="font-semibold text-green-600">
                        ${state.transactionResult.sourceWalletAfter.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  {state.transactionResult.destinationWallet && (
                    <div className="border-t pt-3">
                      <p className="text-xs text-gray-600 mb-2">
                        Cuenta Destino (Admin):
                      </p>
                      <p className="text-sm font-semibold text-gray-900">
                        {state.transactionResult.destinationWallet.walletId}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        Saldo Actualizado:{' '}
                        <span className="font-semibold">
                          ${state.transactionResult.destinationWallet.balance.toFixed(
                            2
                          )}
                        </span>
                      </p>
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={() => {
                  onTransactionComplete(true, state.transactionResult?.transactionId)
                  handleClose()
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
              >
                Cerrar
              </button>
            </div>
          )}

          {/* Error Phase */}
          {phase === 'error' && (
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-red-900">Error en Transacción</p>
                  <p className="text-sm text-red-700 mt-1">
                    {state.error || 'Ha ocurrido un error inesperado'}
                  </p>
                </div>
              </div>

              <button
                onClick={handleRetry}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
              >
                Intentar Nuevamente
              </button>

              <button
                onClick={handleClose}
                className="w-full text-gray-700 hover:text-gray-900 font-medium py-2"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
