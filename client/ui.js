export function renderOutput(content){
  const o = document.getElementById('output')
  o.innerHTML = typeof content === 'string' ? escapeHtml(content) : escapeHtml(JSON.stringify(content, null, 2))
}

export function setLoading(){
  document.getElementById('skeleton').classList.remove('hidden')
}

export function setIdle(){
  document.getElementById('skeleton').classList.add('hidden')
}

function escapeHtml(str){
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
}
