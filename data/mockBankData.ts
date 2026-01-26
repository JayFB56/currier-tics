/**
 * Mock Data - Sistema de Transacciones Bancarias
 * Define tipos y datos simulados para clientes y cuentas administrativas
 * Ruta: data/mockBankData.ts
 */

export interface ClientBankAccount {
  id: string
  name: string
  email: string
  bankUsername: string
  bankPassword: string
  fundsWallet: number
  lastTransaction?: {
    date: string
    amount: number
    description: string
  }
}

export interface AdminWallet {
  id: string
  walletId: `tracking_wallet_${1 | 2 | 3 | 4}`
  name: string
  balance: number
  transactions: AdminTransaction[]
}

export interface AdminTransaction {
  transactionId: string
  clientId: string
  clientName: string
  amount: number
  timestamp: string
  shipmentCount: number
  status: 'completed' | 'pending' | 'failed'
}

export interface ShippingRate {
  category: 'standard' | 'technology' | 'clothing' | '4x4'
  baseFleetPerKg: number
  handlingFee: number
  customsMultiplier: number
}

export interface TransactionResult {
  success: boolean
  transactionId?: string
  sourceWalletBefore: number
  sourceWalletAfter: number
  destinationWallet: AdminWallet
  amount: number
  error?: string
}

export const SHIPPING_RATES: Record<ShippingRate['category'], ShippingRate> = {
  standard: {
    category: 'standard',
    baseFleetPerKg: 2.5,
    handlingFee: 5.0,
    customsMultiplier: 1.0,
  },
  technology: {
    category: 'technology',
    baseFleetPerKg: 3.2,
    handlingFee: 8.0,
    customsMultiplier: 1.15,
  },
  clothing: {
    category: 'clothing',
    baseFleetPerKg: 2.0,
    handlingFee: 3.5,
    customsMultiplier: 0.95,
  },
  '4x4': {
    category: '4x4',
    baseFleetPerKg: 4.5,
    handlingFee: 15.0,
    customsMultiplier: 1.25,
  },
}

export class BankDataManager {
  private static instance: BankDataManager
  private clientAccounts: Map<string, ClientBankAccount>
  private adminWallets: Map<string, AdminWallet>

  private constructor() {
    this.clientAccounts = new Map()
    this.adminWallets = new Map()
    this.initializeData()
  }

  public static getInstance(): BankDataManager {
    if (!BankDataManager.instance) {
      BankDataManager.instance = new BankDataManager()
    }
    return BankDataManager.instance
  }

  private initializeData(): void {
    // Initialize client accounts
    const clientsData: ClientBankAccount[] = [
      {
        id: 'client_001',
        name: 'Empresa Importadora García',
        email: 'info@garcia-imports.com',
        bankUsername: 'garcia_import',
        bankPassword: 'secure_pass_001',
        fundsWallet: 3500.0,
      },
      {
        id: 'client_002',
        name: 'Comercio Internacional López',
        email: 'contact@lopez-commerce.com',
        bankUsername: 'lopez_commerce',
        bankPassword: 'secure_pass_002',
        fundsWallet: 5000.0,
      },
      {
        id: 'client_003',
        name: 'Distribuidora El Mirador',
        email: 'admin@mirador-dist.com',
        bankUsername: 'mirador_dist',
        bankPassword: 'secure_pass_003',
        fundsWallet: 2750.0,
      },
      {
        id: 'client_004',
        name: 'Retail Solutions SA',
        email: 'payments@retailsol.com',
        bankUsername: 'retail_solutions',
        bankPassword: 'secure_pass_004',
        fundsWallet: 4200.0,
      },
    ]

    clientsData.forEach(client => {
      this.clientAccounts.set(client.id, client)
    })

    // Initialize admin wallets
    const walletIds: Array<`tracking_wallet_${1 | 2 | 3 | 4}`> = [
      'tracking_wallet_1',
      'tracking_wallet_2',
      'tracking_wallet_3',
      'tracking_wallet_4',
    ]

    walletIds.forEach((walletId, index) => {
      const adminWallet: AdminWallet = {
        id: `admin_${index + 1}`,
        walletId,
        name: `Admin Wallet ${index + 1}`,
        balance: 0.0,
        transactions: [],
      }
      this.adminWallets.set(walletId, adminWallet)
    })
  }

  public getClientByCredentials(
    username: string,
    password: string
  ): ClientBankAccount | null {
    for (const client of this.clientAccounts.values()) {
      if (client.bankUsername === username && client.bankPassword === password) {
        return client
      }
    }
    return null
  }

  public getClientById(clientId: string): ClientBankAccount | null {
    return this.clientAccounts.get(clientId) || null
  }

  public getAllClients(): ClientBankAccount[] {
    return Array.from(this.clientAccounts.values())
  }

  public getAdminWallet(
    walletId: `tracking_wallet_${1 | 2 | 3 | 4}`
  ): AdminWallet | null {
    return this.adminWallets.get(walletId) || null
  }

  public getAllAdminWallets(): AdminWallet[] {
    return Array.from(this.adminWallets.values())
  }

  public getRandomAdminWallet(): AdminWallet {
    const wallets = Array.from(this.adminWallets.values())
    return wallets[Math.floor(Math.random() * wallets.length)]
  }

  public updateClientWallet(clientId: string, newBalance: number): boolean {
    const client = this.clientAccounts.get(clientId)
    if (client) {
      client.fundsWallet = newBalance
      return true
    }
    return false
  }

  public updateAdminWallet(
    walletId: `tracking_wallet_${1 | 2 | 3 | 4}`,
    newBalance: number,
    transaction?: AdminTransaction
  ): boolean {
    const wallet = this.adminWallets.get(walletId)
    if (wallet) {
      wallet.balance = newBalance
      if (transaction) {
        wallet.transactions.push(transaction)
      }
      return true
    }
    return false
  }

  public calculateShippingCost(
    weight: number,
    category: ShippingRate['category']
  ): number {
    const rate = SHIPPING_RATES[category]
    const fleetCost = weight * rate.baseFleetPerKg
    const customsCost = fleetCost * rate.customsMultiplier
    const total = fleetCost + customsCost + rate.handlingFee
    return Math.round(total * 100) / 100
  }
}

// Singleton instance
export const bankDataManager = BankDataManager.getInstance()
