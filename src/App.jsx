import { useEffect, useRef, useState } from 'react'
import { shortenUrl } from './shorten.js'

const assets = `${import.meta.env.BASE_URL}images/`
const features = [
  ['icon-brand-recognition.svg', 'Brand Recognition', 'Boost your brand recognition with each click. Generic links don’t mean a thing. Branded links help instil confidence in your content.'],
  ['icon-detailed-records.svg', 'Detailed Records', 'Gain insights into who is clicking your links. Knowing when and where people engage with your content helps inform better decisions.'],
  ['icon-fully-customizable.svg', 'Fully Customizable', 'Improve brand awareness and content discoverability through customizable links, supercharging audience engagement.'],
]
const groups = [['Features', 'Link Shortening', 'Branded Links', 'Analytics'], ['Resources', 'Blog', 'Developers', 'Support'], ['Company', 'About', 'Our Team', 'Careers', 'Contact']]
const social = ['facebook', 'twitter', 'pinterest', 'instagram']

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState('')
  const [links, setLinks] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem('shortly-links') || '[]'); return Array.isArray(saved) ? saved : [] } catch { return [] }
  })
  useEffect(() => { try { localStorage.setItem('shortly-links', JSON.stringify(links)) } catch { /* storage may be unavailable */ } }, [links])

  async function shorten(event) {
    event.preventDefault()
    const value = input.trim()
    if (!value) { setError('Please add a link'); return }
    try { const url = new URL(value); if (!['http:', 'https:'].includes(url.protocol)) throw new Error() } catch { setError('Please enter a valid URL including http:// or https://'); return }
    setError(''); setLoading(true)
    try {
      const short = await shortenUrl(value)
      setLinks((previous) => [{ original: value, short, id: crypto.randomUUID() }, ...previous])
      setInput('')
    } catch (err) { setError(err.message || 'Could not shorten this link. Please try again.') } finally { setLoading(false) }
  }

  async function copy(link) {
    try { await navigator.clipboard.writeText(link.short); setCopied(link.id) } catch { setError('Could not copy the link. Please copy it manually.') }
  }

  return <>
    <header className="site-header container" onKeyDown={(event) => { if (event.key === 'Escape' && menuOpen) { setMenuOpen(false); menuButton.current?.focus() } }}>
      <a href="#top" aria-label="Shortly home"><img src={`${assets}logo.svg`} alt="Shortly" className="logo" /></a>
      <button ref={menuButton} className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="navigation" onClick={() => setMenuOpen(!menuOpen)}><span></span><span></span><span></span></button>
      <nav id="navigation" className={`navigation ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="nav-links"><a href="#features" onClick={() => setMenuOpen(false)}>Features</a><a href="#boost" onClick={() => setMenuOpen(false)}>Pricing</a><a href="#footer" onClick={() => setMenuOpen(false)}>Resources</a></div>
        <div className="nav-account"><a href="#shorten" onClick={() => setMenuOpen(false)}>Login</a><a className="button small" href="#shorten" onClick={() => setMenuOpen(false)}>Sign Up</a></div>
      </nav>
    </header>
    <main id="top">
      <section className="hero container">
        <div className="hero-image"><img src={`${assets}illustration-working.svg`} alt="" /></div>
        <div className="hero-copy"><h1>More than just shorter links</h1><p>Build your brand’s recognition and get detailed insights on how your links are performing.</p><a className="button" href="#shorten">Get Started</a></div>
      </section>
      <section className="statistics" id="features">
        <div className="container">
          <form className="shorten-form" id="shorten" onSubmit={shorten} noValidate>
            <div className="input-wrap"><label className="sr-only" htmlFor="url">Link to shorten</label><input id="url" type="url" value={input} onChange={(event) => { setInput(event.target.value); if (error) setError('') }} placeholder="Shorten a link here..." aria-invalid={!!error} aria-describedby={error ? 'form-error' : undefined} />{error && <p id="form-error" role="alert">{error}</p>}</div>
            <button className="button square" disabled={loading}>{loading ? 'Shortening...' : 'Shorten It!'}</button>
          </form>
          <div className="results" aria-live="polite">{links.map((link) => <div className="result" key={link.id}><span className="original">{link.original}</span><div className="result-actions"><a href={link.short} target="_blank" rel="noreferrer">{link.short}</a><button className={`button copy ${copied === link.id ? 'copied' : ''}`} onClick={() => copy(link)}>{copied === link.id ? 'Copied!' : 'Copy'}</button></div></div>)}</div>
          <div className="section-heading"><h2>Advanced Statistics</h2><p>Track how your links are performing across the web with our advanced statistics dashboard.</p></div>
          <div className="feature-grid">{features.map(([icon, title, description]) => <article className="feature-card" key={title}><div className="feature-icon"><img src={`${assets}${icon}`} alt="" /></div><h3>{title}</h3><p>{description}</p></article>)}</div>
        </div>
      </section>
      <section className="boost" id="boost"><h2>Boost your links today</h2><a className="button" href="#shorten">Get Started</a></section>
    </main>
    <footer id="footer"><div className="container footer-inner"><a href="#top" aria-label="Shortly home" className="footer-logo"><img src={`${assets}logo.svg`} alt="Shortly" /></a><div className="footer-groups">{groups.map(([title, ...items]) => <div key={title}><h3>{title}</h3>{items.map((item) => <a key={item} href={title === 'Features' ? '#features' : '#footer'}>{item}</a>)}</div>)}</div><div className="social">{social.map((name) => <a href={`https://www${name === 'twitter' ? '' : '.'}.${name}.com`.replace('www..', 'www.')} key={name} aria-label={name} target="_blank" rel="noreferrer"><img src={`${assets}icon-${name}.svg`} alt="" /></a>)}</div></div></footer>
  </>
}
export default App
