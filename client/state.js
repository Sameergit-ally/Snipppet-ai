const KEY = 'ai_assistant_history_v1'
const MAX = 10

const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
}

const save = (arr) => localStorage.setItem(KEY, JSON.stringify(arr.slice(0, MAX)))

export default {
  pushHistory(item){
    const a = load()
    a.unshift({ ...item, ts: Date.now() })
    save(a)
  },
  getHistory(){ return load() }
}
