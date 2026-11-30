/* Runs before first paint: marks the page as JavaScript-enabled so CSS can hide no-JS fallbacks. */
document.documentElement.className = document.documentElement.className.replace('no-js', 'js');
