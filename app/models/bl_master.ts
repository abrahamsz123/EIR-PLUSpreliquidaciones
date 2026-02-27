import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

// Importamos los modelos relacionados
import Viaje from '#models/viaje'
import User from '#models/user'
import Entidad from '#models/entidad'
import Puerto from '#models/puerto'

export default class BlMaster extends BaseModel {
  // Definimos explícitamente el nombre de la tabla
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

  // Relación con el Viaje
  @belongsTo(() => Viaje, { foreignKey: 'viajeId' })
  declare viaje: BelongsTo<typeof Viaje>

  // Relación con el Usuario que lo creó
  @belongsTo(() => User, { foreignKey: 'usuarioId' })
  declare creador: BelongsTo<typeof User>

  // Relación con el Embarcador (desde la tabla entidades)
  @belongsTo(() => Entidad, { foreignKey: 'embarcadorId' })
  declare embarcador: BelongsTo<typeof Entidad>

  // Relación con el Consignatario (desde la tabla entidades)
  @belongsTo(() => Entidad, { foreignKey: 'consignatarioId' })
  declare consignatario: BelongsTo<typeof Entidad>

  // Relación con el Puerto de Embarque
  @belongsTo(() => Puerto, { foreignKey: 'puertoEmbarqueId' })
  declare puerto: BelongsTo<typeof Puerto>

  // Timestamps automáticos
  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}