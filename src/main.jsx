import React, { useMemo, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BookOpen,
  Brain,
  CheckCircle2,
  XCircle,
  Shuffle,
  RotateCcw,
  Search,
  Trophy,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Layers3,
  Eye,
  EyeOff,
} from 'lucide-react';
import vocabulary from './data/vocabulary.json';
import './styles.css';

const categories = ['All', ...Array.from(new Set(vocabulary.map((v) => v.category))).sort()];
const articles = ['der', 'die', 'das'];

function shuffleArray(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}
function sample(arr, n) {
  return shuffleArray(arr).slice(0, n);
}
function articleClass(article) {
  if (article === 'der') return 'article-der';
  if (article === 'die') return 'article-die';
  if (article === 'das') return 'article-das';
  return 'article-none';
}
function articleLabel(article) {
  return article || 'word';
}

function App() {
  const [mode, setMode] = useState('flashcards');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vocabulary.filter((card) => {
      const inCategory = category === 'All' || card.category === category;
      const searchable = [card.term, card.detail, card.category, card.article, card.plural]
        .join(' ')
        .toLowerCase();
      return inCategory && (!q || searchable.includes(q));
    });
  }, [category, query]);

  return (
    <main className="app-shell">
      <section className="container">
        <header className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><Sparkles size={16} /> Goethe/ÖSD B1 Vocabulary Trainer</p>
            <h1>German B1 Flashcards & Quiz Games</h1>
            <p className="sub">
              Study official-style B1 vocabulary with clearer learning cards, article cues, search, category filters, and quiz practice.
            </p>
            <div className="stats">
              <span><Layers3 size={16} /> {vocabulary.length.toLocaleString()} cards</span>
              <span>{categories.length - 1} categories</span>
              <span>Phone · iPad · Desktop</span>
            </div>
          </div>
          <div className="toolbar">
            <div className="mode-tabs" aria-label="Study mode">
              <button onClick={() => setMode('flashcards')} className={mode === 'flashcards' ? 'active' : ''}>
                <BookOpen size={18} /> Flashcards
              </button>
              <button onClick={() => setMode('quiz')} className={mode === 'quiz' ? 'active' : ''}>
                <Brain size={18} /> Article Quiz
              </button>
            </div>
            <label className="select-wrap">
              <span>Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="search-wrap">
              <Search size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search word, article, category..."
              />
            </label>
          </div>
        </header>

        {mode === 'flashcards' ? <Flashcards deck={filtered} /> : <Quiz deck={filtered} />}
      </section>
    </main>
  );
}

