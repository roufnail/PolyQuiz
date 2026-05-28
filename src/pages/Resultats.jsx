import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";

const CATEGORIE_COULEUR = {
  "F1":          "#e10600",
  "MotoGP":      "#f59e0b",
  "NBA":         "#17408b",
  "Manga/Anime": "#a855f7",
};

function Resultats() {
  const { state }    = useLocation();
  const navigate     = useNavigate();
  const { pseudo, meilleurScore, setPseudo } = useUser();

  // ── Jalon 5 : thème clair/sombre pour tester useMemo ──
  const [theme, setTheme] = useState("dark");

  // Données depuis la navigation
  const score           = state?.score           ?? 0;
  const total           = state?.total           ?? 10;
  const reponsesChoisies = state?.reponsesChoisies ?? [];

  // ── Jalon 5 : useMemo — calcul du ratio ──────────────────
  // Enveloppé dans useMemo : ne se recalcule PAS au changement de thème
  const stats = useMemo(() => {
    console.log("📊 useMemo : calcul du ratio exécuté");
    const ratio    = total > 0 ? ((score / total) * 100).toFixed(1) : "0.0";
    const mention  =
      score >= 9 ? "🏆 Légendaire"  :
      score >= 7 ? "🥇 Expert"      :
      score >= 5 ? "🥈 Confirmé"    :
      score >= 3 ? "🥉 Apprenti"    : "💀 Débutant";
    return { ratio, mention };
  }, [score, total]); // NE dépend PAS de `theme`

  function handleRejouer() {
    navigate("/quiz");
  }

  function handleQuitter() {
    setPseudo(null);
    navigate("/");
  }

  const isDark = theme === "dark";

  return (
    <div className={`resultats-page ${isDark ? "theme-dark" : "theme-light"}`}>
      {/* Bouton thème — permet de démontrer que useMemo ne recalcule pas */}
      <button
        className="theme-toggle"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        title="Changer le thème (useMemo ne se recalcule pas)"
      >
        {isDark ? "☀️" : "🌙"}
      </button>

      <div className="resultats-card">
        <h1 className="resultats-titre">FIN DE PARTIE</h1>
        <p className="resultats-pseudo">{pseudo}</p>

        {/* Score principal */}
        <div className="score-circle">
          <span className="score-num">{score}</span>
          <span className="score-total">/{total}</span>
        </div>

        {/* Stats calculées par useMemo */}
        <div className="stats-row">
          <div className="stat-item">
            <span className="stat-val">{stats.ratio}%</span>
            <span className="stat-lbl">Réussite</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">{stats.mention}</span>
            <span className="stat-lbl">Niveau</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">{meilleurScore}</span>
            <span className="stat-lbl">Record</span>
          </div>
        </div>

        {/* Détail des réponses */}
        <div className="reponses-list">
          {reponsesChoisies.map((r, i) => (
            <div key={r.id} className={`reponse-item ${r.correcte ? "correcte" : "fausse"}`}>
              <span className="reponse-num">Q{i + 1}</span>
              <span className="reponse-val">{r.reponse}</span>
              <span className="reponse-icon">{r.correcte ? "✓" : "✗"}</span>
            </div>
          ))}
        </div>

        <div className="resultats-actions">
          <button className="btn-rejouer" onClick={handleRejouer}>🔁 Rejouer</button>
          <button className="btn-quitter" onClick={handleQuitter}>⏏ Changer de joueur</button>
        </div>
      </div>
    </div>
  );
}

export default Resultats;
