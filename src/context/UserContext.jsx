import { createContext, useContext, useState } from "react";

export const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [pseudo,        setPseudo]        = useState(null);
  const [meilleurScore, setMeilleurScore] = useState(0);
  const [token,         setToken]         = useState(localStorage.getItem("pq_token"));

  return (
    <UserContext.Provider value={{
      pseudo, setPseudo,
      meilleurScore, setMeilleurScore,
      token, setToken
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser doit être utilisé dans un <UserProvider>");
  return ctx;
}