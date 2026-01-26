/**
 * GUÍA DE INTEGRACIÓN CON API REAL
 * Cómo conectar el sistema a un backend real
 * Ruta: lib/bank-service-real.example.ts
 */

/**
 * OPCIÓN 1: Usar fetch nativo
 * Reemplaza bank-service.ts con este archivo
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

// Variables globales
let currentUser: BankUser | null = null
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

/**
 * Utilidad para hacer requests a la API
 */
async function apiCall<T>(
  endpoint: string,
  method: "GET" | "POST" = "GET",
  body?: any
): Promise<T> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  }

  // Agregar token si existe
  const token = typeof window !== "undefined" 
    ? localStorage.getItem("bank_token") 
    : null
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const options: RequestInit = {
    method,
    headers,
  }

  if (body) {
    options.body = JSON.stringify(body)
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options)

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || "Error en la solicitud")
    }

    return response.json()
  } catch (error) {
    console.error(`Error en ${endpoint}:`, error)
    throw error
  }
}

export const bankService = {
  /**
   * Autentica un usuario
   * POST /bank/login
   */
  async login(username: string, password: string): Promise<{ success: boolean; user?: BankUser; error?: string }> {
    try {
      const response = await apiCall<{
        success: boolean
        user?: BankUser
        token?: string
        error?: string
      }>("/bank/login", "POST", { username, password })

      if (response.success && response.user) {
        currentUser = response.user

        // Guardar token si existe
        if (response.token && typeof window !== "undefined") {
          localStorage.setItem("bank_token", response.token)
        }

        return { success: true, user: response.user }
      } else {
        return { success: false, error: response.error || "Login fallido" }
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error desconocido",
      }
    }
  },

  /**
   * Obtiene el balance del usuario
   * GET /bank/balance
   */
  async getBalance(): Promise<number> {
    try {
      if (!currentUser) {
        throw new Error("Usuario no autenticado")
      }

      const response = await apiCall<{ balance: number }>(
        "/bank/balance",
        "GET"
      )

      currentUser.balance = response.balance
      return response.balance
    } catch (error) {
      throw error
    }
  },

  /**
   * Procesa un pago
   * POST /bank/payment
   */
  async processPayment(amount: number, description: string): Promise<PaymentResponse> {
    try {
      if (!currentUser) {
        return { success: false, error: "Sesión no válida" }
      }

      const response = await apiCall<PaymentResponse>("/bank/payment", "POST", {
        amount,
        description,
      })

      if (response.success && response.remainingBalance !== undefined) {
        currentUser.balance = response.remainingBalance
      }

      return response
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error al procesar pago",
      }
    }
  },

  /**
   * Obtiene el historial de transacciones
   * GET /bank/transactions
   */
  async getTransactionHistory(): Promise<TransactionHistoryResponse> {
    try {
      if (!currentUser) {
        return { success: false, error: "Usuario no autenticado" }
      }

      const response = await apiCall<TransactionHistoryResponse>(
        "/bank/transactions",
        "GET"
      )

      return response
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error al obtener historial",
      }
    }
  },

  /**
   * Cierra la sesión
   * POST /bank/logout
   */
  async logout() {
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("bank_token")
      }

      await apiCall("/bank/logout", "POST")
    } catch (error) {
      console.error("Error al logout:", error)
    } finally {
      currentUser = null
    }
  },

  /**
   * Obtiene el usuario actual
   */
  getCurrentUser(): BankUser | null {
    return currentUser
  },
}

/**
 * ============================================
 * ENDPOINTS API ESPERADOS (Backend)
 * ============================================
 * 
 * POST /api/bank/login
 *   Body: { username: string, password: string }
 *   Response: { success: boolean, user?: BankUser, token?: string, error?: string }
 * 
 * GET /api/bank/balance
 *   Headers: Authorization: Bearer {token}
 *   Response: { balance: number }
 * 
 * POST /api/bank/payment
 *   Headers: Authorization: Bearer {token}
 *   Body: { amount: number, description: string }
 *   Response: { success: boolean, transactionId?: number, error?: string, remainingBalance?: number }
 * 
 * GET /api/bank/transactions
 *   Headers: Authorization: Bearer {token}
 *   Response: { success: boolean, transactions?: Transaction[], error?: string }
 * 
 * POST /api/bank/logout
 *   Headers: Authorization: Bearer {token}
 *   Response: { success: boolean }
 * 
 * ============================================
 */

/**
 * ============================================
 * EJEMPLO DE IMPLEMENTACIÓN EN NODE.JS/EXPRESS
 * ============================================
 */

