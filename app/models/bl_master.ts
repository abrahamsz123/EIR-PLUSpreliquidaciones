import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import Viaje from '#models/viaje'
import User from '#models/user'
import Entidad from '#models/entidad'
import Puerto from '#models/puerto'
import Equipo from '#models/equipo'
import BlHouse from '#models/bl_house' // Importamos el modelo House

export default class BlMaster extends BaseModel {
  public static table = 'bl_masters'

  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'viaje_id' })
  declare viajeId: number

  @column({ columnName: 'usuario_id' })
  declare usuarioId: number

  @column({ columnName: 'embarcador_id' })
  declare embarcadorId: number

  @column({ columnName: 'consignatario_id' })
  declare consignatarioId: number

  @column({ columnName: 'codigo_bl' })
  declare codigoBl: string

  @column({ columnName: 'puerto_embarque_id' })
  declare puertoEmbarqueId: number

  @column.date({ columnName: 'fecha_atraque' })
  declare fechaAtraque: DateTime

  @column.date({ columnName: 'fecha_fin_operaciones' })
  declare fechaFinOperaciones: DateTime

  @column()
  declare referencia: string

  @column()
  declare status: string

  // --- RELACIONES ---
  @belongsTo(() => Viaje, { foreignKey: 'viajeId' })
  declare viaje: BelongsTo<typeof Viaje>

  @belongsTo(() => User, { foreignKey: 'usuarioId' })
  declare creador: BelongsTo<typeof User>

  @belongsTo(() => Entidad, { foreignKey: 'embarcadorId' })
  declare embarcador: BelongsTo<typeof Entidad>

  @belongsTo(() => Entidad, { foreignKey: 'consignatarioId' })
  declare consignatario: BelongsTo<typeof Entidad>

  @belongsTo(() => Puerto, { foreignKey: 'puertoEmbarqueId' })
  declare puerto: BelongsTo<typeof Puerto>

  @hasMany(() => Equipo, { foreignKey: 'blMasterId' })
  declare equipos: HasMany<typeof Equipo>

  // --- NUEVA RELACIÓN: Para ver los Houses en el detalle ---
  @hasMany(() => BlHouse, { foreignKey: 'blMasterId' })
  declare blHouses: HasMany<typeof BlHouse>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}