/**
 * INTEGRATION GUIDE - Sistema de Pagos para Courier
 * Guía completa de integración y uso del módulo de pagos
 * Ruta: docs/COURIER_PAYMENT_INTEGRATION.md
 */

# Sistema de Pagos Courier - Guía de Integración

## Arquitectura General

El sistema de pagos courier está construido con una arquitectura modular que separa:

1. **Capa de Datos** (`data/mockBankData.ts`) - Gestión centralizada de clientes y wallets
2. **Capa de Lógica** (`hooks/useBankTransaction.ts`) - Orquestación de transacciones
3. **Capa de Presentación** - Componentes React (Modal, Tabla de envíos)

```
┌─────────────────────────────────────────────┐
│         ClientShipmentsTable                │
│  (Tabla de envíos + Botones de pago)        │
└────────────────┬────────────────────────────┘
                 │
         ┌───────┴────────┐
         │                │
    ┌────▼─────┐    ┌────▼────────────┐
    │ Pagar    │    │ Pagar Todo      │
    │(Ind.)    │    │(Lotes)          │
    └────┬─────┘    └────┬────────────┘
         │                │
         └───────┬────────┘
                 │
         ┌───────▼──────────────┐
         │  BankLoginModal      │
         │  (5 fases)           │
         │ - login              │
         │ - confirmation       │
         │ - processing         │
         │ - success            │
         │ - error              │
         └───────┬──────────────┘
                 │
         ┌───────▼──────────────┐
         │useBankTransaction    │
         │  Hook                │
         │ - validateAuth       │
         │ - validateFunds      │
         │ - processTransaction │
         └───────┬──────────────┘
                 │
         ┌───────▼──────────────┐
         │BankDataManager       │
         │  Singleton           │
         │ - Clientes (4)       │
         │ - Admin Wallets (4)  │
         │ - Cálculo tarifas    │
         └──────────────────────┘
```

## Componentes

### 1. BankLoginModal (BankLoginModalV2.tsx)

Modal multi-fase para autenticación y confirmación de pagos.

**Props:**
```typescript
interface BankLoginModalProps {
  isOpen: boolean                           // Control de visibilidad
  totalAmount: number                       // Monto total a pagar
  shipmentCount: number                     // Cantidad de envíos
  shipmentIds: string[]                     // IDs de envíos
  onClose: () => void                       // Callback de cierre
  onTransactionComplete: (success: boolean, transactionId?: string) => void
}
```

**Fases:**
- `login`: Entrada de credenciales bancarias
- `confirmation`: Revisión de saldo y monto
- `processing`: Simulación de procesamiento (1500ms)
- `success`: Confirmación de transacción completada
- `error`: Mensaje de error con opción de reintento

**Ejemplo de uso:**
```typescript
<BankLoginModal
  isOpen={isModalOpen}
  totalAmount={totalCost}
  shipmentCount={selectedIds.length}
  shipmentIds={selectedIds}
  onClose={() => setIsModalOpen(false)}
  onTransactionComplete={(success, txnId) => {
    if (success) {
      updateShipmentStatus(selectedIds, 'Pagado')
    }
  }}
/>
```

### 2. ClientShipmentsTable (ClientShipmentsTable.tsx)

Tabla de envíos con integración de pago.

**Props:**
```typescript
interface ClientShipmentsTableProps {
  clientId: string                          // ID del cliente
  shipments: Shipment[]                     // Lista de envíos
  onShipmentUpdate?: (shipmentId: string, updates: Partial<Shipment>) => void
}
```

**Shipment Interface:**
```typescript
interface Shipment {
  id: string
  clientId: string
  weight: number
  category: 'standard' | 'technology' | 'clothing' | '4x4'
  status: 'Ready' | 'Processing' | 'Pagado' | 'Delivered'
  createdAt: Date
  paidAt?: Date
  transactionId?: string
}
```

**Características:**
- Tabla responsiva con información de envíos
- Cálculo automático de costo por categoría
- Botón individual "Pagar" (habilitado solo si status='Ready')
- Botón "Pagar Todo" con cálculo de total
- Integración con BankLoginModal
- Actualización de estado post-transacción

**Ejemplo de uso:**
```typescript
const [shipments, setShipments] = useState<Shipment[]>(initialShipments)

<ClientShipmentsTable
  clientId="client_001"
  shipments={shipments}
  onShipmentUpdate={(id, updates) => {
    setShipments(prev => 
      prev.map(s => s.id === id ? {...s, ...updates} : s)
    )
  }}
/>
```

### 3. useBankTransaction Hook

Orquestación de lógica de transacciones bancarias.

