import { render, screen } from '@testing-library/react'
import App from './App'

describe('App skeleton', () => {
  it('renders the page heading', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('How an agent thinks')
  })
})
