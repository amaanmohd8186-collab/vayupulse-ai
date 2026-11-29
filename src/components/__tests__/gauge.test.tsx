// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AqiGauge3D, AqiRingBadge, AqiScaleLegend, categoryGlowClass } from '../pulse/gauge'
import { uiText } from '@/lib/ui-text'
import { getAqiCategory } from '@/lib/aqi'

describe('AqiGauge3D (3D AQI dial)', () => {
  it('exposes the AQI and category in an accessible role=img label', () => {
    render(<AqiGauge3D aqi={234} T={uiText.en} />)
    const label = screen.getByRole('img').getAttribute('aria-label')
    expect(label).toContain('234')
    expect(label).toContain(getAqiCategory(234).labelEn)
  })

  it('shows the bilingual category chip for a severe reading', () => {
    render(<AqiGauge3D aqi={460} T={uiText.en} />)
    const chip = screen.getByText(/Severe · गंभीर/)
    expect(chip).toBeInTheDocument()
  })
})

describe('AqiRingBadge', () => {
  it('renders the numeric AQI', () => {
    render(<AqiRingBadge aqi={156} />)
    expect(screen.getByText('156')).toBeInTheDocument()
  })

  it('renders a dash when AQI is unknown', () => {
    render(<AqiRingBadge aqi={null} />)
    expect(screen.getByText('—')).toBeInTheDocument()
  })
})

describe('AqiScaleLegend', () => {
  it('lists all six CPCB categories with their ranges', () => {
    render(<AqiScaleLegend />)
    expect(screen.getByText('0–49')).toBeInTheDocument()
    expect(screen.getByText('51–99')).toBeInTheDocument()
    expect(screen.getByText('101–199')).toBeInTheDocument()
    expect(screen.getByText('201–299')).toBeInTheDocument()
    expect(screen.getByText('301–399')).toBeInTheDocument()
    expect(screen.getByText('401–500')).toBeInTheDocument()
  })
})

describe('categoryGlowClass', () => {
  it('maps a category key to its glow class', () => {
    expect(categoryGlowClass('good')).toBe('glow-good')
    expect(categoryGlowClass('severe')).toBe('glow-severe')
  })

  it('returns an empty string for unknown categories', () => {
    expect(categoryGlowClass(null)).toBe('')
    expect(categoryGlowClass(undefined)).toBe('')
  })
})
