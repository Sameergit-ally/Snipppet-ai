import state from './state.js'
import { renderOutput, setLoading, setIdle } from './ui.js'

const promptEl = document.getElementById('prompt')
const sendBtn = document.getElementById('send')
const cancelBtn = document.getElementById('cancel')
const copyBtn = document.getElementById('copy')
const downloadBtn = document.getElementById('download')
const languageEl = document.getElementById('language')

let controller = null

// theme toggle
document.getElementById('toggle-theme').addEventListener('click', () => {
  document.documentElement.classList.toggle('dark')
})

// agent mode
document.getElementById('agent-mode').addEventListener('click', async () => {
  const prompt = promptEl.value.trim(); if(!prompt) return
  setLoading()
  try {
    const res = await fetch('/api/ai/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, language: languageEl.value, action: 'autonomous' }) })
    const data = await res.json()
    state.pushHistory({ prompt, result: data, language: languageEl.value })
    renderOutput(data.output || JSON.stringify(data))
  } catch (e) { renderOutput('Agent error') } finally { setIdle() }
})

async function send() {
  const prompt = promptEl.value.trim()
  if (!prompt) return
  const payload = { prompt, language: languageEl.value, action: 'explain' }
  setLoading()
  controller = new AbortController()
  try {
    const res = await fetch('/api/ai/generate', {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    const data = await res.json()
    state.pushHistory({ prompt, result: data, language: languageEl.value })
    renderOutput(data.output || JSON.stringify(data))
  } catch (err) {
    if (err.name === 'AbortError') renderOutput('Request canceled')
    else renderOutput('Error: ' + (err.message || 'Unknown'))
  } finally {
    controller = null
    setIdle()
  }
}

sendBtn.addEventListener('click', send)
cancelBtn.addEventListener('click', () => { if (controller) controller.abort() })
copyBtn.addEventListener('click', () => {
  const out = document.getElementById('output').innerText
  navigator.clipboard.writeText(out)
  copyBtn.innerText = 'Copied'
  setTimeout(() => copyBtn.innerText = 'Copy', 1200)
})
downloadBtn.addEventListener('click', () => {
  const out = document.getElementById('output').innerText
  const blob = new Blob([out], { type: 'text/plain' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'code.txt'
  a.click()
})

// keyboard shortcuts
window.addEventListener('keydown', (e) => { if (e.ctrlKey && e.key === 'Enter') send() })

// hydrate history
document.getElementById('history').addEventListener('click', () => {
  const html = state.getHistory().map(h => `<div class="p-2 border mb-2"><strong>${h.language}</strong> ${new Date(h.ts).toLocaleString()}<pre>${h.result?.output||''}</pre></div>`).join('')
  renderOutput(html)
})

// initial render
setIdle()
