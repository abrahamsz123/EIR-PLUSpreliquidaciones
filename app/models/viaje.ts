import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Naviera from '#models/naviera'
import Buque from '#models/buque'
import User from '#models/user'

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

  @column({ columnName: 'usuario_id' }) // Ajustado a pgAdmin
  declare usuarioId: number

  @column({ columnName: 'status' }) // Ajustado a pgAdmin
  declare status: string

  @column()
  declare referencia: string

  @belongsTo(() => Naviera)
  declare naviera: BelongsTo<typeof Naviera>

  @belongsTo(() => Buque)
  declare buque: BelongsTo<typeof Buque>

  @belongsTo(() => User, { foreignKey: 'usuarioId' }) // Conectado al creador
  declare creador: BelongsTo<typeof User>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}