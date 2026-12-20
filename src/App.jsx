import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase, isDemo } from './lib/supabase'

const CATEGORIES = [
  { key: 'all', label: 'All / সব', icon: '✨' },
  { key: 'crush', label: 'Crush', icon: '💘' },
  { key: 'secret-love', label: 'Secret Love', icon: '💌' },
  { key: 'broken-heart', label: 'Broken Heart', icon: '💔' },
  { key: 'funny', label: 'Funny', icon: '😄' },
  { key: 'life', label: 'Life', icon: '🌿' },
  { key: 'campus', label: 'Campus', icon: '🎓' },
]
const catLabel = (k) => CATEGORIES.find((c) => c.key === k) || CATEGORIES[1]
const MOODS = ['💘', '🥺', '😔', '😄', '🤫', '🔥', '🌙', '💔']

const SEEDS = [
  { id: 'seed-1', category: 'crush', nickname: 'Anonymous', to_hint: 'Class 10, Mirpur', mood: '💘', likes: 248, views: 3120, created_at: new Date(Date.now() - 36e5 * 3).toISOString(), body: 'Prottekdin school gate e dariye thaki sudhu ekbar take dekhar jonno. Se jane na, janbeo na hoyto. Kintu tar hasi dekhlei amar pura din valo hoye jay. Crush, tumi jodi eta poro — blue bag wala meye, keu ekjon tomake onek respect kore.' },
  { id: 'seed-2', category: 'secret-love', nickname: 'Nirbik', to_hint: 'University, Chattogram', mood: '💌', likes: 196, views: 2540, created_at: new Date(Date.now() - 36e5 * 7).toISOString(), body: '3 bochor dhore best friend. Sobai bole amra perfect pair, ami hasi diye uriye dei. Kintu shotti holo, prottek raate ghumanor age tar kothai vabi. Bolte pari na, friendship haranor voye. Valobasha lukiye rakha kotota kothin, je lukay sei jane.' },
  { id: 'seed-3', category: 'broken-heart', nickname: 'Anonymous', to_hint: '', mood: '💔', likes: 312, views: 4210, created_at: new Date(Date.now() - 36e5 * 12).toISOString(), body: 'Se bollo "tumi onek valo, kintu..." Ei "kintu" shobdo tai sob sesh kore dilo. 2 bochorer somporko ek line e sesh. Ekhon o tar number delete korte pari nai. Keu ki shotti move on korte pare, naki sobai acting kore?' },
  { id: 'seed-4', category: 'funny', nickname: 'Hasir Raja', to_hint: 'College, Sylhet', mood: '😄', likes: 167, views: 1980, created_at: new Date(Date.now() - 36e5 * 20).toISOString(), body: 'Crush ke impress korte giye canteen e bollam "bill ta ami dibo". Pocket e chilo matro 40 taka. Bill aslo 180. Bondhur kas theke dhar kore dilam, crush bollo "tumi onek sweet". Ekhon bondhu prottekdin taka chay, crush ekhono jane na ami gorib.' },
  { id: 'seed-5', category: 'life', nickname: 'Anonymous', to_hint: 'Dhaka', mood: '🌙', likes: 289, views: 3670, created_at: new Date(Date.now() - 36e5 * 30).toISOString(), body: 'Bashay sobai vabe ami strong. Office e boss er bokuni, bashay babar osukh, nijer future niye tension — sob chupchap sojjo kori. Raate chade giye eka eka kadi, keu jane na. Majhe majhe mone hoy, keu jodi bolto "tumi thik acho to?"' },
  { id: 'seed-6', category: 'campus', nickname: 'Senior Vai', to_hint: 'HSC batch, Rajshahi', mood: '🎓', likes: 143, views: 1710, created_at: new Date(Date.now() - 36e5 * 44).toISOString(), body: 'Campus er sei cha er dokan, bondhuder golpo, class bunk — ekhon sob memory. Graduation er por bujhlam, student life tai chilo asol life. Junior ra, tomra ekhon jeta birokto mone korteso, ekdin setai miss korba sobcheye beshi.' },
  { id: 'seed-7', category: 'crush', nickname: 'Megh', to_hint: 'Bus route, Uttara', mood: '🥺', likes: 221, views: 2890, created_at: new Date(Date.now() - 36e5 * 60).toISOString(), body: 'Prottek sokal 8 tar bus e ekta chele othe, boi pore. Ami janala diye takiye thaki, se kokhono takay na. Ekdin sahosh kore bollam "seat ta khali?" Se hasi diye bollo "ha, boshen". Oi din theke bus journey tai amar favourite time.' },
  { id: 'seed-8', category: 'secret-love', nickname: 'Anonymous', to_hint: 'Office, Gulshan', mood: '🤫', likes: 178, views: 2230, created_at: new Date(Date.now() - 36e5 * 80).toISOString(), body: 'Colleague ke valo lage 1 bochor dhore. Meeting e tar pashe bosle heartbeat bere jay. Se hoyto bujhe, hoyto bujhe na. Office romance er voye kichu boli na. Kintu prottekdin sokale office jaoar karon ekhon sudhu kaj na.' },
]
const SEED_COMMENTS = {
  'seed-1': [{ id: 'sc1', nickname: 'Rafi', body: 'Blue bag wala meye jodi poro, reply dio!', created_at: new Date().toISOString() }],
  'seed-3': [{ id: 'sc2', nickname: 'Anonymous', body: 'Move on acting na vai, somoy lage. Thik hoye jabe.', created_at: new Date().toISOString() }],
}

