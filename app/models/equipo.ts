import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import TipoEquipo from '#models/tipo_equipo'
import BlHouse from '#models/bl_house'
import BlMaster from '#models/bl_master' // 1. IMPORTAMOS EL MODELO MASTER
import User from '#models/user'

export default class Equipo extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'bl_master_id' })
  declare blMasterId: number

  @column({ columnName: 'bl_house_id' })
  declare blHouseId: number | null

  @column({ columnName: 'tipo_equipo_id' })
  declare tipoEquipoId: number

  @column({ columnName: 'usuario_id' })
  declare usuarioId: number

  @column({ columnName: 'codigo_equipo' })
  declare codigoEquipo: string

  @column()
  declare status: string

  // --- RELACIONES ---

  // 2. DEFINIMOS LA RELACIÓN CON EL MASTER (Esto quita el error en el controlador)
  @belongsTo(() => BlMaster, { foreignKey: 'blMasterId' })
  declare master: BelongsTo<typeof BlMaster>

  @belongsTo(() => User, { foreignKey: 'usuarioId' })
declare creador: BelongsTo<typeof User>

  @belongsTo(() => TipoEquipo, { foreignKey: 'tipoEquipoId' })
  declare tipoEquipo: BelongsTo<typeof TipoEquipo>

  @belongsTo(() => BlHouse, { foreignKey: 'blHouseId' })
  declare house: BelongsTo<typeof BlHouse>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}