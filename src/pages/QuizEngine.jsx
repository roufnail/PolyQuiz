import { useState, useReducer, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import useFetch from "../hooks/useFetch";
import { quizReducer, initialState } from "../hooks/quizReducer";

const DUREE = 60;

const CATEGORIE_COULEUR = {
  "F1":          "#e10600",
  "MotoGP":      "#f59e0b",
  "NBA":         "#17408b",
  "Manga/Anime": "#a855f7",
};

function QuizEngine() {
  const { pseudo, setMeilleurScore } = useUser();
  const navigate = useNavigate();

  // ── Jalon 1 : useFetch ──────────────────────────────────
  const { data: questions, loading, error } = useFetch("/questions.json");

  // ── Jalon 4 : useReducer ────────────────────────────────
  const [state, dispatch] = useReducer(quizReducer, initialState);
  const { statut, indexQuestion, score, reponsesChoisies } = state;

  // ── Jalon 5 : useRef pour l'intervalle (pas de re-render) ─
  const intervalRef = useRef(null);
  const [tempsRestant, setTempsRestant] = useState(DUREE);

  // Démarrage du quiz
  useEffect(() => {
    if (questions && statut === "attente") {
      dispatch({ type: "START_QUIZ" });
    }
  }, [questions, statut]);

  // Chronomètre : l'intervalId est stocké dans useRef
  useEffect(() => {
    if (statut !== "en_cours") return;

    intervalRef.current = setInterval(() => {
      setTempsRestant((t) => {
        if (t <= 1) {
          // Jalon 5 contrainte : clearInterval via la référence + FINISH_QUIZ
          clearInterval(intervalRef.current);
          dispatch({ type: "FINISH_QUIZ" });
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    // Cleanup au démontage du composant
    return () => clearInterval(intervalRef.current);
  }, [statut]);

  // Redirection quand le quiz est terminé
  useEffect(() => {
    if (statut === "termine" && questions) {
      const scoresFinal = reponsesChoisies.filter((r) => r.correcte).length;
      setMeilleurScore((prev) => Math.max(prev, scoresFinal));
      navigate("/resultats", {
        state: { score: scoresFinal, total: questions.length, reponsesChoisies },
      });
    }
  }, [statut, questions]);

  // ── Rendu conditionnel ───────────────────────────────────
  if (loading) {
    return (
      <div className="quiz-loading">
        <div className="spinner" />
        Chargement des questions…
      </div>
    );
  }

  if (error) {
    return <div className="quiz-error">❌ Erreur réseau : {error}</div>;
  }

  if (!questions || statut === "attente") return null;

  // Dernière question déjà répondue → on déclenche la fin
  if (indexQuestion >= questions.length) {
    if (statut === "en_cours") {
      clearInterval(intervalRef.current);
      dispatch({ type: "FINISH_QUIZ" });
    }
    return null;
  }

  const question = questions[indexQuestion];
  const couleur  = CATEGORIE_COULEUR[question.categorie] ?? "#00d4ff";
  const pct      = (tempsRestant / DUREE) * 100;
  const timerColor = pct < 25 ? "#e10600" : pct < 50 ? "#f59e0b" : "#00d4ff";

  function handleReponse(option) {
    dispatch({ type: "ANSWER_QUESTION", payload: { question, reponseChoisie: option } });
    if (indexQuestion + 1 >= questions.length) {
      clearInterval(intervalRef.current);
      dispatch({ type: "FINISH_QUIZ" });
    }
  }

  return (
    <div className="quiz-page">
      {/* ── Header ── */}
      <div className="quiz-header">
        <div className="quiz-meta">
          <span className="quiz-pseudo">⚡ {pseudo}</span>
          <span className="quiz-progress">{indexQuestion + 1} / {questions.length}</span>
        </div>

        {/* Barre de temps (Jalon 5 : useRef) */}
        <div className="timer-bar-wrap">
          <div className="timer-bar" style={{ width: `${pct}%`, background: timerColor }} />
        </div>
        <div className="timer-num" style={{ color: timerColor }}>{tempsRestant}s</div>
      </div>

      {/* ── Carte question ── */}
      <div className="question-card">
        <span
          className="categorie-badge"
          style={{ background: couleur + "22", color: couleur, borderColor: couleur }}
        >
          {question.categorie}
        </span>
        <p className="question-libelle">{question.libelle}</p>
      </div>

      {/* ── Options ── */}
      <div className="options-grid">
        {question.options.map((opt, i) => (
          <button key={i} className="option-btn" onClick={() => handleReponse(opt)}>
            <span className="option-letter">{String.fromCharCode(65 + i)}</span>
            {opt}
          </button>
        ))}
      </div>

      <div className="quiz-score-live">
        Score actuel : <strong>{score}</strong> pt{score > 1 ? "s" : ""}
      </div>
    </div>
  );
}

export default QuizEngine;
