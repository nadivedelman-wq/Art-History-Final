import { Link } from 'react-router-dom';
import { ReligionGuide } from './EssayPrep';

/** Standalone page for the religion essay guide (also a tab in Essay Prep). */
export default function ReligionEssay() {
  return (
    <div>
      <h1>Religion Essay Guide</h1>
      <p className="muted">If one of the 4 essay topics is about religion: memorize <strong>STORIES · SHINE · BODY · SPACE</strong>, then use the ready-made essay below. More practice in <Link to="/essay-prep">Essay Prep</Link>.</p>
      <ReligionGuide />
    </div>
  );
}
