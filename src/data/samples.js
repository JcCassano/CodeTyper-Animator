export const languageOptions = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'css', label: 'CSS' },
];

export const samples = {
  javascript: `const palette = ['ember', 'mint', 'ocean'];

export function buildScene({ author = 'JcCassano' }) {
  const timeline = palette.map((tone, index) => ({
    id: \`\${tone}-\${index}\`,
    beat: 120 + index * 12,
  }));

  return {
    author,
    createdAt: new Date().toISOString(),
    timeline,
  };
}

export const stage = buildScene({});
console.log('Scene ready', stage);
`,
  css: `:root {
  --glow: #ff9f1c;
  --mist: #f3f4f6;
  --ink: #0f172a;
}

.stage {
  min-height: 100vh;
  background: radial-gradient(circle at top, #fff5e1, var(--mist));
  color: var(--ink);
  display: grid;
  place-items: center;
}

.stage__card {
  padding: 2.5rem 3rem;
  border-radius: 24px;
  background: white;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.2);
}

.stage__card h2 {
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--glow);
}
`,
};