**State:**
```typescript
interface BankTransactionState {
  isLoading: boolean                        // Estado general de carga
  isAuthenticating: boolean                 // Autenticando credenciales
  isProcessing: boolean                     // Procesando transacción
  authenticatedClient: ClientBankAccount | null
  selectedAdminWallet: AdminWallet | null
  transactionResult: TransactionResult | null
  error: string | null
}
```

**Métodos:**

#### validateAuthentication(payload)
- Valida credenciales bancarias
- Simula 800ms de latencia
- Retorna ClientBankAccount o null

```typescript
const client = await validateAuthentication({
  username: 'garcia_import',
  password: 'secure_pass_001'
})
```

#### validateFunds(clientWallet, requiredAmount)
- Verifica fondos disponibles
- Retorna boolean

```typescript
const hasFunds = validateFunds(client.fundsWallet, totalAmount)
```

#### processTransaction(payload, clientId)
- Procesa la transacción completa
- Simula 1500ms de latencia
- Actualiza wallets atómicamente
- Selecciona wallet admin aleatorio

```typescript
const result = await processTransaction(
  { amount, shipmentIds, shipmentCount },
  'client_001'
)
```

#### resetState()
- Limpia estado a valores iniciales

#### logout()
- Desautentica cliente actual

### 4. BankDataManager (Singleton)

Gestión centralizada de datos bancarios.

**Métodos disponibles:**

```typescript
// Acceso a singleton
const manager = BankDataManager.getInstance()

// Clientes
getClientByCredentials(username, password): ClientBankAccount | null
getClientById(clientId): ClientBankAccount | null
getAllClients(): ClientBankAccount[]
updateClientWallet(clientId, newBalance): boolean

// Admin Wallets
getAdminWallet(walletId): AdminWallet | null
getAllAdminWallets(): AdminWallet[]
getRandomAdminWallet(): AdminWallet  // Usa Math.random()
updateAdminWallet(walletId, newBalance, transaction?): boolean

// Cálculos
calculateShippingCost(weight, category): number
getShippingRate(category): ShippingRate | null
getAllShippingRates(): ShippingRate[]
```

## Datos Iniciales

### Clientes (4 cuentas)
| Username | Contraseña | Nombre | Saldo Inicial |
|----------|-----------|--------|---------------|
| garcia_import | secure_pass_001 | García Import | $3,500.00 |
| lopez_commerce | secure_pass_002 | López Commerce | $5,000.00 |
| mirador_dist | secure_pass_003 | Mirador Dist | $2,750.00 |
| retail_solutions | secure_pass_004 | Retail Solutions | $4,200.00 |

**Saldo Total:** $15,450.00

### Admin Wallets (4 cuentas de recepción)
- tracking_wallet_1
- tracking_wallet_2
- tracking_wallet_3
- tracking_wallet_4

**Distribución:** Aleatoria via Math.random()

## Cálculo de Tarifas

### Fórmula General
```
Costo Total = (Peso × Tarifa Base × Multiplicador Aduanero) + Tarifa de Manejo
```

### Categorías y Tarifas

| Categoría | Base $/kg | Manejo | Aduanal | Ejemplo (2kg) |
|-----------|-----------|--------|---------|--------------|
| standard | $2.50 | $5.00 | 1.0x | ($2.50×2×1.0)+$5=$10.00 |
| technology | $3.50 | $15.00 | 1.5x | ($3.50×2×1.5)+$15=$25.50 |
| clothing | $2.00 | $3.00 | 1.1x | ($2.00×2×1.1)+$3=$7.40 |
| 4x4 | $5.00 | $25.00 | 2.0x | ($5.00×2×2.0)+$25=$45.00 |

**Ejemplos de cálculo:**
- 2.5kg standard: (2.5×2.50×1.0)+5.00 = **$11.25**
- 0.8kg technology: (0.8×3.50×1.5)+15.00 = **$19.20**
- 1.2kg clothing: (1.2×2.00×1.1)+3.00 = **$5.64**
- 5.0kg 4x4: (5.0×5.00×2.0)+25.00 = **$75.00**

## Flujo de Transacción

### 1. Pago Individual

```
Usuario selecciona "Pagar" en un envío
       ↓
Modal abre fase "login"
       ↓
Usuario ingresa credenciales
       ↓
Validación (800ms simulado)
       ↓
Fase "confirmation" - muestra saldo y monto
       ↓
Usuario confirma
       ↓
Fase "processing" (1500ms simulado)
       ↓
BankDataManager:
  - Resta monto de client.fundsWallet
  - Suma monto a random adminWallet
  - Crea AdminTransaction record
       ↓
Fase "success" - muestra ID transacción
       ↓
Componente padre actualiza estado de envío a "Pagado"
```

### 2. Pago Por Lotes ("Pagar Todo")

