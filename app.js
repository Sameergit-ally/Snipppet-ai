// Galaxy Code — frontend client
// Uses secure backend proxy at /api/generate — NO API key here

// ─────────────────────────────────────────
//  Language config
// ─────────────────────────────────────────
const langs = [
  'Python', 'JavaScript', 'TypeScript', 'Java', 'Go',
  'C++', 'C', 'C#', 'Rust', 'HTML', 'CSS',
  'PHP', 'Ruby', 'Swift', 'Kotlin', 'Dart',
  'R', 'MATLAB', 'Scala', 'Perl', 'Haskell',
  'Lua', 'Shell/Bash', 'SQL', 'GraphQL', 'Solidity', 'Assembly'
];

const prismMap = {
  Python: 'python',
  JavaScript: 'javascript',
  TypeScript: 'typescript',
  Java: 'java',
  Go: 'go',
  'C++': 'cpp',
  C: 'c',
  'C#': 'csharp',
  Rust: 'rust',
  HTML: 'markup',
  CSS: 'css',
  PHP: 'php',
  Ruby: 'ruby',
  Swift: 'swift',
  Kotlin: 'kotlin',
  Dart: 'dart',
  R: 'r',
  MATLAB: 'matlab',
  Scala: 'scala',
  Perl: 'perl',
  Haskell: 'haskell',
  Lua: 'lua',
  'Shell/Bash': 'bash',
  SQL: 'sql',
  GraphQL: 'graphql',
  Solidity: 'solidity',
  Assembly: 'none'
};

// File extension map for downloads
const extMap = {
  Python: 'py', JavaScript: 'js', TypeScript: 'ts', Java: 'java',
  Go: 'go', 'C++': 'cpp', C: 'c', 'C#': 'cs', Rust: 'rs',
  HTML: 'html', CSS: 'css', PHP: 'php', Ruby: 'rb', Swift: 'swift',
  Kotlin: 'kt', Dart: 'dart', R: 'r', MATLAB: 'm', Scala: 'scala',
  Perl: 'pl', Haskell: 'hs', Lua: 'lua', 'Shell/Bash': 'sh',
  SQL: 'sql', GraphQL: 'graphql', Solidity: 'sol', Assembly: 'asm'
};

// ─────────────────────────────────────────
//  DOM refs
// ─────────────────────────────────────────
const searchInput = document.getElementById('searchInput');
const generateBtn = document.getElementById('generateBtn');
const langChips = document.getElementById('langChips');
const resultSection = document.getElementById('resultSection');
const loadingShimmer = document.getElementById('loadingShimmer');
const codeOutput = document.getElementById('codeOutput');
const outputLang = document.getElementById('outputLang');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const mindSharpenBtn = document.getElementById('mindSharpenBtn');
const mindTip = document.getElementById('mindTip');
const applyTip = document.getElementById('applyTip');
const heroSection = document.getElementById('heroSection');
const resultMeta = document.getElementById('resultMeta');

let selectedLang = 'Python';

// ─────────────────────────────────────────
//  Dragon Pet — full interactive class
// ─────────────────────────────────────────
class Dragon {
  /* ── image assets for each state ── */
  static IMGS = {
    idle: 'dragon.png',
    smile: 'dragon_smile.png',
    excited: 'dragon_excited.png',
    sleeping: 'dragon.png',
    dragging: 'dragon.png',
  };

  constructor() {
    this.el = document.getElementById('dragon');
    this.flipEl = document.getElementById('dragon-flip');
    this.bubble = document.getElementById('dragon-bubble');
    this.container = document.getElementById('dragon-container');
    this.imgEl = this.el.querySelector('.dragon-img');

    // Position & size
    this.x = 120;
    this.y = window.innerHeight - 200;
    this.size = 140;
    this.facingLeft = false;

    // State machine
    this.state = 'idle';
    this._stateTimer = null;

    // Roaming + speak timers
    this.roamTimer = null;
    this.speakTimer = null;

    // Flags
    this.followMode = false;
    this.isDragging = false;
    this.isPetting = false;
    this.isCelebrating = false;
    this._sleepTimer = null;
    this._followHandler = null;
    this._dragOffX = 0;
    this._dragOffY = 0;

    this.messages = [
      'Write more code! �',
      'Hello coder! 👋',
      'Rawr means hi! 🐉',
      'You\'re awesome! ⭐',
      'Debug mode ON 🔍',
      'Snippet AI rocks! 🚀',
      'Keep coding! 🎯',
      'Fire code incoming! 🔥',
      'Need help? Ask me! ✨',
      'Ctrl+Z is my bestie 😂',
      'I love llama models 🦙',
      'Groq go brrr ⚡',
    ];

    this._place();
    this._initDrag();
    this._initFollow();
    this.roam();
    this._scheduleSpeak();
    this._scheduleSleep();
  }

