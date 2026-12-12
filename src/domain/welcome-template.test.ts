import { describe, expect, it } from 'vitest';
import { parseTemplateAssignments, resolveWelcomeTemplate } from './welcome-template';

describe('parseTemplateAssignments', () => {
  it('reads slug=template pairs, case-insensitive, ignoring whitespace', () => {
    const map = parseTemplateAssignments(' Amaya-Kavin = Garden , ruwanthi-kasun=envelope ');
    expect(map.get('amaya-kavin')).toBe('garden');
    expect(map.get('ruwanthi-kasun')).toBe('envelope');
  });

  it('knows template 3 (heirloom)', () => {
    expect(parseTemplateAssignments('sanduni-ravindu=Heirloom').get('sanduni-ravindu')).toBe('heirloom');
  });

  it('knows template 4 (pavilion)', () => {
    expect(parseTemplateAssignments('sanduni-ravindu=Pavilion').get('sanduni-ravindu')).toBe('pavilion');
    expect(resolveWelcomeTemplate({ fromWedding: 'envelope', override: 'pavilion' })).toBe('pavilion');
  });

  it('knows template 5 (crimson)', () => {
    expect(parseTemplateAssignments('dinithi-sahan=Crimson').get('dinithi-sahan')).toBe('crimson');
    expect(resolveWelcomeTemplate({ fromWedding: 'envelope', override: 'crimson' })).toBe('crimson');
  });

  it('knows template 6 (lantern)', () => {
    expect(parseTemplateAssignments('senuri-ashan=Lantern').get('senuri-ashan')).toBe('lantern');
    expect(resolveWelcomeTemplate({ fromWedding: 'envelope', override: 'lantern' })).toBe('lantern');
  });

  it('knows template 7 (snowglobe)', () => {
    expect(parseTemplateAssignments('nethmi-yasas=SnowGlobe').get('nethmi-yasas')).toBe('snowglobe');
    expect(resolveWelcomeTemplate({ fromWedding: 'envelope', override: 'snowglobe' })).toBe('snowglobe');
  });

  it('knows template 8 (enchanted)', () => {
    expect(parseTemplateAssignments('amaya-dinuka=Enchanted').get('amaya-dinuka')).toBe('enchanted');
    expect(resolveWelcomeTemplate({ fromWedding: 'envelope', override: 'enchanted' })).toBe('enchanted');
  });

  it('knows template 9 (silk)', () => {
    expect(parseTemplateAssignments('nethmi-kavindu=Silk').get('nethmi-kavindu')).toBe('silk');
    expect(resolveWelcomeTemplate({ fromWedding: 'envelope', override: 'silk' })).toBe('silk');
  });

  it('skips malformed pairs and unknown templates instead of throwing', () => {
    const map = parseTemplateAssignments('a=garden=x,=garden,b=disco,bad slug=garden,c');
    expect(map.size).toBe(0);
  });

  it('treats an unset variable as an empty map', () => {
    expect(parseTemplateAssignments(undefined).size).toBe(0);
    expect(parseTemplateAssignments('').size).toBe(0);
  });
});

describe('resolveWelcomeTemplate', () => {
  const assignments = parseTemplateAssignments('amaya-kavin=garden');

  it('defaults to the envelope', () => {
    expect(resolveWelcomeTemplate({ weddingSlug: 'someone-else', assignments })).toBe('envelope');
    expect(resolveWelcomeTemplate({})).toBe('envelope');
  });

  it('picks the env assignment by wedding slug', () => {
    expect(resolveWelcomeTemplate({ weddingSlug: 'Amaya-Kavin', assignments })).toBe('garden');
  });

  it("prefers the wedding's stored choice over the env map", () => {
    expect(resolveWelcomeTemplate({ fromWedding: 'envelope', weddingSlug: 'amaya-kavin', assignments })).toBe('envelope');
  });

  it('lets a valid preview override win and ignores an invalid one', () => {
    expect(resolveWelcomeTemplate({ fromWedding: 'envelope', override: 'garden' })).toBe('garden');
    expect(resolveWelcomeTemplate({ weddingSlug: 'amaya-kavin', assignments, override: 'disco' })).toBe('garden');
    expect(resolveWelcomeTemplate({ override: ['garden'] })).toBe('envelope');
  });
});
