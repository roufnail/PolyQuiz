import { createContext, useContext, useState } from "react";

/* ── Création du contexte ─────────────────────────────────── */
export const UserContext = createContext(null);

/**
 * Provider global : enveloppe toute l'application.
 * Expose : pseudo, meilleurScore, setPseudo, setMeilleurScore.
 */
export function UserProvider({ children }) {
  const [pseudo,        setPseudo]        = useState(null);
  const [meilleurScore, setMeilleurScore] = useState(0);

  return (
    <UserContext.Provider value={{ pseudo, setPseudo, meilleurScore, setMeilleurScore }}>
      {children}
    </UserContext.Provider>
  );
}

/**
 * Hook utilitaire pour consommer le contexte facilement.
 * Usage : const { pseudo, setPseudo } = useUser();
 */
export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser doit être utilisé dans un <UserProvider>");
  return ctx;
}
