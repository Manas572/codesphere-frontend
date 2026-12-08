import { create } from "zustand"
import { persist } from "zustand/middleware";

const DEFAULT_CODE = {
  python: `print("Hello, World!")`,
}

export const useEditorStore = create(
  persist(
    (set) => ({
      language: "python",
      code: DEFAULT_CODE.python,
      inp: "",

      setCode: (newCode) => set({ code: newCode }),
      setInp: (newinp) => set({ inp: newinp }),
    }),
    {
      name: "editor-store",
      merge: (persistedState, currentState) => {
        const savedPythonState = persistedState?.language === "python";

        return {
          ...currentState,
          ...persistedState,
          language: "python",
          code: savedPythonState
            ? persistedState.code ?? currentState.code
            : currentState.code,
          inp: savedPythonState ? persistedState.inp ?? "" : "",
        };
      },
    }
  )
);

export const conversation = create((set) => ({
  idCounter: 1,
  messages: [],
  isLoading: false,

  setLoading: (val) => set({ isLoading: val }),

  setMsg: (content, sender = "left") =>
    set((state) => ({
      messages: [
        ...state.messages,
        { id: state.idCounter, sender, content, type: "text" },
      ],
      idCounter: state.idCounter + 1,
    })),
}));

export const Visualization = create((set) => ({
  stepno: 0,
  steps: [],
  stdout: "",

  setSteps: (newSteps, stdout = "") =>
    set({
      steps: newSteps,
      stdout,
      stepno: 0,
    }),

  setNextStep: () =>
    set((state) => ({
      stepno: Math.min(state.stepno + 1, state.steps.length - 1),
    })),

  setPrevStep: () =>
    set((state) => ({
      stepno: Math.max(state.stepno - 1, 0),
    })),
}));

export const useUserStore = create(
  persist(
    (set) => ({
      userId: "",
      setUserId: (newId) => set({ userId: newId }),
    }),
    {
      name: "cf-user",
    }
  )
);
