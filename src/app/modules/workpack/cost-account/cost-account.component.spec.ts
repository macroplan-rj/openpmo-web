import { CostAccountComponent } from './cost-account.component';

/**
 * SD #10897: "Novo Centro de Custo" ficava em branco quando o modelo do plano nao tinha
 * Modelo de Centro de Custo (API devolve data:null) ou quando o carregamento lancava erro.
 * O componente tem 15 dependencias injetadas; aqui ele e montado sem TestBed e os
 * carregamentos remotos sao trocados por stubs.
 */
describe('CostAccountComponent - carregamento (SD #10897)', () => {
  let component: CostAccountComponent;

  beforeEach(() => {
    component = Object.create(CostAccountComponent.prototype) as CostAccountComponent;
    component.idWorkpack = 1895;
    component.idCostAccount = undefined;
    component.cardCostAccountProperties = { isLoading: true } as any;
    component.instrumentProperty = { isLoading: true } as any;
    (component as any).typePropertyModel = {};
    spyOn(component as any, 'loadUoOptions').and.stub();
    spyOn(component as any, 'setBreadcrumb').and.stub();
  });

  it('mostra aviso e nao quebra quando o plano nao tem Modelo de Centro de Custo', async () => {
    spyOn(component as any, 'loadWorkpack').and.callFake(async () => {
      component.costAccountModel = undefined;
    });

    await component.loadProperties();

    expect(component.loadErrorKey).toBe('messages.costAccounts.costAccountModelNotConfigured');
    expect(component.cardCostAccountProperties.isLoading).toBeFalse();
    expect(component.sectionCostAccountProperties).toBeUndefined();
  });

  it('monta as propriedades quando o modelo existe', async () => {
    spyOn(component as any, 'loadWorkpack').and.callFake(async () => {
      component.costAccountModel = {
        properties: [{ name: 'name', type: 'Text', active: true }, { name: 'x', type: 'Text', active: false }]
      } as any;
    });
    spyOn(component as any, 'instanceProperty').and.callFake(async (p: any) => ({ name: p.name }));
    spyOn(component as any, 'instanceBackupProperty').and.callFake((p: any) => p);

    await component.loadProperties();

    expect(component.loadErrorKey).toBeUndefined();
    expect(component.sectionCostAccountProperties.map((p: any) => p.name)).toEqual(['name']);
  });

  it('ngOnInit mostra erro em vez de tela em branco quando o carregamento falha', async () => {
    spyOn(component, 'loadProperties').and.returnValue(Promise.reject(new Error('boom')));
    spyOn(console, 'error').and.stub();

    await component.ngOnInit();

    expect(component.loadErrorKey).toBe('messages.costAccounts.loadError');
    expect(component.cardCostAccountProperties.isLoading).toBeFalse();
  });
});
