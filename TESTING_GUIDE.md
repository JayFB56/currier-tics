/**
 * GUÍA DE TESTING
 * Cómo probar el sistema de cobro emulado
 * Ruta: TESTING_GUIDE.md
 */

# 🧪 Guía de Testing - Sistema de Cobro Bancario

## Tabla de Contenidos

1. [Testing Manual](#testing-manual)
2. [Casos de Prueba](#casos-de-prueba)
3. [Testing Automatizado](#testing-automatizado)
4. [Debugging](#debugging)

---

## Testing Manual

### Preparación

1. **Instalar dependencias**
```bash
npm install
```

2. **Iniciar servidor de desarrollo**
```bash
npm run dev
```

3. **Abrir navegador**
```
http://localhost:3000
```

---

## Casos de Prueba

### ✅ Caso 1: Login Exitoso

**Precondiciones:**
- Navegar a la página con `PaymentButton`
- Usuario: admin1, Contraseña: 123456

**Pasos:**
1. Hacer clic en el botón de pago
2. Ingresar usuario: `admin1`
3. Ingresar contraseña: `123456`
4. Hacer clic en "Confirmar pago"

**Resultado esperado:**
- ✅ Modal muestra "Validando credenciales..."
- ✅ Después de 1 segundo: "Procesando pago..."
- ✅ Después de 1.5 segundos: "¡Pago realizado con éxito!"
- ✅ Se muestra ID de transacción
- ✅ Se muestra saldo restante

---

### ✅ Caso 2: Login con Contraseña Incorrecta

**Precondiciones:**
- Navegar a la página con `PaymentButton`

**Pasos:**
1. Hacer clic en el botón de pago
2. Ingresar usuario: `admin1`
3. Ingresar contraseña: `wrongpassword`
4. Hacer clic en "Confirmar pago"

**Resultado esperado:**
- ✅ Muestra error: "Credenciales inválidas"
- ✅ El usuario puede reintentar
- ✅ No se procesa el pago

---

### ✅ Caso 3: Saldo Insuficiente

**Precondiciones:**
- Navegar a la página con `PaymentButton` con monto alto
- Usuario: admin2 (saldo: $2,500.50)

**Pasos:**
1. Hacer clic en botón de pago de $3,000
2. Ingresar usuario: `admin2`
3. Ingresar contraseña: `123456`
4. Hacer clic en "Confirmar pago"

**Resultado esperado:**
- ✅ Login exitoso
- ✅ Muestra error: "Saldo insuficiente..."
- ✅ Se muestra balance actual y monto requerido
- ✅ No se deduce del saldo

---

### ✅ Caso 4: Actualizar Balance

**Precondiciones:**
- Usuario autenticado en `BankUserPanel`

**Pasos:**
1. Ver saldo inicial
2. Hacer clic en "Actualizar saldo"
3. Esperar carga

**Resultado esperado:**
- ✅ Botón muestra estado de carga
- ✅ Balance se actualiza correctamente
- ✅ No hay cambios en el balance si no hay transacciones

---

### ✅ Caso 5: Ver Historial de Transacciones

**Precondiciones:**
- Usuario autenticado
- Realizar al menos 1 transacción

**Pasos:**
1. Navegar a `TransactionHistory`
2. Esperar carga del historial

**Resultado esperado:**
- ✅ Se muestran todas las transacciones
- ✅ Se muestra ID, descripción, monto, estado y fecha
- ✅ Las transacciones exitosas muestran checkmark verde
- ✅ Las fallidas muestran icono de error rojo

---

### ✅ Caso 6: Logout

**Precondiciones:**
- Usuario autenticado en `BankUserPanel`

**Pasos:**
1. Hacer clic en botón de logout (icono X)
2. Intentar ver balance

**Resultado esperado:**
- ✅ Usuario se desautentica
- ✅ Panel muestra "No hay sesión activa"
- ✅ Historial se limpia

---

### ✅ Caso 7: Validación de Campos Vacíos

**Precondiciones:**
- Modal de login abierto

**Pasos:**
1. Dejar campos vacíos
2. Intentar confirmar pago
3. Ingresar solo usuario
4. Intentar confirmar pago
5. Ingresar solo contraseña
6. Intentar confirmar pago

**Resultado esperado:**
- ✅ Botón está deshabilitado
- ✅ Se muestra error: "Por favor completa todos los campos"
- ✅ No se procesa ningun pago

---

### ✅ Caso 8: Mostrar/Ocultar Contraseña

**Precondiciones:**
- Modal de login abierto

**Pasos:**
1. Ingresar contraseña
2. Hacer clic en icono de ojo
3. Hacer clic nuevamente

**Resultado esperado:**
- ✅ Primer clic: contraseña visible en texto plano
- ✅ Segundo clic: contraseña oculta con puntos

---

### ✅ Caso 9: Cerrar Modal sin Pagar

**Precondiciones:**
- Modal de login abierto
- Usuario NOT autenticado

**Pasos:**
1. Hacer clic en botón "Cancelar"
2. Verificar que no se procesó pago

**Resultado esperado:**
- ✅ Modal se cierra
- ✅ No se realiza transacción
- ✅ Usuario puede volver a abrir el modal

---

### ✅ Caso 10: Múltiples Pagos Consecutivos

**Precondiciones:**
- Usuario autenticado
- Saldo suficiente para múltiples transacciones

**Pasos:**
1. Procesar pago de $100
2. Verificar saldo actualizado
3. Procesar pago de $50
4. Verificar historial

**Resultado esperado:**
- ✅ Ambos pagos son exitosos
- ✅ Saldo se deduce correctamente en ambos
- ✅ Ambas transacciones aparecen en historial
- ✅ IDs de transacción son únicos

---

## Testing Automatizado

### Con Jest y React Testing Library

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
```

### Ejemplo: Test de PaymentButton

```typescript
// components/payment/PaymentButton.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { PaymentButton } from './PaymentButton'

describe('PaymentButton', () => {
  it('should render button with amount', () => {
    render(<PaymentButton amount={99.99} />)
    expect(screen.getByText(/\$99\.99/)).toBeInTheDocument()
  })

  it('should open modal on click', () => {
    render(<PaymentButton amount={99.99} />)
    const button = screen.getByRole('button')
    fireEvent.click(button)
    expect(screen.getByText(/Banco Virtual/)).toBeInTheDocument()
  })

  it('should be disabled when disabled prop is true', () => {
    render(<PaymentButton amount={99.99} disabled={true} />)
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
  })
})
```

### Ejemplo: Test de bankService

```typescript
// lib/bank-service.test.ts
import { bankService } from './bank-service'

describe('bankService', () => {
  describe('login', () => {
    it('should login with valid credentials', async () => {
      const result = await bankService.login('admin1', '123456')
      expect(result.success).toBe(true)
      expect(result.user?.username).toBe('admin1')
    })

    it('should fail with invalid password', async () => {
      const result = await bankService.login('admin1', 'wrong')
      expect(result.success).toBe(false)
      expect(result.error).toBeDefined()
    })
  })

  describe('processPayment', () => {
    it('should fail if balance is insufficient', async () => {
      await bankService.login('admin2', '123456')
      const result = await bankService.processPayment(3000, 'Test')
      expect(result.success).toBe(false)
      expect(result.error).toContain('Saldo insuficiente')
    })

    it('should succeed with sufficient balance', async () => {
      await bankService.login('admin1', '123456')
      const result = await bankService.processPayment(100, 'Test')
      expect(result.success).toBe(true)
      expect(result.transactionId).toBeDefined()
    })
  })
})
```

---

## Debugging

### Herramientas de Desarrollo

#### 1. React DevTools
```
- Inspeccionar componentes
- Ver props y state
- Editar props en vivo
```

#### 2. Redux DevTools (Si usas Redux)
```
- Ver acciones despachadas
- Ver cambios de estado
- Time travel debugging
```

#### 3. Consola del Navegador
```javascript
// Ver usuario actual
console.log(bankService.getCurrentUser())

// Ver transacciones
localStorage.getItem('transactions')

// Ver token
localStorage.getItem('bank_token')
```

### Puntos de Interrupción (Breakpoints)

En DevTools de navegador:

```javascript
// En BankLoginModal.tsx
debugger // Se pausa aquí durante ejecución
```

### Logs Útiles

```typescript
// En bankService
console.log('✓ Login exitoso:', user)
console.log('✗ Error de pago:', error)
console.log('$ Balance:', balance)
console.log('# Transacción #', transactionId)
```

### Problemas Comunes

#### Problema: Modal no aparece
```typescript
// Verificar que BankProvider envuelve la app
console.log(useBank()) // No debe lanzar error
```

#### Problema: Estilos no se aplican
```typescript
// Verificar que tailwind.config.js incluye rutas
// content: ['./app/**/*.{js,ts,jsx,tsx}']
```

#### Problema: Datos no persisten
```typescript
// Normal en desarrollo (en memoria)
// Para persistencia, usar localStorage
localStorage.setItem('user', JSON.stringify(user))
```

---

## Checklist de Testing

- [ ] Login con credenciales válidas
- [ ] Login con credenciales inválidas
- [ ] Pago con saldo suficiente
- [ ] Pago sin saldo suficiente
- [ ] Validación de campos vacíos
- [ ] Actualización de balance
- [ ] Visualización de historial
- [ ] Logout
- [ ] Mostrar/ocultar contraseña
- [ ] Cerrar modal sin pagar
- [ ] Múltiples pagos consecutivos
- [ ] Campos con espacios en blanco
- [ ] Montos negativos
- [ ] Montos de cero
- [ ] Usuario no autenticado
- [ ] Transacciones fallidas registradas
- [ ] IDs únicos de transacción
- [ ] Timestamps correctos
- [ ] Estado visual correcto en cada fase
- [ ] Mensajes de error apropiados

---

## Pantallas para Capturar

- [ ] Botón inicial
- [ ] Modal abierto (login)
- [ ] Modal validando
- [ ] Modal procesando
- [ ] Modal éxito
- [ ] Modal error
- [ ] Panel de usuario autenticado
- [ ] Historial con transacciones
- [ ] Notificación de éxito

---

## Reportar Bugs

**Formato:**

```
Título: [Area] Descripción breve

Descripción:
Pasos para reproducir:
1. ...
2. ...
3. ...

Resultado esperado:
- ...

Resultado actual:
- ...

Ambiente:
- OS: Windows 10
- Node: v18.0.0
- npm: v9.0.0

Screenshots:
[Agregar imágenes si es relevante]
```

---

**Última actualización:** Enero 2026
