import { describe, expect, it } from 'vitest';
import { createLogoClient, logoUrl, toDomain } from '../src/index.js';

const KEY = 'hf_pk_test123';

describe('toDomain', () => {
  it.each([
    ['stripe.com', 'stripe.com'],
    ['https://stripe.com', 'stripe.com'],
    ['http://www.stripe.com/pricing?a=1#x', 'stripe.com'],
    ['  STRIPE.com  ', 'stripe.com'],
    ['stripe.com/pricing', 'stripe.com'],
  ])('%s -> %s', (input, expected) => {
    expect(toDomain(input)).toBe(expected);
  });
});

describe('logoUrl', () => {
  it('puts the key in the token parameter, which is what the API reads', () => {
    expect(logoUrl('stripe.com', KEY)).toBe(
      'https://api.hydrafetch.com/v1/web/logo/stripe.com?token=hf_pk_test123',
    );
  });

  it('appends only the options that were given', () => {
    const url = logoUrl('stripe.com', KEY, { theme: 'dark', size: 64 });
    expect(url).toContain('theme=dark');
    expect(url).toContain('size=64');
    expect(url).not.toContain('type=');
    expect(url).not.toContain('fallback=');
  });

  it('normalises a full URL down to a domain', () => {
    expect(logoUrl('https://www.stripe.com/pricing', KEY)).toContain('/v1/web/logo/stripe.com?');
  });

  it('honours a custom base URL without doubling the slash', () => {
    expect(logoUrl('stripe.com', KEY, { baseUrl: 'https://api.example.test/' })).toContain(
      'https://api.example.test/v1/web/logo/stripe.com?',
    );
  });
});

describe('createLogoClient', () => {
  it('refuses a secret key, which must never reach a browser', () => {
    expect(() => createLogoClient('hf_live_secret')).toThrow(/publishable key/);
  });

  it('builds urls without repeating the key at every call site', () => {
    const logos = createLogoClient(KEY);
    expect(logos.url('stripe.com', { theme: 'dark' })).toContain('theme=dark');
  });

  it('returns img props with a retina srcSet when a size is given', () => {
    const props = createLogoClient(KEY).img('stripe.com', { size: 32 });
    expect(props.srcSet).toContain('size=32 1x');
    expect(props.srcSet).toContain('size=64 2x');
    expect(props.width).toBe(32);
    expect(props.alt).toBe('stripe.com logo');
    expect(props.loading).toBe('lazy');
  });

  it('omits srcSet when no size is given, since there is nothing to scale', () => {
    expect(createLogoClient(KEY).img('stripe.com').srcSet).toBe('');
  });
});
