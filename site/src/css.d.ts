// The build gives main.ts these stylesheets as text.
declare module '*.css' {
  const text: string;
  export default text;
}