  // ── Position helpers ──────────────────────────────────────────────
  _place() {
    this.container.style.left = this.x + 'px';
    this.container.style.top = this.y + 'px';
  }

  _clampToBounds(x, y) {
    const m = 10;
    return {
      x: Math.max(m, Math.min(x, window.innerWidth - this.size - m)),
      y: Math.max(m, Math.min(y, window.innerHeight - this.size - m)),
    };
  }

  _overlapsPanel(x, y) {
    const panel = document.getElementById('heroSection') || document.querySelector('.hero');
    if (!panel) return false;
    const r = panel.getBoundingClientRect(), pad = 40;
    return x + this.size > r.left - pad && x < r.right + pad &&
      y + this.size > r.top - pad && y < r.bottom + pad;
  }

  _randomTarget() {
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * (window.innerWidth - this.size - 40) + 20;
      const y = Math.random() * (window.innerHeight - this.size - 40) + 20;
      if (!this._overlapsPanel(x, y)) return this._clampToBounds(x, y);
    }
    const corners = [
      { x: 40, y: 40 },
      { x: window.innerWidth - 180, y: 40 },
      { x: 40, y: window.innerHeight - 200 },
      { x: window.innerWidth - 180, y: window.innerHeight - 200 },
    ];
    return corners[Math.floor(Math.random() * corners.length)];
  }

  // ── State machine ─────────────────────────────────────────────────
  setState(newState, duration = 2500) {
    const states = ['idle', 'smile', 'excited', 'sleeping', 'dragging'];
    states.forEach(s => this.el.classList.remove(`dragon-state-${s}`));
    this.el.classList.add(`dragon-state-${newState}`);
    this.state = newState;

    /* swap sprite */
    if (this.imgEl) {
      const src = Dragon.IMGS[newState] || Dragon.IMGS.idle;
      this.imgEl.src = src;
    }

    /* auto-revert to idle */
    clearTimeout(this._stateTimer);
    if (newState !== 'idle' && newState !== 'sleeping' && newState !== 'dragging') {
      this._stateTimer = setTimeout(() => this.setState('idle'), duration);
    }

    /* reset sleep timer on any activity */
    this._scheduleSleep();
  }

  // ── Roaming ───────────────────────────────────────────────────────
  roam() {
    if (this.followMode || this.isDragging) return;

    const target = this._randomTarget();
    const dx = target.x - this.x;

    this.x = target.x;
    this.y = target.y;

    /* face direction of travel */
    this.facingLeft = dx < 0;
    this.flipEl.style.transform = this.facingLeft ? 'scaleX(-1)' : 'scaleX(1)';

    this.container.style.left = this.x + 'px';
    this.container.style.top = this.y + 'px';

    this._spawnTrail();

    const delay = 3500 + Math.random() * 3500;
    this.roamTimer = setTimeout(() => this.roam(), delay);
  }

  // ── Speech bubble ─────────────────────────────────────────────────
  speak(msg) {
    const text = msg || this.messages[Math.floor(Math.random() * this.messages.length)];
    this.bubble.textContent = text;
    this.bubble.classList.remove('hidden');
    void this.bubble.offsetWidth;                     // force reflow
    this.bubble.classList.add('visible');
    clearTimeout(this._bubbleHide);
    this._bubbleHide = setTimeout(() => {
      this.bubble.classList.remove('visible');
      setTimeout(() => this.bubble.classList.add('hidden'), 320);
    }, 2400);
  }

  _scheduleSpeak() {
    this.speakTimer = setTimeout(() => {
      if (this.state === 'idle') this.speak();
      this._scheduleSpeak();
    }, 7000 + Math.random() * 5000);
  }

  // ── Auto-sleep after 35 s of idling ──────────────────────────────
  _scheduleSleep() {
    clearTimeout(this._sleepTimer);
    this._sleepTimer = setTimeout(() => {
      if (this.state === 'idle' && !this.isDragging && !this.followMode) {
        this.el.classList.add('dragon-state-sleeping');
        this.state = 'sleeping';
        if (this.imgEl) this.imgEl.src = Dragon.IMGS.sleeping;
        this.speak('Zzz… 💤');
      }
    }, 35000);
  }

  // ── Reactions ─────────────────────────────────────────────────────
  celebrate() {
    if (this.isCelebrating) return;
    this.isCelebrating = true;
    this.setState('excited', 1800);
    this.el.classList.add('dragon-celebrate');
    this.speak('Code generated! 🎉');
    this._burstParticles(['🎉', '⭐', '✨', '🔥', '💫'], 10);
    setTimeout(() => {
      this.el.classList.remove('dragon-celebrate');
      this.isCelebrating = false;
    }, 1100);
  }

  onPet() {
    /* wake from sleep first */
    if (this.state === 'sleeping') {
      this.setState('idle');
      this.speak('Yawn~ Good morning! ☀️');
      return;
    }
    if (this.isPetting) return;
    this.isPetting = true;

    this.setState('smile', 2000);
    this.el.classList.add('dragon-wiggle');

    const msgs = ['Purr~~ 💜', 'Hehe thanks! 💜', 'You found my weak spot! 🥰', 'Belly rub! 😍'];
    this.speak(msgs[Math.floor(Math.random() * msgs.length)]);
    this._spawnHearts();

    setTimeout(() => {
      this.el.classList.remove('dragon-wiggle');
      this.isPetting = false;
    }, 750);
  }

  // ── Drag ──────────────────────────────────────────────────────────
  _initDrag() {
    /* Mouse */
    this.el.addEventListener('mousedown', e => {
      if (e.button !== 0) return;
      this._dragStart(e.clientX, e.clientY);
      e.preventDefault();
    });
    window.addEventListener('mousemove', e => this._dragMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', () => this._dragEnd());

    /* Touch */
    this.el.addEventListener('touchstart', e => {
      const t = e.touches[0];
      this._dragStart(t.clientX, t.clientY);
    }, { passive: true });
    window.addEventListener('touchmove', e => {
      if (!this.isDragging) return;
      e.preventDefault();
      const t = e.touches[0];
      this._dragMove(t.clientX, t.clientY);
    }, { passive: false });
    window.addEventListener('touchend', () => this._dragEnd());
  }

  _dragStart(cx, cy) {
    if (this.followMode) return;
    this.isDragging = true;
    this._dragOffX = cx - this.x;
    this._dragOffY = cy - this.y;
    clearTimeout(this.roamTimer);
    this.container.style.transition = 'none';           // instant move during drag
    this.setState('dragging');
    this.el.classList.add('dragon-dragging');
    this.speak('Wheeeee! 🌀');
  }

  _dragMove(cx, cy) {
    if (!this.isDragging) return;
    const clamped = this._clampToBounds(cx - this._dragOffX, cy - this._dragOffY);
    this.x = clamped.x;
    this.y = clamped.y;
    this.container.style.left = this.x + 'px';
    this.container.style.top = this.y + 'px';
  }

  _dragEnd() {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.container.style.transition = '';               // restore smooth transition
    this.el.classList.remove('dragon-dragging');
    this.setState('smile', 1500);
    this.speak('Landed! 🛬');
    setTimeout(() => this.roam(), 2200);
  }

  // ── Cursor follow toggle ──────────────────────────────────────────
  _initFollow() {
    /* exposed as window.dragonToggleFollow() for the UI button */
    window.dragonToggleFollow = () => this.toggleFollow();
  }

  toggleFollow() {
    this.followMode = !this.followMode;

    if (this.followMode) {
      clearTimeout(this.roamTimer);
      this._followHandler = e => {
        const clamped = this._clampToBounds(
          e.clientX - this.size / 2,
          e.clientY - this.size / 2
        );
        this.x = clamped.x;
        this.y = clamped.y;
        /* face direction */
        const dx = e.clientX - (this.x + this.size / 2);
        this.facingLeft = dx < 0;
        this.flipEl.style.transform = this.facingLeft ? 'scaleX(-1)' : 'scaleX(1)';
        this.container.style.left = this.x + 'px';
        this.container.style.top = this.y + 'px';
      };
      window.addEventListener('mousemove', this._followHandler);
      this.speak('Following you! 🐾');
    } else {
      window.removeEventListener('mousemove', this._followHandler);
      this._followHandler = null;
      this.speak('Free at last! 🌈');
      setTimeout(() => this.roam(), 1000);
    }

    /* update button label if it exists */
    const btn = document.getElementById('followBtn');
    if (btn) btn.textContent = this.followMode ? '� Stop Follow' : '� Follow Me';
  }

  // ── Particles ─────────────────────────────────────────────────────
  _burstParticles(emojis, count) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const p = document.createElement('div');
        p.className = 'heart-particle';
        p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        p.style.fontSize = (16 + Math.random() * 14) + 'px';
        const ox = (Math.random() - 0.5) * 100;
        const oy = (Math.random() - 0.5) * 40;
        p.style.left = (this.x + this.size / 2 + ox) + 'px';
        p.style.top = (this.y + oy) + 'px';
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 1400);
      }, i * 60);
    }
  }

  _spawnHearts() { this._burstParticles(['❤️', '💜', '💙', '💚', '💛', '🧡', '🩷'], 8); }

  _spawnTrail() {
    this._burstParticles(['🔥', '✨', '💫'], 3);
  }
}

