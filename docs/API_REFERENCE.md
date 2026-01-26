/**
 * API REFERENCE - Sistema de Pagos Courier
 * Referencia técnica detallada de todas las interfaces y tipos
 * Ruta: docs/API_REFERENCE.md
 */

# API Reference - Sistema de Pagos Courier

## BankLoginModal

### Props

```typescript
interface BankLoginModalProps {
  isOpen: boolean
  totalAmount: number
  shipmentCount: number
  shipmentIds: string[]
  onClose: () => void
  onTransactionComplete: (success: boolean, transactionId?: string) => void
}
```

#### Parámetros

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|----------|------------|
| `isOpen` | `boolean` | ✅ | Controla visibilidad del modal |
| `totalAmount` | `number` | ✅ | Monto total a pagar (ej: 100.50) |
| `shipmentCount` | `number` | ✅ | Cantidad de envíos (ej: 3) |
| `shipmentIds` | `string[]` | ✅ | Array de IDs de envíos |
| `onClose` | `() => void` | ✅ | Callback cuando modal cierra |
| `onTransactionComplete` | `(success, txnId?) => void` | ✅ | Callback con resultado |

#### Ejemplo

```typescript
<BankLoginModal
  isOpen={true}
  totalAmount={150.75}
  shipmentCount={2}
  shipmentIds={['ship_001', 'ship_002']}
  onClose={() => setModalOpen(false)}
  onTransactionComplete={(success, transactionId) => {
    if (success) {
      console.log('Transacción exitosa:', transactionId)
      updateUI()
    }
  }}
/>
```

---

## ClientShipmentsTable

### Props

```typescript
interface ClientShipmentsTableProps {
  clientId: string
  shipments: Shipment[]
  onShipmentUpdate?: (shipmentId: string, updates: Partial<Shipment>) => void
}
```

### Data Types

```typescript
interface Shipment {
  id: string                                    // Identificador único
  clientId: string                              // ID del cliente propietario
  weight: number                                // Peso en kg
  category: 'standard' | 'technology' | 'clothing' | '4x4'
  status: 'Ready' | 'Processing' | 'Pagado' | 'Delivered'
  createdAt: Date                               // Fecha de creación
  paidAt?: Date                                 // Fecha de pago
  transactionId?: string                        // ID de transacción si fue pagado
}
```

#### Ejemplo de Shipment

```typescript
const shipment: Shipment = {
  id: 'ship_12345',
  clientId: 'client_001',
  weight: 2.5,
  category: 'technology',
  status: 'Ready',
  createdAt: new Date('2024-01-15'),
}

// Después de pago
const paidShipment: Shipment = {
  ...shipment,
  status: 'Pagado',
  paidAt: new Date(),
  transactionId: 'TXN-1705257000000-abc123',
}
```

---

## useBankTransaction Hook

### Exported Interface

```typescript
function useBankTransaction(): {
  state: BankTransactionState
  validateAuthentication: (payload: BankLoginPayload) => Promise<ClientBankAccount | null>
  validateFunds: (clientWallet: number, requiredAmount: number) => boolean
  processTransaction: (payload: TransactionPayload, clientId: string) => Promise<TransactionResult>
  resetState: () => void
  logout: () => void
}
```

### BankTransactionState

```typescript
interface BankTransactionState {
  isLoading: boolean                     // Estado general de carga
  isAuthenticating: boolean              // Validando credenciales
  isProcessing: boolean                  // Procesando transacción
  authenticatedClient: ClientBankAccount | null
  selectedAdminWallet: AdminWallet | null
  transactionResult: TransactionResult | null
  error: string | null
}
```

### Method: validateAuthentication

Valida credenciales contra la base de datos simulada.

```typescript
const client = await validateAuthentication({
  username: 'garcia_import',
  password: 'secure_pass_001',
})

// Retorna:
// {
//   id: 'client_001',
//   name: 'García Import',
//   email: 'contacto@garcia-import.com',
//   bankUsername: 'garcia_import',
//   bankPassword: 'secure_pass_001',
//   fundsWallet: 3500.00
// } ← en caso de éxito

// null ← en caso de fallo
```

