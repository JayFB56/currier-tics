/**
 * QUICK START - Sistema de Pagos Courier
 * Guía rápida para comenzar a usar el sistema
 * Ruta: docs/QUICK_START.md
 */

# Quick Start - Sistema de Pagos Courier

## ⚡ 5 minutos para empezar

### 1. Ver Demo (2 minutos)

```bash
# Asumiendo que ya tienes el servidor Next.js corriendo:
npm run dev
# Abre en navegador: http://localhost:3000/shipments-demo
```

### 2. Probar Transacción (3 minutos)

1. En la página de demo, haz clic en **"Pagar Todo"** o en el botón **"Pagar"** de cualquier envío
2. En el modal, ingresa credenciales:
   - Usuario: `garcia_import`
   - Contraseña: `secure_pass_001`
3. Haz clic en **"Continuar"**
4. Revisa el saldo disponible y haz clic en **"Confirmar Pago"**
5. Espera a que se procese (1.5 segundos simulados)
6. ¡Verás la confirmación de transacción!

## 📦 Componentes Principales

### ClientShipmentsTable
Tabla de envíos con pagos integrados.

```typescript
import { ClientShipmentsTable } from '@/components/dashboard/ClientShipmentsTable'
import type { Shipment } from '@/components/dashboard/ClientShipmentsTable'

// Datos de ejemplo
const shipments: Shipment[] = [
  {
    id: 'ship_001',
    clientId: 'client_001',
    weight: 2.5,
    category: 'standard',
    status: 'Ready',
    createdAt: new Date(),
  },
]

// Renderizar
<ClientShipmentsTable
  clientId="client_001"
  shipments={shipments}
  onShipmentUpdate={(id, updates) => {
    // Manejar actualizaciones
  }}
/>
```

### BankLoginModal
Modal de autenticación y pago (automático, usualmente).

```typescript
import { BankLoginModal } from '@/components/payment/BankLoginModalV2'

<BankLoginModal
  isOpen={isOpen}
  totalAmount={100.50}
  shipmentCount={2}
  shipmentIds={['ship_001', 'ship_002']}
  onClose={() => setIsOpen(false)}
  onTransactionComplete={(success, txnId) => {
    console.log('Pago:', success, txnId)
  }}
/>
```

### useBankTransaction
Hook para lógica de transacciones (automático en componentes).

```typescript
import { useBankTransaction } from '@/hooks/useBankTransaction'

const {
  state,
  validateAuthentication,
  validateFunds,
  processTransaction,
  resetState,
  logout,
} = useBankTransaction()

// Usar en lógica personalizada
const client = await validateAuthentication({
  username: 'garcia_import',
  password: 'secure_pass_001',
})
```

## 🔐 Credenciales de Prueba

4 cuentas disponibles (todas funcionan igual):

```
Usuario: garcia_import
Contraseña: secure_pass_001
Saldo: $3,500.00

Usuario: lopez_commerce
Contraseña: secure_pass_002
Saldo: $5,000.00

Usuario: mirador_dist
Contraseña: secure_pass_003
Saldo: $2,750.00

Usuario: retail_solutions
Contraseña: secure_pass_004
Saldo: $4,200.00
```

## 💰 Cálculo de Tarifas

Automático basado en peso y categoría:

```typescript
// Fórmula: (peso × tarifa_base × aduanal) + manejo

// Standard: $2.50/kg, $5 manejo, aduanal 1.0x
// 2.5kg = (2.5 × 2.50 × 1.0) + 5 = $11.25

// Technology: $3.50/kg, $15 manejo, aduanal 1.5x
// 0.8kg = (0.8 × 3.50 × 1.5) + 15 = $19.20

// Clothing: $2.00/kg, $3 manejo, aduanal 1.1x
// 1.2kg = (1.2 × 2.00 × 1.1) + 3 = $5.64

// 4x4: $5.00/kg, $25 manejo, aduanal 2.0x
// 5.0kg = (5.0 × 5.00 × 2.0) + 25 = $75.00
```

## 🔄 Flujo de Pago

