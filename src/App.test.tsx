import { render, screen } from '@testing-library/react';
import App from './App';

describe('PicScore', () => {
  it('renders the landing screen', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /写真偏差値/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start/i })).toBeInTheDocument();
  });
});
