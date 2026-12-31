(() => {
  'use strict';

  const API_URL = 'https://limitx-server-production-c7b1.up.railway.app/api/version';
  const PLANS_URL = 'https://limitx-server-production-c7b1.up.railway.app/api/plans';
  const SITE_URL = 'https://dawoodalaa.github.io/LimitX-site/';
  const FALLBACK = {
    version: '1.4.52',
    android: 'https://github.com/DawoodAlaa/limitx-releases/releases/download/v1.4.52/LimitX-App-1.4.52.apk',
    windows: 'https://github.com/DawoodAlaa/limitx-releases/releases/download/v1.4.52/LimitX-Setup.exe',
    reader: 'https://github.com/DawoodAlaa/limitx-releases/releases/latest/download/LimitX-Reader.apk',
  };
  const LABELS = {
    android: { main: 'حمّل للأندرويد', alt: 'أو حمّل نسخة الأندرويد', short: 'تحميل للأندرويد', meta: 'ملف APK · حوالي 25 ميجا · Android 8 أو أحدث' },
    windows: { main: 'حمّل للويندوز', alt: 'أو حمّل نسخة الويندوز', short: 'تحميل للويندوز', meta: 'ملف Setup · حوالي 14 ميجا · Windows 10 أو أحدث' },
  };

  const byId = (id) => document.getElementById(id);
  const params = new URLSearchParams(window.location.search);
  const ua = navigator.userAgent || '';
  const urls = { android: FALLBACK.android, windows: FALLBACK.windows, reader: FALLBACK.reader };

  function detectPlatform() {
    const forced = params.get('platform');
    if (forced === 'android' || forced === 'windows') return forced;
    if (/android/i.test(ua)) return 'android';
    if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
    if (/windows/i.test(ua)) return 'windows';
    return '';
  }
  const platform = detectPlatform();
  const device = platform === 'android' || platform === 'windows' ? platform : '';
  // متصفح فيسبوك/إنستجرام/تيك توك الداخلي غالبًا مبيحمّلش ملفات
  const inAppBrowser = /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Snapchat/i.test(ua);

  // رابط الإعلان وزرار صفحة الفيسبوك: ?get=1 بيبدأ التحميل لوحده
  const autoGet = params.get('get') === '1';

  function setText(el, text) {
    const label = el.querySelector('[data-label]');
    (label || el).textContent = text;
  }

  // كل رابط تحميل عليه data-dl: android أو windows أو auto (حسب جهاز الزائر)
  function applyLinks() {
    document.querySelectorAll('[data-dl]').forEach((link) => {
      const target = link.dataset.dl === 'auto' ? device : link.dataset.dl;
      if (!target) {
        link.href = '#download';
        return;
      }
      link.href = urls[target];
      link.dataset.resolved = target;
      link.classList.remove('is-loading');
      link.removeAttribute('aria-disabled');
      if (link.dataset.dl === 'auto' && !link.dataset.keep) setText(link, link.dataset.short ? LABELS[target].short : LABELS[target].main);
    });
  }

  function setupHero() {
    const android = byId('hero-android');
    const windows = byId('hero-windows');
    const meta = byId('hero-meta');
    if (!android || !windows) return;
    if (device) {
      const main = device === 'android' ? android : windows;
      const alt = device === 'android' ? windows : android;
      const altKey = device === 'android' ? 'windows' : 'android';
      main.className = 'button button-primary button-big';
      setText(main, LABELS[device].main);
      alt.className = 'cta-alt-link';
      alt.textContent = LABELS[altKey].alt;
      main.parentNode.insertBefore(main, alt);
      if (meta) meta.dataset.platformMeta = LABELS[device].meta;
    }
    if (platform === 'ios') byId('ios-note').hidden = false;
    if (platform === 'android' && inAppBrowser) {
      const note = byId('inapp-note');
      const open = byId('open-in-chrome');
      const fallback = encodeURIComponent(`${SITE_URL}?platform=android`);
      open.href = `intent://dawoodalaa.github.io/LimitX-site/?platform=android${autoGet ? '&get=1' : ''}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${fallback};end`;
      note.hidden = false;
      if (autoGet) {
        note.querySelector('span').innerHTML = '<strong>فاضل دوسة واحدة.</strong> فيسبوك ممكن يمنع التحميل، فافتح الصفحة في Chrome والتحميل هيبدأ لوحده.';
        open.textContent = 'افتح في Chrome وحمّل';
        open.className = 'button button-small button-primary';
        // الزرار الكبير نفسه يفتح Chrome، بدل ما العميل يدوس عليه وميحصلش حاجة
        android.removeAttribute('data-dl');
        android.href = open.href;
        setText(android, 'افتح في Chrome وحمّل');
      }
    }
    const share = byId('share-whatsapp');
    if (share) share.href = `https://wa.me/?text=${encodeURIComponent(`برنامج LimitX لإدارة محل الكاش — حمّله من هنا: ${SITE_URL}`)}`;
  }

  function highlightPlatform() {
    if (!device) return;
    document.querySelectorAll('[data-platform-card]').forEach((card) => {
      const match = card.dataset.platformCard === device;
      card.classList.toggle('is-recommended', match);
      const tag = card.querySelector('.platform-tag');
      if (match && tag) tag.textContent = 'مناسب لجهازك';
    });
  }

  function showAppContext() {
    const context = byId('app-update-context');
    if (!context || params.get('from') !== 'app') return;
    context.hidden = false;
    const name = device === 'android' ? 'Android' : device === 'windows' ? 'Windows' : 'جهازك';
    context.querySelector('strong').textContent = `جاي من داخل التطبيق — تحديث ${name}`;
    context.querySelector('span').textContent = device === 'android'
      ? 'احفظ نسخة احتياطية قبل التحديث، ثم ثبّت ملف APK الجديد.'
      : 'نزّل المثبّت الجديد وشغّله فوق النسخة الحالية للحفاظ على بياناتك.';
  }

  let toastTimer;
  function toast(text) {
    const el = byId('toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove('is-visible'), 6000);
  }

  // بعد ما التحميل يبدأ نودّي العميل على خطوات التثبيت بتاعة جهازه
  function afterDownloadClick(target) {
    toast('التحميل بدأ. بعد ما يخلص افتح الملف واتبع الخطوات دي.');
    window.setTimeout(() => {
      const card = byId(`install-${target === 'reader' ? 'android' : target}`);
      if (!card) return;
      document.querySelectorAll('.install-card').forEach((c) => c.classList.remove('is-active'));
      card.classList.add('is-active');
      card.open = true;
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 900);
  }

  function watchClicks() {
    document.addEventListener('click', (event) => {
      const link = event.target.closest('[data-dl]');
      if (link && link.dataset.resolved) afterDownloadClick(link.dataset.resolved);
    });
  }

  // شريط التحميل الثابت يظهر على الموبايل لما زرار الهيرو يختفي من الشاشة
  function setupStickyBar() {
    const bar = byId('sticky-cta');
    const hero = byId('hero-cta');
    if (!bar || !hero || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(([entry]) => {
      bar.classList.toggle('is-visible', !entry.isIntersecting);
    }).observe(hero);
  }

  function renderVersion(version) {
    document.querySelectorAll('[data-version]').forEach((el) => { el.textContent = version; });
    const meta = byId('hero-meta');
    if (meta) meta.textContent = `الإصدار ${version}${meta.dataset.platformMeta ? ` · ${meta.dataset.platformMeta}` : ' · Android وWindows'}`;
  }

  async function loadVersion() {
    try {
      const response = await fetch(`${API_URL}?site=limitx`, { cache: 'no-store', headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      const okUrl = (u) => typeof u === 'string' && u.startsWith('https://github.com/DawoodAlaa/limitx-releases/');
      if (okUrl(payload.apk_url)) urls.android = payload.apk_url;
      if (okUrl(payload.windows_url)) urls.windows = payload.windows_url;
      if (okUrl(payload.reader_app_url)) urls.reader = payload.reader_app_url;
      applyLinks();
      if (typeof payload.version === 'string' && /^\d+\.\d+\.\d+$/.test(payload.version)) renderVersion(payload.version);
    } catch (error) {
      // روابط آخر إصدار معروف بتفضل شغالة لو السيرفر مردش
      console.warn('LimitX version check failed:', error);
    }
  }

  // الأسعار من السيرفر: أي تعديل من لوحة التحكم بيظهر هنا لوحده.
  async function loadPlans() {
    try {
      const response = await fetch(PLANS_URL, { cache: 'no-store', headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const plans = Array.isArray(data.plans) ? data.plans : [];
      const cards = Array.from(document.querySelectorAll('[data-plan]'));
      if (!cards.every((card) => plans.some((p) => p.id === card.dataset.plan))) return;
      cards.forEach((card) => {
        const prices = plans.find((p) => p.id === card.dataset.plan).prices || {};
        card.querySelectorAll('[data-price]').forEach((el) => {
          const v = Number(prices[el.dataset.price]);
          if (v > 0) el.textContent = v.toLocaleString('en-US');
        });
        card.querySelectorAll('[data-per]').forEach((el) => {
          const v = Number(prices[el.dataset.per]);
          if (v > 0) el.textContent = Math.round(v / parseInt(el.dataset.per, 10)).toLocaleString('en-US');
        });
        const first = Number(data.first_month_price);
        const offer = card.querySelector('.price-offer');
        if (offer && !(first > 0 && first < Number(prices['1m']))) offer.textContent = '';
      });
      if (Number(data.first_month_price) > 0) document.querySelectorAll('[data-first-month]').forEach((el) => { el.textContent = data.first_month_price; });
    } catch (error) {
      // الأسعار المكتوبة في الصفحة بتفضل زي ما هي لو السيرفر مردش
      console.warn('LimitX plans check failed:', error);
    }
  }

  // جولة الأقسام: زرار لكل قسم بيظهر صورته وشرحه (والأسهم بتتنقل بينهم).
  function setupTour() {
    const tabs = Array.from(document.querySelectorAll('.tour-tab'));
    if (!tabs.length) return;
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        const panel = byId(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      tab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    };
    tabs.forEach((tab, i) => {
      tab.tabIndex = i === 0 ? 0 : -1;
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (e) => {
        // الصفحة من اليمين للشمال: السهم الشمال = اللي بعده.
        const step = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        select(tabs[(i + step + tabs.length) % tabs.length], true);
      });
    });
  }

  // تجربة مصغّرة لعملية سحب أو إيداع، بنفس حساب البرنامج (1% مقرّبة لأقرب 5).
  // كلها على الصفحة: مفيش حاجة بتتبعت لأي سيرفر.
  function setupDemo() {
    const form = byId('demo');
    if (!form) return;
    const lines = [
      { name: 'فودافون كاش', balance: 18450, left: 18550 },
      { name: 'أورنج كاش', balance: 22750, left: 28750 },
      { name: 'وي باي', balance: 4100, left: 43900 },
    ];
    const state = { drawer: 10000, total: 0, ops: [] };
    const amountInput = byId('demo-amount');
    const num = (n) => Math.round(n).toLocaleString('en-US');
    const egp = (n) => `${num(n)} ج.م`;
    const picked = (name) => form.querySelector(`input[name="${name}"]:checked`).value;

    function readAmount() {
      const digits = amountInput.value
        .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
        .replace(/[^0-9]/g, '')
        .slice(0, 6);
      if (amountInput.value !== digits) amountInput.value = digits;
      return Number(digits || 0);
    }

    function compute() {
      const out = picked('demo-type') === 'out';
      const index = Number(picked('demo-line'));
      const line = lines[index];
      const amount = readAmount();
      const fee = out && amount > 0 ? Math.max(5, Math.round(amount / 100 / 5) * 5) : 0;
      const fromAmount = picked('demo-fee') === 'amount';
      const cash = out && fromAmount ? Math.max(0, amount - fee) : amount;
      let error = '';
      if (!out && amount > line.balance) error = `رصيد الخط ${egp(line.balance)} بس. اختار خط تاني أو قلّل المبلغ.`;
      else if (!out && amount > line.left) error = `فاضل في ليمت اليوم ${egp(line.left)} بس. اختار خط تاني.`;
      else if (out && amount - (fromAmount ? fee : 0) > state.drawer) error = `الدرج فيه ${egp(state.drawer)} بس.`;
      return {
        out, index, line, amount, fee, fromAmount, cash, error,
        after: line.balance + (out ? amount : -amount),
        left: line.left - (out ? 0 : amount),
        // السحب: الكاش بيطلع من الدرج والعمولة بتفضل فيه. الإيداع: الكاش بيدخل.
        drawerChange: out ? fee - amount : amount,
      };
    }

    function render() {
      const c = compute();
      form.classList.toggle('is-in', !c.out);
      byId('demo-fee-row').hidden = !c.out;
      byId('demo-cash-label').textContent = c.out ? 'تسلّم للعميل كاش' : 'تستلم من العميل كاش';
      byId('demo-cash').textContent = egp(c.cash);
      byId('demo-cash-note').textContent = !c.out
        ? `والخط يبعتله ${egp(c.amount)}`
        : c.fromAmount ? `والعمولة ${egp(c.fee)} اتخصمت من المبلغ` : `وتاخد منه العمولة ${egp(c.fee)}`;
      byId('demo-after').textContent = c.error ? '—' : egp(c.after);
      byId('demo-left').textContent = c.error ? '—' : egp(c.left);
      byId('demo-fee-value').textContent = c.out ? egp(c.fee) : 'من غير عمولة';
      byId('demo-run').textContent = c.out ? '3. تنفيذ السحب' : '3. تنفيذ الإيداع';
      byId('demo-run').disabled = !c.amount || !!c.error;
      byId('demo-error').textContent = c.error;
      byId('demo-error').hidden = !c.error;
      byId('demo-total').textContent = egp(state.total);
      byId('demo-drawer').textContent = egp(state.drawer);
      lines.forEach((l, i) => {
        form.querySelector(`[data-balance="${i}"]`).textContent = num(l.balance);
        form.querySelector(`[data-left="${i}"]`).textContent = num(l.left);
      });
    }

    function renderList() {
      const list = byId('demo-list');
      list.textContent = '';
      if (!state.ops.length) {
        const empty = document.createElement('li');
        empty.className = 'demo-empty';
        empty.textContent = 'العملية هتظهر هنا، وتقدر تتراجع عنها بدوسة.';
        list.append(empty);
        return;
      }
      state.ops.slice(0, 3).forEach((op) => {
        const li = document.createElement('li');
        const text = document.createElement('span');
        const title = document.createElement('b');
        title.textContent = `${op.out ? 'سحب' : 'إيداع'} ${egp(op.amount)}`;
        const sub = document.createElement('small');
        sub.textContent = op.line.name;
        text.append(title, sub);
        const undo = document.createElement('button');
        undo.type = 'button';
        undo.textContent = 'تراجع';
        undo.setAttribute('aria-label', `تراجع عن ${title.textContent}`);
        undo.addEventListener('click', () => {
          apply(op, -1);
          state.ops = state.ops.filter((o) => o !== op);
          renderList();
          render();
        });
        li.append(text, undo);
        list.append(li);
      });
    }

    function apply(op, sign) {
      op.line.balance += sign * (op.out ? op.amount : -op.amount);
      if (!op.out) op.line.left -= sign * op.amount;
      state.drawer += sign * op.drawerChange;
      state.total += sign * op.fee;
    }

    form.addEventListener('input', render);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const op = compute();
      if (!op.amount || op.error) return;
      apply(op, 1);
      state.ops.unshift(op);
      renderList();
      render();
    });
    render();
  }

  // رابط «طريقة التثبيت» بيفتح الخطوات بتاعته على طول.
  function openInstallFromHash() {
    const open = () => {
      const el = /^#install-/.test(window.location.hash) && byId(window.location.hash.slice(1));
      if (el) el.open = true;
    };
    window.addEventListener('hashchange', open);
    open();
  }

  // يبدأ التحميل مرة واحدة في الزيارة. الآيفون وجهاز مش معروف: الصفحة بتفضل عادي.
  // جوه متصفح فيسبوك مبنبدأش: زرار «افتح في Chrome» هو اللي بيكمّل.
  function startAutoDownload() {
    if (!autoGet || !device || inAppBrowser) return;
    try {
      if (window.sessionStorage.getItem('limitx-got')) return;
      window.sessionStorage.setItem('limitx-got', '1');
    } catch (error) { /* التخزين مقفول: كمّل عادي */ }
    window.location.assign(urls[device]);
    afterDownloadClick(device);
  }

  function start() {
    setupTour();
    setupDemo();
    setupHero();
    applyLinks();
    renderVersion(FALLBACK.version);
    highlightPlatform();
    showAppContext();
    watchClicks();
    setupStickyBar();
    // نستنى رابط آخر إصدار ثانيتين بالكتير، وبعدها الرابط المعروف
    Promise.race([loadVersion(), new Promise((done) => window.setTimeout(done, 2000))]).then(startAutoDownload);
    loadPlans();
    openInstallFromHash();
    if (params.get('from') === 'app') {
      window.setTimeout(() => byId('download')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
