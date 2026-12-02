import { BreakdownStructureService } from './breakdown-structure.service';
import { TypeWorkpackEnumWBS } from '../enums/TypeWorkpackEnum';

/**
 * SD #10876 (correcao 3): barras da EAP inconsistentes. buildSchedules so pode devolver barras que
 * o app-progress-bar consegue desenhar: total numerico e diferente de zero, progresso nunca NaN e
 * barra de prazo so com datas validas. Servico montado sem TestBed (so a logica de classe).
 */
describe('BreakdownStructureService.buildSchedules (SD #10876)', () => {
  let service: BreakdownStructureService;

  const entrega = (tripleConstraint: any, unitMeasure: any = { name: 'Un', precision: 0 }) => ({
    workpackType: TypeWorkpackEnumWBS.Deliverable,
    unitMeasure,
    dashboard: { tripleConstraint }
  } as any);

  const tipos = (bars: any[]) => (bars || []).map(b => b.type);

  beforeEach(() => {
    service = Object.create(BreakdownStructureService.prototype) as BreakdownStructureService;
    service.typeWorkpackEnum = TypeWorkpackEnumWBS;
  });

  it('entrega completa: tres barras com numeros validos', () => {
    const bars = service.buildSchedules(entrega({
      costForeseenValue: 1000, costActualValue: 400, costPlannedValue: 900,
      scopeForeseenValue: 10, scopeActualValue: 4, scopePlannedValue: 10,
      scheduleForeseenStartDate: '2026-01-01', scheduleForeseenEndDate: '2026-12-31',
      schedulePlannedStartDate: '2026-01-01', schedulePlannedEndDate: '2026-12-31'
    }));
    expect(tipos(bars)).toEqual(['cost', 'scope', 'schedule']);
    bars.forEach(b => {
      expect(Number.isFinite(b.total)).toBeTrue();
      expect(Number.isFinite(b.progress)).toBeTrue();
      expect(Number.isFinite(b.baselinePlanned)).toBeTrue();
    });
  });

  it('realizado ausente vira 0 (barra pintada), nao NaN', () => {
    const bars = service.buildSchedules(entrega({
      costForeseenValue: 1000, costActualValue: null,
      scopeForeseenValue: 10, scopeActualValue: undefined
    }));
    expect(tipos(bars)).toEqual(['cost', 'scope']);
    expect(bars[0].progress).toBe(0);
    expect(bars[1].progress).toBe(0);
    expect(bars[1].baselinePlanned).toBe(0);
  });

  it('sem datas nao monta barra de prazo (antes: Invalid Date e trilho vazio)', () => {
    const bars = service.buildSchedules(entrega({
      scopeForeseenValue: 5, scopeActualValue: 1,
      scheduleForeseenStartDate: null, scheduleForeseenEndDate: undefined
    }));
    expect(tipos(bars)).toEqual(['scope']);
  });

  it('total nulo ou zero nao gera barra (antes: trilho sem informacao ou tooltip sem barra)', () => {
    const bars = service.buildSchedules(entrega({
      costForeseenValue: null, costActualValue: 50,
      scopeForeseenValue: 0, scopeActualValue: 0
    }));
    expect(bars).toBeNull();
  });

  it('linha de base sem datas: prazo sem linha de base, sem NaN', () => {
    const bars = service.buildSchedules(entrega({
      scheduleForeseenStartDate: '2026-01-01', scheduleForeseenEndDate: '2026-03-01'
    }));
    expect(tipos(bars)).toEqual(['schedule']);
    expect(bars[0].baselinePlanned).toBe(0);
    expect(bars[0].startDateBaseline).toBeUndefined();
  });

  it('nao e entrega: nao tem barras', () => {
    expect(service.buildSchedules({ workpackType: TypeWorkpackEnumWBS.Project } as any)).toBeNull();
  });
});
