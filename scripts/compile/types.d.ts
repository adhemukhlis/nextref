// Files embedded in the executable: `import path from './app.tar.gz' with { type: 'file' }`.
declare module '*.tar.gz' {
	const path: string
	export default path
}
