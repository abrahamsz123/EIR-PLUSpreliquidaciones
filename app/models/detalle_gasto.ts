import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import GrupoGasto from '#models/grupo_gasto'

export default class DetalleGasto extends BaseModel {
  public static table = 'detalles_gastos'

  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'grupo_gastos_id' })
  declare grupoGastosId: number

  @column()
  declare concepto: string

  @column()
  declare monto: number

  @column()
  declare iva: number

  @column()
  declare periodicidad: string

  @column()
  declare moneda: string

  @belongsTo(() => GrupoGasto, { foreignKey: 'grupoGastosId' })
  declare grupoGasto: BelongsTo<typeof GrupoGasto>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}