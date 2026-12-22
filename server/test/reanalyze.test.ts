import type { AddressInfo } from 'node:net'
import type { Server } from 'node:http'
import type { NextFunction, Request, Response } from 'express'
import type { SupabaseClient } from '@supabase/supabase-js'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { JobAdExtraction } from '../src/extract/schema.js'

// The fake database the mocked requireUser hands to the routes (set per test).
const state = vi.hoisted(() => ({ db: null as unknown }))

// No real login, Supabase or Claude in tests.
vi.mock('../src/auth.js', () => ({
  requireUser: (req: Request, _res: Response, next: NextFunction) => {
    req.db = state.db as SupabaseClient
    next()
  },
}))
vi.mock('../src/extract/claude.js', () => ({
  ExtractionError: class ExtractionError extends Error {},
  extractJobAd: vi.fn(),
}))
vi.mock('../src/extract/fetchPage.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/extract/fetchPage.js')>()),
  fetchAdText: vi.fn(),
}))

const { app } = await import('../src/app.js')
const { extractJobAd, ExtractionError } = await import('../src/extract/claude.js')
const { fetchAdText } = await import('../src/extract/fetchPage.js')

const AD_ID = '3f2504e0-4f89-41d3-9a0c-0305e82c3301'

interface Row {
  id: string
  raw_text: string | null
  source_url: string | null
}

/** A tiny stand-in for the Supabase client: one job_ads row, and a record of every update. */
function fakeDb(row: Row | null) {
  const updates: Record<string, unknown>[] = []
  const db = {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }),
      update: (patch: Record<string, unknown>) => {
        updates.push(patch)
        return {
          eq: () => ({
            select: () => ({ maybeSingle: async () => ({ data: row && { ...row, ...patch }, error: null }) }),
          }),
        }
      },
    }),
  }
  state.db = db
  return { updates }
}

/** A complete answer from Claude, typed, so the test breaks if the extraction schema changes. */
const fields: JobAdExtraction = {
  title: 'QA Engineer',
  company: 'Globex',
  location: 'Warszawa',
  work_mode: 'remote',
  contract_types: ['B2B'],
  seniority: null,
  salary_min: 15000,
  salary_max: 20000,
  salary_currency: 'PLN',
  salary_period: 'month',
  benefits: [],
  tech_requirements: ['Playwright'],
  nice_to_have: [],
  job_description: 'Tests things.',
  company_description: null,
}

let server: Server
let baseUrl: string

beforeAll(async () => {
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})
afterAll(() => {
  server.close()
})
beforeEach(() => {
  vi.mocked(extractJobAd).mockReset()
  vi.mocked(fetchAdText).mockReset()
})

const reanalyze = (id: string) => fetch(`${baseUrl}/api/ads/${id}/reanalyze`, { method: 'POST' })

describe('POST /api/ads/:id/reanalyze', () => {
  it('rejects an id that is not a UUID', async () => {
    fakeDb(null)
    const res = await reanalyze('not-a-uuid')
    expect(res.status).toBe(400)
  })

  it('answers 404 for an ad the user cannot see', async () => {
    fakeDb(null)
    const res = await reanalyze(AD_ID)
    expect(res.status).toBe(404)
    expect(extractJobAd).not.toHaveBeenCalled()
  })

  it('reads the saved text again, without downloading the link', async () => {
    const { updates } = fakeDb({ id: AD_ID, raw_text: 'Saved ad text', source_url: 'https://jobs.example/1' })
    vi.mocked(extractJobAd).mockResolvedValue(fields)

    const res = await reanalyze(AD_ID)

    expect(res.status).toBe(200)
    expect(extractJobAd).toHaveBeenCalledWith('Saved ad text')
    expect(fetchAdText).not.toHaveBeenCalled()
    expect(updates).toEqual([{ ...fields, raw_text: 'Saved ad text', extraction_status: 'done' }])
    // Only extracted fields change: the application status is never part of the update.
    expect(updates[0]).not.toHaveProperty('application_status')
    expect(await res.json()).toMatchObject({ id: AD_ID, title: 'QA Engineer' })
  })

  it('downloads the link only when no text was saved', async () => {
    fakeDb({ id: AD_ID, raw_text: null, source_url: 'https://jobs.example/1' })
    vi.mocked(fetchAdText).mockResolvedValue('Downloaded text')
    vi.mocked(extractJobAd).mockResolvedValue(fields)

    const res = await reanalyze(AD_ID)

    expect(res.status).toBe(200)
    expect(fetchAdText).toHaveBeenCalledWith('https://jobs.example/1')
    expect(extractJobAd).toHaveBeenCalledWith('Downloaded text')
  })

  it('leaves the ad unchanged when Claude fails', async () => {
    const { updates } = fakeDb({ id: AD_ID, raw_text: 'Saved ad text', source_url: null })
    vi.mocked(extractJobAd).mockRejectedValue(new ExtractionError('The AI service is busy.'))

    const res = await reanalyze(AD_ID)

    expect(res.status).toBe(422)
    expect(await res.json()).toEqual({ error: 'The AI service is busy.' })
    expect(updates).toEqual([])
  })
})

describe('POST /api/ads/extract', () => {
  it('rejects a body without text or url before touching the database', async () => {
    const { updates } = fakeDb(null)
    const res = await fetch(`${baseUrl}/api/ads/extract`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'short' }),
    })
    expect(res.status).toBe(400)
    expect(updates).toEqual([])
    expect(extractJobAd).not.toHaveBeenCalled()
  })
})
