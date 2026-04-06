import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import BlMaster from '#models/bl_master'
import User from '#models/user'
import Entidad from '#models/entidad'
import Puerto from '#models/puerto'
import Equipo from '#models/equipo'
import Contrato from '#models/contrato'

export default class BlHouse extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'bl_master_id' })
  declare blMasterId: number

  @column({ columnName: 'usuario_id' })
  declare usuarioId: number

  @column({ columnName: 'embarcador_id' })
  declare embarcadorId: number

  @column({ columnName: 'consignatario_id' })
  declare consignatarioId: number

  // --- CAMPO AGREGADO PARA CORREGIR EL ERROR ---
  @column({ columnName: 'consolidador_id' })
  declare consolidadorId: number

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

  @column({ columnName: 'condicion_pago' })
  declare condicionPago: string

  @column({ columnName: 'contrato_id' })
  declare contratoId: number | null

  @belongsTo(() => Contrato, { foreignKey: 'contratoId' })
  declare contrato: BelongsTo<typeof Contrato>

  // RELACIONES
  @belongsTo(() => BlMaster, { foreignKey: 'blMasterId' })
  declare master: BelongsTo<typeof BlMaster>

  @belongsTo(() => User, { foreignKey: 'usuarioId' })
  declare creador: BelongsTo<typeof User>

  @belongsTo(() => Entidad, { foreignKey: 'embarcadorId' })
  declare embarcador: BelongsTo<typeof Entidad>

  @belongsTo(() => Entidad, { foreignKey: 'consignatarioId' })
  declare consignatario: BelongsTo<typeof Entidad>

  // --- RELACIÓN AGREGADA ---
  @belongsTo(() => Entidad, { foreignKey: 'consolidadorId' })
  declare consolidador: BelongsTo<typeof Entidad>

  @belongsTo(() => Puerto, { foreignKey: 'puertoEmbarqueId' })
  declare puerto: BelongsTo<typeof Puerto>

  @hasMany(() => Equipo, { foreignKey: 'blHouseId' })
  declare equipos: HasMany<typeof Equipo>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}