/*
// backend/routes/bank.ts
import express, { Request, Response } from 'express'
import mysql2 from 'mysql2/promise'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const router = express.Router()
const pool = mysql2.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
})

// Middleware para autenticar token
const authMiddleware = (req: Request, res: Response, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'Token requerido' })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!)
    ;(req as any).userId = (decoded as any).id
    next()
  } catch (err) {
    res.status(401).json({ error: 'Token inválido' })
  }
}

// POST /api/bank/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body
    const connection = await pool.getConnection()

    const [rows] = await connection.query(
      'SELECT id, username, balance FROM users_bank WHERE username = ?',
      [username]
    )

    if (!rows || rows.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'Usuario no encontrado',
      })
    }

    const user = rows[0]
    const passwordMatch = await bcrypt.compare(password, user.password_hash)

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        error: 'Contraseña incorrecta',
      })
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!)

    connection.release()

    return res.json({
      success: true,
      user: { id: user.id, username: user.username, balance: user.balance },
      token,
    })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error en servidor' })
  }
})

// GET /api/bank/balance
router.get('/balance', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const connection = await pool.getConnection()

    const [rows] = await connection.query(
      'SELECT balance FROM users_bank WHERE id = ?',
      [userId]
    )

    connection.release()

    const balance = rows[0]?.balance || 0
    return res.json({ balance })
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener balance' })
  }
})

// POST /api/bank/payment
router.post('/payment', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { amount, description } = req.body

    const connection = await pool.getConnection()
    await connection.beginTransaction()

    try {
      // Obtener balance actual
      const [rows] = await connection.query(
        'SELECT balance FROM users_bank WHERE id = ? FOR UPDATE',
        [userId]
      )

      const balance = rows[0]?.balance || 0

      if (balance < amount) {
        await connection.rollback()
        return res.json({
          success: false,
          error: 'Saldo insuficiente',
        })
      }

      // Deducir del balance
      await connection.query(
        'UPDATE users_bank SET balance = balance - ? WHERE id = ?',
        [amount, userId]
      )

      // Registrar transacción
      const [insertResult] = await connection.query(
        'INSERT INTO transactions (user_id, amount, description, status) VALUES (?, ?, ?, ?)',
        [userId, amount, description, 'success']
      )

      await connection.commit()

      return res.json({
        success: true,
        transactionId: insertResult.insertId,
        remainingBalance: balance - amount,
      })
    } catch (err) {
      await connection.rollback()
      throw err
    } finally {
      connection.release()
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error al procesar pago',
    })
  }
})

// GET /api/bank/transactions
router.get('/transactions', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const connection = await pool.getConnection()

    const [rows] = await connection.query(
      `SELECT id, user_id as userId, amount, description, 
              status, created_at as timestamp 
       FROM transactions 
       WHERE user_id = ? 
       ORDER BY created_at DESC`,
      [userId]
    )

    connection.release()

    return res.json({
      success: true,
      transactions: rows,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error al obtener historial',
    })
  }
})

// POST /api/bank/logout
router.post('/logout', authMiddleware, async (req: Request, res: Response) => {
  return res.json({ success: true })
})

export default router
*/

/**
 * ============================================
 * CONFIGURACIÓN DE VARIABLES DE ENTORNO
 * ============================================
 * 
 * .env.local
 * NEXT_PUBLIC_API_URL=http://localhost:3001/api
 * 
 * .env.production
 * NEXT_PUBLIC_API_URL=https://api.tudominio.com/api
 * 
 */

/**
 * ============================================
 * NOTAS IMPORTANTES
 * ============================================
 * 
 * 1. JWT TOKENS
 *    - Guardar en localStorage para requests subsecuentes
 *    - Incluir en header "Authorization: Bearer {token}"
 *    - Renovar token antes de expirar
 * 
 * 2. SEGURIDAD
 *    - Usar HTTPS en producción
 *    - Hash contraseñas con bcrypt
 *    - Validar en servidor
 *    - Rate limiting para endpoints
 * 
 * 3. BASE DE DATOS
 *    - Usar transacciones para pagos
 *    - Lock pessimista en UPDATE
 *    - Auditoría de transacciones
 *    - Backup automáticos
 * 
 * 4. MANEJO DE ERRORES
 *    - Capturar excepciones en try-catch
 *    - Rollback en caso de error
 *    - Mensajes de error genéricos al cliente
 *    - Logs detallados en servidor
 * 
 */
