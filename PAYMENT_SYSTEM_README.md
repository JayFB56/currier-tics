# 🏦 Sistema de Cobro Bancario Emulado

Sistema profesional de simulación de pagos bancarios para aplicaciones React/Next.js.

## ✨ Características

- ✅ **Emulación Realista**: Simula operaciones bancarias con latencia de red
- ✅ **Interfaz Profesional**: Componentes UI modernos y responsivos
- ✅ **TypeScript**: Código completamente tipado
- ✅ **Validación Completa**: Credenciales, saldo, montos
- ✅ **Gestión de Estado Global**: Context API de React
- ✅ **Historial de Transacciones**: Registro completo de pagos
- ✅ **Next.js Compatible**: Listo para producción
- ✅ **SQL Incluido**: Script MySQL para integración real
- ✅ **Sin Dependencias Externas**: Solo React y TypeScript

## 📦 Incluido

### Componentes React
| Componente | Descripción |
|-----------|-------------|
| `PaymentButton` | Botón que inicia el flujo de pago |
| `BankLoginModal` | Modal de login y procesamiento de pago |
| `BankUserPanel` | Panel con información del usuario |
| `TransactionHistory` | Tabla de historial de transacciones |

### Servicios
| Servicio | Descripción |
|---------|-------------|
| `bankService` | Simulación de operaciones bancarias |
| `BankContext` | Context global para estado bancario |

### Base de Datos
| Archivo | Descripción |
|--------|-------------|
| `bank_emulator.sql` | Script SQL completo para MySQL |

## 🚀 Inicio Rápido

### 1. Envolver aplicación con BankProvider

```tsx
// app/layout.tsx
import { BankProvider } from "@/context/BankContext"

export default function RootLayout({ children }) {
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

### 2. Usar PaymentButton

```tsx
import { PaymentButton } from "@/components/payment/PaymentButton"

export default function ProductPage() {
  return (
    <PaymentButton 
      amount={99.99}
      description="Comprar producto"
      onPaymentComplete={(success, id) => {
        if (success) console.log(`Pagado: ${id}`)
      }}
    />
  )
}
```

## 👤 Usuarios de Prueba

| Usuario | Contraseña | Saldo |
|---------|-----------|-------|
| admin1 | 123456 | $5,000.00 |
| admin2 | 123456 | $2,500.50 |
| testuser | 123456 | $1,200.75 |

## 📚 Documentación Completa

Para documentación detallada, ver:
- **[PAYMENT_SYSTEM_DOCUMENTATION.md](./PAYMENT_SYSTEM_DOCUMENTATION.md)** - Guía completa
- **[app/checkout-example.tsx](./app/checkout-example.tsx)** - Ejemplo de integración

## 🏗️ Estructura

```
├── lib/
│   └── bank-service.ts              # Lógica de transacciones
├── components/payment/
│   ├── PaymentButton.tsx            # Botón de pago
│   ├── BankLoginModal.tsx           # Modal de login
│   ├── BankUserPanel.tsx            # Panel de usuario
│   └── TransactionHistory.tsx       # Historial
├── context/
│   └── BankContext.tsx              # State management
├── database/
│   └── bank_emulator.sql            # Script SQL
└── PAYMENT_SYSTEM_DOCUMENTATION.md  # Documentación
```

## 🔑 API Principal

### PaymentButton Props
```typescript
<PaymentButton
  amount={number}                    // Monto (requerido)
  description="string"               // Etiqueta del botón
  className="string"                 // Clases CSS
  disabled={boolean}                 // Desabilitar
  onPaymentStart={() => {}}         // Callback inicio
  onPaymentComplete={(success, id) => {}} // Callback fin
/>
```

### bankService Methods
```typescript
// Login
await bankService.login(username, password)

// Obtener balance
await bankService.getBalance()

// Procesar pago
await bankService.processPayment(amount, description)

// Historial
await bankService.getTransactionHistory()

