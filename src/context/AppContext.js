import React, { createContext, useContext, useReducer, useCallback } from 'react';

const AppContext = createContext(null);

const initialState = {
  // Trigger usado para forçar recarregamento de listas após mutações
  refreshKey: 0,
};

function reducer(state, action) {
  switch (action.type) {
    case 'REFRESH':
      return { ...state, refreshKey: state.refreshKey + 1 };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const triggerRefresh = useCallback(() => {
    dispatch({ type: 'REFRESH' });
  }, []);

  return (
    <AppContext.Provider value={{ ...state, triggerRefresh }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp deve ser usado dentro de AppProvider');
  }
  return ctx;
}
