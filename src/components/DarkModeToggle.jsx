import { useEffect, useState } from 'react';

const DarkModeToggle = () => {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('support_dark_mode');
    const value = stored === 'true' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDarkMode(value);
    document.documentElement.classList.toggle('dark', value);
  }, []);

  const toggleMode = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    document.documentElement.classList.toggle('dark', nextMode);
    localStorage.setItem('support_dark_mode', nextMode);
  };

  return (
    <button
      type="button"
      onClick={toggleMode}
      className="rounded-full bg-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600"
    >
      {darkMode ? 'Light Mode' : 'Dark Mode'}
    </button>
  );
};

export default DarkModeToggle;
