import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Contrato from '#models/contrato'
import GrupoGasto from '#models/grupo_gasto'
import DetalleGasto from '#models/detalle_gasto'
import CondicionPorTipoEquipo from '#models/condicion_por_tipo_equipo'
import TipoEquipo from '#models/tipo_equipo'

export default class Contrato808Seeder extends BaseSeeder {
  public async run() {
    
    // --- 0. LÓGICA ANTI-DUPLICADOS (BORRADO EN CASCADA MANUAL) ---
    // Borramos en orden inverso a las relaciones para no romper las llaves foráneas
    await CondicionPorTipoEquipo.query().delete()
    await Contrato.query().delete()
    await DetalleGasto.query().delete()
    // Borramos los grupos que tengan "Hapag 808" en el nombre para no borrar otros contratos por error
    await GrupoGasto.query().where('nombre', 'like', '%Hapag 808%').delete()

    // --- 1. GRUPOS DE GASTOS ---
    const grupoHapaBL = await GrupoGasto.create({ 
      nombre: 'Gastos Administrativos (Por BL) - Hapag 808' 
    })
    const grupoHapaEquipo = await GrupoGasto.create({ 
      nombre: 'Gastos Operativos (Por Equipo) - Hapag 808' 
    })

    // --- 2. DETALLES DE GASTOS ---
    await DetalleGasto.createMany([
      { grupoGastosId: grupoHapaBL.id, concepto: 'Gasto adm Hapag', monto: 35.00, iva: 0.16, periodicidad: 'Por BL', moneda: 'USD' },
      { grupoGastosId: grupoHapaBL.id, concepto: 'Emisión de BL (Logimar)', monto: 107.00, iva: 0.16, periodicidad: 'Por BL', moneda: 'USD' },
      { grupoGastosId: grupoHapaBL.id, concepto: 'Gasto adm terceros (NVOCC)', monto: 0.00, iva: 0.16, periodicidad: 'Por BL', moneda: 'USD' },
      { grupoGastosId: grupoHapaEquipo.id, concepto: 'Inspección de equipo (Logimar)', monto: 107.00, iva: 0.16, periodicidad: 'Por Equipo', moneda: 'USD' },
      { grupoGastosId: grupoHapaEquipo.id, concepto: 'Orden de elevador (Logilogistica LAG)', monto: 465.00, iva: 0.16, periodicidad: 'Por Equipo', moneda: 'USD' }
    ])

    // --- 3. EL CONTRATO MAESTRO (VINCULADO A IDs 4 Y 10) ---
    const contrato = await Contrato.create({
      navieraId: 4,           // HAPAG-LLOYD VENEZUELA, C.A.
      consolidadorId: 10,     // DHL GLOBAL FORWARDING DE VENEZUELA, C.A.
      nombreContrato: 'DHL/HAPA/BASE',
      numeroContrato: '808',
      referencia: '7 DIAS LIBRES (HAPAG LLOYD)',
      diaInicio: -1,
      haySeguro: true,
      hayDeposito: false,
      hayRecoveryFee: false,
      calculoDemora: 'Calendario',
      moneda: 'USD',
      grupoGastosId: grupoHapaBL.id
    })

    // --- 4. CONDICIONES POR TIPO DE EQUIPO ---
    const t20st = await TipoEquipo.findByOrFail('siglas', '20ST')
    const t40hq = await TipoEquipo.findByOrFail('siglas', '40HQ')
    const t20ot = await TipoEquipo.findByOrFail('siglas', '20OT')

    await CondicionPorTipoEquipo.createMany([
      {
        contratoId: contrato.id,
        tipoEquipoId: t20st.id,
        grupoGastosId: grupoHapaEquipo.id,
        diasLibres: 7,
        montoDemoraDiaria: 200.00,
        intervalo: '1-15',
        montoSeguro: 39.00,
        cobertura: 250.00,
        deducible: 50.00,
        montoDeposito: 500.00,
        multa: 0.00,
        recoveryFee: 0.00,
        codigoFactura: 'HAPA-20ST-808'
      },
      {
        contratoId: contrato.id,
        tipoEquipoId: t40hq.id,
        grupoGastosId: grupoHapaEquipo.id,
        diasLibres: 7,
        montoDemoraDiaria: 213.00,
        intervalo: '1-15',
        montoSeguro: 59.00,
        cobertura: 500.00,
        deducible: 100.00,
        montoDeposito: 800.00,
        multa: 0.00,
        recoveryFee: 0.00,
        codigoFactura: 'HAPA-40HQ-808'
      },
      {
        contratoId: contrato.id,
        tipoEquipoId: t20ot.id,
        grupoGastosId: grupoHapaEquipo.id,
        diasLibres: 7,
        montoDemoraDiaria: 320.00,
        intervalo: '1-15',
        montoSeguro: 257.00,
        cobertura: 1000.00,
        deducible: 200.00,
        montoDeposito: 1200.00,
        multa: 0.00,
        recoveryFee: 0.00,
        codigoFactura: 'HAPA-OT-808'
      }
    ])
  }
}