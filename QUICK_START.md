/**
 * GUÍA DE SETUP RÁPIDO
 * Del 0 a 100 en 5 minutos
 */

# ⚡ Setup Rápido - Sistema de Cobro Bancario

## 5 Pasos Simples

### 1️⃣ Verificar que BankProvider está en layout.tsx

```tsx
// app/layout.tsx
import { BankProvider } from "@/context/BankContext"

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <BankProvider>  {/* ← AGREGAR ESTO */}
          {children}
        </BankProvider>
      </body>
    </html>
  )
}
```

### 2️⃣ Crear página de prueba

```bash
# Crear archivo
touch app/pago/page.tsx
```

```tsx
// app/pago/page.tsx
"use client"

import { PaymentButton } from "@/components/payment/PaymentButton"
import { BankUserPanel } from "@/components/payment/BankUserPanel"

export default function PagoPage() {
  return (
    <div className="p-6 max-w-md mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Pagar</h1>
      <BankUserPanel />
      <PaymentButton amount={99.99} description="Pagar producto" />
    </div>
  )
}
```

### 3️⃣ Ejecutar aplicación

```bash
npm run dev
```

### 4️⃣ Abrir en navegador

```
http://localhost:3000/pago
```

### 5️⃣ Probar

| Usuario | Contraseña |
|---------|-----------|
| admin1  | 123456    |

¡Listo! 🎉

---

## Checklist de Integración

- [ ] BankProvider en layout.tsx
- [ ] Importar PaymentButton donde necesites
- [ ] Importar BankUserPanel (opcional)
- [ ] Importar TransactionHistory (opcional)
- [ ] Instalar lucide-react si falta

```bash
npm install lucide-react
```

---

## Instalación de Dependencias Faltantes

Si hay errores de módulos faltantes:

```bash
# Icons (para modalesmás bonitos)
npm install lucide-react

# Tailwind (si no estaba en el proyecto)
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

---

## Ejemplos Rápidos

### Botón Simple
```tsx
<PaymentButton amount={29.99} />
```

### Con callback
```tsx
<PaymentButton 
  amount={49.99}
  onPaymentComplete={(success, id) => {
    if (success) alert(`¡Pagado! ID: ${id}`)
  }}
/>
```

### Con descripción personalizada
```tsx
<PaymentButton 
  amount={9.99}
  description="Suscribir a Premium"
/>
```

### Botón deshabilitado
```tsx
<PaymentButton amount={99.99} disabled={!isFormValid()} />
```

---

## Personalización

### Cambiar montos de prueba

Editar `lib/bank-service.ts`:

```typescript
let fakeUsers: FakeUser[] = [
  { id: 1, username: "user1", password: "pass1", balance: 10000.00 },
  { id: 2, username: "user2", password: "pass2", balance: 5000.00 },
]
```

### Cambiar colores del modal

Editar `components/payment/BankLoginModal.tsx`:

```tsx
<div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4">
  {/* Cambiar colores aquí */}
</div>
```

### Cambiar textos

Buscar strings en componentes y reemplazar:

```tsx
"Banco Virtual" → "Mi Banco Personalizado"
"Transacción segura" → "Pago seguro 100%"
```

---

## Solución de Problemas

### Error: "useBank debe usarse dentro de BankProvider"
✅ **Solución**: Asegurar que BankProvider envuelve el componente

```tsx
// CORRECTO
<BankProvider>
  <MiComponente /> ← Puede usar useBank aquí
</BankProvider>

// INCORRECTO
<MiComponente /> ← Error
<BankProvider></BankProvider>
```

### Error: "lucide-react no encontrado"
✅ **Solución**: Instalar

```bash
npm install lucide-react
```

### Modal no aparece al hacer clic
✅ **Solución**: Verificar consola del navegador para errores

```javascript
// En consola:
console.log("Modal debería abrir") // Agregar logs
```

### Estilos no se aplican
✅ **Solución**: Verificar Tailwind en `tailwind.config.js`

```js
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
}
```

---

## Próximos Pasos

1. **Personalizar diseño**
   - Cambiar colores
   - Agregar logo
   - Ajustar textos

2. **Agregar más componentes**
   - `BankUserPanel` en navbar
   - `TransactionHistory` en dashboard
   - Reportes de transacciones

3. **Integrar con API real**
   - Usar `lib/bank-service-real.example.ts`
   - Conectar a backend
   - Usar base de datos MySQL

4. **Agregar seguridad**
   - JWT tokens
   - HTTPS
   - Rate limiting
   - 2FA

5. **Mejorar UX**
   - Animaciones
   - Notificaciones push
   - Widgets de balance
   - Búsqueda de transacciones

---

## Recursos Útiles

📚 **Documentación**
- [Docs Completas](./PAYMENT_SYSTEM_DOCUMENTATION.md)
- [Guía de Testing](./TESTING_GUIDE.md)
- [Arquitectura](./ARCHITECTURE_GUIDE.md)

🔗 **Ejemplos**
- [Checkout Completo](./app/checkout-example.tsx)
- [API Real](./lib/bank-service-real.example.ts)

🗄️ **Base de Datos**
- [Script SQL](./database/bank_emulator.sql)

---

## Comando de Desarrollo

```bash
# Instalar dependencias
npm install

# Desarrollo con hot reload
npm run dev

# Build para producción
npm run build

# Iniciar servidor producción
npm start

# Linter
npm run lint
```

---

## Git Commits Recomendados

```bash
git add .
git commit -m "feat: agregar sistema de cobro bancario"
```

---

## Performance

- ⚡ Carga modal: ~500ms
- ⚡ Validación login: ~1000ms
- ⚡ Procesamiento pago: ~1500ms
- ⚡ Total transacción: ~3000ms
- ⚡ Renderizado: <50ms

---

## Preguntas Frecuentes

**¿Necesito una BD real?**
No para desarrollo. Para producción sí.

**¿Dónde guardar el token?**
En localStorage para SPA, en cookies HTTPOnly para servidor.

**¿Cómo hacer pagos recurrentes?**
Agregar campo `recurrence` en Payment Response.

**¿Soporta múltiples monedas?**
Agregar parámetro `currency` al `processPayment()`.

**¿Cómo refundar un pago?**
Crear función `refundPayment()` en bankService.

---

## Checklist Final

- [ ] BankProvider envuelve la app
- [ ] PaymentButton se renderiza
- [ ] Modal abre al hacer clic
- [ ] Login funciona con admin1/123456
- [ ] Pago se procesa correctamente
- [ ] Saldo se actualiza
- [ ] Historial muestra transacciones
- [ ] Botón de logout funciona
- [ ] Responsive en mobile
- [ ] Sin errores en consola

---

## ¿Necesitas ayuda?

1. Revisar console del navegador (F12)
2. Ver documentación completa
3. Revisar ejemplos
4. Verificar tipos TypeScript
5. Limpiar cache (`npm cache clean`)

---

**¡Listo para empezar!** 🚀

Hora estimada: **5 minutos**  
Dificultad: ⭐ (Muy Fácil)  
Requisitos: React 18+, Node.js 18+
