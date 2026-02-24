import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Naviera from '#models/naviera'

export default class Buque extends BaseModel {
  public static table = 'buques'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare nombre: string

  @column()
  declare tipo: string

  // ESPECIFICAMOS el nombre real de la columna en la BDD
  @column({ columnName: 'naviera_id' })
  declare navieraId: number

  @column()
  declare referencia: string

  // Relación: Un buque pertenece a una naviera
  @belongsTo(() => Naviera)
  declare naviera: BelongsTo<typeof Naviera>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}