// Logout
bankService.logout()
```

### useBank Hook
```typescript
const {
  user,              // Usuario autenticado
  transactions,      // Historial de transacciones
  isLoading,         // Estado de carga
  setUser,           // Actualizar usuario
  updateBalance,     // Actualizar saldo
  clearContext       // Limpiar estado
} = useBank()
```

## 🎯 Casos de Uso

### E-commerce
```tsx
<PaymentButton amount={product.price} description={`Comprar ${product.name}`} />
```

### SaaS
```tsx
<PaymentButton amount={plan.price} description={`Suscribir a ${plan.name}`} />
```

### Cursos Online
```tsx
<PaymentButton amount={course.price} description={`Comprar ${course.title}`} />
```

## 🔐 Seguridad

### Desarrollo
- Emulación en memoria
- Sin validación criptográfica
- Perfecto para testing

### Producción
1. Conectar BD MySQL real
2. Implementar bcrypt para contraseñas
3. JWT para sesiones
4. SSL/TLS en transporte
5. 2FA (Autenticación doble factor)
6. Auditoría de transacciones

## 🛠️ Integración con API Real

Para conectar con un backend real:

```typescript
// lib/bank-service.ts
export const bankService = {
  async login(username: string, password: string) {
    const res = await fetch('/api/bank/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    })
    return res.json()
  }
  // ... resto de métodos
}
```

## 📊 Base de Datos

### Crear BD (MySQL)
```bash
mysql -u root -p < database/bank_emulator.sql
```

### Tablas incluidas
- `users_bank` - Usuarios con balance
- `transactions` - Historial de pagos
- `user_sessions` - Sesiones activas

### Vistas SQL
- `v_user_balance` - Balance por usuario
- `v_transaction_history` - Historial con detalles

## 🧪 Testing

### Flujo de pago exitoso
1. Iniciar sesión: `admin1` / `123456`
2. Pagar $50
3. Verificar saldo: $4,950

### Flujo con saldo insuficiente
1. Iniciar sesión: `admin2` / `123456`
2. Intentar pagar $3000
3. Ver error de saldo insuficiente

## 📱 Responsividad

Todos los componentes son:
- ✅ Mobile-friendly
- ✅ Tablet-optimized
- ✅ Desktop-first design

## ♿ Accesibilidad

- ✅ ARIA labels
- ✅ Keyboard navigation
- ✅ Focus management
- ✅ Color contrast

## 🎨 Tema

Los componentes usan Tailwind CSS con:
- Colores corporativos azul/verde
- Degradados profesionales
- Animaciones suaves
- Estados visuales claros

## 📦 Dependencias

- React 18+
- TypeScript 4.9+
- Tailwind CSS 3+ (opcional)
- Next.js 13+ (recomendado)

## 🚫 Sin Dependencias Adicionales Necesarias

El sistema funciona sin instalar paquetes extra (excepto React/Next.js que ya tienes).

## 📈 Flujo de Transacción

```
1. Usuario abre PaymentButton
   ↓
2. Abre BankLoginModal
   ↓
3. Usuario ingresa credenciales
   ↓
4. Servicio valida login
   ↓
5. Servicio procesa pago
   ↓
6. Validar saldo suficiente
   ↓
7. Deducir del balance
   ↓
8. Registrar transacción
   ↓
9. Mostrar confirmación
```

## 🔄 Estados de Transacción

| Estado | Descripción |
|--------|------------|
| `idle` | Esperando entrada |
| `logging-in` | Validando credenciales |
| `processing` | Procesando pago |
| `success` | Pago completado |
| `error` | Error en transacción |

## 💾 Persistencia

### Desarrollo (Actual)
- Datos en memoria RAM
- Se pierden al recargar

### Con Base de Datos Real
- Datos en MySQL
- Persistencia permanente
- Auditoría completa

## 🐛 Solución de Problemas

### Error: "useBank debe usarse dentro de BankProvider"
✅ Verifica que BankProvider envuelve tu componente

### Modal no aparece
✅ Confirma que lucide-react está instalado
```bash
npm install lucide-react
```

### Estilos no se aplican
✅ Asegúrate que Tailwind CSS está configurado

## 📄 Licencia

Sistema de ejemplo. Libre para uso comercial con atribución.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea rama de feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add AmazingFeature'`)
4. Push a rama (`git push origin feature/AmazingFeature`)
5. Abre Pull Request

## 📞 Soporte

- 📧 Email: soporte@ejemplo.com
- 💬 Discord: [enlace]
- 🐛 Issues: GitHub Issues

## 🗺️ Roadmap

- [ ] Integración Stripe
- [ ] Integración PayPal
- [ ] Integración MercadoPago
- [ ] Notificaciones por email
- [ ] Dashboard de administrador
- [ ] Reportes de transacciones
- [ ] Exportar a PDF
- [ ] Webhooks

## 📝 Changelog

### v1.0.0 (Actual)
- Sistema completo de cobro emulado
- Componentes React listos
- Documentación completa
- Script SQL incluido
- Ejemplo de integración

---

**Última actualización**: Enero 2026  
**Status**: ✅ Producción Lista  
**Versión**: 1.0.0  

Hecho con ❤️ para desarrolladores
