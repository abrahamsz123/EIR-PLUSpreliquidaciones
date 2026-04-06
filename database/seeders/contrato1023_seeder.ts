import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Contrato from '#models/contrato'
import GrupoGasto from '#models/grupo_gasto'
import DetalleGasto from '#models/detalle_gasto'
import CondicionPorTipoEquipo from '#models/condicion_por_tipo_equipo'
import TipoEquipo from '#models/tipo_equipo'

export default class Contrato1023Seeder extends BaseSeeder {
  public async run() {
    
    // --- 1. GRUPOS DE GASTOS ---
    const grupoCMABL = await GrupoGasto.create({ 
      nombre: 'Gastos Administrativos (Por BL) - CMA 1023' 
    })
    const grupoCMAEquipo = await GrupoGasto.create({ 
      nombre: 'Gastos Operativos (Por Equipo) - CMA 1023' 
    })

    // --- 2. DETALLES DE GASTOS (Basado en imagen CMA/Veconinter/Intershipping) ---
    await DetalleGasto.createMany([
      // Gastos por BL (Propios)
      { grupoGastosId: grupoCMABL.id, concepto: 'Emisión de BL', monto: 110.00, iva: 0.16, periodicidad: 'Por BL', moneda: 'USD' },
      { grupoGastosId: grupoCMABL.id, concepto: 'Gasto adm Intershipping', monto: 61.00, iva: 0.16, periodicidad: 'Por BL', moneda: 'USD' },
      { grupoGastosId: grupoCMABL.id, concepto: 'Gasto adm Veconinter', monto: 2.15, iva: 0.16, periodicidad: 'Por BL', moneda: 'USD' },
      { grupoGastosId: grupoCMABL.id, concepto: 'Gasto adm terceros (NVOCC)', monto: 0.00, iva: 0.16, periodicidad: 'Por BL', moneda: 'USD' },
  
      // Gastos por Equipo (Propio)
      { grupoGastosId: grupoCMAEquipo.id, concepto: 'Inspección de equipo', monto: 140.00, iva: 0.16, periodicidad: 'Por Equipo', moneda: 'USD' },
    ])

    // --- 3. EL CONTRATO MAESTRO (CMA ID: 3, NSC ID: 11) ---
    const contrato = await Contrato.create({
      navieraId: 3,           // CMA CGM VENEZUELA, C.A.
      consolidadorId: 11,     // NSC (Según tu indicación)
      nombreContrato: 'NSC/CMA/BASE',
      numeroContrato: '1023',
      referencia: '15 DIAS LIBRES (CMA CGM)',
      diaInicio: -1,
      haySeguro: true,
      hayDeposito: false,
      hayRecoveryFee: false,
      calculoDemora: 'Calendario',
      moneda: 'USD',
      grupoGastosId: grupoCMABL.id
    })

    // --- 4. CONDICIONES POR TIPO DE EQUIPO (ESCALAS VECONINTER) ---
    const t20st = await TipoEquipo.findByOrFail('siglas', '20ST')
    const t40hq = await TipoEquipo.findByOrFail('siglas', '40HQ')

    await CondicionPorTipoEquipo.createMany([
      // --- 20 ST: ESCALA 1 (Día 1 al 14 post-libres) ---
      {
        contratoId: contrato.id,
        tipoEquipoId: t20st.id,
        grupoGastosId: grupoCMAEquipo.id,
        diasLibres: 15,            // 15 Días según tu nota
        montoDemoraDiaria: 202.00, // Según Excel CMA
        intervalo: '1-14',
        montoSeguro: 39.00,
        cobertura: 250.00,
        deducible: 50.00,
        montoDeposito: 500.00,
        multa: 0.00,
        recoveryFee: 0.00,
        codigoFactura: 'CMA-20ST-1023-E1'
      },
      // --- 20 ST: ESCALA 2 (Día 15 en adelante) ---
      {
        contratoId: contrato.id,
        tipoEquipoId: t20st.id,
        grupoGastosId: grupoCMAEquipo.id,
        diasLibres: 15,
        montoDemoraDiaria: 241.00, // Según Excel CMA
        intervalo: '15-99',
        montoSeguro: 0.00,
        cobertura: 0.00,
        deducible: 0.00,
        montoDeposito: 0.00,
        multa: 0.00,
        recoveryFee: 0.00,
        codigoFactura: 'CMA-20ST-1023-E2'
      },

      // --- 40 HQ: ESCALA 1 (Día 1 al 14 post-libres) ---
      {
        contratoId: contrato.id,
        tipoEquipoId: t40hq.id,
        grupoGastosId: grupoCMAEquipo.id,
        diasLibres: 15,
        montoDemoraDiaria: 202.00,
        intervalo: '1-14',
        montoSeguro: 59.00,
        cobertura: 500.00,
        deducible: 100.00,
        montoDeposito: 800.00,
        multa: 0.00,
        recoveryFee: 0.00,
        codigoFactura: 'CMA-40HQ-1023-E1'
      },
      // --- 40 HQ: ESCALA 2 (Día 15 en adelante) ---
      {
        contratoId: contrato.id,
        tipoEquipoId: t40hq.id,
        grupoGastosId: grupoCMAEquipo.id,
        diasLibres: 15,
        montoDemoraDiaria: 241.00,
        intervalo: '15-99',
        montoSeguro: 0.00,
        cobertura: 0.00,
        deducible: 0.00,
        montoDeposito: 0.00,
        multa: 0.00,
        recoveryFee: 0.00,
        codigoFactura: 'CMA-40HQ-1023-E2'
      },

    ])
  }
}