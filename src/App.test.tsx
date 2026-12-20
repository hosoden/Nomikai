import { render, screen } from '@testing-library/react';
import App from './App';

describe('NOMISCORE', () => {
  it('renders the landing screen', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /忘年会写真\s*審査委員会/i })).toBeInTheDocument();
    expect(screen.getByText('アップロードした写真を評価します。')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start/i })).toBeInTheDocument();
  });
});
