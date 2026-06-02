import { useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useUser } from "../context/UserContext";

function Resultats() {
  const { state }    = useLocation();
  const navigate     = useNavigate();
  const { pseudo, meilleurScore, setPseudo, setToken } = useUser();
  const [theme, setTheme]           = useState("dark");
  const [leaderboard, setLeaderboard] = useState([]);

  const score            = state?.score            ?? 0;
  const total            = state?.total            ?? 10;
  const reponsesChoisies = state?.reponsesChoisies ?? [];

  // Jalon 5 : charger le leaderboard
  useEffect(() => {
    fetch("http://localhost:5000/api/leaderboard")
      .then(r => r.json())
      .then(setLeaderboard)
      .catch(console.error);
  }, []);

  const stats = useMemo(() => {
    const ratio   = total > 0 ? ((score / total) * 100).toFixed(1) : "0.0";
    const mention =
      score >= 9 ? "🏆 Légendaire" : score >= 7 ? "🥇 Expert" :
      score >= 5 ? "🥈 Confirmé"   : score >= 3 ? "🥉 Apprenti" : "💀 Débutant";
    return { ratio, mention };
  }, [score, total]);

  function handleRejouer() { navigate("/quiz"); }
  function handleQuitter() {
    localStorage.removeItem("pq_token");
    setPseudo(null); setToken(null);
    navigate("/");
  }

  return (
    <div className={`resultats-page ${theme === "dark" ? "theme-dark" : "theme-light"}`}>
      <button className="theme-toggle" onClick={() => setTheme(t => t === "dark" ? "light" : "dark")}>
        {theme === "dark" ? "☀️" : "🌙"}
      </button>

      <div className="resultats-card">
        <h1 className="resultats-titre">FIN DE PARTIE</h1>
        <p className="resultats-pseudo">{pseudo}</p>

        <div className="score-circle">
          <span className="score-num">{score}</span>
          <span className="score-total">/{total}</span>
        </div>

        <div className="stats-row">
          <div className="stat-item"><span className="stat-val">{stats.ratio}%</span><span className="stat-lbl">Réussite</span></div>
          <div className="stat-item"><span className="stat-val">{stats.mention}</span><span className="stat-lbl">Niveau</span></div>
          <div className="stat-item"><span className="stat-val">{meilleurScore}</span><span className="stat-lbl">Record</span></div>
        </div>

        {/* Leaderboard */}
        {leaderboard.length > 0 && (
          <div style={{ width:"100%" }}>
            <h3 style={{ fontFamily:"'Bebas Neue',sans-serif", color:"#f59e0b", letterSpacing:"0.1em", marginBottom:"0.5rem" }}>
              🏆 TOP 10
            </h3>
            {leaderboard.map((u, i) => (
              <div key={i} className={`reponse-item ${u.pseudo === pseudo ? "correcte" : ""}`}>
                <span className="reponse-num">#{i+1}</span>
                <span className="reponse-val">{u.pseudo}</span>
                <span style={{ fontWeight:700, color:"#f59e0b" }}>{u.bestScore} pts</span>
              </div>
            ))}
          </div>
        )}

        <div className="reponses-list">
          {reponsesChoisies.map((r, i) => (
            <div key={i} className={`reponse-item ${r.correcte ? "correcte" : "fausse"}`}>
              <span className="reponse-num">Q{i+1}</span>
              <span className="reponse-val">{r.reponse}</span>
              <span className="reponse-icon">{r.correcte ? "✓" : "✗"}</span>
            </div>
          ))}
        </div>

        <div className="resultats-actions">
          <button className="btn-rejouer" onClick={handleRejouer}>🔁 Rejouer</button>
          <button className="btn-quitter" onClick={handleQuitter}>⏏ Changer</button>
        </div>
      </div>
    </div>
  );
}

export default Resultats;