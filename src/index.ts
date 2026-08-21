export type Theme = 'light' | 'dark' | 'auto';
export type LogoType = 'icon' | 'wordmark';
export type Fallback = 'monogram' | '404' | 'transparent';

export interface LogoOptions {
  theme?: Theme;
  type?: LogoType;
  size?: number;
  fallback?: Fallback;
}

export interface LogoClientOptions {
  baseUrl?: string;
}

export interface ImgProps {
  src: string;
  srcSet: string;
  alt: string;
  width?: number;
  height?: number;
  loading: 'lazy';
  decoding: 'async';
  referrerPolicy: 'strict-origin-when-cross-origin';
}

const DEFAULT_BASE_URL = 'https://api.hydrafetch.com';

export function toDomain(input: string): string {
  return input
    .trim()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//i, '')
    .replace(/^www\./i, '')
    .split(/[/?#]/)[0]!
    .toLowerCase();
}

export function logoUrl(
  domain: string,
  publishableKey: string,
  options: LogoOptions & LogoClientOptions = {},
): string {
  const { baseUrl = DEFAULT_BASE_URL, theme, type, size, fallback } = options;
  const query: string[] = [`token=${encodeURIComponent(publishableKey)}`];
  if (theme) query.push(`theme=${theme}`);
  if (type) query.push(`type=${type}`);
  if (size) query.push(`size=${size}`);
  if (fallback) query.push(`fallback=${fallback}`);

  return `${baseUrl.replace(/\/+$/, '')}/v1/web/logo/${encodeURIComponent(toDomain(domain))}?${query.join('&')}`;
}

export function createLogoClient(publishableKey: string, clientOptions: LogoClientOptions = {}) {
  if (!publishableKey.startsWith('hf_pk_')) {
    throw new Error(
      'Expected a publishable key starting with hf_pk_. Secret keys must never reach the browser.',
    );
  }

  const url = (domain: string, options: LogoOptions = {}): string =>
    logoUrl(domain, publishableKey, { ...clientOptions, ...options });

  const img = (domain: string, options: LogoOptions = {}): ImgProps => {
    const size = options.size;
    return {
      src: url(domain, options),
      srcSet: size
        ? `${url(domain, options)} 1x, ${url(domain, { ...options, size: size * 2 })} 2x`
        : '',
      alt: `${toDomain(domain)} logo`,
      width: size,
      height: size,
      loading: 'lazy',
      decoding: 'async',
      referrerPolicy: 'strict-origin-when-cross-origin',
    };
  };

  return { url, img };
}

export type LogoClient = ReturnType<typeof createLogoClient>;