// ─────────────────────────────────────────
//  UI helpers
// ─────────────────────────────────────────
function initUI() {
  langs.forEach(l => {
    const btn = document.createElement('button');
    btn.className = 'lang-btn';
    btn.textContent = l;
    btn.dataset.lang = l;
    btn.addEventListener('click', () => selectLang(l));
    langChips.appendChild(btn);
  });
  selectLang(selectedLang);
}

function selectLang(l) {
  selectedLang = l;
  outputLang.textContent = l;
  document.querySelectorAll('.lang-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.lang === l)
  );
}

function showLoading(on) {
  if (on) {
    loadingShimmer.classList.remove('hidden');
    resultSection.classList.add('loading-state');
  } else {
    loadingShimmer.classList.add('hidden');
    resultSection.classList.remove('loading-state');
  }
}

function cleanBackticks(s) {
  if (!s) return '';
  return s
    .replace(/^```[\w]*\n?/gm, '')
    .replace(/```$/gm, '')
    .replace(/`/g, '')
    .trim();
}

// ─────────────────────────────────────────
//  Demo snippets
// ─────────────────────────────────────────
function demoSnippet(lang) {
  switch (lang) {
    case 'Python':
      return `# Binary search in Python
def binary_search(arr: list, target: int) -> int:
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

# Usage example:
# result = binary_search([1, 3, 5, 7, 9], 5)  # returns 2`;

    case 'JavaScript':
      return `// Binary search in JavaScript
function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}

// Usage: binarySearch([1, 3, 5, 7, 9], 5); // 2`;

    case 'TypeScript':
      return `// Binary search in TypeScript
function binarySearch(arr: number[], target: number): number {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}

// Usage: binarySearch([1, 3, 5, 7, 9], 5); // 2`;

    case 'Java':
      return `// Binary search in Java
public class BinarySearch {
    public static int binarySearch(int[] arr, int target) {
        int lo = 0, hi = arr.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }

    // Usage: binarySearch(new int[]{1, 3, 5, 7, 9}, 5); // 2
}`;

    case 'Go':
      return `// Binary search in Go
package main

func binarySearch(arr []int, target int) int {
    lo, hi := 0, len(arr)-1
    for lo <= hi {
        mid := lo + (hi-lo)/2
        if arr[mid] == target {
            return mid
        } else if arr[mid] < target {
            lo = mid + 1
        } else {
            hi = mid - 1
        }
    }
    return -1
}

// Usage: binarySearch([]int{1, 3, 5, 7, 9}, 5) // 2`;

    case 'C++':
      return `// Binary search in C++
#include <vector>
#include <iostream>

int binarySearch(const std::vector<int>& arr, int target) {
    int lo = 0, hi = static_cast<int>(arr.size()) - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}

// Usage: binarySearch({1, 3, 5, 7, 9}, 5); // 2`;

    case 'C':
      return `/* Binary search in C */
#include <stdio.h>

int binarySearch(int arr[], int n, int target) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}

/* Usage:
   int arr[] = {1, 3, 5, 7, 9};
   int idx = binarySearch(arr, 5, 5); // 2
*/`;

    case 'C#':
      return `// Binary search in C#
using System;

public class BinarySearch {
    public static int Search(int[] arr, int target) {
        int lo = 0, hi = arr.Length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }

    // Usage: Search(new int[]{1, 3, 5, 7, 9}, 5); // 2
}`;

    case 'Rust':
      return `// Binary search in Rust
fn binary_search(arr: &[i32], target: i32) -> Option<usize> {
    let mut lo = 0usize;
    let mut hi = arr.len();
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        match arr[mid].cmp(&target) {
            std::cmp::Ordering::Equal   => return Some(mid),
            std::cmp::Ordering::Less    => lo = mid + 1,
            std::cmp::Ordering::Greater => hi = mid,
        }
    }
    None
}

// Usage: binary_search(&[1, 3, 5, 7, 9], 5); // Some(2)`;

    case 'HTML':
      return `<!-- Responsive Card Component -->
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Card Component</title>
  <style>
    .card {
      max-width: 360px;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 8px 30px rgba(0,0,0,0.12);
      font-family: system-ui, sans-serif;
      background: #fff;
    }
    .card img { width: 100%; display: block; height: 200px; object-fit: cover; }
    .card-body { padding: 20px; }
    .card-title { margin: 0 0 8px; font-size: 1.25rem; color: #111; }
    .card-text  { color: #666; margin: 0 0 16px; line-height: 1.5; }
    .card-btn {
      display: inline-block; padding: 10px 22px;
      background: linear-gradient(90deg, #00f0e0, #7c3aed);
      color: #fff; border-radius: 10px;
      text-decoration: none; font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="card">
    <img src="https://picsum.photos/360/200" alt="Card image" />
    <div class="card-body">
      <h2 class="card-title">Card Title</h2>
      <p class="card-text">A clean, responsive card component ready to drop into any project.</p>
      <a href="#" class="card-btn">Learn More</a>
    </div>
  </div>
</body>
</html>`;

    case 'CSS':
      return `/* Glowing Button — Galaxy Theme */
.glow-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 28px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(90deg, #00f0e0, #7c3aed);
  color: #fff;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 0 20px rgba(0,240,224,0.4),
              0 0 40px rgba(124,58,237,0.25);
}

.glow-btn::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
  transform: translateX(-100%);
  transition: transform 0.4s;
}

.glow-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 0 32px rgba(0,240,224,0.6),
              0 0 64px rgba(124,58,237,0.4);
}

.glow-btn:hover::after { transform: translateX(100%); }
.glow-btn:active { transform: translateY(0); }`;

    case 'PHP':
      return `<?php
// Binary search in PHP
function binarySearch(array $arr, int $target): int {
    $lo = 0;
    $hi = count($arr) - 1;
    while ($lo <= $hi) {
        $mid = intdiv($lo + $hi, 2);
        if ($arr[$mid] === $target) return $mid;
        if ($arr[$mid] < $target) $lo = $mid + 1;
        else $hi = $mid - 1;
    }
    return -1;
}

// Usage:
$arr = [1, 3, 5, 7, 9];
echo binarySearch($arr, 5); // 2
?>`;

    case 'Ruby':
      return `# Binary search in Ruby
def binary_search(arr, target)
  lo = 0
  hi = arr.length - 1
  while lo <= hi
    mid = lo + (hi - lo) / 2
    return mid if arr[mid] == target
    if arr[mid] < target
      lo = mid + 1
    else
      hi = mid - 1
    end
  end
  -1
end

# Usage: binary_search([1, 3, 5, 7, 9], 5) # => 2`;

    case 'Swift':
      return `// Binary search in Swift
func binarySearch<T: Comparable>(_ arr: [T], target: T) -> Int? {
    var lo = 0
    var hi = arr.count - 1
    while lo <= hi {
        let mid = lo + (hi - lo) / 2
        if arr[mid] == target { return mid }
        if arr[mid] < target  { lo = mid + 1 }
        else                  { hi = mid - 1 }
    }
    return nil
}

// Usage: binarySearch([1, 3, 5, 7, 9], target: 5) // Optional(2)`;

    case 'Kotlin':
      return `// Binary search in Kotlin
fun binarySearch(arr: IntArray, target: Int): Int {
    var lo = 0
    var hi = arr.size - 1
    while (lo <= hi) {
        val mid = lo + (hi - lo) / 2
        when {
            arr[mid] == target -> return mid
            arr[mid] < target  -> lo = mid + 1
            else               -> hi = mid - 1
        }
    }
    return -1
}

// Usage: binarySearch(intArrayOf(1, 3, 5, 7, 9), 5) // 2`;

    case 'Dart':
      return `// Binary search in Dart
int binarySearch(List<int> arr, int target) {
  int lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    final mid = lo + (hi - lo) ~/ 2;
    if (arr[mid] == target) return mid;
    if (arr[mid] < target)  lo = mid + 1;
    else                    hi = mid - 1;
  }
  return -1;
}

// Usage: binarySearch([1, 3, 5, 7, 9], 5); // 2`;

    case 'Shell/Bash':
      return `#!/usr/bin/env bash
# Useful script: backup files older than N days
# Usage: ./backup.sh /path/to/source /path/to/dest 7

SOURCE="\${1:?Source dir required}"
DEST="\${2:?Destination dir required}"
DAYS="\${3:-7}"

mkdir -p "$DEST"

echo "Backing up files older than $DAYS days from $SOURCE to $DEST..."

find "$SOURCE" -type f -mtime +"$DAYS" | while IFS= read -r file; do
  rel="\${file#$SOURCE/}"
  dest_file="$DEST/$rel"
  mkdir -p "$(dirname "$dest_file")"
  cp -p "$file" "$dest_file"
  echo "  Copied: $rel"
done

echo "Done."`;

    case 'SQL':
      return `-- Useful SQL: top customers by total order value
SELECT
    c.customer_id,
    c.name,
    COUNT(o.order_id)       AS total_orders,
    SUM(o.amount)           AS total_spent,
    AVG(o.amount)           AS avg_order_value,
    MAX(o.created_at)       AS last_order_date
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
WHERE o.status = 'completed'
  AND o.created_at >= DATE_SUB(CURRENT_DATE, INTERVAL 1 YEAR)
GROUP BY c.customer_id, c.name
HAVING total_spent > 500
ORDER BY total_spent DESC
LIMIT 20;`;

    case 'Solidity':
      return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title SimpleToken — A minimal ERC-20-like token
contract SimpleToken {
    string  public name;
    string  public symbol;
    uint8   public decimals = 18;
    uint256 public totalSupply;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    constructor(string memory _name, string memory _symbol, uint256 _supply) {
        name = _name;
        symbol = _symbol;
        totalSupply = _supply * (10 ** decimals);
        balanceOf[msg.sender] = totalSupply;
        emit Transfer(address(0), msg.sender, totalSupply);
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(allowance[from][msg.sender] >= amount, "Allowance exceeded");
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
        return true;
    }
}`;

    default:
      return `// Sample snippet for ${lang}\n// Could not connect to AI. Showing a sample instead.`;
  }
}

