// ==============================
//  劇団員リスト
//  ここを書き換えると「劇団員」欄に反映されます（index.html は触らなくてOK）。
//
//  name  : 名前
//  role  : 役職（役者、演出、制作 など）
//  x     : X のアカウント（@なし）。無ければ '' のまま
//  photo : 写真のパス（例: 'images/members/tsumugu.jpg'）。無ければ '' のまま→頭文字を表示
// ==============================
const MEMBERS = [
  { name: '言の葉つむぐ', role: '主宰・演出', x: 'koto_tsumumu', photo: '' },
  // ↓ 仮の29名分。名前が分かったら順番に書き換えてください
  ...Array.from({ length: 29 }, () => ({ name: '劇団員名', role: '役者', x: '', photo: '' })),
];

(() => {
  const list = document.querySelector('.member-list');
  const esc = str => String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  list.innerHTML = MEMBERS.map(m => {
    const isPlaceholder = m.name === '劇団員名';
    const photo = m.photo
      ? `<img src="${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy">`
      : `<span>${isPlaceholder ? '?' : esc([...m.name][0])}</span>`;
    const sns = m.x
      ? `<a class="member-sns" href="https://x.com/${esc(m.x)}" target="_blank" rel="noopener">@${esc(m.x)}</a>`
      : '';
    return `<li class="member">
      <div class="member-photo">${photo}</div>
      <p class="member-role">${esc(m.role)}</p>
      <h3 class="member-name">${esc(m.name)}</h3>
      ${sns}
    </li>`;
  }).join('');
})();
