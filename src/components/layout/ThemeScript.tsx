export function ThemeScript() {
  const themeScript = `
    (function() {
      try {
        const theme = localStorage.getItem('bakauradar-theme') || 'system';
        const root = document.documentElement;
        
        if (theme === 'dark') {
          root.setAttribute('data-theme', 'dark');
        } else if (theme === 'system') {
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
        } else {
          root.setAttribute('data-theme', 'light');
        }
      } catch (e) {
        // Fallback to light theme if anything fails
        document.documentElement.setAttribute('data-theme', 'light');
      }
    })();
  `

  return (
    <script
      dangerouslySetInnerHTML={{ __html: themeScript }}
      suppressHydrationWarning
    />
  )
}
