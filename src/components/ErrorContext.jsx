import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const ErrorContext = createContext(null);
const SERVER_ERROR_EVENT = 'codesphere:server-error';

const emptyError = () => ({ type: 'Server Error', message: '', detail: '', status: null });

export const ErrorProvider = ({ children }) => {
  const [serverError, setErrorState] = useState(emptyError);
  const location = useLocation();
  const navigate = useNavigate();

  const triggerServerError = useCallback((message, options = {}) => {
    setErrorState({
      type: options.type || 'Server Error',
      message: message || 'Something went wrong while reaching the server.',
      detail: options.detail || '',
      status: options.status || null,
    });
  }, []);

  const clearServerError = useCallback(() => setErrorState(emptyError()), []);

  useEffect(() => {
    const handleServerError = (event) => {
      const error = event.detail || {};
      triggerServerError(error.message, error);
      if (location.pathname !== '/server-error') {
        navigate('/server-error', {
          replace: true,
          state: { from: `${location.pathname}${location.search}${location.hash}` },
        });
      }
    };

    window.addEventListener(SERVER_ERROR_EVENT, handleServerError);
    return () => window.removeEventListener(SERVER_ERROR_EVENT, handleServerError);
  }, [location, navigate, triggerServerError]);

  const value = useMemo(
    () => ({ serverError, triggerServerError, clearServerError }),
    [serverError, triggerServerError, clearServerError]
  );

  return <ErrorContext.Provider value={value}>{children}</ErrorContext.Provider>;
};

export const useServerError = () => {
  const context = useContext(ErrorContext);
  return context || {
    serverError: null,
    triggerServerError: () => {},
    clearServerError: () => {},
  };
};