**Latencia simulada:** 800ms

### Method: validateFunds

Verifica si hay fondos suficientes.

```typescript
const hasFunds = validateFunds(3500.00, 150.50)  // true
const hasFunds2 = validateFunds(100.00, 150.50)  // false
```

**Parámetros:**
- `clientWallet: number` - Saldo disponible
- `requiredAmount: number` - Monto a debitar

**Retorna:** `boolean`

### Method: processTransaction

Procesa la transacción completa.

```typescript
const result = await processTransaction(
  {
    amount: 150.50,
    shipmentIds: ['ship_001', 'ship_002'],
    shipmentCount: 2,
  },
  'client_001'
)

// Retorna:
// {
//   success: true,
//   transactionId: 'TXN-1705257000000-abc123',
//   amount: 150.50,
//   fromClient: { /* ClientBankAccount */ },
//   sourceWalletBefore: 3500.00,
//   sourceWalletAfter: 3349.50,
//   destinationWallet: { /* AdminWallet */ },
//   timestamp: Date,
//   shipmentCount: 2
// }
```

**Latencia simulada:** 1500ms

### Method: resetState

Limpia el estado a valores iniciales.

```typescript
resetState()
// Borra: authenticatedClient, transactionResult, error, etc.
```

### Method: logout

Desautentica el cliente actual manteniendo otros datos.

```typescript
logout()
// Limpia: authenticatedClient, transactionResult, error
```

---

## BankDataManager

### Singleton Access

```typescript
import { BankDataManager } from '@/data/mockBankData'

const manager = BankDataManager.getInstance()
```

### Methods

#### getClientByCredentials

```typescript
const client = manager.getClientByCredentials('garcia_import', 'secure_pass_001')

// Retorna:
// {
//   id: 'client_001',
//   name: 'García Import',
//   email: 'contacto@garcia-import.com',
//   bankUsername: 'garcia_import',
//   bankPassword: 'secure_pass_001',
//   fundsWallet: 3500.00
// } ← si es correcto

// null ← si es incorrecto
```

#### getClientById

```typescript
const client = manager.getClientById('client_001')
```

#### getAllClients

```typescript
const clients = manager.getAllClients()
// Retorna: ClientBankAccount[] con todos los 4 clientes
```

#### getAdminWallet

```typescript
const wallet = manager.getAdminWallet('tracking_wallet_1')

// Retorna:
// {
//   id: 'admin_1',
//   walletId: 'tracking_wallet_1',
//   balance: 0.00,
//   transactions: []
// }
```

#### getAllAdminWallets

```typescript
const wallets = manager.getAllAdminWallets()
// Retorna: AdminWallet[] con todos los 4 wallets
```

#### getRandomAdminWallet

```typescript
const wallet = manager.getRandomAdminWallet()
// Selecciona aleatoriamente uno de los 4 wallets usando Math.random()
```

#### updateClientWallet

```typescript
const success = manager.updateClientWallet('client_001', 3349.50)
// Retorna: boolean
```

#### updateAdminWallet

```typescript
const success = manager.updateAdminWallet(
  'tracking_wallet_1',
  150.50,
  {
    id: 'TXN-123',
    fromClientId: 'client_001',
    amount: 150.50,
    shipmentIds: ['ship_001', 'ship_002'],
    shipmentCount: 2,
    timestamp: new Date(),
    sourceWalletBefore: 3500.00,
    sourceWalletAfter: 3349.50,
    destinationWalletBefore: 0.00,
    destinationWalletAfter: 150.50,
  }
)
// Retorna: boolean
```

#### calculateShippingCost

```typescript
const cost = manager.calculateShippingCost(2.5, 'standard')
// Retorna: 11.25

const cost2 = manager.calculateShippingCost(0.8, 'technology')
// Retorna: 19.2
```

**Categorías válidas:** `'standard' | 'technology' | 'clothing' | '4x4'`

#### getShippingRate

```typescript
const rate = manager.getShippingRate('technology')

// Retorna:
// {
//   category: 'technology',
//   baseFleetPerKg: 3.5,
//   handlingFee: 15.0,
//   customsMultiplier: 1.5
// }
```

