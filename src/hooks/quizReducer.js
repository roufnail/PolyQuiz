/**
 * État initial du moteur de quiz.
 */
export const initialState = {
  statut:          "attente",  // "attente" | "en_cours" | "termine"
  indexQuestion:   0,
  score:           0,
  reponsesChoisies: [],        // [{ id, reponse, correcte }]
};

/**
 * Reducer du quiz.
 * Actions supportées : START_QUIZ | ANSWER_QUESTION | FINISH_QUIZ
 */
export function quizReducer(state, action) {
  switch (action.type) {

    case "START_QUIZ":
      return { ...initialState, statut: "en_cours" };

    case "ANSWER_QUESTION": {
      const { question, reponseChoisie } = action.payload;
      const correcte = reponseChoisie === question.bonne_reponse;
      return {
        ...state,
        score:           correcte ? state.score + 1 : state.score,
        indexQuestion:   state.indexQuestion + 1,
        reponsesChoisies: [
          ...state.reponsesChoisies,
          { id: question.id, reponse: reponseChoisie, correcte },
        ],
      };
    }

    case "FINISH_QUIZ":
      return { ...state, statut: "termine" };

    default:
      return state;
  }
}
