import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Preliquidacion from '#models/preliquidacion'

export default class PreliquidacionDetalleGasto extends BaseModel {
  public static table = 'preliquidaciones_detalles_gastos'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare preliquidacionId: number

  @column()
  declare tipoGasto: string // 'POR_BL' o 'POR_EQUIPO'

  @column()
  declare concepto: string

  @column()
  declare montoUnitario: number

  @column()
  declare montoOriginal: number // <-- AGREGA ESTA LÍNEA

  @column()
  declare cantidad: number

  @column()
  declare montoIva: number

  @column()
  declare montoConvertido: number // Total de la fila

  @column()
  declare tipoEquipoSiglas: string // Solo para Secc 05

  @belongsTo(() => Preliquidacion)
  declare preliquidacion: BelongsTo<typeof Preliquidacion>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}