#### getAllShippingRates

```typescript
const rates = manager.getAllShippingRates()
// Retorna: ShippingRate[] con las 4 categorías
```

---

## Data Types

### ClientBankAccount

```typescript
interface ClientBankAccount {
  id: string                    // 'client_001' a 'client_004'
  name: string                  // Nombre de empresa
  email: string                 // Email de contacto
  bankUsername: string          // Para autenticación
  bankPassword: string          // Para autenticación
  fundsWallet: number           // Saldo en pesos
}
```

### AdminWallet

```typescript
interface AdminWallet {
  id: string                    // 'admin_1' a 'admin_4'
  walletId: string              // 'tracking_wallet_1' a 'tracking_wallet_4'
  balance: number               // Saldo acumulado
  transactions: AdminTransaction[] // Historial
}
```

### AdminTransaction

```typescript
interface AdminTransaction {
  id: string                          // ID único de transacción
  fromClientId: string                // Cliente que pagó
  amount: number                      // Monto
  shipmentIds: string[]               // Envíos pagados
  shipmentCount: number               // Cantidad de envíos
  timestamp: Date                     // Cuándo ocurrió
  sourceWalletBefore: number          // Saldo antes (cliente)
  sourceWalletAfter: number           // Saldo después (cliente)
  destinationWalletBefore: number     // Saldo antes (admin)
  destinationWalletAfter: number      // Saldo después (admin)
}
```

### ShippingRate

```typescript
interface ShippingRate {
  category: string              // 'standard', 'technology', 'clothing', '4x4'
  baseFleetPerKg: number        // $/kg
  handlingFee: number           // Tarifa fija
  customsMultiplier: number     // Multiplicador aduanero
}
```

### TransactionResult

```typescript
interface TransactionResult {
  success: boolean
  transactionId: string
  amount: number
  fromClient: ClientBankAccount
  sourceWalletBefore: number
  sourceWalletAfter: number
  destinationWallet: AdminWallet
  timestamp: Date
  shipmentCount: number
  error?: string               // Solo si success: false
}
```

---

## Shipping Categories Detail

### standard
```
Fórmula: (kg × 2.50 × 1.0) + 5.00
Ejemplo 2kg: (2 × 2.50 × 1.0) + 5.00 = $10.00
Uso: Envíos generales, documentos
```

### technology
```
Fórmula: (kg × 3.50 × 1.5) + 15.00
Ejemplo 2kg: (2 × 3.50 × 1.5) + 15.00 = $25.50
Uso: Electrónica, computadoras, devices
```

### clothing
```
Fórmula: (kg × 2.00 × 1.1) + 3.00
Ejemplo 2kg: (2 × 2.00 × 1.1) + 3.00 = $7.40
Uso: Ropa, textiles
```

### 4x4
```
Fórmula: (kg × 5.00 × 2.0) + 25.00
Ejemplo 2kg: (2 × 5.00 × 2.0) + 25.00 = $45.00
Uso: Carga pesada, especial, fuera de ruta
```

---

## Error Messages

Los errores posibles incluyen:

```
"Credenciales inválidas. Por favor, intente nuevamente."
"Fondos insuficientes para procesar esta transacción"
"Cliente no encontrado"
"Error desconocido"
"Error en autenticación: {message}"
```

---

## TypeScript Compliance

Todo el código utiliza:
- ✅ Strict mode habilitado
- ✅ Tipos explícitos en funciones
- ✅ Interfaces completamente definidas
- ✅ Generics cuando aplica
- ✅ Union types para opciones limitadas

---

## Version Info

- **Sistema:** Payment Gateway Courier v1.0
- **Tecnología:** Next.js 13+, React 18+, TypeScript 4.9+
- **Estado:** Production-ready (simulación)

---

## Changelog

### v1.0 (Initial Release)
- ✅ BankLoginModal con 5 fases
- ✅ ClientShipmentsTable integrada
- ✅ useBankTransaction hook
- ✅ BankDataManager singleton
- ✅ 4 clientes de prueba
- ✅ 4 admin wallets
- ✅ Cálculo de tarifas
- ✅ Documentación completa
