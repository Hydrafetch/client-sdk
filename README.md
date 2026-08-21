# @hydrafetch/client-sdk

Company logos in the browser, from a [Hydrafetch](https://hydrafetch.com) publishable key.

**Under 700 bytes gzipped. Zero dependencies. No network calls.**

Logos bill against your plan's **logo pulls**, not credits.

```bash
npm install @hydrafetch/client-sdk
```

## Quick start

```ts
import { createLogoClient } from '@hydrafetch/client-sdk';

const logos = createLogoClient('hf_pk_your_publishable_key');

document.querySelector('img')!.src = logos.url('stripe.com', { size: 64, theme: 'dark' });
```

Get a publishable key in your [dashboard](https://app.hydrafetch.com). Lock it to your domains while you are there.

## Why it is this small

The logo endpoint **serves the image itself**, so there is nothing to fetch and nothing to await. This package builds a URL string and hands it to an `<img>` tag. That is the whole job.

You do not need this package to use logos. The URL is short enough to write by hand:

```
https://img.hydrafetch.com/logo/stripe.com?token=hf_pk_...&theme=dark&size=64
```

What the package adds over writing that string yourself: it normalises whatever a user pasted into a bare domain, builds a retina `srcSet`, and refuses to accept a secret key.

The browser sets `Origin` and `Referer` on the image request, which is how the domain lock on your key is enforced. Nothing else is required of you.

## Logo pulls, not credits

Logos are metered against `logoPullsPerCycle` on your plan, never against credits. Rendering a logo on every page view does not eat the balance you use for scraping.

## Safe to ship to a browser

A publishable key (`hf_pk_…`) is an identifier, not a credential. It is designed to sit in page source, and it is locked to the domains you list, so a copy of it is useless anywhere else.

`createLogoClient` throws if you hand it anything that does not start with `hf_pk_`, so a secret key cannot reach your bundle by accident.

## API

### `createLogoClient(publishableKey, options?)`

```ts
const logos = createLogoClient('hf_pk_...');

logos.url('stripe.com');                                  // string
logos.url('stripe.com', { theme: 'dark', size: 64 });
logos.img('stripe.com', { size: 32 });                    // props for an <img>
```

| Option | Values | Default |
| --- | --- | --- |
| `theme` | `light`, `dark`, `auto` | server default |
| `type` | `icon`, `wordmark` | `icon` |
| `size` | pixels | native |
| `fallback` | `monogram`, `404`, `transparent` | `monogram` |

`fallback` decides what a domain with no logo returns: a generated monogram, a real 404, or a transparent pixel.

### `logos.img(domain, options?)`

Returns props ready to spread onto an image, including a retina `srcSet` when you pass a `size`:

```tsx
<img {...logos.img('stripe.com', { size: 32 })} />
```

```ts
{
  src: 'https://img.hydrafetch.com/logo/stripe.com?token=…&size=32',
  srcSet: '…size=32 1x, …size=64 2x',
  alt: 'stripe.com logo',
  width: 32,
  height: 32,
  loading: 'lazy',
  decoding: 'async',
  referrerPolicy: 'strict-origin-when-cross-origin',
}
```

### `logoUrl(domain, publishableKey, options?)`

The same builder without a client, for one-off calls.

### `toDomain(input)`

Normalises what users actually paste. `https://www.stripe.com/pricing?a=1` becomes `stripe.com`. Every method applies this for you.

## Frameworks

```tsx
// React
const logos = createLogoClient(process.env.NEXT_PUBLIC_HYDRAFETCH_PK!);
export const Logo = ({ domain }: { domain: string }) => <img {...logos.img(domain, { size: 24 })} />;
```

```vue
<!-- Vue -->
<img v-bind="logos.img(domain, { size: 24 })" />
```

```svelte
<!-- Svelte -->
<img {...logos.img(domain, { size: 24 })} />
```

No framework wrappers are published, because none are needed.

## When to use the server SDK instead

This package only builds logo URLs. For a company's full brand record — colours, fonts, socials, description — or anything else in the API, use a server-side client with a secret key:

[Node](https://github.com/Hydrafetch/node-sdk) · [Python](https://github.com/Hydrafetch/python-sdk) · [Go](https://github.com/Hydrafetch/go-sdk) · [Ruby](https://github.com/Hydrafetch/ruby-sdk) · [Rust](https://github.com/Hydrafetch/rust-sdk) · [PHP](https://github.com/Hydrafetch/php-sdk)

## Links

- [Documentation](https://docs.hydrafetch.com)
- [OpenAPI spec](https://api.hydrafetch.com/openapi.json)

MIT licensed.