```
Selecciona envío(s) "Ready"
    ↓
Ingresa credenciales bancarias
    ↓
Sistema valida credenciales (800ms)
    ↓
Revisa saldo disponible
    ↓
Confirma pago
    ↓
Sistema procesa transacción (1500ms)
    ↓
Actualiza: Client wallet -X, Admin wallet +X
    ↓
Envío(s) cambian a "Pagado"
    ↓
¡Listo!
```

## 📊 Estados de Envío

- **Ready**: Listo para pagar (botón activo)
- **Processing**: Pagando (botón deshabilitado)
- **Pagado**: Completado (muestra ✓ Pagado)
- **Delivered**: Entregado

## 🚀 Características Clave

✅ Multi-fase authentication modal  
✅ Real-time balance validation  
✅ Batch payment ("Pagar Todo")  
✅ Individual payments  
✅ Automatic shipping cost calculation  
✅ Random admin wallet selection  
✅ Complete audit trail  
✅ Error handling with retry  
✅ Loading states  
✅ TypeScript strict mode  

## 📁 Estructura de Archivos

```
components/
├── payment/
│   └── BankLoginModalV2.tsx      ← Modal de pago
└── dashboard/
    └── ClientShipmentsTable.tsx   ← Tabla de envíos

hooks/
└── useBankTransaction.ts          ← Hook de lógica

data/
└── mockBankData.ts                ← Base de datos simulada

app/
└── shipments-demo/
    └── page.tsx                   ← Página de demo

docs/
├── COURIER_PAYMENT_INTEGRATION.md ← Guía completa
├── IMPLEMENTATION_SUMMARY.md      ← Resumen técnico
└── QUICK_START.md                 ← Este archivo
```

## ❓ Preguntas Frecuentes

### P: ¿Cómo cambio el cliente durante el pago?
R: En el modal de confirmación, usa el botón "Cambiar Cuenta" para ir atrás y ingresar credenciales diferentes.

### P: ¿Qué pasa si los fondos son insuficientes?
R: El botón "Confirmar Pago" se desactiva automáticamente y aparece un mensaje de error.

### P: ¿Cómo se distribuyen los pagos entre wallets admin?
R: Se selecciona aleatoriamente uno de los 4 wallets (tracking_wallet_1 a 4) usando Math.random().

### P: ¿Se pierden los datos después de recargar?
R: Sí, están en memoria. Para persistencia real, integra con base de datos.

### P: ¿Puedo pagar múltiples envíos a la vez?
R: Sí, usa el botón "Pagar Todo" que suma todos los envíos "Ready" en una transacción.

### P: ¿Dónde veo el registro de transacciones?
R: En el modal de éxito verás el ID de transacción. Para auditoría completa, accede a `BankDataManager.getAdminWallet()` y revisa el array `transactions`.

## 🎯 Próximos Pasos

Para integrar en tu aplicación:

1. **Verificar estructura**
   - Confirma que tienes los 3 archivos principales
   - Verifica imports en tus componentes

2. **Integrar en página destino**
   - Importa `ClientShipmentsTable`
   - Pasa tus datos de envíos
   - Maneja actualizaciones de estado

3. **Customizar credenciales**
   - Edita `data/mockBankData.ts`
   - Modifica clientes y saldos según necesites
   - Ajusta tarifas de envío en `SHIPPING_RATES`

4. **Conectar API real** (cuando sea necesario)
   - Reemplaza latencias simuladas con llamadas API
   - Implementa autenticación real
   - Persiste datos en base de datos

## 💡 Tips

- Las credenciales están disponibles en el modal (no necesitas recordarlas)
- Todos los costos se redondean a 2 decimales
- Las transacciones son atómicas (ambas wallets se actualizan simultáneamente)
- Los IDs de transacción incluyen timestamp para auditoría

## 📞 Soporte

Documentación detallada:
- `docs/COURIER_PAYMENT_INTEGRATION.md` - Referencia técnica completa
- `docs/IMPLEMENTATION_SUMMARY.md` - Resumen de implementación

¡Listo para empezar! 🎉
