import { render } from 'preact'
import '@fontsource/amiri-quran/arabic-400.css'
import '@fontsource/newsreader/latin-400.css'
import '@fontsource/newsreader/latin-400-italic.css'
import '@fontsource/newsreader/latin-500.css'
import '@fontsource/newsreader/latin-600.css'
import './index.css'
import { App } from './app'

// Marks the first second or so after launch, for the opening animation on Home.
const root = document.documentElement
root.classList.add('booting')
setTimeout(() => root.classList.remove('booting'), 2200)

render(<App />, document.getElementById('app')!)
