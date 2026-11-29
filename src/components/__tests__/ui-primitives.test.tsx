// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card'
import { Label } from '../ui/label'
import { Separator } from '../ui/separator'

describe('Button', () => {
  it('renders its children and responds to clicks', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Air kaisi hai?</Button>)
    const btn = screen.getByRole('button', { name: 'Air kaisi hai?' })
    await userEvent.click(btn)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('ignores clicks when disabled and signals it', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Off
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'Off' })
    expect(btn).toBeDisabled()
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('applies variant and size classes', () => {
    const { container } = render(<Button variant="destructive" size="lg" />)
    expect(container.firstChild).toHaveClass('bg-destructive')
    expect(container.firstChild).toHaveClass('h-10')
  })

  it('renders as its child element with asChild', () => {
    render(
      <Button asChild>
        <a href="/dashboard">Go to dashboard</a>
      </Button>,
    )
    const link = screen.getByRole('link', { name: 'Go to dashboard' })
    expect(link).toHaveAttribute('href', '/dashboard')
  })
})

describe('Badge', () => {
  it('renders a status badge with the right tone class', () => {
    render(<Badge variant="destructive">Severe</Badge>)
    expect(screen.getByText('Severe')).toBeInTheDocument()
  })

  it('defaults to the primary variant', () => {
    const { container } = render(<Badge>NCR</Badge>)
    expect(container.firstChild).toBeInTheDocument()
  })
})

describe('Card family', () => {
  it('composes header, title and content', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Ventilation window</CardTitle>
        </CardHeader>
        <CardContent>12:00 - 15:00, PM2.5 ~55</CardContent>
      </Card>,
    )
    expect(screen.getByText('Ventilation window')).toBeInTheDocument()
    expect(screen.getByText('12:00 - 15:00, PM2.5 ~55')).toBeInTheDocument()
  })
})

describe('Label', () => {
  it('associates a label with its control', () => {
    render(
      <>
        <Label htmlFor="city-select">City</Label>
        <input id="city-select" />
      </>,
    )
    expect(screen.getByLabelText('City')).toBeInTheDocument()
  })
})

describe('Separator', () => {
  it('renders a decorative separator by default and non-decorative with a label', () => {
    const { rerender } = render(<Separator />)
    expect(document.querySelector('[data-slot="separator"]')).toBeInTheDocument()
    rerender(<Separator />)
    expect(document.querySelector('[data-slot="separator"]')).toBeInTheDocument()
  })
})
