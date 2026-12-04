/*
 * visuals.js — Kavramların etkileşimli görselleri.
 * Görsel her kavram için zorunlu değildir; yalnızca bir mekanizmayı ya da zaman akışını
 * gösterdiğinde kullanılır. İçerikte düğümün `visual.id` alanı buradaki bir anahtara karşılık gelir.
 * Her görsel `(kap, seçenekler)` alır; seçenekler.analogy false ise benzetme satırı gizlenir.
 */
(function (L) {
  'use strict';

  const V = {};

  /* Kesme: sinyal → adresin kaydı → vektör → servis rutini → geri dönüş */
  V['interrupt-steps'] = function (el, opts) {
    const S = [
      { hi: ['prog', 'pc'], pc: '104', buf: 'boş', stk: 'boş', sig: 0,
        r: 'CPU kullanıcı programını çalıştırıyor. Program sayacı (PC) sıradaki komutu gösteriyor.',
        m: 'Kitap okuyorsun, 104. sayfadasın.' },
      { hi: ['kb', 'ctl'], pc: '104', buf: '"a"', stk: 'boş', sig: 1,
        r: 'Tuşa basıldı. Denetleyici karakteri kendi tamponuna alır ve kesme hattından CPU\'ya sinyal gönderir.',
        m: 'Kapı zili çaldı.' },
      { hi: ['cpu', 'stk'], pc: '105', buf: '"a"', stk: 'PC = 105, registerlar', sig: 0,
        r: 'CPU elindeki komutu bitirir; dönüş adresini (PC) ve registerları yığına kaydeder.',
        m: 'Kitaba ayraç koyuyorsun.' },
      { hi: ['vec'], pc: '105', buf: '"a"', stk: 'PC = 105, registerlar', sig: 0,
        r: 'Kesme numarasıyla kesme vektörüne bakar: klavyenin servis rutini 500 adresinde.',
        m: 'Sesin telefondan değil kapıdan geldiğini anlıyorsun.' },
      { hi: ['isr', 'pc'], pc: '500', buf: 'boş', stk: 'PC = 105, registerlar', sig: 0,
        r: 'PC = 500 olur; servis rutini çalışır ve tampondaki karakteri belleğe kopyalar.',
        m: 'Kapıyı açıp kargoyu alıyorsun.' },
      { hi: ['prog', 'pc', 'stk'], pc: '105', buf: 'boş', stk: 'boş', sig: 0,
        r: 'Kayıtlı PC yığından geri yüklenir; program kaldığı 105. komuttan devam eder.',
        m: 'Ayraçlı sayfayı açıp okumaya devam ediyorsun.' }
    ];
    const box = (id, x, y, w, h, title, sub, subId) =>
      `<g data-k="${id}" class="vx-box"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
      `<text class="vx-t" x="${x + w / 2}" y="${y + (sub ? h / 2 - 9 : h / 2)}">${title}</text>` +
      (sub ? `<text class="vx-s" ${subId ? `data-v="${subId}"` : ''} x="${x + w / 2}" y="${y + h / 2 + 11}">${sub}</text>` : '') + '</g>';

    el.innerHTML =
      `<svg class="vx" viewBox="0 0 400 432" role="img" aria-label="Kesme mekanizması şeması">
        <defs><marker id="vx-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5"/></marker></defs>
        <g data-k="cpu" class="vx-box"><rect x="10" y="10" width="170" height="112" rx="6"/><text class="vx-t" x="95" y="30">CPU</text></g>
        ${box('pc', 25, 50, 140, 56, 'Program sayacı', 'PC = 104', 'pc')}
        ${box('kb', 220, 10, 170, 40, 'Klavye', '')}
        <line x1="305" y1="50" x2="305" y2="70" class="vx-line" marker-end="url(#vx-ar)"/>
        ${box('ctl', 220, 72, 170, 50, 'Denetleyici', 'tampon: boş', 'buf')}
        <path class="vx-sig" d="M220 97 H186" marker-end="url(#vx-ar)"/>
        <rect class="vx-mem" x="10" y="140" width="380" height="282" rx="12"/>
        <text class="vx-s" x="200" y="157">Ana bellek</text>
        ${box('vec', 25, 170, 350, 54, 'Kesme vektörü', 'No 1 (klavye) → adres 500')}
        ${box('prog', 25, 232, 350, 54, 'Kullanıcı programı', '104: add · 105: mov')}
        ${box('isr', 25, 294, 350, 54, 'Servis rutini (ISR)', '500: tampondaki karakteri belleğe kopyala')}
        ${box('stk', 25, 356, 350, 54, 'Yığın (stack)', 'boş', 'stk')}
      </svg>
      <div class="vx-cap">
        <div class="vx-dots"></div>
        <p><span class="muted">Gerçekte: </span><span data-r></span></p>
        <p class="vx-meta"><span class="muted">Benzetme: </span><span data-m></span></p>
        <div class="row"><button type="button" class="btn ghost" data-vprev>Geri</button><button type="button" class="btn ghost" data-vnext>İleri</button></div>
      </div>`;

    let i = 0;
    const q = (s) => el.querySelector(s);
    function draw() {
      const s = S[i];
      el.querySelectorAll('[data-k]').forEach((g) => g.classList.toggle('on', s.hi.includes(g.dataset.k)));
      q('[data-v="pc"]').textContent = 'PC = ' + s.pc;
      q('[data-v="buf"]').textContent = 'tampon: ' + s.buf;
      q('[data-v="stk"]').textContent = s.stk;
      q('.vx-sig').classList.toggle('on', !!s.sig);
      q('[data-r]').textContent = s.r;
      q('[data-m]').textContent = s.m;
      q('.vx-meta').hidden = opts && opts.analogy === false;
      q('.vx-dots').innerHTML = S.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('') + ` <span class="muted">Adım ${i + 1} / ${S.length}</span>`;
    }
    q('[data-vprev]').onclick = () => { i = (i - 1 + S.length) % S.length; draw(); };
    q('[data-vnext]').onclick = () => { i = (i + 1) % S.length; draw(); };
    draw();
  };

  L.visuals = V;
})(window.L = window.L || {});