// ─────────────────────────────────────────
//  Core helpers
// ─────────────────────────────────────────
function findFirstString(obj) {
  if (!obj) return null;
  if (typeof obj === 'string') return obj.length > 10 ? obj : null;
  if (Array.isArray(obj)) {
    for (const it of obj) { const s = findFirstString(it); if (s) return s; }
  } else if (typeof obj === 'object') {
    for (const k of Object.keys(obj)) { const s = findFirstString(obj[k]); if (s) return s; }
  }
  return null;
}

async function handleSearch() {
  const promptText = (searchInput.value || '').trim();

  if (!promptText) {
    alert('Please enter a prompt.');
    searchInput.focus();
    return;
  }
  if (promptText.length < 3) {
    alert('Please describe what you want in more detail!');
    searchInput.focus();
    return;
  }

  showLoading(true);
  codeOutput.textContent = '';
  resultSection.classList.remove('hidden');

  // Collapse hero to top and scroll result into view
  heroSection.style.minHeight = '0';
  heroSection.style.paddingBottom = '40px';
  heroSection.style.paddingTop = '60px';
  setTimeout(() => resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);

  // Dragon celebrate on generate
  if (window._dragon) window._dragon.celebrate();

  const prompt =
    `You are an expert ${selectedLang} developer with 20 years of experience.
Generate clean, production-ready, well-commented ${selectedLang} code for: ${promptText}

Requirements:
- Write ONLY the code, no explanations outside of inline comments
- Use best practices and modern syntax for ${selectedLang}
- Include helpful inline comments explaining key logic
- Handle edge cases and errors properly
- Make the code efficient and readable
- If it's a function, include a usage example at the bottom as a comment

Output ONLY the code block, nothing else.`;

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      console.warn('Backend error:', res.status, text);
      codeOutput.textContent = `// Could not connect to AI. Showing a sample instead.\n\n${demoSnippet(selectedLang)}`;
      highlightAndScroll();
      return;
    }

    const json = await res.json();

    if (json && json.error) {
      console.warn('API error:', json.error);
      codeOutput.textContent = `// Could not connect to AI. Showing a sample instead.\n\n${demoSnippet(selectedLang)}`;
      highlightAndScroll();
      return;
    }

    let raw = null;
    // Groq uses OpenAI format: choices[0].message.content
    try { raw = json.choices?.[0]?.message?.content; } catch (_) { }
    // Fallback: traverse JSON for any string (handles unexpected formats)
    if (!raw) raw = findFirstString(json) || '';

    const cleaned = cleanBackticks(String(raw));
    codeOutput.textContent = cleaned || `// Could not connect to AI. Showing a sample instead.\n\n${demoSnippet(selectedLang)}`;

    // Update meta text with line count
    const lines = (cleaned || '').split('\n').length;
    if (resultMeta) resultMeta.textContent = `${lines} lines · ready to use`;

    highlightAndScroll();

  } catch (err) {
    console.error(err);
    codeOutput.textContent = `// Could not connect to AI. Showing a sample instead.\n\n${demoSnippet(selectedLang)}`;
    highlightAndScroll();
  } finally {
    showLoading(false);
  }
}

