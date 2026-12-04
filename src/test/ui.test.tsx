import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ArtImage } from '../components/ArtImage';
import { UNSEEN } from '../content/unseen';
import { allMcqs } from '../lib/mcqGen';
import { reloadFromStorage, updateSettings } from '../lib/store';
import EssayWorkshop from '../pages/EssayWorkshop';
import { practicePool } from '../pages/IconographyLab';
import { McqQuestion } from '../pages/MultipleChoice';
import ShortAnswer from '../pages/ShortAnswer';
import Dashboard from '../pages/Dashboard';

beforeEach(() => { localStorage.clear(); reloadFromStorage(); });

describe('UI behavior', () => {
  it('shows a clear placeholder when an image is missing (never a substitute)', () => {
    render(<ArtImage id="no-such-artwork" alt="Test work" />);
    expect(screen.getByText('Image not available')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Test work' })).toBeNull();
  });

  it('exam-mode MCQ does not reveal the answer after choosing', () => {
    const q = allMcqs()[0];
    const onAnswered = vi.fn();
    render(<McqQuestion q={q} onAnswered={onAnswered} showConfidence={false} examMode />);
    fireEvent.click(screen.getAllByRole('radio')[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }));
    expect(onAnswered).toHaveBeenCalledWith(0, undefined);
    expect(screen.queryByText(/\(correct answer\)/)).toBeNull();
    expect(screen.queryByText(/Why the other options are wrong/)).toBeNull();
  });

  it('practice-mode MCQ reveals the correct answer and explanation', () => {
    const q = allMcqs()[0];
    render(<McqQuestion q={q} onAnswered={() => {}} showConfidence />);
    expect(screen.getByRole('group', { name: /confident/i })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('radio')[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }));
    expect(screen.getByText(/\(correct answer\)/)).toBeInTheDocument();
  });

  it('short answer gives provisional feedback offline and sends nothing without opt-in', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(<MemoryRouter><ShortAnswer /></MemoryRouter>);
    fireEvent.click(screen.getAllByRole('button', { name: 'Answer' })[0]);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'An answer that is long enough to count for testing purposes here.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit for feedback' }));
    expect(screen.getByText(/Provisional offline check/)).toBeInTheDocument();
    expect(screen.getByText(/AI practice feedback is off/)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it('essay rubric and outlines stay hidden until submission', () => {
    render(<MemoryRouter><EssayWorkshop /></MemoryRouter>);
    fireEvent.click(screen.getAllByRole('button', { name: 'Start' })[0]);
    expect(screen.queryByText(/Sample outlines/)).toBeNull();
    expect(screen.queryByText('Specific artwork evidence')).toBeNull();
    fireEvent.change(screen.getByLabelText('Essay'), { target: { value: Array(40).fill('word').join(' ') } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit this version' }));
    expect(screen.getByText(/Sample outlines/)).toBeInTheDocument();
    expect(screen.getByText('Specific artwork evidence')).toBeInTheDocument();
  });

  it('iconography pool excludes works without images and works marked familiar', () => {
    const withImg = new Set(UNSEEN.slice(0, 5).map((u) => u.id));
    const pool = practicePool([UNSEEN[0].id], false, (id) => withImg.has(id));
    expect(pool.map((u) => u.id)).toEqual(UNSEEN.slice(1, 5).map((u) => u.id));
    expect(practicePool([UNSEEN[0].id], true, (id) => withImg.has(id))).toHaveLength(5);
  });

  it('dashboard shows zero mastered when nothing has been attempted', () => {
    updateSettings({ theme: 'light' });
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    expect(screen.getByText(/terms mastered of/).previousSibling?.textContent).toBe('0');
    expect(screen.getByText(/You have not answered anything yet/)).toBeInTheDocument();
  });
});
