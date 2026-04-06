import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Contrato from '#models/contrato'
import TipoEquipo from '#models/tipo_equipo'
import GrupoGasto from '#models/grupo_gasto'

export default class CondicionPorTipoEquipo extends BaseModel {
  public static table = 'condiciones_por_tipo_equipo'

  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'contrato_id' })
  declare contratoId: number

  @column({ columnName: 'tipo_equipo_id' })
  declare tipoEquipoId: number

  @column({ columnName: 'grupo_gastos_id' })
  declare grupoGastosId: number | null

  @column({ columnName: 'dias_libres' })
  declare diasLibres: number

  @column({ columnName: 'monto_demora_diaria' })
  declare montoDemoraDiaria: number

  @column()
  declare intervalo: string

  @column({ columnName: 'monto_seguro' })
  declare montoSeguro: number

  @column()
  declare cobertura: number

  @column()
  declare deducible: number

  @column({ columnName: 'monto_deposito' })
  declare montoDeposito: number

  @column()
  declare multa: number

  @column({ columnName: 'recovery_fee' })
  declare recoveryFee: number

  @column({ columnName: 'codigo_factura' })
  declare codigoFactura: string

  // Relaciones
  @belongsTo(() => Contrato, { foreignKey: 'contratoId' })
  declare contrato: BelongsTo<typeof Contrato>

  @belongsTo(() => TipoEquipo, { foreignKey: 'tipoEquipoId' })
  declare tipoEquipo: BelongsTo<typeof TipoEquipo>

  @belongsTo(() => GrupoGasto, { foreignKey: 'grupoGastosId' })
  declare grupoGasto: BelongsTo<typeof GrupoGasto>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}