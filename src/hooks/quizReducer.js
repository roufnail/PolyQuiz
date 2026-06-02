export const initialState = {
  statut:           "attente",
  indexQuestion:    0,
  score:            0,
  reponsesChoisies: [],
};

export function quizReducer(state, action) {
  switch (action.type) {
    case "START_QUIZ":
      return { ...initialState, statut: "en_cours" };

    case "ANSWER_QUESTION": {
      const { question, reponseChoisie } = action.payload;
      const correcte = reponseChoisie === question.correctAnswer || reponseChoisie === question.bonne_reponse;
      return {
        ...state,
        score:            correcte ? state.score + 1 : state.score,
        indexQuestion:    state.indexQuestion + 1,
        reponsesChoisies: [...state.reponsesChoisies, { id: question._id || question.id, reponse: reponseChoisie, correcte }],
      };
    }

    case "FINISH_QUIZ":
      return { ...state, statut: "termine" };

    default:
      return state;
  }
}