 PolyQuiz – Plateforme Interactive de Quiz

Application SPA développée avec React + Vite — TP Ingénierie Front-End Avancée (AHMADOU ROUFAI_IC4_SEC).

 Prérequis

- Node.js ≥ 18
- npm ≥ 9

 Installation et lancement

 bash
npm install
npm run dev
```

Accès : http://localhost:5173

 Structure du projet

```
src/
├── context/
│   └── UserContext.jsx       # Jalon 2 : Context API + UserProvider
├── hooks/
│   ├── useFetch.js           # Jalon 1 : Custom Hook réseau
│   └── quizReducer.js        # Jalon 4 : Reducer + actions
├── components/
│   └── ProtectedRoute.jsx    # Jalon 3 : Route protégée
├── pages/
│   ├── Accueil.jsx           # Page login/pseudo
│   ├── QuizEngine.jsx        # Jalon 4+5 : useReducer + useRef
│   └── Resultats.jsx         # Jalon 5 : useMemo + toggle thème
├── App.jsx                   # Jalon 3 : Routes + ProtectedRoute
├── main.jsx                  # Point d'entrée
└── styles.css                # Design system global
public/
└── questions.json            # Jalon 1 : API simulée (10 questions)
```
