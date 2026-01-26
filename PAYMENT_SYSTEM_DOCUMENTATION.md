# Sistema de Cobro Emulado - Documentación Completa

## 📋 Índice
1. [Descripción General](#descripción-general)
2. [Estructura de Archivos](#estructura-de-archivos)
3. [Instalación y Configuración](#instalación-y-configuración)
4. [Componentes](#componentes)
5. [Servicio Bancario](#servicio-bancario)
6. [Gestión de Estado](#gestión-de-estado)
7. [Base de Datos](#base-de-datos)
8. [Usuarios de Prueba](#usuarios-de-prueba)
9. [Guía de Uso](#guía-de-uso)
10. [Ejemplos](#ejemplos)

---

## Descripción General

Este es un **sistema de cobro bancario emulado** construido con React + TypeScript para Next.js. Simula el flujo completo de una transacción bancaria:

1. ✅ Usuario hace clic en el botón de pago
2. ✅ Se abre un modal con formulario de login bancario
3. ✅ Se validan las credenciales
4. ✅ Se verifica el saldo disponible
5. ✅ Se procesa el cobro (deduce del saldo)
6. ✅ Se registra la transacción

### Características

- **Emulación Realista**: Simula consultas a BD con delays de latencia
- **Validación Completa**: Credenciales, saldo, montos
- **UI Profesional**: Interfaz bancaria moderna y responsiva
- **Gestión de Estado Global**: Context API de React
- **Historial de Transacciones**: Registro de todos los pagos
- **TypeScript**: Código completamente tipado
- **Next.js Compatible**: Listo para integración

---

## Estructura de Archivos

```
proyecto/
├── lib/
│   └── bank-service.ts           # Servicio de simulación bancaria
├── components/
│   └── payment/
│       ├── PaymentButton.tsx      # Botón que inicia el flujo de pago
│       ├── BankLoginModal.tsx     # Modal de login y procesamiento
│       ├── BankUserPanel.tsx      # Panel que muestra usuario y saldo
│       └── TransactionHistory.tsx # Historial de transacciones
├── context/
│   └── BankContext.tsx            # Context para estado global
├── database/
│   └── bank_emulator.sql          # Script SQL para la BD
└── README.md                      # Esta documentación
```

---

## Instalación y Configuración

### 1. Clonar/Descargar el proyecto
```bash
cd tu-proyecto
```

### 2. Instalar dependencias
```bash
npm install
# o
pnpm install
```

### 3. Envolver la aplicación con BankProvider

En tu `app/layout.tsx` o componente raíz:

```tsx
import { BankProvider } from "@/context/BankContext"

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html>
      <body>
        <BankProvider>
          {children}
        </BankProvider>
      </body>
    </html>
  )
}
```

### 4. (Opcional) Configurar base de datos real

Para usar MySQL en lugar de la emulación en memoria:

```bash
# Ejecutar el script SQL
mysql -u root -p < database/bank_emulator.sql
```

Luego, modificar `lib/bank-service.ts` para conectarse a la BD.

---

## Componentes

### PaymentButton

**Ubicación**: `components/payment/PaymentButton.tsx`

Botón que inicia el flujo de pago.

#### Props
```typescript
type Props = {
  amount: number              // Monto a cobrar (requerido)
  description?: string        // Texto del botón (default: "Procesar pago")
  className?: string          // Clases CSS adicionales
  onPaymentStart?: () => void // Callback al iniciar
  onPaymentComplete?: (success: boolean, transactionId?: number) => void
  disabled?: boolean          // Desabilitar el botón
}
```

#### Uso
```tsx
import { PaymentButton } from "@/components/payment/PaymentButton"

export default function Shop() {
  return (
    <PaymentButton 
      amount={99.99} 
      description="Pagar producto"
      onPaymentComplete={(success, id) => {
        if (success) {
          console.log(`Pago exitoso: ${id}`)
        }
      }}
    />
  )
}
```

---

### BankLoginModal

**Ubicación**: `components/payment/BankLoginModal.tsx`

Modal que contiene el formulario de login y procesa el pago.

#### Props
```typescript
type Props = {
  amount: number                                        // Monto a pagar
  onClose: () => void                                  // Callback al cerrar
  onPaymentComplete?: (success: boolean, transactionId?: number) => void
}
```

Este componente se abre automáticamente desde `PaymentButton`.

#### Estados
- `idle`: Esperando entrada del usuario
- `logging-in`: Validando credenciales
- `processing`: Procesando pago
- `success`: Pago completado
- `error`: Error en la transacción

---

### BankUserPanel

**Ubicación**: `components/payment/BankUserPanel.tsx`

Muestra la información del usuario autenticado y su saldo.

#### Uso
```tsx
import { BankUserPanel } from "@/components/payment/BankUserPanel"

export default function Dashboard() {
  return <BankUserPanel />
}
```

#### Características
- Muestra usuario autenticado
- Saldo en tiempo real
- Botón para actualizar balance
- Botón de logout

---

### TransactionHistory

**Ubicación**: `components/payment/TransactionHistory.tsx`

Tabla con el historial completo de transacciones.

#### Uso
```tsx
import { TransactionHistory } from "@/components/payment/TransactionHistory"

export default function History() {
  return <TransactionHistory />
}
```

#### Información mostrada
- ID de transacción
- Descripción
- Monto
- Estado (Exitosa/Fallida)
- Fecha y hora

---

## Servicio Bancario

**Ubicación**: `lib/bank-service.ts`

Simula las operaciones de una base de datos bancaria.

### Tipos

```typescript
type BankUser = {
  id: number
  username: string
  balance: number
}

type Transaction = {
  id: number
  userId: number
  amount: number
  description: string
  timestamp: string
  status: "success" | "failed"
}

type PaymentResponse = {
  success: boolean
  transactionId?: number
  error?: string
  remainingBalance?: number
}
```

### Métodos

#### `bankService.login(username, password)`
Autentica un usuario.

```typescript
const response = await bankService.login("admin1", "123456")
if (response.success) {
  console.log(response.user) // { id: 1, username: "admin1", balance: 5000 }
}
```

#### `bankService.getBalance()`
Obtiene el saldo del usuario autenticado.

```typescript
const balance = await bankService.getBalance()
console.log(balance) // 5000
```

#### `bankService.processPayment(amount, description)`
Procesa un pago.

```typescript
const result = await bankService.processPayment(150, "Compra de producto")
if (result.success) {
  console.log(`Transacción #${result.transactionId}`)
  console.log(`Saldo restante: $${result.remainingBalance}`)
}
```

#### `bankService.getTransactionHistory()`
Obtiene el historial de transacciones del usuario.

```typescript
const history = await bankService.getTransactionHistory()
if (history.success) {
  history.transactions?.forEach(t => {
    console.log(`${t.description}: $${t.amount}`)
  })
}
```

#### `bankService.logout()`
Cierra la sesión actual.

```typescript
bankService.logout()
```

---

## Gestión de Estado

**Ubicación**: `context/BankContext.tsx`

Usa React Context API para gestionar el estado global del usuario bancario.

### Hook: `useBank()`

```typescript
const { 
  user,              // BankUser | null
  transactions,      // Transaction[]
  isLoading,         // boolean
  setUser,           // (user: BankUser | null) => void
  setTransactions,   // (t: Transaction[]) => void
  updateBalance,     // (balance: number) => void
  clearContext       // () => void
} = useBank()
```

### Uso

```tsx
import { useBank } from "@/context/BankContext"

export function MyComponent() {
  const { user, updateBalance } = useBank()

  if (!user) {
    return <p>Por favor, inicia sesión</p>
  }

  return (
    <div>
      <h1>Hola, {user.username}</h1>
      <p>Balance: ${user.balance.toFixed(2)}</p>
    </div>
  )
}
```

---

## Base de Datos

**Ubicación**: `database/bank_emulator.sql`

Script SQL para MySQL 5.7+.

### Tablas

#### `users_bank`
- `id`: INT (PK, Auto-increment)
- `username`: VARCHAR(50) UNIQUE
- `password_hash`: VARCHAR(255)
- `balance`: DECIMAL(10,2)
- `created_at`: TIMESTAMP
- `is_active`: BOOLEAN

#### `transactions`
- `id`: INT (PK, Auto-increment)
- `user_id`: INT (FK)
- `amount`: DECIMAL(10,2)
- `description`: VARCHAR(255)
- `status`: ENUM('success', 'failed', 'pending')
- `created_at`: TIMESTAMP

#### `user_sessions` (Opcional)
- Registra sesiones activas
- Incluye IP, User-Agent, token

### Vistas Incluidas

- `v_user_balance`: Balance y conteo de transacciones por usuario
- `v_transaction_history`: Historial con información del usuario

### Procedimientos Almacenados

- `sp_process_payment`: Procesa un pago de forma segura

---

## Usuarios de Prueba

Los siguientes usuarios están pre-cargados en el sistema emulado:

| Usuario | Contraseña | Balance Inicial |
|---------|-----------|-----------------|
| admin1  | 123456    | $5,000.00       |
| admin2  | 123456    | $2,500.50       |
| testuser| 123456    | $1,200.75       |

---

## Guía de Uso

### Flujo de Pago Completo

```tsx
"use client"

import { PaymentButton } from "@/components/payment/PaymentButton"
import { BankUserPanel } from "@/components/payment/BankUserPanel"
import { TransactionHistory } from "@/components/payment/TransactionHistory"

export default function CheckoutPage() {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Panel de usuario autenticado */}
      <div className="col-span-4">
        <BankUserPanel />
      </div>

      {/* Botón de pago */}
      <div className="col-span-4">
        <h2 className="text-2xl font-bold mb-4">Procesar Pago</h2>
        <PaymentButton 
          amount={149.99}
          description="Pagar suscripción anual"
          onPaymentComplete={(success, id) => {
            if (success) {
              alert(`¡Pago exitoso! ID: ${id}`)
            }
          }}
        />
      </div>

      {/* Historial de transacciones */}
      <div className="col-span-4">
        <h2 className="text-2xl font-bold mb-4">Historial</h2>
        <TransactionHistory />
      </div>
    </div>
  )
}
```

### Validaciones Automáticas

El sistema valida automáticamente:

✅ Campos de login no vacíos
✅ Credenciales válidas
✅ Usuario existe en el sistema
✅ Saldo suficiente
✅ Monto mayor a cero
✅ Usuario autenticado antes de procesar

### Manejo de Errores

```tsx
const handlePaymentComplete = (success: boolean, id?: number) => {
  if (success) {
    // Éxito - mostrar confirmación
    console.log(`Transacción #${id} completada`)
  } else {
    // Error - Usuario verá el mensaje en el modal
    // Puede reintentar
  }
}
```

---

## Ejemplos

### Ejemplo 1: Aplicación de E-commerce

```tsx
import { PaymentButton } from "@/components/payment/PaymentButton"

type Product = {
  id: number
  name: string
  price: number
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="border rounded-lg p-4">
      <h3 className="font-bold">{product.name}</h3>
      <p className="text-2xl font-bold text-green-600">${product.price}</p>
      
      <PaymentButton 
        amount={product.price}
        description={`Comprar ${product.name}`}
        onPaymentComplete={(success) => {
          if (success) {
            // Lógica de post-compra
          }
        }}
      />
    </div>
  )
}
```

### Ejemplo 2: Panel de Administración

```tsx
"use client"

import { useBank } from "@/context/BankContext"
import { BankUserPanel } from "@/components/payment/BankUserPanel"
import { TransactionHistory } from "@/components/payment/TransactionHistory"

export default function AdminPanel() {
  const { user, transactions } = useBank()

  return (
    <div className="space-y-6">
      <BankUserPanel />
      
      {user && (
        <div className="bg-blue-50 p-4 rounded">
          <p>Total de transacciones: {transactions.length}</p>
          <p>Exitosas: {transactions.filter(t => t.status === "success").length}</p>
        </div>
      )}
      
      <TransactionHistory />
    </div>
  )
}
```

### Ejemplo 3: Suscripción Mensual

```tsx
import { PaymentButton } from "@/components/payment/PaymentButton"

const SUBSCRIPTION_PLANS = {
  basic: { name: "Plan Básico", price: 9.99 },
  pro: { name: "Plan Pro", price: 29.99 },
  enterprise: { name: "Plan Enterprise", price: 99.99 }
}

export function SubscriptionSelector() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {Object.entries(SUBSCRIPTION_PLANS).map(([key, plan]) => (
        <div key={key} className="border rounded-lg p-6">
          <h3 className="font-bold text-lg">{plan.name}</h3>
          <p className="text-3xl font-bold">${plan.price}/mes</p>
          
          <PaymentButton 
            amount={plan.price}
            description={`Suscribir a ${plan.name}`}
          />
        </div>
      ))}
    </div>
  )
}
```

---

## Notas Importantes

### Para Desarrollo
- El sistema funciona completamente en memoria (sin BD real)
- Los datos se reinician al recargar la página
- Perfecto para prototipos y pruebas

### Para Producción
1. Conectar a una BD MySQL real
2. Implementar hash seguro de contraseñas (bcrypt)
3. Agregar autenticación con tokens JWT
4. Implementar encriptación SSL/TLS
5. Auditar y validar todas las transacciones
6. Implementar 2FA (autenticación de dos factores)

### Integración con APIs Reales
Para integrar con un backend real:

```typescript
// Modificar bank-service.ts
export const bankService = {
  async login(username: string, password: string) {
    const response = await fetch('/api/bank/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    })
    return response.json()
  }
  // ... etc
}
```

---

## Soporte

Para preguntas o problemas:

1. Revisar la consola del navegador para errores
2. Verificar que BankProvider esté correctamente envuelto
3. Confirmar que los usuarios de prueba están activos
4. Revisar el estado del Context con React DevTools

---

**Última actualización**: Enero 2026
**Versión**: 1.0.0
**Estado**: Producción Lista
