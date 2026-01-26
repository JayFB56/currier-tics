/**
 * Sistema de Simulación Bancaria
 * Emula consultas a una base de datos bancaria con validación de transacciones
 * Ruta: lib/bank-service.ts
 */

export type BankUser = {
  id: number
  username: string
  balance: number
}

export type Transaction = {
  id: number
  userId: number
  amount: number
  description: string
  timestamp: string
  status: "success" | "failed"
}

type LoginResponse = {
  success: boolean
  user?: BankUser
  error?: string
}

export type PaymentResponse = {
  success: boolean
  transactionId?: number
  error?: string
  remainingBalance?: number
}

type TransactionHistoryResponse = {
  success: boolean
  transactions?: Transaction[]
  error?: string
}

// Simulación de "base de datos en memoria"
interface FakeUser extends BankUser {
  password: string
}

let fakeUsers: FakeUser[] = [
  { id: 1, username: "admin1", password: "123456", balance: 5000.00 },
  { id: 2, username: "admin2", password: "123456", balance: 2500.50 },
]

let transactionId = 100
let transactions: Transaction[] = []
let currentUser: BankUser | null = null

/**
 * Simula un delay de latencia de red
 */
const delay = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms))

/**
 * Valida el formato de usuario y contraseña
 */
const validateCredentials = (username: string, password: string): boolean => {
  return username.trim().length > 0 && password.length > 0
}

export const bankService = {
  /**
   * Autentica un usuario bancario
   * @param username - Nombre de usuario
   * @param password - Contraseña en texto plano (simulada)
   */
  async login(username: string, password: string): Promise<LoginResponse> {
    await delay(1000)

    if (!validateCredentials(username, password)) {
      return { success: false, error: "Usuario y contraseña requeridos" }
    }

    const user = fakeUsers.find(
      u => u.username === username && u.password === password
    )

    if (!user) {
      return { success: false, error: "Credenciales inválidas" }
    }

    currentUser = { id: user.id, username: user.username, balance: user.balance }
    return { success: true, user: currentUser }
  },

  /**
   * Obtiene el saldo actual del usuario autenticado
   */
  async getBalance(): Promise<number> {
    await delay(500)

    if (!currentUser) {
      throw new Error("Usuario no autenticado")
    }

    // Sincroniza con el usuario en memoria
    const user = fakeUsers.find(u => u.id === currentUser!.id)
    if (user) {
      currentUser.balance = user.balance
      return currentUser.balance
    }

    return currentUser.balance
  },

  /**
   * Procesa un pago deduciendo del balance del usuario
   * @param amount - Monto a cobrar
   * @param description - Descripción de la transacción
   */
  async processPayment(amount: number, description: string): Promise<PaymentResponse> {
    await delay(1500)

    if (!currentUser) {
      return { success: false, error: "Sesión no válida" }
    }

    if (amount <= 0) {
      return { success: false, error: "El monto debe ser mayor a cero" }
    }

    // Obtiene el usuario actualizado
    const user = fakeUsers.find(u => u.id === currentUser!.id)
    if (!user) {
      return { success: false, error: "Usuario no encontrado" }
    }

    if (user.balance < amount) {
      // Registra transacción fallida
      const failedTransaction: Transaction = {
        id: ++transactionId,
        userId: user.id,
        amount,
        description,
        timestamp: new Date().toISOString(),
        status: "failed",
      }
      transactions.push(failedTransaction)

      return { 
        success: false, 
        error: `Saldo insuficiente. Tu saldo es $${user.balance.toFixed(2)}, necesitas $${amount.toFixed(2)}` 
      }
    }

    // Deduce el monto
    user.balance -= amount
    currentUser.balance = user.balance

    // Registra transacción exitosa
    const transaction: Transaction = {
      id: ++transactionId,
      userId: user.id,
      amount,
      description,
      timestamp: new Date().toISOString(),
      status: "success",
    }
    transactions.push(transaction)

    console.log("✓ Transacción procesada:", transaction)

    return { 
      success: true, 
      transactionId: transaction.id,
      remainingBalance: user.balance
    }
  },

  /**
   * Obtiene el historial de transacciones del usuario actual
   */
  async getTransactionHistory(): Promise<TransactionHistoryResponse> {
    await delay(700)

    if (!currentUser) {
      return { success: false, error: "Usuario no autenticado" }
    }

    const userTransactions = transactions.filter(t => t.userId === currentUser!.id)
    return { success: true, transactions: userTransactions }
  },

  /**
   * Cierra la sesión del usuario
   */
  logout() {
    currentUser = null
  },

  /**
   * Obtiene el usuario actual (solo para context)
   */
  getCurrentUser(): BankUser | null {
    return currentUser
  }
}
