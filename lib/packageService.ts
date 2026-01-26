// Lightweight in-memory package service with subscription support
// Path: lib/packageService.ts

import { EventEmitter } from 'events'

export type PackageStatus =
  | 'registered'
  | 'in_transit'
  | 'bodega_miami'
  | 'paid'
  | 'enviado'
  | 'entregado'

export interface ShipmentPackage {
  id: string
  description: string
  weight: string
  status: PackageStatus
}

class PackageService {
  private packages: Map<string, ShipmentPackage>
  private emitter: EventEmitter

  constructor() {
    this.packages = new Map()
    this.emitter = new EventEmitter()
    this.bootstrap()
  }

  private bootstrap() {
    const initialPackages: ShipmentPackage[] = [
      { id: 'TRK-2024-001234', description: 'Electrónicos - Amazon', weight: '2.5 kg', status: 'in_transit' },
      { id: 'TRK-2024-001235', description: 'Ropa - Shein', weight: '1.2 kg', status: 'in_transit' },
      { id: 'TRK-2024-001236', description: 'Libros - Amazon', weight: '3.8 kg', status: 'bodega_miami' },
      { id: 'TRK-2024-001237', description: 'Suplementos - iHerb', weight: '0.8 kg', status: 'registered' },
      { id: 'TRK-2024-001238', description: 'Accesorios Tech', weight: '1.5 kg', status: 'bodega_miami' },
      { id: 'NAT-2024-005678', description: 'Documentos - Quito', weight: '0.3 kg', status: 'entregado' },
      { id: 'NAT-2024-005679', description: 'Paquete - Guayaquil', weight: '2.1 kg', status: 'in_transit' },
      { id: 'NAT-2024-005680', description: 'Frágil - Cuenca', weight: '4.5 kg', status: 'registered' },
    ]

    initialPackages.forEach((p) => this.packages.set(p.id, p))
  }

  public getAll(): ShipmentPackage[] {
    return Array.from(this.packages.values())
  }

  public getById(id: string): ShipmentPackage | null {
    return this.packages.get(id) || null
  }

  public updateStatus(id: string, status: PackageStatus): boolean {
    const pkg = this.packages.get(id)
    if (!pkg) return false
    pkg.status = status
    this.packages.set(id, pkg)
    this.emitter.emit('change', { id, status })
    return true
  }

  public subscribe(cb: (payload: { id: string; status: PackageStatus }) => void) {
    this.emitter.on('change', cb)
    return () => {
      this.emitter.off('change', cb)
    }
  }
}

export const packageService = new PackageService()
