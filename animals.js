/* Cute animal + prop SVGs - big heads, bold shapes, no tiny details */
(function () {
  const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="5.2" fill="#2d2a32"/><circle cx="${x + 1.8}" cy="${y - 1.8}" r="1.8" fill="#fff"/>`;
  const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.2" fill="#ffb3c1" opacity=".8"/>`;
  const smile = (x, y) => `<path d="M ${x - 6} ${y} Q ${x} ${y + 6} ${x + 6} ${y}" stroke="#2d2a32" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

  const bunny = `<svg viewBox="0 0 100 100">
    <ellipse cx="34" cy="18" rx="9" ry="19" fill="#e8e6f0" transform="rotate(-12 34 18)"/>
    <ellipse cx="34" cy="19" rx="4.5" ry="12" fill="#ffc2d4" transform="rotate(-12 34 19)"/>
    <ellipse cx="66" cy="18" rx="9" ry="19" fill="#e8e6f0" transform="rotate(12 66 18)"/>
    <ellipse cx="66" cy="19" rx="4.5" ry="12" fill="#ffc2d4" transform="rotate(12 66 19)"/>
    <circle cx="50" cy="58" r="30" fill="#f2f0f7"/>
    ${eye(38, 52)}${eye(62, 52)}${blush(30, 63)}${blush(70, 63)}
    <ellipse cx="50" cy="60" rx="4.5" ry="3.4" fill="#ff8fab"/>
    ${smile(50, 66)}
    <rect x="45" y="67" width="10" height="7" rx="2.5" fill="#fff" stroke="#d9d6e4" stroke-width="1"/>
  </svg>`;

  const cat = `<svg viewBox="0 0 100 100">
    <path d="M 22 34 L 18 8 L 42 22 Z" fill="#f5a142"/><path d="M 78 34 L 82 8 L 58 22 Z" fill="#f5a142"/>
    <path d="M 25 29 L 23 14 L 36 22 Z" fill="#ffc2d4"/><path d="M 75 29 L 77 14 L 64 22 Z" fill="#ffc2d4"/>
    <circle cx="50" cy="56" r="30" fill="#f5a142"/>
    <path d="M 42 28 q 3 6 0 10 M 50 26 q 3 6 0 11 M 58 28 q 3 6 0 10" stroke="#d97c1e" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${eye(38, 52)}${eye(62, 52)}${blush(29, 64)}${blush(71, 64)}
    <path d="M 46 60 L 54 60 L 50 65 Z" fill="#ff8fab"/>
    ${smile(50, 68)}
    <path d="M 18 58 L 32 61 M 18 66 L 32 65 M 82 58 L 68 61 M 82 66 L 68 65" stroke="#d97c1e" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`;

  const dog = `<svg viewBox="0 0 100 100">
    <ellipse cx="18" cy="46" rx="11" ry="20" fill="#8a5426" transform="rotate(14 18 46)"/>
    <ellipse cx="82" cy="46" rx="11" ry="20" fill="#8a5426" transform="rotate(-14 82 46)"/>
    <circle cx="50" cy="56" r="30" fill="#c98d4b"/>
    <ellipse cx="62" cy="48" rx="10" ry="9" fill="#8a5426" opacity=".55"/>
    ${eye(38, 52)}${eye(62, 52)}${blush(29, 66)}${blush(71, 66)}
    <ellipse cx="50" cy="66" rx="12" ry="9" fill="#e8caa0"/>
    <ellipse cx="50" cy="61" rx="5" ry="4" fill="#4a3320"/>
    <path d="M 50 65 L 50 70" stroke="#4a3320" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="50" cy="74" rx="5" ry="6" fill="#ff8fab"/>
  </svg>`;

  const fox = `<svg viewBox="0 0 100 100">
    <path d="M 22 32 L 16 6 L 44 20 Z" fill="#f07f2e"/><path d="M 78 32 L 84 6 L 56 20 Z" fill="#f07f2e"/>
    <path d="M 25 27 L 22 13 L 37 21 Z" fill="#4a3320"/><path d="M 75 27 L 78 13 L 63 21 Z" fill="#4a3320"/>
    <circle cx="50" cy="56" r="30" fill="#f78c3a"/>
    <ellipse cx="34" cy="66" rx="13" ry="10" fill="#fff3e4"/><ellipse cx="66" cy="66" rx="13" ry="10" fill="#fff3e4"/>
    <ellipse cx="50" cy="71" rx="10" ry="8" fill="#fff3e4"/>
    ${eye(38, 50)}${eye(62, 50)}
    <ellipse cx="50" cy="66" rx="4.6" ry="3.6" fill="#4a3320"/>
    ${smile(50, 72)}
  </svg>`;

  const panda = `<svg viewBox="0 0 100 100">
    <circle cx="26" cy="26" r="12" fill="#2d2a32"/><circle cx="74" cy="26" r="12" fill="#2d2a32"/>
    <circle cx="26" cy="26" r="6" fill="#4a4452"/><circle cx="74" cy="26" r="6" fill="#4a4452"/>
    <circle cx="50" cy="58" r="30" fill="#fdfdf8"/>
    <ellipse cx="37" cy="52" rx="9" ry="11" fill="#2d2a32" transform="rotate(-14 37 52)"/>
    <ellipse cx="63" cy="52" rx="9" ry="11" fill="#2d2a32" transform="rotate(14 63 52)"/>
    <circle cx="38" cy="51" r="3.6" fill="#fff"/><circle cx="62" cy="51" r="3.6" fill="#fff"/>
    ${blush(28, 66)}${blush(72, 66)}
    <ellipse cx="50" cy="62" rx="5" ry="3.8" fill="#2d2a32"/>
    ${smile(50, 68)}
  </svg>`;

  const pig = `<svg viewBox="0 0 100 100">
    <path d="M 24 32 L 20 10 L 44 24 Z" fill="#ffb3c1"/><path d="M 76 32 L 80 10 L 56 24 Z" fill="#ffb3c1"/>
    <path d="M 27 28 L 25 16 L 38 24 Z" fill="#ff8fab"/><path d="M 73 28 L 75 16 L 62 24 Z" fill="#ff8fab"/>
    <circle cx="50" cy="58" r="30" fill="#ffc2d4"/>
    ${eye(38, 52)}${eye(62, 52)}${blush(28, 66)}${blush(72, 66)}
    <ellipse cx="50" cy="64" rx="9" ry="7" fill="#ff8fab"/>
    <ellipse cx="46.5" cy="64" rx="2" ry="3" fill="#e2607f"/><ellipse cx="53.5" cy="64" rx="2" ry="3" fill="#e2607f"/>
    <path d="M 42 74 Q 50 79 58 74" stroke="#e2607f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  </svg>`;

  const frog = `<svg viewBox="0 0 100 100">
    <circle cx="26" cy="30" r="15" fill="#5ec95e"/><circle cx="74" cy="30" r="15" fill="#5ec95e"/>
    <circle cx="26" cy="30" r="9" fill="#fff"/><circle cx="74" cy="30" r="9" fill="#fff"/>
    <circle cx="27" cy="31" r="4.6" fill="#2d2a32"/><circle cx="73" cy="31" r="4.6" fill="#2d2a32"/>
    <ellipse cx="50" cy="62" rx="33" ry="29" fill="#6fd86f"/>
    <ellipse cx="50" cy="70" rx="20" ry="12" fill="#b6f0a8"/>
    <path d="M 34 66 Q 50 82 66 66" stroke="#2f8a2f" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${blush(20, 64)}${blush(80, 64)}
  </svg>`;

  const butterflySVG = (c1, c2) => `<svg viewBox="0 0 100 100">
    <ellipse cx="28" cy="36" rx="23" ry="25" fill="${c1}"/><ellipse cx="72" cy="36" rx="23" ry="25" fill="${c1}"/>
    <ellipse cx="31" cy="70" rx="17" ry="18" fill="${c2}"/><ellipse cx="69" cy="70" rx="17" ry="18" fill="${c2}"/>
    <ellipse cx="28" cy="34" rx="9" ry="10" fill="#fff" opacity=".45"/><ellipse cx="72" cy="34" rx="9" ry="10" fill="#fff" opacity=".45"/>
    <ellipse cx="50" cy="56" rx="7" ry="30" fill="#4a3320"/>
    <circle cx="50" cy="26" r="8" fill="#4a3320"/>
    <path d="M 46 20 Q 40 8 32 6 M 54 20 Q 60 8 68 6" stroke="#4a3320" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="47" cy="25" r="1.8" fill="#fff"/><circle cx="53" cy="25" r="1.8" fill="#fff"/>
  </svg>`;

  const wasp = `<svg viewBox="0 0 100 100">
    <ellipse cx="30" cy="34" rx="18" ry="20" fill="#3b3b48" opacity=".55"/><ellipse cx="70" cy="34" rx="18" ry="20" fill="#3b3b48" opacity=".55"/>
    <ellipse cx="50" cy="56" rx="16" ry="30" fill="#ffd93b"/>
    <path d="M 36 46 h 28 M 35 58 h 30 M 38 70 h 24" stroke="#2d2a32" stroke-width="6"/>
    <circle cx="50" cy="24" r="11" fill="#2d2a32"/>
    <circle cx="46" cy="23" r="2.4" fill="#ff5b5b"/><circle cx="54" cy="23" r="2.4" fill="#ff5b5b"/>
    <path d="M 50 88 L 50 96" stroke="#2d2a32" stroke-width="3"/>
  </svg>`;

  const fish = `<svg viewBox="0 0 100 100">
    <path d="M 78 50 L 96 32 L 94 50 L 96 68 Z" fill="#f7a072"/>
    <ellipse cx="46" cy="50" rx="38" ry="26" fill="#ffb703"/>
    <path d="M 40 26 q 6 -14 16 -8 q -4 8 -4 12 Z" fill="#fb8500"/>
    <ellipse cx="52" cy="46" rx="26" ry="15" fill="#ffd166" opacity=".7"/>
    <circle cx="28" cy="44" r="7" fill="#fff"/><circle cx="27" cy="44" r="3.6" fill="#2d2a32"/>
    <path d="M 14 56 Q 22 62 30 56" stroke="#e07b39" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M 62 32 q 10 6 0 12" stroke="#e07b39" stroke-width="2.6" fill="none"/>
  </svg>`;

  const crab = `<svg viewBox="0 0 100 100">
    <path d="M 18 46 q -10 -6 -12 -18 q 12 2 16 12" fill="#e04b4b"/>
    <path d="M 82 46 q 10 -6 12 -18 q -12 2 -16 12" fill="#e04b4b"/>
    <ellipse cx="50" cy="60" rx="30" ry="24" fill="#f0554b"/>
    <circle cx="38" cy="44" r="6" fill="#fff"/><circle cx="62" cy="44" r="6" fill="#fff"/>
    <circle cx="38" cy="45" r="3" fill="#2d2a32"/><circle cx="62" cy="45" r="3" fill="#2d2a32"/>
    <path d="M 30 78 L 22 90 M 42 82 L 38 94 M 58 82 L 62 94 M 70 78 L 78 90" stroke="#c23b33" stroke-width="4" stroke-linecap="round"/>
    <path d="M 40 68 Q 50 76 60 68" stroke="#c23b33" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  </svg>`;

  const apple = `<svg viewBox="0 0 100 100">
    <path d="M 50 26 q 4 -14 -6 -20" stroke="#7a5126" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M 52 16 q 14 -8 20 2 q -14 8 -20 -2 Z" fill="#4e9e2e"/>
    <path d="M 50 26 C 24 26 16 46 20 62 C 24 82 40 92 50 92 C 60 92 76 82 80 62 C 84 46 76 26 50 26 Z" fill="#e8453c"/>
    <ellipse cx="36" cy="48" rx="7" ry="11" fill="#fff" opacity=".35" transform="rotate(-20 36 48)"/>
    <circle cx="40" cy="62" r="3" fill="#2d2a32"/><circle cx="60" cy="62" r="3" fill="#2d2a32"/>
    <path d="M 44 72 Q 50 78 56 72" stroke="#2d2a32" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  </svg>`;

  const badApple = `<svg viewBox="0 0 100 100">
    <path d="M 50 26 q 4 -14 -6 -20" stroke="#5d4a1e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M 50 26 C 24 26 16 46 20 62 C 24 82 40 92 50 92 C 60 92 76 82 80 62 C 84 46 76 26 50 26 Z" fill="#6b7a3a"/>
    <ellipse cx="36" cy="50" rx="7" ry="10" fill="#fff" opacity=".2" transform="rotate(-20 36 50)"/>
    <circle cx="38" cy="60" r="9" fill="#3b3b22"/><circle cx="60" cy="66" r="7" fill="#3b3b22"/>
    <path d="M 62 54 q 10 -6 16 -2" stroke="#c8e06a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="78" cy="51" r="3" fill="#2d2a32"/>
  </svg>`;

  const star = `<svg viewBox="0 0 100 100">
    <path d="M 50 4 L 62 38 L 98 38 L 68 60 L 79 96 L 50 74 L 21 96 L 32 60 L 2 38 L 38 38 Z" fill="#ffd93b" stroke="#f0a81a" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="42" cy="46" r="3.4" fill="#2d2a32"/><circle cx="58" cy="46" r="3.4" fill="#2d2a32"/>
    <path d="M 44 56 Q 50 62 56 56" stroke="#2d2a32" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  </svg>`;

  const basket = `<svg viewBox="0 0 100 100">
    <path d="M 10 40 L 90 40 L 78 88 Q 50 96 22 88 Z" fill="#d9a15b"/>
    <path d="M 18 52 h 64 M 16 66 h 68 M 20 78 h 60" stroke="#b07c3c" stroke-width="4" stroke-linecap="round"/>
    <rect x="6" y="30" width="88" height="16" rx="8" fill="#f0b96b"/>
    <path d="M 30 30 q 20 -22 40 0" stroke="#b07c3c" stroke-width="6" fill="none" stroke-linecap="round"/>
  </svg>`;

  const gift = `<svg viewBox="0 0 100 100">
    <rect x="12" y="38" width="76" height="56" rx="8" fill="#ff6b9d"/>
    <rect x="8" y="26" width="84" height="18" rx="6" fill="#ff8fab"/>
    <rect x="44" y="26" width="12" height="68" fill="#ffd93b"/>
    <path d="M 50 26 q -18 -22 -30 -6 q 10 10 30 6 Z" fill="#ffd93b"/>
    <path d="M 50 26 q 18 -22 30 -6 q -10 10 -30 6 Z" fill="#ffd93b"/>
    <circle cx="34" cy="60" r="3.4" fill="#fff"/><circle cx="66" cy="60" r="3.4" fill="#fff"/>
    <path d="M 40 70 Q 50 80 60 70" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;

  const candy = `<svg viewBox="0 0 100 100">
    <path d="M 8 50 L 30 34 L 30 66 Z" fill="#c77dff"/><path d="M 92 50 L 70 34 L 70 66 Z" fill="#c77dff"/>
    <circle cx="50" cy="50" r="24" fill="#ff9ff3"/>
    <path d="M 34 44 q 16 -10 32 0" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/>
  </svg>`;

  const porcupine = `<svg viewBox="0 0 100 100">
    <g fill="#4a3560">
      <path d="M 50 12 L 56 30 L 44 30 Z"/><path d="M 30 18 L 42 32 L 30 36 Z"/><path d="M 70 18 L 58 32 L 70 36 Z"/>
      <path d="M 16 34 L 32 40 L 24 48 Z"/><path d="M 84 34 L 68 40 L 76 48 Z"/>
      <path d="M 12 52 L 28 52 L 22 62 Z"/><path d="M 88 52 L 72 52 L 78 62 Z"/>
    </g>
    <circle cx="50" cy="58" r="28" fill="#6b4f8e"/>
    <path d="M 32 46 L 45 51 M 68 46 L 55 51" stroke="#2d2040" stroke-width="4" stroke-linecap="round"/>
    <circle cx="39" cy="56" r="4.6" fill="#2d2040"/><circle cx="61" cy="56" r="4.6" fill="#2d2040"/>
    <circle cx="39" cy="56" r="1.6" fill="#ff5b5b"/><circle cx="61" cy="56" r="1.6" fill="#ff5b5b"/>
    <ellipse cx="50" cy="66" rx="4" ry="3" fill="#2d2040"/>
    <path d="M 43 76 Q 50 71 57 76" stroke="#2d2040" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  </svg>`;

  const golden = bunny.replaceAll('#e8e6f0', '#ffd93b').replaceAll('#f2f0f7', '#ffe066')
    .replaceAll('#ffc2d4', '#ffb347').replaceAll('#ff8fab', '#ff9f1a')
    .replace('</svg>', `<g fill="#fff"><path d="M 80 30 l 2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z"/><path d="M 18 44 l 1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5 Z"/></g></svg>`);

  const dogChase = dog.replace('</svg>', `<path d="M 28 41 L 45 49 M 72 41 L 55 49" stroke="#b3261e" stroke-width="5" stroke-linecap="round"/></svg>`);
  const catScared = cat.replace('</svg>', `<circle cx="38" cy="52" r="8.5" fill="#fff"/><circle cx="62" cy="52" r="8.5" fill="#fff"/><circle cx="39" cy="53" r="3.6" fill="#2d2a32"/><circle cx="61" cy="53" r="3.6" fill="#2d2a32"/><ellipse cx="50" cy="74" rx="4" ry="5" fill="#a8324a"/><path d="M 80 28 q 5 8 0 12 q -5 -4 0 -12 Z" fill="#6ec6ff"/></svg>`);
  const catGold = catScared.replaceAll('#f5a142', '#ffd93b').replaceAll('#d97c1e', '#f0a81a');

  window.ANIMALS = { bunny, cat, dog, fox, panda, pig, frog, butterflySVG, wasp, fish, crab, apple, badApple, star, basket, gift, candy,
    porcupine, golden, dogChase, catScared, catGold };
  window.NORMAL_ANIMALS = ['bunny', 'cat', 'dog', 'fox', 'panda', 'pig', 'frog'];
  window.BFLY_COLORS = [['#ff8fab', '#ffc2d4'], ['#7ee0ff', '#c2f0ff'], ['#c77dff', '#e6ccff'], ['#ffd93b', '#fff3a8'], ['#7ee06a', '#c8f7bd']];
})();
