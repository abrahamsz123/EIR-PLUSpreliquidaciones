import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import GrupoGasto from '#models/grupo_gasto'
import CondicionPorTipoEquipo from '#models/condicion_por_tipo_equipo'
import Naviera from '#models/naviera' // Importamos Naviera
import Entidad from '#models/entidad' // Importamos Entidad para el Consolidador

export default class Contrato extends BaseModel {
  public static table = 'contratos'
  
  @column({ isPrimary: true })
  declare id: number

  // --- NUEVAS COLUMNAS ---
  @column({ columnName: 'naviera_id' })
  declare navieraId: number | null

  @column({ columnName: 'consolidador_id' })
  declare consolidadorId: number | null

  @column({ columnName: 'nombre_contrato' })
  declare nombreContrato: string

  @column({ columnName: 'numero_contrato' })
  declare numeroContrato: string

  @column()
  declare referencia: string

  @column({ columnName: 'dia_inicio' })
  declare diaInicio: number

  @column({ columnName: 'hay_seguro' })
  declare haySeguro: boolean

  @column({ columnName: 'hay_deposito' })
  declare hayDeposito: boolean

  @column({ columnName: 'hay_recovery_fee' })
  declare hayRecoveryFee: boolean

  @column({ columnName: 'calculo_demora' })
  declare calculoDemora: string

  @column()
  declare moneda: string

  @column({ columnName: 'grupo_gastos_id' })
  declare grupoGastosId: number | null

  // --- NUEVAS RELACIONES ---
  @belongsTo(() => Naviera, { foreignKey: 'navieraId' })
  declare naviera: BelongsTo<typeof Naviera>

  @belongsTo(() => Entidad, { foreignKey: 'consolidadorId' })
  declare consolidador: BelongsTo<typeof Entidad>

  // --- RELACIONES EXISTENTES ---
  @belongsTo(() => GrupoGasto, { foreignKey: 'grupoGastosId' })
  declare grupoGasto: BelongsTo<typeof GrupoGasto>

 @hasMany(() => CondicionPorTipoEquipo, { foreignKey: 'contratoId' })
declare condicionesEquipo: HasMany<typeof CondicionPorTipoEquipo>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}