import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  assertPublicUrl,
  fetchAdText,
  FetchPageError,
  htmlToText,
  isBlockedAddress,
} from '../src/extract/fetchPage.js'

describe('isBlockedAddress (SSRF guard)', () => {
  it.each([
    '127.0.0.1', // loopback
    '10.1.2.3', // private network
    '172.16.0.1',
    '192.168.1.10',
    '169.254.169.254', // cloud metadata
    '100.64.0.1', // carrier-grade NAT
    '0.0.0.0',
    '::1', // IPv6 loopback
    'fe80::1', // IPv6 link-local
    'fd00::1', // IPv6 private
    '::ffff:127.0.0.1', // IPv4 written as IPv6
  ])('blocks %s', (address) => {
    expect(isBlockedAddress(address)).toBe(true)
  })

  it.each(['8.8.8.8', '151.101.1.69', '2606:4700:4700::1111'])('allows the public address %s', (address) => {
    expect(isBlockedAddress(address)).toBe(false)
  })
})

describe('assertPublicUrl', () => {
  it('rejects links that are not http or https', async () => {
    await expect(assertPublicUrl(new URL('file:///etc/passwd'))).rejects.toThrow(FetchPageError)
  })

  it('rejects private addresses written as an IP (no DNS lookup needed)', async () => {
    await expect(assertPublicUrl(new URL('http://127.0.0.1:3001/health'))).rejects.toThrow('not allowed')
    await expect(assertPublicUrl(new URL('http://[::1]/'))).rejects.toThrow('not allowed')
    await expect(assertPublicUrl(new URL('http://169.254.169.254/latest/meta-data'))).rejects.toThrow('not allowed')
  })

  it('accepts a public IP', async () => {
    await expect(assertPublicUrl(new URL('https://8.8.8.8/'))).resolves.toBeUndefined()
  })
})

describe('htmlToText', () => {
  it('keeps the page title and the main text, without scripts, styles or navigation', () => {
    const text = htmlToText(`
      <html><head><title>Frontend Developer – Acme</title><style>p { color: red }</style></head>
      <body><nav>Home Jobs Login</nav>
        <main><h1>Frontend Developer</h1><p>We build things.</p><ul><li>React</li><li>TypeScript</li></ul></main>
        <script>trackUser()</script><footer>© Acme</footer>
      </body></html>`)
    expect(text).toContain('Page title: Frontend Developer – Acme')
    expect(text).toContain('Frontend Developer\nWe build things.\nReact\nTypeScript')
    expect(text).not.toMatch(/trackUser|color: red|Home Jobs Login|© Acme/)
  })

  it('puts JobPosting data (JSON-LD) on top, also inside @graph', () => {
    const posting = { '@type': 'JobPosting', title: 'QA Engineer', hiringOrganization: { name: 'Globex' } }
    const text = htmlToText(`
      <html><body>
        <script type="application/ld+json">${JSON.stringify({ '@graph': [{ '@type': 'WebPage' }, posting] })}</script>
        <script type="application/ld+json">{ broken json </script>
        <p>Apply now</p>
      </body></html>`)
    expect(text).toContain('Structured data (JSON-LD):')
    expect(text).toContain('"title":"QA Engineer"')
    expect(text).not.toContain('WebPage')
    expect(text).toContain('Page text:\nApply now')
  })
})

describe('fetchAdText', () => {
  // No real network: fetch is replaced in each test. The start URL is a public IP, so no DNS lookup either.
  afterEach(() => {
    vi.restoreAllMocks()
  })

  const html = (body: string) =>
    new Response(`<html><body><main>${body}</main></body></html>`, {
      headers: { 'content-type': 'text/html; charset=utf-8' },
    })

  it('checks every redirect: a public page cannot send the server to a private address', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 302, headers: { location: 'http://127.0.0.1:3001/admin' } }))

    await expect(fetchAdText('https://8.8.8.8/job')).rejects.toThrow('not allowed')
    // The private address was never requested.
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('stops after too many redirects', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(null, { status: 302, headers: { location: 'https://8.8.8.8/next' } }),
    )
    await expect(fetchAdText('https://8.8.8.8/job')).rejects.toThrow('Too many redirects')
  })

  it('rejects a link that is not an HTML page', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('%PDF-1.7', { headers: { 'content-type': 'application/pdf' } }),
    )
    await expect(fetchAdText('https://8.8.8.8/job.pdf')).rejects.toThrow('not an HTML page')
  })

  it('asks for pasted text when the page has almost no text (e.g. it needs JavaScript)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(html('<div id="root"></div>'))
    await expect(fetchAdText('https://8.8.8.8/job')).rejects.toThrow('paste the ad text')
  })

  it('returns the cleaned text of a normal page', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(html(`<h1>QA Engineer</h1><p>${'We test things. '.repeat(20)}</p>`))
    await expect(fetchAdText('https://8.8.8.8/job')).resolves.toContain('Page text:\nQA Engineer\nWe test things.')
  })
})
