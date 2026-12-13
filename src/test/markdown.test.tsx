import { render, screen } from '@testing-library/react';
import { Markdown } from '../components/Markdown';
import cramPlan from '../content/guides/cram-plan.md?raw';

describe('Markdown guide renderer', () => {
  it('renders headings, both list types and bold text, never raw HTML', () => {
    const { container } = render(<Markdown source={'## Title\n\nSome **bold** text <b>x</b>\n\n- one\n- two\n\n1. first\n2. second'} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Title' })).toBeInTheDocument();
    expect(container.querySelector('strong')?.textContent).toBe('bold');
    expect(container.querySelectorAll('ul li')).toHaveLength(2);
    expect(container.querySelectorAll('ol li')).toHaveLength(2);
    expect(container.querySelector('b')).toBeNull();
  });

  it('renders the cram plan guide', () => {
    render(<Markdown source={cramPlan} />);
    expect(screen.getByRole('heading', { name: 'How to memorize terms fast' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Memory tricks that save time' })).toBeInTheDocument();
  });
});
