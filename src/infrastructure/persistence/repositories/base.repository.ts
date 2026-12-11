import type { SalesFlowData, SalesFlowDatabase } from '../storage/database.types'
import {
  initializeDatabase,
  saveDatabase,
} from '../storage/database.service'

export type CollectionName = keyof SalesFlowData

export interface Identifiable {
  id: string
}

export class BaseRepository<
  T extends Identifiable,
  K extends CollectionName,
> {
  private readonly collection: K

  constructor(collection: K) {
    this.collection = collection
  }

  private getCollection(database: SalesFlowDatabase): T[] {
    return database.data[this.collection] as unknown as T[]
  }

  getAll(): T[] {
    const database = initializeDatabase()
    return this.getCollection(database)
  }

  getById(id: string): T | undefined {
    return this.getAll().find((item) => item.id === id)
  }

  create(item: T): T {
    const database = initializeDatabase()
    const collection = this.getCollection(database)

    if (collection.some((record) => record.id === item.id)) {
      throw new Error('Ya existe un registro con ese identificador.')
    }

    collection.push(item)
    saveDatabase(database)

    return item
  }

  update(id: string, changes: Partial<Omit<T, 'id'>>): T {
    const database = initializeDatabase()
    const collection = this.getCollection(database)
    const index = collection.findIndex((item) => item.id === id)

    if (index === -1) {
      throw new Error('No se encontró el registro que deseas actualizar.')
    }

    const updatedItem = {
      ...collection[index],
      ...changes,
      id,
    }

    collection[index] = updatedItem
    saveDatabase(database)

    return updatedItem
  }

  delete(id: string): void {
    const database = initializeDatabase()
    const collection = this.getCollection(database)
    const index = collection.findIndex((item) => item.id === id)

    if (index === -1) {
      throw new Error('No se encontró el registro que deseas eliminar.')
    }

    collection.splice(index, 1)
    saveDatabase(database)
  }
}
