import { BrowserRouter, Routes, Route } from "react-router-dom";
import { UserProvider } from "./context/UserContext";
import ProtectedRoute  from "./components/ProtectedRoute";
import Accueil         from "./pages/Accueil";
import QuizEngine      from "./pages/QuizEngine";
import Resultats       from "./pages/Resultats";

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <Routes>
          {/* Route publique */}
          <Route path="/" element={<Accueil />} />

          {/* Routes protégées — Jalon 3 */}
          <Route
            path="/quiz"
            element={
              <ProtectedRoute>
                <QuizEngine />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resultats"
            element={
              <ProtectedRoute>
                <Resultats />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
}

export default App;
