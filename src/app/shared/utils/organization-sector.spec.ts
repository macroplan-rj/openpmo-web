import { organizationInSectors } from './organization-sector';

describe('organizationInSectors (SD #10897)', () => {
  it('aceita a organizacao cujo setor esta na lista, sem diferenciar caixa', () => {
    expect(organizationInSectors({ sector: 'PUBLIC' }, 'private,public,third')).toBeTrue();
    expect(organizationInSectors({ sector: 'third' }, 'PRIVATE, THIRD')).toBeTrue();
  });

  it('recusa a organizacao de setor fora da lista', () => {
    expect(organizationInSectors({ sector: 'PRIVATE' }, 'public')).toBeFalse();
  });

  it('organizacao sem setor fica fora, sem lancar erro', () => {
    expect(organizationInSectors({ sector: null }, 'private,public,third')).toBeFalse();
    expect(organizationInSectors({}, 'private,public,third')).toBeFalse();
    expect(organizationInSectors({ sector: '' }, 'public')).toBeFalse();
  });

  it('sem setores no modelo nenhuma organizacao pertence', () => {
    expect(organizationInSectors({ sector: 'PUBLIC' }, null)).toBeFalse();
    expect(organizationInSectors({ sector: 'PUBLIC' }, undefined)).toBeFalse();
  });

  it('compara o setor inteiro, nao um trecho do texto', () => {
    expect(organizationInSectors({ sector: 'PUB' }, 'public')).toBeFalse();
  });
});
