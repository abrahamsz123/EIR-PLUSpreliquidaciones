import { DateTime } from 'luxon'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import DetalleGasto from '#models/detalle_gasto'

export default class GrupoGasto extends BaseModel {
  public static table = 'grupos_gastos'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare nombre: string

  @hasMany(() => DetalleGasto, { foreignKey: 'grupoGastosId' })
  declare detalles: HasMany<typeof DetalleGasto>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}