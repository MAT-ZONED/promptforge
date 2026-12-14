export const THEME_STORAGE_KEY = "promptforge:theme";

/**
 * Runs in <head> before first paint: applies the saved theme, or the OS preference.
 * Inlined by layout.tsx so there is no light/dark flash.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
