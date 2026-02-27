import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import Naviera from '#models/naviera'
import Buque from '#models/buque'
import User from '#models/user'
import BlMaster from '#models/bl_master' // Importamos el modelo relacionado

export default class Viaje extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'codigo_viaje' })
  declare codigo: string

  @column({ columnName: 'puerto_descarga' })
  declare puertoDescarga: string

  @column.date({ columnName: 'fecha_atraque' })
  declare fechaAtraque: DateTime

  @column({ columnName: 'naviera_id' })
  declare navieraId: number

  @column({ columnName: 'buque_id' })
  declare buqueId: number

  @column({ columnName: 'usuario_id' }) 
  declare usuarioId: number

  @column({ columnName: 'status' }) 
  declare status: string

  @column()
  declare referencia: string

  @belongsTo(() => Naviera)
  declare naviera: BelongsTo<typeof Naviera>

  @belongsTo(() => Buque)
  declare buque: BelongsTo<typeof Buque>

  @belongsTo(() => User, { foreignKey: 'usuarioId' }) 
  declare creador: BelongsTo<typeof User>

  // --- NUEVA RELACIÓN: Un viaje tiene muchos BL Masters asociados ---
  @hasMany(() => BlMaster, { foreignKey: 'viajeId' })
  declare blMasters: HasMany<typeof BlMaster>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}