function timeAgo(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return 'ekhoni'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }

export default function App() {
  const [theme, setTheme] = useState(() => load('cbd-theme', 'dark'))
  const [items, setItems] = useState([])
  const [comments, setComments] = useState({})
  const [demo, setDemo] = useState(isDemo)
  const [loading, setLoading] = useState(true)
  const [cat, setCat] = useState('all')
  const [tab, setTab] = useState('feed')
  const [query, setQuery] = useState('')
  const [liked, setLiked] = useState(() => load('cbd-liked', []))
  const [openComments, setOpenComments] = useState(null)
  const [toast, setToast] = useState('')
  const [form, setForm] = useState({ category: 'crush', nickname: '', to_hint: '', mood: '💘', body: '' })
  const [commentDraft, setCommentDraft] = useState({ nickname: '', body: '' })
  const [busy, setBusy] = useState(false)
  const toastTimer = useRef(null)

  useEffect(() => { document.documentElement.dataset.theme = theme; save('cbd-theme', theme) }, [theme])
  useEffect(() => { save('cbd-liked', liked) }, [liked])

  const showToast = (msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 3200)
  }

  async function loadAll() {
    setLoading(true)
    if (isDemo) { setItems(SEEDS); setComments(SEED_COMMENTS); setDemo(true); setLoading(false); return }
    try {
      const { data, error } = await supabase.from('confessions').select('*').order('created_at', { ascending: false }).limit(200)
      if (error || !data || data.length === 0) {
        setItems(SEEDS); setComments(SEED_COMMENTS); setDemo(true)
      } else {
        setItems(data); setDemo(false)
        const { data: cs } = await supabase.from('confession_comments').select('*').order('created_at', { ascending: true }).limit(1000)
        const grouped = {}
        ;(cs || []).forEach((c) => { (grouped[c.confession_id] ||= []).push(c) })
        setComments(grouped)
      }
    } catch { setItems(SEEDS); setComments(SEED_COMMENTS); setDemo(true) }
    setLoading(false)
  }
  useEffect(() => { loadAll() }, [])

  // Views: increment once per session per confession when its card is viewed
  const viewedRef = useRef(new Set(JSON.parse(sessionStorage.getItem('cbd-viewed') || '[]')))
  useEffect(() => {
    if (!items.length) return
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        const id = e.target.dataset.cid
        if (!id || viewedRef.current.has(id)) return
        viewedRef.current.add(id)
        sessionStorage.setItem('cbd-viewed', JSON.stringify([...viewedRef.current]))
        setItems((prev) => prev.map((p) => (p.id === id ? { ...p, views: (p.views || 0) + 1 } : p)))
        if (!demo && supabase) {
          supabase.rpc('increment_confession_views', { cid: id }).then(({ error }) => {
            if (error) {
              const cur = items.find((p) => p.id === id)
              supabase.from('confessions').update({ views: (cur?.views || 0) + 1 }).eq('id', id).then(() => {})
            }
          })
        }
      })
    }, { threshold: 0.6 })
    document.querySelectorAll('[data-cid]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [items.length, cat, tab, query, demo])

  const visible = useMemo(() => {
    let list = items
    if (cat !== 'all') list = list.filter((p) => p.category === cat)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter((p) => (p.body + ' ' + (p.nickname || '') + ' ' + (p.to_hint || '')).toLowerCase().includes(q))
    }
    if (tab === 'trending') list = [...list].sort((a, b) => (b.likes || 0) - (a.likes || 0))
    return list
  }, [items, cat, query, tab])

  async function submitConfession(e) {
    e.preventDefault()
    const body = form.body.trim()
    if (body.length < 10) { showToast('Aro ektu boro kore lekho (min 10 character)'); return }
    const row = {
      category: form.category,
      nickname: form.nickname.trim() || 'Anonymous',
      to_hint: form.to_hint.trim() || null,
      mood: form.mood,
      body,
    }
    setBusy(true)
    if (demo || !supabase) {
      const local = { ...row, id: 'local-' + Date.now(), likes: 0, views: 0, created_at: new Date().toISOString() }
      setItems((p) => [local, ...p])
      showToast('Confession posted! (demo mode)')
    } else {
      const { data, error } = await supabase.from('confessions').insert(row).select().single()
      if (error) { showToast('Post holo na, abar try koro'); setBusy(false); return }
      setItems((p) => [data, ...p])
      showToast('Confession posted! Naam gopon, kotha sotti 💌')
    }
    setForm({ category: 'crush', nickname: '', to_hint: '', mood: '💘', body: '' })
    setTab('feed'); setCat('all'); setBusy(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function like(p) {
    if (liked.includes(p.id)) { showToast('Already like diyecho ❤️'); return }
    setLiked((l) => [...l, p.id])
    setItems((prev) => prev.map((x) => (x.id === p.id ? { ...x, likes: (x.likes || 0) + 1 } : x)))
    if (!demo && supabase) {
      const { error } = await supabase.rpc('increment_confession_likes', { cid: p.id })
      if (error) await supabase.from('confessions').update({ likes: (p.likes || 0) + 1 }).eq('id', p.id)
    }
  }

  async function submitComment(p) {
    const body = commentDraft.body.trim()
    if (!body) return
    const row = { confession_id: p.id, nickname: commentDraft.nickname.trim() || 'Anonymous', body }
    if (demo || !supabase) {
      const local = { ...row, id: 'lc-' + Date.now(), created_at: new Date().toISOString() }
      setComments((c) => ({ ...c, [p.id]: [...(c[p.id] || []), local] }))
    } else {
      const { data, error } = await supabase.from('confession_comments').insert(row).select().single()
      if (error) { showToast('Comment holo na'); return }
      setComments((c) => ({ ...c, [p.id]: [...(c[p.id] || []), data] }))
    }
    setCommentDraft({ nickname: commentDraft.nickname, body: '' })
    showToast('Comment posted 💬')
  }

  async function share(p) {
    const text = `"${p.body.slice(0, 140)}..." — Confession BD\n${window.location.href}`
    try {
      if (navigator.share) { await navigator.share({ title: 'Confession BD', text }); return }
      throw new Error('no share')
    } catch {
      try { await navigator.clipboard.writeText(text); showToast('Link copy hoyeche, share koro! 🔗') }
      catch { showToast('Copy holo na') }
    }
  }

  async function report(p) {
    if (!demo && supabase) await supabase.from('confession_reports').insert({ confession_id: p.id, reason: 'reported from app' })
    showToast('Report pathano hoyeche. Dhonnobad 🙏')
  }

  return (
    <div className="app">
      <header>
        <div className="brand"><span className="logo">💌</span><div><strong>Confession BD</strong><small>নাম গোপন, কথা সত্য</small></div></div>
        <button className="iconBtn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Theme">{theme === 'dark' ? '☀️' : '🌙'}</button>
      </header>

      <section className="hero">
        <h1>Ja kauke bolte paro nai,<br /><span>ekhane bolo.</span></h1>
        <p>Crush, secret love, broken heart — account charai confess koro. Keu janbe na tumi ke.</p>
        <button className="primary big" onClick={() => document.getElementById('write')?.scrollIntoView({ behavior: 'smooth' })}>✍️ Confess Koro</button>
        {demo && <p className="demoNote">Example confession dekhano hocche — live hole ekhane asol confession ashbe.</p>}
      </section>

      <form id="write" className="card writeCard" onSubmit={submitConfession}>
        <h2>💌 Tomar Confession</h2>
        <div className="chips">
          {CATEGORIES.slice(1).map((c) => (
            <button type="button" key={c.key} className={form.category === c.key ? 'chip on' : 'chip'} onClick={() => setForm({ ...form, category: c.key })}>{c.icon} {c.label}</button>
          ))}
        </div>
        <div className="row2">
          <input placeholder="Nickname (optional)" maxLength={30} value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })} />
          <input placeholder="Kar jonno? (class/area, full name na)" maxLength={60} value={form.to_hint} onChange={(e) => setForm({ ...form, to_hint: e.target.value })} />
        </div>
        <p className="hint">Karor full name, phone ba address likho na — sudhu hint dao, jemon "Class 10, Mirpur".</p>
        <div className="moods">
          {MOODS.map((m) => <button type="button" key={m} className={form.mood === m ? 'mood on' : 'mood'} onClick={() => setForm({ ...form, mood: m })}>{m}</button>)}
        </div>
        <textarea rows={5} maxLength={2000} placeholder="Moner kotha lekho... Bangla, English, mix — jemon iccha." value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required />
        <button className="primary" disabled={busy}>{busy ? 'Posting...' : 'Post Confession (Anonymous)'}</button>
      </form>

      <div className="tabs">
        <button className={tab === 'feed' ? 'on' : ''} onClick={() => setTab('feed')}>🆕 Latest</button>
        <button className={tab === 'trending' ? 'on' : ''} onClick={() => setTab('trending')}>🔥 Trending</button>
      </div>
      <input className="search" placeholder="🔍 Search confession, nickname, area..." value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="chips scroll">
        {CATEGORIES.map((c) => <button key={c.key} className={cat === c.key ? 'chip on' : 'chip'} onClick={() => setCat(c.key)}>{c.icon} {c.label}</button>)}
      </div>

      {loading ? <div className="empty">Loading...</div> : visible.length === 0 ? (
        <div className="empty">😶 Ekhane ekhono kono confession nai.<br />Prothom ta tumi e lekho!</div>
      ) : visible.map((p) => {
        const c = catLabel(p.category)
        const cs = comments[p.id] || []
        return (
          <article className="card post" key={p.id} data-cid={p.id}>
            <div className="postHead">
              <span className="avatar">{p.mood || '💌'}</span>
              <div className="who">
                <strong>{p.nickname || 'Anonymous'}</strong>
                <small>{c.icon} {c.label}{p.to_hint ? ` · To: ${p.to_hint}` : ''} · {timeAgo(p.created_at)}</small>
              </div>
              <span className="views" title="Views">👁 {p.views || 0}</span>
            </div>
            <p className="body">{p.body}</p>
            <div className="actions">
              <button className={liked.includes(p.id) ? 'liked' : ''} onClick={() => like(p)}>❤️ {p.likes || 0}</button>
              <button onClick={() => setOpenComments(openComments === p.id ? null : p.id)}>💬 {cs.length}</button>
              <button onClick={() => share(p)}>🔗 Share</button>
              <button className="report" onClick={() => report(p)}>⚠️</button>
            </div>
            {openComments === p.id && (
              <div className="comments">
                {cs.length === 0 && <p className="muted">Ekhono comment nai. Prothom comment ta koro.</p>}
                {cs.map((cm) => <div className="comment" key={cm.id}><strong>{cm.nickname || 'Anonymous'}</strong> <span>{cm.body}</span> <small>{timeAgo(cm.created_at)}</small></div>)}
                <div className="row2">
                  <input placeholder="Nickname (optional)" maxLength={30} value={commentDraft.nickname} onChange={(e) => setCommentDraft({ ...commentDraft, nickname: e.target.value })} />
                </div>
                <div className="commentRow">
                  <input placeholder="Comment lekho..." maxLength={500} value={commentDraft.body} onChange={(e) => setCommentDraft({ ...commentDraft, body: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && submitComment(p)} />
                  <button className="primary small" onClick={() => submitComment(p)}>Post</button>
                </div>
              </div>
            )}
          </article>
        )
      })}

      <footer>Confession BD · নাম গোপন, কথা সত্য<br /><small>Karor khoti kore emon post koro na. Report korle amra dekhe nibo.</small></footer>
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
