/**
 * Setor da organizacao na propriedade "Selecao de organizacao" (SD #10897).
 *
 * O modelo da propriedade guarda os setores aceitos como texto ("private,public,third") e a
 * organizacao tem o setor em maiusculas ("PUBLIC"). Organizacao sem setor cadastrado nao pertence
 * a nenhum setor: fica fora da lista, sem derrubar a tela (antes, org.sector.toLowerCase() lancava
 * TypeError e o carregamento inteiro do centro de custo falhava).
 */
export function organizationInSectors(org: { sector?: string | null }, sectors: string | null | undefined): boolean {
  const sector = org?.sector ? String(org.sector).trim().toLowerCase() : '';
  if (!sector || !sectors) {
    return false;
  }
  return sectors.split(',').map(s => s.trim().toLowerCase()).includes(sector);
}
