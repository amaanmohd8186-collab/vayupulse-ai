import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const runtime = 'nodejs'

interface ProfileBody {
  id?: string
  name?: string
  cityId?: string
  persona?: string | null
  language?: string
  planJson?: string
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const id = url.searchParams.get('id')
  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 })
  }
  try {
    const profile = await db.profile.findUnique({ where: { id } })
    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }
    return NextResponse.json({
      profile: {
        id: profile.id,
        name: profile.name,
        cityId: profile.cityId,
        persona: profile.persona,
        language: profile.language,
        planJson: profile.planJson,
      },
    })
  } catch {
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  let body: ProfileBody
  try {
    body = (await request.json()) as ProfileBody
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const name = body.name?.trim()
  const cityId = body.cityId?.trim()
  if (!name || !cityId) {
    return NextResponse.json({ error: 'name and cityId are required' }, { status: 400 })
  }

  const data = {
    name,
    cityId,
    persona: body.persona ?? null,
    language: body.language ?? 'hi',
    planJson: body.planJson ?? null,
  }

  try {
    const profile = body.id
      ? await db.profile.upsert({
          where: { id: body.id },
          create: data,
          update: data,
        })
      : await db.profile.create({ data })

    return NextResponse.json({
      profile: {
        id: profile.id,
        name: profile.name,
        cityId: profile.cityId,
        persona: profile.persona,
        language: profile.language,
        planJson: profile.planJson,
      },
    })
  } catch {
    return NextResponse.json({ error: 'Failed to save profile' }, { status: 500 })
  }
}
