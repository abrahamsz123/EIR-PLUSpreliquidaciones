import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import TipoEquipo from '#models/tipo_equipo'
import BlHouse from '#models/bl_house' // Importar House

export default class Equipo extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'bl_master_id' })
  declare blMasterId: number

  // Declaramos la columna física y la relación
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

  // RELACIONES
  @belongsTo(() => TipoEquipo, { foreignKey: 'tipoEquipoId' })
  declare tipoEquipo: BelongsTo<typeof TipoEquipo>

  @belongsTo(() => BlHouse, { foreignKey: 'blHouseId' })
  declare house: BelongsTo<typeof BlHouse>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}