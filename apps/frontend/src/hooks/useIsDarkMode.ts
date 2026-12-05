import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  return () => observer.disconnect();
};

const isDark = () => document.documentElement.classList.contains("dark");

/** Whether the page is currently showing the dark theme. */
export const useIsDarkMode = () => useSyncExternalStore(subscribe, isDark);
