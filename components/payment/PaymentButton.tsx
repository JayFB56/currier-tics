"use client"

import { useState } from "react"
import { BankLoginModal } from "./BankLoginModalV2"
import { Loader2, AlertCircle, CheckCircle, CreditCard } from "lucide-react"

/**
 * Botón de Pago Bancario
 * Componente que inicia el flujo de pago
 * Ruta: components/payment/PaymentButton.tsx
 */

type PaymentStatus = "idle" | "processing" | "success" | "error"

type Props = {
  amount: number
  description?: string
  className?: string
  onPaymentStart?: () => void
  onPaymentComplete?: (success: boolean, transactionId?: string) => void
  disabled?: boolean
  shipmentIds?: string[]
  shipmentCount?: number
  /**
   * Optional callback to navigate to a dedicated payment view.
   * If provided, the button will call this instead of opening the inline modal when `navigateToPayment` is true.
   */
  onNavigateToPayment?: (payload: { amount: number; shipmentIds?: string[]; shipmentCount?: number }) => void
  navigateToPayment?: boolean
  appearance?: "primary" | "success" | "danger"
  size?: "sm" | "md"
  leftIcon?: React.ReactNode
}

export const PaymentButton = ({
  amount,
  description = "Procesar pago",
  className = "",
  onPaymentStart,
  onPaymentComplete,
  disabled = false,
  shipmentIds,
  shipmentCount,
  onNavigateToPayment,
  navigateToPayment = false,
  appearance = "success",
  size = "sm",
  leftIcon,
}: Props) => {
  const [modalOpen, setModalOpen] = useState(false)
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("idle")
  const [lastTransactionId, setLastTransactionId] = useState<string | undefined>()

  /**
   * Abre el modal de pago
   */
  const handleOpenModal = () => {
    // If parent requested navigation to a payment page, call its callback instead
    if (navigateToPayment && onNavigateToPayment) {
      onNavigateToPayment({ amount, shipmentIds, shipmentCount })
      return
    }

    setModalOpen(true)
    setPaymentStatus("processing")
    onPaymentStart?.()
  }

  /**
   * Cierra el modal de pago
   */
  const handleCloseModal = () => {
    setModalOpen(false)
    // Resetea el estado después de cerrar
    if (paymentStatus !== "success") {
      setPaymentStatus("idle")
    }
  }

  /**
   * Maneja la finalización del pago
   */
  const handlePaymentComplete = (success: boolean, transactionId?: string) => {
    if (success) {
      setPaymentStatus("success")
      setLastTransactionId(transactionId)
      
      // Auto-cierra el modal después de 3 segundos si fue exitoso
      setTimeout(() => {
        handleCloseModal()
        setPaymentStatus("idle")
      }, 3000)
    } else {
      setPaymentStatus("error")
      // Permite intentar de nuevo
      setTimeout(() => {
        setPaymentStatus("idle")
      }, 2000)
    }

    onPaymentComplete?.(success, transactionId)
  }

  const isDisabled = disabled || paymentStatus === "processing"
  const isSuccess = paymentStatus === "success"

  // Clases por tamaño
  const defaultClasses =
    size === "sm"
      ? "relative inline-flex items-center justify-center gap-2 px-3 py-1 text-xs font-semibold rounded transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2"
      : "relative inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2"

  const appearanceMap: Record<"primary" | "success" | "danger", Record<PaymentStatus, string>> = {
    primary: {
      idle: "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-md hover:shadow-lg",
      processing: "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md cursor-not-allowed",
      success: "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md animate-pulse",
      error: "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md",
    },
    success: {
      idle: "bg-success text-white shadow-md hover:shadow-lg",
      processing: "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md cursor-not-allowed",
      success: "bg-emerald-600 text-white shadow-md animate-pulse",
      error: "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md",
    },
    danger: {
      idle: "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md hover:shadow-lg",
      processing: "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md cursor-not-allowed",
      success: "bg-emerald-600 text-white shadow-md animate-pulse",
      error: "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md",
    },
  }

  const disabledClasses = isDisabled ? "opacity-60 cursor-not-allowed" : "hover:shadow-lg active:scale-95"

  return (
    <>
      <button
        onClick={handleOpenModal}
        disabled={isDisabled}
        className={`
          ${defaultClasses}
          ${appearanceMap[appearance][paymentStatus]}
          ${disabledClasses}
          ${className}
        `}
        title={isDisabled ? "Procesando pago..." : `Pagar $${amount.toFixed(2)}`}
      >
        {paymentStatus === "processing" ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Procesando...</span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-2">
              {leftIcon ?? <CreditCard className="w-4 h-4" />}
            </span>
            <span>{description}</span>
            <span className="text-sm font-normal opacity-90">${amount.toFixed(2)}</span>
          </>
        )}
      </button>

      {/* Mensaje de éxito flotante */}
      {isSuccess && lastTransactionId && (
        <div className="fixed bottom-4 right-4 bg-emerald-50 border border-emerald-200 rounded-lg p-4 shadow-lg animate-slide-up max-w-sm">
          <div className="flex gap-3 items-start">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-emerald-900">Pago procesado exitosamente</p>
              <p className="text-sm text-emerald-700 mt-1">ID: #{lastTransactionId}</p>
            </div>
          </div>
        </div>
      )}

      {/* Modal de login bancario */}
      {modalOpen && (
        <BankLoginModal
          isOpen={modalOpen}
          totalAmount={amount}
          shipmentCount={shipmentCount ?? 0}
          shipmentIds={shipmentIds ?? []}
          onClose={handleCloseModal}
          onTransactionComplete={(success, txnId) => {
            handlePaymentComplete(success, txnId)
          }}
        />
      )}

      {/* Estilos globales para animaciones */}
      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        :global(.animate-slide-up) {
          animation: slide-up 0.3s ease-out forwards;
        }
      `}</style>
    </>
  )
}
