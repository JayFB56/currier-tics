/**
 * EJEMPLO DE INTEGRACIÓN COMPLETA
 * Página de checkout completa con todos los componentes
 * Ruta: app/checkout-example/page.tsx
 */

"use client"

import { useState } from "react"
import { PaymentButton } from "@/components/payment/PaymentButton"
import { BankUserPanel } from "@/components/payment/BankUserPanel"
import { TransactionHistory } from "@/components/payment/TransactionHistory"
import { useBank } from "@/context/BankContext"

// Tipos para productos
type CartItem = {
  id: number
  name: string
  price: number
  quantity: number
}

// Datos de ejemplo
const SAMPLE_PRODUCTS: CartItem[] = [
  { id: 1, name: "Suscripción Premium - 1 Mes", price: 29.99, quantity: 1 },
  { id: 2, name: "Hosting Anual", price: 119.99, quantity: 1 },
  { id: 3, name: "Soporte 24/7", price: 19.99, quantity: 1 },
]

export default function CheckoutExamplePage() {
  const { user } = useBank()
  const [cart, setCart] = useState<CartItem[]>(SAMPLE_PRODUCTS)
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success">(
    "idle"
  )

  // Calcular total
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const tax = subtotal * 0.08 // 8% tax
  const total = subtotal + tax

  // Manejar actualización de cantidad
  const updateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      setCart(cart.filter(item => item.id !== id))
    } else {
      setCart(
        cart.map(item =>
          item.id === id ? { ...item, quantity } : item
        )
      )
    }
  }

  // Manejar finalización del pago
  const handlePaymentComplete = (success: boolean, transactionId?: string) => {
    if (success) {
      setPaymentStatus("success")
      setTimeout(() => {
        setCart([])
        setPaymentStatus("idle")
      }, 3000)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Encabezado */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Checkout - Sistema de Pago
          </h1>
          <p className="text-gray-600">
            Ejemplo completo de integración del sistema de cobro bancario emulado
          </p>
        </div>

        {/* Grid principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Columna izquierda - Carrito y resumen */}
          <div className="lg:col-span-2 space-y-6">
            {/* Carrito */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Tu Carrito ({cart.length} items)
              </h2>

              {cart.length > 0 ? (
                <div className="space-y-4">
                  {cart.map(item => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                    >
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">
                          {item.name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          ${item.price.toFixed(2)} x {item.quantity}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Cantidad */}
                        <div className="flex border border-gray-300 rounded-lg">
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            className="px-3 py-1 text-gray-600 hover:bg-gray-200"
                          >
                            −
                          </button>
                          <span className="px-4 py-1 bg-gray-100">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            className="px-3 py-1 text-gray-600 hover:bg-gray-200"
                          >
                            +
                          </button>
                        </div>

                        {/* Precio total del item */}
                        <div className="text-right min-w-[100px]">
                          <p className="font-bold text-gray-900">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>

                        {/* Botón eliminar */}
                        <button
                          onClick={() =>
                            updateQuantity(item.id, 0)
                          }
                          className="ml-2 px-3 py-1 text-red-600 hover:bg-red-50 rounded transition"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-600 text-lg">
                    Tu carrito está vacío
                  </p>
                </div>
              )}
            </div>

            {/* Resumen de precios */}
            {cart.length > 0 && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Resumen de Orden
                </h3>

                <div className="space-y-3 mb-6 pb-6 border-b">
                  <div className="flex justify-between text-gray-700">
                    <span>Subtotal:</span>
                    <span className="font-semibold">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Impuestos (8%):</span>
                    <span className="font-semibold">
                      ${tax.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center mb-6">
                  <span className="text-xl font-bold text-gray-900">
                    Total:
                  </span>
                  <span className="text-3xl font-bold text-green-600">
                    ${total.toFixed(2)}
                  </span>
                </div>

                {/* Botón de pago */}
                <PaymentButton
                  amount={total}
                  description="Procesar pago"
                  onPaymentComplete={handlePaymentComplete}
                  disabled={cart.length === 0}
                />
              </div>
            )}

            {/* Mensaje de éxito */}
            {paymentStatus === "success" && (
              <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded">
                <h3 className="font-bold text-green-900 mb-2">
                  ¡Pago procesado exitosamente!
                </h3>
                <p className="text-green-700">
                  Gracias por tu compra. Tu orden ha sido registrada.
                </p>
              </div>
            )}
          </div>

          {/* Columna derecha - Usuario y historial */}
          <div className="space-y-6">
            {/* Panel de usuario */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Tu Cuenta
              </h2>
              <BankUserPanel />
            </div>

            {/* Info de la orden */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="font-bold text-blue-900 mb-4">
                Información de la Orden
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-blue-700">Items:</span>
                  <span className="font-semibold text-blue-900">
                    {cart.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700">Subtotal:</span>
                  <span className="font-semibold text-blue-900">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700">Impuestos:</span>
                  <span className="font-semibold text-blue-900">
                    ${tax.toFixed(2)}
                  </span>
                </div>
                <hr className="my-2 border-blue-200" />
                <div className="flex justify-between">
                  <span className="font-bold text-blue-900">Total:</span>
                  <span className="font-bold text-green-600">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Métodos de pago */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-bold text-gray-900 mb-4">
                Método de Pago
              </h3>
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
                </svg>
                <div>
                  <p className="font-semibold text-gray-900">
                    Banco Virtual
                  </p>
                  <p className="text-sm text-gray-600">
                    Transacción segura
                  </p>
                </div>
              </div>
            </div>

            {/* Usuarios de prueba */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
              <h3 className="font-bold text-amber-900 mb-3">
                Usuarios de Prueba
              </h3>
              <div className="space-y-2 text-xs">
                <div>
                  <p className="font-semibold text-amber-900">admin1</p>
                  <p className="text-amber-700">Contraseña: 123456</p>
                  <p className="text-amber-600">Saldo: $5,000.00</p>
                </div>
                <div>
                  <p className="font-semibold text-amber-900">admin2</p>
                  <p className="text-amber-700">Contraseña: 123456</p>
                  <p className="text-amber-600">Saldo: $2,500.50</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Historial de transacciones - Ancho completo */}
        {user && (
          <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Historial de Transacciones
            </h2>
            <TransactionHistory />
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-gray-300 text-center text-gray-600">
          <p>
            Este es un ejemplo de integración del Sistema de Cobro Emulado
          </p>
          <p className="text-sm mt-2">
            Los datos se mantienen en memoria y se reinician al recargar
          </p>
        </div>
      </div>
    </div>
  )
}