function Flashcards({ deck }) {
  const [cards, setCards] = useState(deck);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  useEffect(() => {
    setCards(deck);
    setIndex(0);
    setFlipped(false);
  }, [deck]);

  const card = cards[index];
  const progress = cards.length ? ((index + 1) / cards.length) * 100 : 0;

  function next() {
    if (!cards.length) return;
    setIndex((index + 1) % cards.length);
    setFlipped(false);
  }
  function prev() {
    if (!cards.length) return;
    setIndex((index - 1 + cards.length) % cards.length);
    setFlipped(false);
  }
  function shuffleDeck() {
    const shuffled = shuffleArray(cards);
    setCards(shuffled);
    setIndex(0);
    setFlipped(false);
  }

  return (
    <div className={showPreview ? 'layout' : 'layout single'}>
      <section className="panel study-panel">
        {!card ? <Empty /> : (
          <>
            <div className="study-topline">
              <div>
                <p className="section-kicker">Flashcard mode</p>
                <h2>Active recall deck</h2>
              </div>
              <button className="ghost-btn" onClick={() => setShowPreview((v) => !v)}>
                {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
                {showPreview ? 'Hide list' : 'Show list'}
              </button>
            </div>

            <div className="progress-wrap" aria-label="Deck progress">
              <div className="progress-bar" style={{ width: `${progress}%` }} />
            </div>

            <div className="card-meta">
              <span>Card {index + 1} of {cards.length.toLocaleString()}</span>
              <span>Page {card.sourcePage} · {card.category}</span>
            </div>

            <button className={`flashcard ${articleClass(card.article)} ${flipped ? 'is-flipped' : ''}`} onClick={() => setFlipped(!flipped)}>
              <div className="card-inner">
                {!flipped ? (
                  <div className="card-face front-face">
                    <span className="card-chip">Front</span>
                    <span className="article-badge">{articleLabel(card.article)}</span>
                    <h3>{card.term}</h3>
                    {card.plural && <p className="plural">Plural: <strong>{card.plural}</strong></p>}
                    <p className="tap-hint">Tap to reveal meaning and usage</p>
                  </div>
                ) : (
                  <div className="card-face back-face">
                    <span className="card-chip">Back</span>
                    <h3>{card.article ? `${card.article} ${card.term}` : card.term}</h3>
                    <p className="meaning">{card.detail}</p>
                    <div className="info-grid">
                      <span><b>Category</b>{card.category}</span>
                      <span><b>Source</b>Page {card.sourcePage}</span>
                    </div>
                    <p className="tap-hint">Tap again to return to the German word</p>
                  </div>
                )}
              </div>
            </button>

            <div className="controls">
              <button onClick={prev}><ArrowLeft size={16} /> Previous</button>
              <button onClick={shuffleDeck}><Shuffle size={16} /> Shuffle</button>
              <button onClick={() => { setIndex(0); setFlipped(false); }}><RotateCcw size={16} /> Reset</button>
              <button className="primary" onClick={next}>Next <ArrowRight size={16} /></button>
            </div>
          </>
        )}
      </section>

      {showPreview && (
        <aside className="panel list-panel">
          <div className="list-heading">
            <h2>Deck preview</h2>
            <p>{deck.length.toLocaleString()} cards in this view</p>
          </div>
          <div className="word-list">
            {deck.map((v, idx) => (
              <button
                key={v.id}
                onClick={() => { setIndex(idx); setFlipped(false); }}
                className={cards[index]?.id === v.id ? 'selected' : ''}
              >
                <span className={`mini-article ${articleClass(v.article)}`}>{articleLabel(v.article)}</span>
                <span className="word-main"><b>{v.term}</b><small>{v.category} · p. {v.sourcePage}</small></span>
              </button>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}

function Quiz({ deck }) {
  const articleDeck = useMemo(() => deck.filter((v) => articles.includes(v.article)), [deck]);
  const [questions, setQuestions] = useState([]);
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState('');
  const [score, setScore] = useState(0);

  useEffect(() => {
    setQuestions(sample(articleDeck, Math.min(20, articleDeck.length)));
    setIdx(0);
    setChosen('');
    setScore(0);
  }, [articleDeck]);

  const q = questions[idx];
  if (!articleDeck.length) return <section className="panel"><Empty message="No article quiz questions in this view. Try All or another category." /></section>;
  if (idx >= questions.length) {
    return (
      <section className="panel done">
        <Trophy size={64} />
        <h2>Quiz complete</h2>
        <p>Score: {score}/{questions.length}</p>
        <button className="primary" onClick={() => { setQuestions(sample(articleDeck, Math.min(20, articleDeck.length))); setIdx(0); setChosen(''); setScore(0); }}>Play again</button>
      </section>
    );
  }

  return (
    <section className="panel quiz-panel">
      <p className="card-meta"><span>Question {idx + 1} of {questions.length}</span><span>{q.category} · p. {q.sourcePage}</span></p>
      <h2>Choose the article for <em>{q.term}</em></h2>
      <div className="options">
        {articles.map((a) => {
          const selected = chosen === a;
          const correct = q.article === a;
          return (
            <button
              key={a}
              disabled={!!chosen}
              onClick={() => { setChosen(a); if (correct) setScore((s) => s + 1); }}
              className={selected ? (correct ? 'correct' : 'wrong') : ''}
            >
              {a} {selected && (correct ? <CheckCircle2 /> : <XCircle />)}
            </button>
          );
        })}
      </div>
      {chosen && (
        <div className="feedback">
          <b>Answer:</b> {q.article} {q.term}
          <p>{q.detail}</p>
          <button className="primary" onClick={() => { setIdx(idx + 1); setChosen(''); }}>Next</button>
        </div>
      )}
    </section>
  );
}

function Empty({ message = 'No cards match your filter.' }) {
  return <div className="empty"><h2>No cards found</h2><p>{message}</p></div>;
}

createRoot(document.getElementById('root')).render(<App />);
