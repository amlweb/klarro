import { describe, expect, it } from 'vitest'
import { AdIdSchema, ExtractRequestSchema } from '../src/extract/schema.js'

describe('ExtractRequestSchema (body of POST /api/ads/extract)', () => {
  const longText = 'Frontend Developer at Acme. '.repeat(3)

  it('accepts ad text of 50+ characters, trimmed', () => {
    expect(ExtractRequestSchema.safeParse({ text: `  ${longText}  ` })).toMatchObject({
      success: true,
      data: { text: longText.trim() },
    })
  })

  it('rejects text that is too short', () => {
    expect(ExtractRequestSchema.safeParse({ text: 'Too short' }).success).toBe(false)
  })

  it('accepts http and https links only', () => {
    expect(ExtractRequestSchema.safeParse({ url: 'https://jobs.example/1' }).success).toBe(true)
    expect(ExtractRequestSchema.safeParse({ url: 'http://jobs.example/1' }).success).toBe(true)
    expect(ExtractRequestSchema.safeParse({ url: 'ftp://jobs.example/1' }).success).toBe(false)
    expect(ExtractRequestSchema.safeParse({ url: 'javascript:alert(1)' }).success).toBe(false)
  })

  it('wants exactly one of text or url, and nothing else', () => {
    expect(ExtractRequestSchema.safeParse({}).success).toBe(false)
    expect(ExtractRequestSchema.safeParse({ text: longText, url: 'https://jobs.example/1' }).success).toBe(false)
    expect(ExtractRequestSchema.safeParse({ url: 'https://jobs.example/1', extra: true }).success).toBe(false)
  })
})

describe('AdIdSchema (the :id in /api/ads/:id/reanalyze)', () => {
  it('accepts a UUID and rejects anything else', () => {
    expect(AdIdSchema.safeParse('3f2504e0-4f89-41d3-9a0c-0305e82c3301').success).toBe(true)
    expect(AdIdSchema.safeParse('123').success).toBe(false)
    expect(AdIdSchema.safeParse("1' or '1'='1").success).toBe(false)
  })
})