```
Usuario hace clic "Pagar Todo"
       ↓
Se seleccionan TODOS los envíos con status='Ready'
       ↓
Se calcula suma de costos usando calculateShippingCost()
       ↓
Modal abre con total y cantidad de envíos
       ↓
[Mismo flujo que pago individual, pero con múltiples shipmentIds]
       ↓
Después de éxito, TODOS los envíos seleccionados
se actualizan a status='Pagado'
```

## Estados de Transacción

### Phases del Modal
```
login ─────────────┬────────→ error
                   │
              validation
                   │
           confirmation ────────→ error
                   │
            processing (1500ms)
                   │
          ┌────────┴────────┐
          │                 │
       success            error
```

### Estados de Envío
- **Ready**: Listo para pagar
- **Processing**: Pago en progreso
- **Pagado**: Pagado exitosamente (con transactionId)
- **Delivered**: Entregado

## Integración en Página Existente

### Paso 1: Importar componente
```typescript
import { ClientShipmentsTable } from '@/components/dashboard/ClientShipmentsTable'
import type { Shipment } from '@/components/dashboard/ClientShipmentsTable'
```

### Paso 2: Preparar datos de envíos
```typescript
const [shipments, setShipments] = useState<Shipment[]>([
  {
    id: 'ship_001',
    clientId: 'client_001',
    weight: 2.5,
    category: 'standard',
    status: 'Ready',
    createdAt: new Date(),
  },
  // ... más envíos
])
```

### Paso 3: Renderizar componente
```typescript
<ClientShipmentsTable
  clientId="client_001"
  shipments={shipments}
  onShipmentUpdate={(id, updates) => {
    setShipments(prev =>
      prev.map(s => s.id === id ? {...s, ...updates} : s)
    )
  }}
/>
```

## Testing

### Credenciales de Prueba
Todas las credenciales están disponibles en el modal (para referencia rápida):
- garcia_import / secure_pass_001
- lopez_commerce / secure_pass_002
- mirador_dist / secure_pass_003
- retail_solutions / secure_pass_004

### Flujos de Prueba Recomendados

**Test 1: Pago Individual**
1. Abre tabla de envíos
2. Hace clic en "Pagar" en cualquier envío "Ready"
3. Ingresa: garcia_import / secure_pass_001
4. Confirma el pago
5. Verifica que envío se marque como "Pagado"

**Test 2: Fondos Insuficientes**
1. Selecciona mirador_dist (saldo: $2,750)
2. Intenta pagar múltiples envíos que superen $2,750
3. Verifica que botón "Confirmar" está deshabilitado

**Test 3: Pago Por Lotes**
1. Asegura que hay varios envíos con status='Ready'
2. Hace clic en "Pagar Todo"
3. Modal calcula suma correcta de todos los envíos Ready
4. Completa autenticación
5. Verifica que TODOS se marcan como "Pagado"

**Test 4: Credenciales Inválidas**
1. Intenta login con usuario incorrecto
2. Sistema muestra error
3. Opción de "Intentar Nuevamente" funciona

## Debugging

### Verificar estado de transacción
```typescript
const { state } = useBankTransaction()
console.log('Client:', state.authenticatedClient)
console.log('Admin Wallet:', state.selectedAdminWallet)
console.log('Result:', state.transactionResult)
```

### Verificar saldos en tiempo real
```typescript
const manager = BankDataManager.getInstance()
const client = manager.getClientById('client_001')
console.log('Client wallet:', client?.fundsWallet)

const wallet = manager.getAdminWallet('tracking_wallet_1')
console.log('Admin wallet:', wallet?.balance)
```

### Calcular costo de envío
```typescript
const manager = BankDataManager.getInstance()
const cost = manager.calculateShippingCost(2.5, 'standard')
console.log('Cost:', cost) // $11.25
```

## Notas de Implementación

- **Atomicidad**: Las actualizaciones de wallets se hacen atómicamente
- **Persistencia**: Datos persisten en memoria durante la sesión
- **Aleatoriedad**: Admin wallet se selecciona con Math.random()
- **Latencia simulada**: Auth 800ms, Processing 1500ms
- **Type Safety**: Sistema completamente tipado en TypeScript
- **Error Handling**: Todos los errores se capturan y se muestran al usuario

## Próximos Pasos (Opcional)

Para integración en producción:
1. Reemplazar simulación de latencia con llamadas a API real
2. Persistir datos en base de datos (MongoDB, PostgreSQL)
3. Implementar autenticación real con OAuth/JWT
4. Agregar logging y auditoría
5. Implementar reintentos con exponential backoff
6. Agregar confirmación por SMS/email
7. Integración con payment gateway real (Stripe, etc.)
