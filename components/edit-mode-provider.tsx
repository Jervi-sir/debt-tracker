"use client";

import * as React from "react";

const EDIT_MODE_STORAGE_KEY = "debt-tracker-edit-mode";

type EditModeContextValue = {
  isEditMode: boolean;
  setEditMode: (value: boolean) => void;
  toggleEditMode: () => void;
};

const EditModeContext = React.createContext<EditModeContextValue | null>(null);

export function EditModeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isEditMode, setIsEditMode] = React.useState(false);

  React.useEffect(() => {
    const saved = localStorage.getItem(EDIT_MODE_STORAGE_KEY);
    if (saved === "true") {
      setIsEditMode(true);
    }
  }, []);

  const setEditMode = React.useCallback((value: boolean) => {
    setIsEditMode(value);
    localStorage.setItem(EDIT_MODE_STORAGE_KEY, String(value));
  }, []);

  const toggleEditMode = React.useCallback(() => {
    setIsEditMode((prev) => {
      const next = !prev;
      localStorage.setItem(EDIT_MODE_STORAGE_KEY, String(next));
      return next;
    });
  }, []);

  const value = React.useMemo(
    () => ({ isEditMode, setEditMode, toggleEditMode }),
    [isEditMode, setEditMode, toggleEditMode],
  );

  return (
    <EditModeContext.Provider value={value}>
      {children}
    </EditModeContext.Provider>
  );
}

export function useEditMode() {
  const context = React.useContext(EditModeContext);

  if (!context) {
    throw new Error("useEditMode must be used within an EditModeProvider");
  }

  return context;
}
