import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Preliquidacion from '#models/preliquidacion'
import Equipo from '#models/equipo'

export default class PreliquidacionEquipo extends BaseModel {
  public static table = 'preliquidaciones_equipos'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare preliquidacionId: number

  @column()
  declare equipoId: number

  @column()
  declare codigoEquipo: string

  @column()
  declare tipoEquipoSiglas: string

  @column()
  declare diasLibres: number

  @column()
  declare diasPasados: number

  @column()
  declare diasDemora: number

  @column.date()
  declare fechaDesde: DateTime | null

  @column.date()
  declare fechaHasta: DateTime | null

  @column()
  declare tarifaSnapshot: string

  @column()
  declare montoDemora: number

  @column()
  declare montoSeguro: number

  @belongsTo(() => Preliquidacion)
  declare preliquidacion: BelongsTo<typeof Preliquidacion>

  @belongsTo(() => Equipo)
  declare equipo: BelongsTo<typeof Equipo>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}