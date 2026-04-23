import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import BlHouse from '#models/bl_house'
import Usuario from '#models/user'
import PreliquidacionEquipo from '#models/preliquidacion_equipo'
import PreliquidacionDetalleGasto from '#models/preliquidacion_detalle_gasto'

export default class Preliquidacion extends BaseModel {
  public static table = 'preliquidaciones'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare blHouseId: number

  @column()
  declare usuarioId: number

  @column()
  declare numeroControl: string

  @column.dateTime() 
  declare fechaSolicitud: DateTime

  @column.date()
  declare fechaDevolucion: DateTime

  @column()
  declare status: string

  @column()
  declare moneda: string

  @column()
  declare tasaDolar: number // Cambiado de tasaCambio a tasaDolar

  @column()
  declare tasaEuro: number // Nueva columna

  @column()
  declare baseImponibleTotal: number

  @column()
  declare montoExentoTotal: number

  @column()
  declare subTotal: number

  @column()
  declare ivaTotal: number

  @column()
  declare tasaIvaUsada: number

  @column()
  declare totalPreliquidacion: number

  @column()
  declare totalGeneral: number

  // Relaciones
  @belongsTo(() => BlHouse)
  declare house: BelongsTo<typeof BlHouse>

  @belongsTo(() => Usuario)
  declare usuario: BelongsTo<typeof Usuario>

  @hasMany(() => PreliquidacionEquipo)
  declare equipos: HasMany<typeof PreliquidacionEquipo>

  @hasMany(() => PreliquidacionDetalleGasto)
  declare detalles: HasMany<typeof PreliquidacionDetalleGasto>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}