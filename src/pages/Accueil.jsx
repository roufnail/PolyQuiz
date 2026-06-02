import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";

function Accueil() {
  const { setPseudo, setToken, meilleurScore } = useUser();
  const [input,  setInput]  = useState("");
  const [erreur, setErreur] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleStart() {
    if (!input.trim()) { setErreur("Saisis ton pseudo pour participer."); return; }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ pseudo: input.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      localStorage.setItem("pq_token", data.token);
      setToken(data.token);
      setPseudo(data.pseudo);
      navigate("/quiz");
    } catch (err) {
      setErreur(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e) { if (e.key === "Enter") handleStart(); }

  return (
    <div className="accueil-page">
      <div className="accueil-glow" />
      <div className="accueil-card">
        <div className="accueil-badge">COMPÉTITION</div>
        <h1 className="accueil-title">POLY<span className="accent">QUIZ</span></h1>
        <p className="accueil-sub">F1 · MotoGP · NBA · Manga — 10 questions · 60 secondes</p>

        {meilleurScore > 0 && (
          <div className="best-score">🏆 Meilleur score : <strong>{meilleurScore}/10</strong></div>
        )}

        <div className="form-group">
          <input
            className="pseudo-input"
            type="text"
            placeholder="Ton pseudo de compétiteur…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            maxLength={20}
            autoFocus
          />
          {erreur && <p className="form-error">{erreur}</p>}
        </div>

        <button className="btn-start" onClick={handleStart} disabled={loading}>
          {loading ? "CONNEXION…" : "LANCER LE QUIZ →"}
        </button>
      </div>
    </div>
  );
}

export default Accueil;