function highlightAndScroll() {
  const lang = prismMap[selectedLang] || 'none';
  codeOutput.className = `language-${lang}`;
  if (window.Prism && Prism.highlightAll) Prism.highlightAll();
  resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ─────────────────────────────────────────
//  Event listeners
// ─────────────────────────────────────────
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(codeOutput.textContent || '');
    copyBtn.innerHTML = '<i class="fa fa-check"></i>';
    setTimeout(() => { copyBtn.innerHTML = '<i class="fa fa-copy"></i>'; }, 1400);
  } catch (_) { alert('Copy failed'); }
});

downloadBtn.addEventListener('click', () => {
  const text = codeOutput.textContent || '';
  const ext = extMap[selectedLang] || selectedLang.toLowerCase().replace(/[^a-z0-9]/gi, '');
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `snippet.${ext}`;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
});

mindSharpenBtn.addEventListener('click', () => mindTip.classList.toggle('hidden'));

applyTip.addEventListener('click', () => {
  const cur = (searchInput.value || '').trim();
  if (!cur) { alert('Enter a prompt first'); return; }
  searchInput.value = `${cur} — include input validation, edge cases, and clear variable names`;
  mindTip.classList.add('hidden');
  searchInput.focus();
});

generateBtn.addEventListener('click', handleSearch);
searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') handleSearch(); });

// ─────────────────────────────────────────
//  Init
// ─────────────────────────────────────────
initUI();

// Script is deferred, so DOM is always ready here.
// Guard ensures only one Dragon is ever created.
if (!window._dragon) {
  window._dragon = new Dragon();
}
