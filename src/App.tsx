import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import Audit from './pages/Audit';
import Dashboard from './pages/Dashboard';
import EssayWorkshop from './pages/EssayWorkshop';
import EssayPrep from './pages/EssayPrep';
import ReligionEssay from './pages/ReligionEssay';
import Reels from './pages/Reels';
import Flashcards from './pages/Flashcards';
import MasteryCheck from './pages/MasteryCheck';
import Cram from './pages/Cram';
import KeyArtworks from './pages/KeyArtworks';
import IconographyLab from './pages/IconographyLab';
import Library from './pages/Library';
import Mistakes from './pages/Mistakes';
import MockFinal from './pages/MockFinal';
import MultipleChoice from './pages/MultipleChoice';
import SettingsPage from './pages/Settings';
import ShortAnswer from './pages/ShortAnswer';
import Vocabulary from './pages/Vocabulary';
import WordBank from './pages/WordBank';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/vocabulary" element={<Vocabulary />} />
        <Route path="/flashcards" element={<Flashcards />} />
        <Route path="/key-artworks" element={<KeyArtworks />} />
        <Route path="/cram" element={<Cram />} />
        <Route path="/mastery-check" element={<MasteryCheck />} />
        <Route path="/quiz" element={<MultipleChoice />} />
        <Route path="/word-bank" element={<WordBank />} />
        <Route path="/short-answer" element={<ShortAnswer />} />
        <Route path="/library" element={<Library />} />
        <Route path="/library/:id" element={<Library />} />
        <Route path="/iconography" element={<IconographyLab />} />
        <Route path="/essays" element={<EssayWorkshop />} />
        <Route path="/essay-prep" element={<EssayPrep />} />
        <Route path="/religion" element={<ReligionEssay />} />
        <Route path="/reels" element={<Reels />} />
        <Route path="/mock-final" element={<MockFinal />} />
        <Route path="/mistakes" element={<Mistakes />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/audit" element={<Audit />} />
        <Route path="*" element={<div><h1>Page not found</h1></div>} />
      </Routes>
    </Layout>
  );
}
