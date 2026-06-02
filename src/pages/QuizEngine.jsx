import { useState, useReducer, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import useFetch from "../hooks/useFetch";
import { quizReducer, initialState } from "../hooks/quizReducer";

const DUREE = 60;

const CATEGORIE_COULEUR = {
  "F1":     "#e10600", "MotoGP": "#f59e0b",
  "NBA":    "#17408b", "Manga":  "#a855f7",
};

function QuizEngine() {
  const { pseudo, setMeilleurScore, token } = useUser();
  const navigate = useNavigate();

  // Jalon 5 : questions depuis l'API backend
  const { data: questions, loading, error } = useFetch("http://localhost:5000/api/questions");

  const [state, dispatch] = useReducer(quizReducer, initialState);
  const { statut, indexQuestion, score, reponsesChoisies } = state;

  const intervalRef = useRef(null);
  const [tempsRestant, setTempsRestant] = useState(DUREE);

  useEffect(() => {
    if (questions && statut === "attente") dispatch({ type: "START_QUIZ" });
  }, [questions, statut]);

  useEffect(() => {
    if (statut !== "en_cours") return;
    intervalRef.current = setInterval(() => {
      setTempsRestant((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current);
          dispatch({ type: "FINISH_QUIZ" });
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [statut]);

  useEffect(() => {
    if (statut === "termine" && questions) {
      const scoreFinal = reponsesChoisies.filter((r) => r.correcte).length;
      setMeilleurScore((prev) => Math.max(prev, scoreFinal));

      // Jalon 5 : envoyer le score au backend
      if (token) {
        fetch("http://localhost:5000/api/users/score", {
          method:  "POST",
          headers: {
            "Content-Type":  "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({ score: scoreFinal }),
        }).catch(console.error);
      }

      navigate("/resultats", {
        state: { score: scoreFinal, total: questions.length, reponsesChoisies },
      });
    }
  }, [statut, questions]);

  if (loading) return <div className="quiz-loading"><div className="spinner" />Chargement…</div>;
  if (error)   return <div className="quiz-error">❌ Erreur : {error}</div>;
  if (!questions || statut === "attente") return null;

  if (indexQuestion >= questions.length) {
    if (statut === "en_cours") { clearInterval(intervalRef.current); dispatch({ type: "FINISH_QUIZ" }); }
    return null;
  }

  const question  = questions[indexQuestion];
  const couleur   = CATEGORIE_COULEUR[question.category] ?? "#00d4ff";
  const pct       = (tempsRestant / DUREE) * 100;
  const timerColor = pct < 25 ? "#e10600" : pct < 50 ? "#f59e0b" : "#00d4ff";

  function handleReponse(option) {
    // Adapter au schéma MongoDB (text / correctAnswer au lieu de libelle / bonne_reponse)
    const questionAdaptee = {
      id:           question._id,
      bonne_reponse: question.correctAnswer,
    };
    dispatch({ type: "ANSWER_QUESTION", payload: { question: { ...question, ...questionAdaptee }, reponseChoisie: option } });
    if (indexQuestion + 1 >= questions.length) {
      clearInterval(intervalRef.current);
      dispatch({ type: "FINISH_QUIZ" });
    }
  }

  return (
    <div className="quiz-page">
      <div className="quiz-header">
        <div className="quiz-meta">
          <span className="quiz-pseudo">⚡ {pseudo}</span>
          <span className="quiz-progress">{indexQuestion + 1} / {questions.length}</span>
        </div>
        <div className="timer-bar-wrap">
          <div className="timer-bar" style={{ width: `${pct}%`, background: timerColor }} />
        </div>
        <div className="timer-num" style={{ color: timerColor }}>{tempsRestant}s</div>
      </div>

      <div className="question-card">
        <span className="categorie-badge" style={{ background: couleur+"22", color: couleur, borderColor: couleur }}>
          {question.category}
        </span>
        <p className="question-libelle">{question.text}</p>
      </div>

      <div className="options-grid">
        {question.options.map((opt, i) => (
          <button key={i} className="option-btn" onClick={() => handleReponse(opt)}>
            <span className="option-letter">{String.fromCharCode(65 + i)}</span>
            {opt}
          </button>
        ))}
      </div>

      <div className="quiz-score-live">Score : <strong>{score}</strong> pt{score > 1 ? "s" : ""}</div>
    </div>
  );
}

export default QuizEngine;