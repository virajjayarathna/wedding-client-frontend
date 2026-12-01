import { describe, expect, it } from 'vitest';
import { THEME_PRESETS, contrastRatio, resolveTheme, themeCss, themeVars, weddingThemeCss } from './theme';

describe('theme presets meet WCAG AA', () => {
  it.each(THEME_PRESETS.map((preset) => [preset.id, preset] as const))('%s', (_id, preset) => {
    const vars = themeVars(resolveTheme({ themePreset: preset.id }), preset.seal);
    const ratio = (fg: string, bg: string) => contrastRatio(vars[fg] ?? '', bg);
    expect(ratio('--wd-primary-ink', preset.background)).toBeGreaterThanOrEqual(4.5);
    expect(ratio('--wd-primary-ink', preset.card)).toBeGreaterThanOrEqual(4.5);
    expect(ratio('--wd-muted-ink', preset.background)).toBeGreaterThanOrEqual(4.5);
    expect(ratio('--wd-muted-ink', preset.card)).toBeGreaterThanOrEqual(4.5);
    expect(ratio('--wd-ink-safe', preset.background)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(vars['--wd-on-primary'] ?? '', vars['--wd-primary-fill'] ?? '')).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps an admin-picked low-contrast palette readable', () => {
    const vars = themeVars(resolveTheme({ primaryColor: '#F5E6A8', mutedColor: '#EEEEEE', bgColor: '#FFFFFF', cardColor: '#FFFFFF' }));
    expect(contrastRatio(vars['--wd-primary-ink'] ?? '', '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(vars['--wd-muted-ink'] ?? '', '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });
});

describe('theme CSS cannot escape its <style> block', () => {
  it('drops non-hex colours and unknown fonts', () => {
    const css = weddingThemeCss({
      primaryColor: '#fff;}</style><script>alert(1)</script>',
      fontFamily: "Inter'; } body { display:none",
    });
    expect(css).not.toMatch(/[<>]|alert|display:/i);
    expect(css).toContain('--wd-primary: #D4AF37;');
  });

  it('sanitises even a hand-built token set', () => {
    const tokens = { ...resolveTheme(null), headingFont: 'x</style><script>' };
    expect(themeCss(tokens)).not.toMatch(/[<>]/);
  });
});
