// =========================================================
// Supabase 接続設定（ご自身のプロジェクトの値に差し替えてください）
// =========================================================
const SUPABASE_URL = 'https://dtgblouomioqqhzunrzv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_s3V-tNcH0KWQ6mu5UmMA5w_m7os17qA';

// Supabaseクライアント初期化
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// アプリケーション状態
let currentUser = null;
let authMode = 'login'; // 'login' | 'signup'
let currentPostFilter = 'all'; // 'all' | 'mine'

// =========================================================
// 「きほんのき」コラムデータ
// =========================================================
const COLUMNS_DATA = [
  {
    id: 'col-1',
    category: 'laundry',
    categoryLabel: '洗濯',
    title: '色移りを防ぐ！洗濯物の基本の分け方',
    summary: '白物と濃色衣類を分けるだけで、お気に入りの服がピンクやグレーになる悲劇を防げます。',
    body: `
      <p>初めての一人暮らしでよくある失敗が「洗濯物の色移り」です。最低限以下のルールを押さえておきましょう。</p>
      <ul>
        <li><strong>白い服と濃い色の服（黒・紺・赤など）は別々に洗う</strong>：特に新品のジーンズや濃い色のタオルは色落ちしやすいです。</li>
        <li><strong>洗濯ネットを活用する</strong>：ニット、下着、Tシャツのプリント部分は裏返してネットに入れると傷みや型崩れを防げます。</li>
        <li><strong>洗剤の入れすぎに注意</strong>：多く入れても洗浄力は上がらず、すすぎ残しや部屋干し臭の原因になります。</li>
      </ul>
    `
  },
  {
    id: 'col-2',
    category: 'cleaning',
    categoryLabel: '掃除',
    title: 'キッチンの排水口は「週1回」がラクする秘訣',
    summary: 'ぬめりや悪臭が発生してから掃除するのは大変。こまめなネット交換で清潔をキープしましょう。',
    body: `
      <p>キッチンの排水口は放置するとぬめりやコバエの原因になります。</p>
      <ul>
        <li><strong>水切りネットを必ず装着する</strong>：生ゴミを毎日〜2日に1回ネットごと捨てるだけで詰まりを防げます。</li>
        <li><strong>油は絶対に流さない</strong>：フライパンの油はキッチンペーパーで拭き取ってから洗います。冷えると配管で固まり詰まりの原因になります。</li>
        <li><strong>週に1回、食器用洗剤とスポンジで軽く洗う</strong>：汚れが溜まる前なら30秒で終わります。</li>
      </ul>
    `
  },
  {
    id: 'col-3',
    category: 'cooking',
    categoryLabel: '料理・キッチン',
    title: '炊いたご飯の正しい冷凍保存テクニック',
    summary: '炊飯器の保温機能を使い続けると電気代がかかり、ご飯もパサパサになります。',
    body: `
      <p>ご飯はまとめて炊いて、1食分ずつ冷凍するのが節約＆時短の基本です。</p>
      <ul>
        <li><strong>炊きたての湯気ごとラップで包む</strong>：冷めてから包むと水分が抜けてパサつきます。</li>
        <li><strong>平らに薄く形を整える</strong>：電子レンジで解凍する際、加熱ムラがなくなりふっくら仕上がります。</li>
        <li><strong>粗熱が取れたら冷凍庫へ</strong>：熱いまま入れると冷凍庫内の他の食材が傷むので、10〜15分ほど冷ましてから入れましょう。</li>
      </ul>
    `
  },
  {
    id: 'col-4',
    category: 'money',
    categoryLabel: '手続き・節約',
    title: '電気・ガス・水道の「検針票・マイページ」確認習慣',
    summary: '一人暮らしの公共料金の目安を知っておくと、使いすぎや漏水にすぐ気づけます。',
    body: `
      <p>毎月届く検針票やWeb明細をチェックする習慣をつけましょう。</p>
      <ul>
        <li><strong>エアコンは「自動運転」が一番節電になる</strong>：弱運転で長時間動かすより、自動運転で一気に適温にする方が消費電力が抑えられます。</li>
        <li><strong>シャワーの出しっぱなしに注意</strong>：1分間で約12リットルの水を使います。ガス代と水道代の両方に直結します。</li>
        <li><strong>引越し時の水抜き・ブレーカー確認</strong>：長期帰省時は待機電力カットのため不要なコンセントを抜いておきましょう。</li>
      </ul>
    `
  },
  {
    id: 'col-5',
    category: 'cleaning',
    categoryLabel: '掃除',
    title: 'お風呂のピンクぬめり・黒カビ予防の3ステップ',
    summary: 'お風呂上がりのたった1分の習慣で、大掃除の手間が激減します。',
    body: `
      <p>浴室の汚れは「皮脂・石けんカス・湿気」が原因です。</p>
      <ul>
        <li><strong>最後に熱いシャワーで壁と床を流す</strong>：石けんカスや皮脂を洗い流します。</li>
        <li><strong>冷水をかけて浴室の温度を下げる</strong>：カビは20〜30℃の高温多湿を好むため、温度を下げると繁殖を抑えられます。</li>
        <li><strong>換気扇は24時間つけっぱなしにする</strong>：換気扇の電気代は1ヶ月つけっぱなしでも数百円程度です。</li>
      </ul>
    `
  },
  {
    id: 'col-6',
    category: 'laundry',
    categoryLabel: '洗濯',
    title: '部屋干しでも臭わない！生乾き臭対策のコツ',
    summary: '菌の繁殖を抑える干し方で、雨の日や夜間の部屋干しも快適になります。',
    body: `
      <p>生乾き臭の正体は、洗濯後5時間以上濡れた状態が続くことで増える「モラクセラ菌」です。</p>
      <ul>
        <li><strong>アーチ干しにする</strong>：両端に長い服、真ん中に短い服を干すと空気の通り道ができ早く乾きます。</li>
        <li><strong>扇風機やサーキュレーターで風を当てる</strong>：洗濯物の下から風を送ると乾燥時間が半分近くになります。</li>
        <li><strong>お風呂場での部屋干しは換気扇必須</strong>：浴室乾燥機がなくても、換気扇を回せば効率よく乾かせます。</li>
      </ul>
    `
  }
];

// =========================================================
// DOM要素の取得
// =========================================================
const navBtns = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view');
const toastEl = document.getElementById('toastMessage');

// 認証関連DOM
const authArea = document.getElementById('authArea');
const userEmailDisplay = document.getElementById('userEmailDisplay');
const openAuthModalBtn = document.getElementById('openAuthModalBtn');
const logoutBtn = document.getElementById('logoutBtn');
const authModal = document.getElementById('authModal');
const closeAuthModalBtn = document.getElementById('closeAuthModalBtn');
const authTabs = document.querySelectorAll('.auth-tab');
const authForm = document.getElementById('authForm');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authErrorMsg = document.getElementById('authErrorMsg');
const resendConfirmBtn = document.getElementById('resendConfirmBtn');

// きほんのきDOM
const columnCategoryFilter = document.getElementById('columnCategoryFilter');
const columnList = document.getElementById('columnList');
const columnModal = document.getElementById('columnModal');
const closeColumnModalBtn = document.getElementById('closeColumnModalBtn');

// おたすけDOM
const helpAuthNotice = document.getElementById('helpAuthNotice');
const postForm = document.getElementById('postForm');
const postsContainer = document.getElementById('postsContainer');
const postFilterBtns = document.querySelectorAll('[data-post-filter]');
const refreshPostsBtn = document.getElementById('refreshPostsBtn');

// リマインダーDOM
const reminderAuthNotice = document.getElementById('reminderAuthNotice');
const reminderWorkspace = document.getElementById('reminderWorkspace');
const consumableForm = document.getElementById('consumableForm');
const purchasedDateInput = document.getElementById('purchasedDate');
const consumablesContainer = document.getElementById('consumablesContainer');
const refreshConsumablesBtn = document.getElementById('refreshConsumablesBtn');
const homeAlertSummary = document.getElementById('homeAlertSummary');
const itemNameInput = document.getElementById('itemName');
const itemCategorySelect = document.getElementById('itemCategory');
const voiceInputBtn = document.getElementById('voiceInputBtn');
const voiceStatus = document.getElementById('voiceStatus');
const itemPhotoInput = document.getElementById('itemPhotoInput');
const photoPreviewArea = document.getElementById('photoPreviewArea');
const itemPhotoPreview = document.getElementById('itemPhotoPreview');
const photoStatusText = document.getElementById('photoStatusText');
const analyzePhotoBtn = document.getElementById('analyzePhotoBtn');
const clearPhotoBtn = document.getElementById('clearPhotoBtn');

const CONSUMABLE_CATEGORIES = ['トイレ・バス', 'キッチン', '洗濯・掃除', '日用品・衛生', '食品・飲料', 'その他'];
const CATEGORY_KEYWORDS = {
  'トイレ・バス': ['トイレットペーパー', 'トイレ', 'ペーパー', 'ティッシュ', '歯磨き', '歯ブラシ', 'シャンプー', 'コンディショナー', 'ボディソープ', 'ハンドソープ', '洗顔', '入浴剤', 'バス', 'カミソリ', '柔軟剤シート'],
  'キッチン': ['ラップ', 'ホイル', 'キッチンペーパー', 'スポンジ', '食器用洗剤', '食洗機', 'ゴミ袋', '保存袋', 'ジップロック', '排水溝', 'ガスコンロ', '包丁'],
  '洗濯・掃除': ['洗濯洗剤', '洗剤', '柔軟剤', '漂白剤', '洗濯', '掃除', 'クリーナー', 'コロコロ', 'フローリング', 'ウェットシート', '重曹', 'ハイター', '洗濯槽'],
  '日用品・衛生': ['マスク', '消毒', '除菌', '絆創膏', '生理用品', 'ナプキン', '電池', '常備薬', '綿棒', 'ばんそうこう', 'カイロ', '虫よけ'],
  '食品・飲料': ['米', '醤油', '味噌', '塩', '砂糖', '油', '水', 'コーヒー', 'お茶', '牛乳', '卵', '調味料', 'パスタ', 'ドリップ', 'シリアル', 'のり']
};

let speechRecognition = null;
let isListening = false;
let loadedConsumables = [];
let restockHistoryByItemId = {};

// =========================================================
// ユーティリティ関数
// =========================================================
function showToast(message, isError = false) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden', 'error');
  if (isError) toastEl.classList.add('error');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 3500);
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatDateJP(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toISODateString(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function daysBetween(fromDateStr, toDateStr) {
  const from = new Date(`${fromDateStr}T00:00:00`);
  const to = new Date(`${toDateStr}T00:00:00`);
  return Math.floor((to - from) / (1000 * 60 * 60 * 24));
}

function normalizeItemName(name) {
  return (name || '')
    .toLowerCase()
    .replace(/[（(].*?[）)]/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function itemNameSimilarity(a, b) {
  const na = normalizeItemName(a);
  const nb = normalizeItemName(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) return 0.85;
  const ta = new Set(na.split(' ').filter(Boolean));
  const tb = new Set(nb.split(' ').filter(Boolean));
  if (ta.size === 0 || tb.size === 0) return 0;
  let inter = 0;
  ta.forEach((t) => { if (tb.has(t)) inter += 1; });
  return inter / Math.max(ta.size, tb.size);
}

function detectCategoryFromText(text) {
  const t = (text || '').toLowerCase();
  let best = { category: '', score: 0 };
  Object.entries(CATEGORY_KEYWORDS).forEach(([category, keywords]) => {
    let score = 0;
    keywords.forEach((kw) => {
      const k = String(kw).toLowerCase();
      if (t.includes(k)) score += k.length >= 4 ? 2 : 1;
    });
    if (score > best.score) best = { category, score };
  });
  return best.score > 0 ? best.category : '';
}

function suggestCategoryForName(name) {
  return detectCategoryFromText(name) || itemCategorySelect.value || 'その他';
}

function getAverage(values) {
  if (!values.length) return null;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

function predictNextCycleDays(item) {
  const base = Math.max(1, Number(item.usage_cycle_days) || 30);
  const history = (restockHistoryByItemId[item.id] || [])
    .map((entry) => toISODateString(entry.purchased_date))
    .filter(Boolean)
    .sort();

  // 履歴（過去の購入日） + 現在の購入日 から実際の買い替え間隔を学習する
  const timeline = [...history, item.purchased_date].filter(Boolean).sort();
  const uniqueTimeline = timeline.filter((d, i) => i === 0 || d !== timeline[i - 1]);
  const intervals = [];
  for (let i = 1; i < uniqueTimeline.length; i += 1) {
    const diff = daysBetween(uniqueTimeline[i - 1], uniqueTimeline[i]);
    // 極端な値は学習ノイズとして除外
    if (diff >= 2 && diff <= 365) intervals.push(diff);
  }

  // 同カテゴリ・似た品名の履歴も弱く利用（データが少ない時の補助）
  let similarIntervals = [];
  if (intervals.length < 2) {
    loadedConsumables.forEach((other) => {
      if (other.id === item.id) return;
      const sameCategory = other.category === item.category;
      const similarName = itemNameSimilarity(item.name, other.name) >= 0.45;
      if (!sameCategory && !similarName) return;
      const otherHistory = (restockHistoryByItemId[other.id] || [])
        .map((entry) => toISODateString(entry.purchased_date))
        .filter(Boolean)
        .sort();
      const otherTimeline = [...otherHistory, other.purchased_date].filter(Boolean).sort()
        .filter((d, i, arr) => i === 0 || d !== arr[i - 1]);
      for (let i = 1; i < otherTimeline.length; i += 1) {
        const diff = daysBetween(otherTimeline[i - 1], otherTimeline[i]);
        if (diff >= 2 && diff <= 365) similarIntervals.push(diff);
      }
    });
  }

  let predicted = base;
  let reason = `初期目安 ${base}日（履歴がたまると精度UP）`;
  let confidence = '低';
  const historyCount = intervals.length;

  if (intervals.length >= 3) {
    const recent = intervals.slice(-5);
    const weightedSum = recent.reduce((sum, v, idx) => sum + (v * (idx + 1)), 0);
    const weightTotal = recent.reduce((sum, _v, idx) => sum + (idx + 1), 0);
    const weightedAvg = weightedSum / weightTotal;
    predicted = Math.round((weightedAvg * 0.75) + (base * 0.25));
    reason = `過去${intervals.length}回の買い替え間隔を学習（直近重視）`;
    confidence = intervals.length >= 5 ? '高' : '中';
  } else if (intervals.length >= 1) {
    const avg = getAverage(intervals);
    const weight = intervals.length === 1 ? 0.55 : 0.7;
    predicted = Math.round((avg * weight) + (base * (1 - weight)));
    reason = `過去${intervals.length}回の履歴 + 初期目安を学習`;
    confidence = intervals.length === 2 ? '中' : '低';
  } else if (similarIntervals.length >= 2) {
    const avg = getAverage(similarIntervals.slice(-6));
    predicted = Math.round((avg * 0.45) + (base * 0.55));
    reason = '同ジャンル/類似品目の傾向 + 初期目安';
    confidence = '低';
  }

  predicted = Math.max(1, Math.min(730, predicted));
  return {
    predictedCycleDays: predicted,
    baseCycleDays: base,
    reason,
    confidence,
    historyCount
  };
}

// =========================================================
// 画面切り替え（ルーティング）
// =========================================================
function switchView(targetName) {
  views.forEach((v) => {
    v.classList.toggle('hidden', v.id !== `view-${targetName}`);
  });
  navBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.target === targetName);
  });

  if (targetName === 'help') {
    loadPosts();
  } else if (targetName === 'reminder' && currentUser) {
    loadConsumables();
  }
}

navBtns.forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.target));
});

document.getElementById('logoBtn').addEventListener('click', () => switchView('home'));

document.querySelectorAll('.feature-card').forEach((card) => {
  card.addEventListener('click', () => switchView(card.dataset.goto));
});

// =========================================================
// 認証処理（Supabase Auth: メール + パスワード）
// =========================================================
function openAuthModal(mode = 'login') {
  authMode = mode;
  authErrorMsg.classList.add('hidden');
  authForm.reset();
  updateAuthModalUI();
  authModal.classList.remove('hidden');
}

function updateAuthModalUI() {
  authTabs.forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.authMode === authMode);
  });
  authSubmitBtn.textContent = authMode === 'login' ? 'ログインする' : '新規会員登録する';
}

openAuthModalBtn.addEventListener('click', () => openAuthModal('login'));
closeAuthModalBtn.addEventListener('click', () => authModal.classList.add('hidden'));

document.querySelectorAll('.trigger-login').forEach((btn) => {
  btn.addEventListener('click', () => openAuthModal('login'));
});

authTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    authMode = tab.dataset.authMode;
    authErrorMsg.classList.add('hidden');
    updateAuthModalUI();
  });
});

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;

  authErrorMsg.classList.add('hidden');
  authErrorMsg.classList.remove('info-text');
  authSubmitBtn.disabled = true;

  try {
    if (authMode === 'signup') {
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          // メール確認リンクの戻り先（Supabase側のRedirect URLsにも登録が必要）
          emailRedirectTo: window.location.origin + window.location.pathname
        }
      });
      if (error) throw error;

      // 既に登録済みのメールの場合、Supabaseはエラーではなく
      // identities が空のユーザー情報を返すことがある（設定により挙動が異なる）
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        authErrorMsg.textContent = 'このメールアドレスは既に登録されています。ログインをお試しください。';
        authErrorMsg.classList.remove('hidden');
        authMode = 'login';
        updateAuthModalUI();
        return;
      }

      if (data.session) {
        // メール確認がOFFのプロジェクト: 即ログイン
        showToast('会員登録が完了し、ログインしました！');
        authModal.classList.add('hidden');
      } else {
        // メール確認がONのプロジェクト: 確認メール送信
        showToast('確認メールを送信しました。届かない場合は迷惑メールフォルダも確認してください。');
        authErrorMsg.textContent = '確認メールを送信しました。メール内のリンクを開くと登録が完了します（届かない場合は迷惑メールフォルダをご確認ください）。';
        authErrorMsg.classList.remove('hidden');
        authErrorMsg.classList.add('info-text');
        resendConfirmBtn.classList.remove('hidden');
      }
    } else {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;

      if (!data.session) {
        authErrorMsg.textContent = 'ログインに失敗しました。メール確認が未完了の場合は、確認メールのリンクを開いてください。';
        authErrorMsg.classList.remove('hidden');
        return;
      }

      showToast('ログインしました！');
      authModal.classList.add('hidden');
    }
  } catch (err) {
    const msg = (err && err.message) ? err.message : String(err);
    // よくあるエラーを日本語で案内
    if (/already registered|already exists|User already registered/i.test(msg)) {
      authErrorMsg.textContent = 'このメールアドレスは既に登録されています。ログインしてください。';
      authMode = 'login';
      updateAuthModalUI();
    } else if (/Invalid login credentials/i.test(msg)) {
      authErrorMsg.textContent = 'メールアドレスまたはパスワードが正しくありません。未登録の場合は「新規会員登録」を選んでください。';
    } else if (/Email not confirmed/i.test(msg)) {
      authErrorMsg.textContent = 'メールアドレスの確認が完了していません。確認メールのリンクを開いてからログインしてください（迷惑メールフォルダもご確認ください）。';
      // ログイン画面でも再送できるようにする
      resendConfirmBtn.classList.remove('hidden');
    } else if (/rate limit|too many requests|email rate limit/i.test(msg)) {
      authErrorMsg.textContent = 'メール送信の制限に達しました。しばらく時間をおいてから再度お試しください（Supabase無料枠はメール送信数に上限があります）。';
    } else if (/Signups not allowed/i.test(msg)) {
      authErrorMsg.textContent = '現在新規登録が無効になっています。SupabaseのAuth設定（Signups）を確認してください。';
    } else {
      authErrorMsg.textContent = `エラー: ${msg}`;
    }
    authErrorMsg.classList.remove('hidden');
  } finally {
    authSubmitBtn.disabled = false;
  }
});

resendConfirmBtn.addEventListener('click', async () => {
  const email = document.getElementById('authEmail').value.trim();
  if (!email) {
    authErrorMsg.textContent = '確認メールを再送するにはメールアドレスを入力してください。';
    authErrorMsg.classList.remove('hidden', 'info-text');
    return;
  }
  resendConfirmBtn.disabled = true;
  authErrorMsg.classList.add('hidden');
  authErrorMsg.classList.remove('info-text');
  try {
    const { error } = await supabaseClient.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: window.location.origin + window.location.pathname
      }
    });
    if (error) throw error;
    showToast('確認メールを再送しました。迷惑メールフォルダもご確認ください。');
    authErrorMsg.textContent = '確認メールを再送しました。メール内のリンクを開くと登録が完了します。';
    authErrorMsg.classList.remove('hidden');
    authErrorMsg.classList.add('info-text');
  } catch (err) {
    const msg = (err && err.message) ? err.message : String(err);
    if (/rate limit|too many requests|email rate limit/i.test(msg)) {
      authErrorMsg.textContent = 'メール送信の制限に達しました。しばらく時間をおいてから再度お試しください。';
    } else {
      authErrorMsg.textContent = `再送に失敗しました: ${msg}`;
    }
    authErrorMsg.classList.remove('hidden');
  } finally {
    resendConfirmBtn.disabled = false;
  }
});

logoutBtn.addEventListener('click', async () => {
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    showToast(`ログアウトに失敗しました: ${error.message}`, true);
    return;
  }
  showToast('ログアウトしました');
});

function updateUIForUser(user) {
  currentUser = user;
  if (user) {
    userEmailDisplay.textContent = user.email;
    userEmailDisplay.classList.remove('hidden');
    openAuthModalBtn.classList.add('hidden');
    logoutBtn.classList.remove('hidden');

    // おたすけフォーム表示
    helpAuthNotice.classList.add('hidden');
    postForm.classList.remove('hidden');

    // リマインダー表示
    reminderAuthNotice.classList.add('hidden');
    reminderWorkspace.classList.remove('hidden');

    loadConsumables();
  } else {
    userEmailDisplay.textContent = '';
    userEmailDisplay.classList.add('hidden');
    openAuthModalBtn.classList.remove('hidden');
    logoutBtn.classList.add('hidden');

    // おたすけフォーム非表示
    helpAuthNotice.classList.remove('hidden');
    postForm.classList.add('hidden');

    // リマインダー非表示
    reminderAuthNotice.classList.remove('hidden');
    reminderWorkspace.classList.add('hidden');
    homeAlertSummary.classList.add('hidden');
  }
  loadPosts();
}

// =========================================================
// きほんのき（コラム表示・フィルタリング）
// =========================================================
function renderColumns(category = 'all') {
  const filtered = category === 'all'
    ? COLUMNS_DATA
    : COLUMNS_DATA.filter((col) => col.category === category);

  columnList.innerHTML = filtered.map((col) => `
    <article class="column-card" data-col-id="${col.id}">
      <span class="badge">${escapeHtml(col.categoryLabel)}</span>
      <h3>${escapeHtml(col.title)}</h3>
      <p>${escapeHtml(col.summary)}</p>
    </article>
  `).join('');

  columnList.querySelectorAll('.column-card').forEach((card) => {
    card.addEventListener('click', () => {
      const target = COLUMNS_DATA.find((c) => c.id === card.dataset.colId);
      if (!target) return;
      document.getElementById('columnModalBadge').textContent = target.categoryLabel;
      document.getElementById('columnModalTitle').textContent = target.title;
      document.getElementById('columnModalBody').innerHTML = target.body;
      columnModal.classList.remove('hidden');
    });
  });
}

columnCategoryFilter.addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-chip');
  if (!btn) return;
  columnCategoryFilter.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
  btn.classList.add('active');
  renderColumns(btn.dataset.category);
});

closeColumnModalBtn.addEventListener('click', () => columnModal.classList.add('hidden'));

// =========================================================
// おたすけ掲示板（Supabase: posts テーブル CRUD）
// =========================================================
async function loadPosts() {
  postsContainer.innerHTML = '<p class="loading-text">読み込み中...</p>';

  let query = supabaseClient
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false });

  if (currentPostFilter === 'mine') {
    if (!currentUser) {
      postsContainer.innerHTML = '<p class="empty-text">自分の投稿を見るにはログインしてください。</p>';
      return;
    }
    query = query.eq('user_id', currentUser.id);
  }

  const { data, error } = await query;

  if (error) {
    postsContainer.innerHTML = `<p class="empty-text">投稿の取得に失敗しました: ${escapeHtml(error.message)}</p>`;
    return;
  }

  if (!data || data.length === 0) {
    postsContainer.innerHTML = '<p class="empty-text">まだ投稿がありません。最初の投稿をしてみましょう！</p>';
    return;
  }

  postsContainer.innerHTML = data.map((post) => {
    const isMine = currentUser && post.user_id === currentUser.id;
    const authorLabel = post.author_email
      ? escapeHtml(post.author_email.split('@')[0]) + ' さん'
      : '一人暮らしユーザー';

    return `
      <article class="post-item">
        <div class="post-meta">
          <span class="badge">${escapeHtml(post.category)}</span>
          <span class="post-date">${formatDateJP(post.created_at)}</span>
        </div>
        <h4 class="post-title">${escapeHtml(post.title)}</h4>
        <p class="post-content">${escapeHtml(post.content)}</p>
        <div class="post-footer">
          <span>投稿者: ${authorLabel}</span>
          ${isMine ? `<button type="button" class="btn btn-danger btn-sm delete-post-btn" data-id="${post.id}">削除</button>` : ''}
        </div>
      </article>
    `;
  }).join('');

  postsContainer.querySelectorAll('.delete-post-btn').forEach((btn) => {
    btn.addEventListener('click', () => deletePost(btn.dataset.id));
  });
}

postForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) {
    showToast('投稿するにはログインが必要です', true);
    return;
  }

  const category = document.getElementById('postCategory').value;
  const title = document.getElementById('postTitle').value.trim();
  const content = document.getElementById('postContent').value.trim();

  const { error } = await supabaseClient.from('posts').insert([
    {
      user_id: currentUser.id,
      author_email: currentUser.email,
      category,
      title,
      content
    }
  ]);

  if (error) {
    showToast(`投稿に失敗しました: ${error.message}`, true);
    return;
  }

  postForm.reset();
  showToast('投稿しました！');
  loadPosts();
});

async function deletePost(postId) {
  if (!confirm('この投稿を削除してもよろしいですか？')) return;

  const { error } = await supabaseClient
    .from('posts')
    .delete()
    .eq('id', postId);

  if (error) {
    showToast(`削除に失敗しました: ${error.message}`, true);
    return;
  }

  showToast('投稿を削除しました');
  loadPosts();
}

postFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    postFilterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentPostFilter = btn.dataset.postFilter;
    loadPosts();
  });
});

refreshPostsBtn.addEventListener('click', loadPosts);

// =========================================================
// 消耗品リマインダー（Supabase: consumables テーブル CRUD）
// =========================================================
function calculateConsumableStatus(purchasedDateStr, cycleDays) {
  const purchased = new Date(purchasedDateStr + 'T00:00:00');
  const today = new Date(getTodayISO() + 'T00:00:00');
  const elapsedDays = Math.max(0, Math.floor((today - purchased) / (1000 * 60 * 60 * 24)));
  const remainingDays = cycleDays - elapsedDays;
  const remainingPercent = Math.max(0, Math.min(100, Math.round((remainingDays / cycleDays) * 100)));

  const nextPurchaseDate = new Date(purchased);
  nextPurchaseDate.setDate(nextPurchaseDate.getDate() + Number(cycleDays));
  const nextDateStr = `${nextPurchaseDate.getFullYear()}年${nextPurchaseDate.getMonth() + 1}月${nextPurchaseDate.getDate()}日`;

  let status = 'safe';
  let statusText = `あと約${remainingDays}日（余裕あり）`;

  if (remainingDays <= 0) {
    status = 'danger';
    statusText = remainingDays === 0 ? '今日が買い替え目安！' : `${Math.abs(remainingDays)}日超過・要補充！`;
  } else if (remainingDays <= 5 || remainingPercent <= 20) {
    status = 'warning';
    statusText = `そろそろ補充（残り約${remainingDays}日）`;
  }

  return {
    elapsedDays,
    remainingDays,
    remainingPercent,
    nextDateStr,
    status,
    statusText
  };
}

function enrichConsumableItem(item) {
  const prediction = predictNextCycleDays(item);
  const calc = calculateConsumableStatus(item.purchased_date, prediction.predictedCycleDays);
  return { ...item, calc, prediction };
}

function getRestockStorageKey() {
  const uid = currentUser?.id || 'guest';
  return `otasuke_restock_history_${uid}`;
}

function loadLocalRestockHistory() {
  try {
    const raw = localStorage.getItem(getRestockStorageKey());
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveLocalRestockHistory(map) {
  try {
    localStorage.setItem(getRestockStorageKey(), JSON.stringify(map));
  } catch {
    // localStorage unavailable; ignore
  }
}

function mergeHistoryMaps(...maps) {
  const merged = {};
  maps.forEach((map) => {
    Object.entries(map || {}).forEach(([itemId, entries]) => {
      if (!merged[itemId]) merged[itemId] = [];
      (entries || []).forEach((e) => {
        const date = toISODateString(e.purchased_date || e.date || e);
        if (date) merged[itemId].push({ purchased_date: date });
      });
    });
  });
  Object.keys(merged).forEach((itemId) => {
    const seen = new Set();
    merged[itemId] = merged[itemId]
      .filter((e) => {
        if (seen.has(e.purchased_date)) return false;
        seen.add(e.purchased_date);
        return true;
      })
      .sort((a, b) => a.purchased_date.localeCompare(b.purchased_date));
  });
  return merged;
}

async function loadRestockHistory(itemIds) {
  const localMap = loadLocalRestockHistory();
  restockHistoryByItemId = mergeHistoryMaps(localMap);
  if (!itemIds.length) return;

  try {
    const { data, error } = await supabaseClient
      .from('consumable_restock_history')
      .select('item_id, purchased_date')
      .in('item_id', itemIds)
      .order('purchased_date', { ascending: true });

    if (error) {
      // 履歴テーブル未作成でも既存機能は動かす（ローカル履歴のみで学習）
      console.warn('restock history load skipped:', error.message);
      return;
    }

    const remoteMap = {};
    (data || []).forEach((row) => {
      if (!remoteMap[row.item_id]) remoteMap[row.item_id] = [];
      remoteMap[row.item_id].push({ purchased_date: toISODateString(row.purchased_date) });
    });
    restockHistoryByItemId = mergeHistoryMaps(localMap, remoteMap);
  } catch (err) {
    console.warn('restock history load skipped:', err);
  }
}

async function recordRestockHistory(item) {
  if (!currentUser || !item) return;
  const date = toISODateString(item.purchased_date);
  if (!date) return;

  // ローカル保存（常に）
  const localMap = loadLocalRestockHistory();
  if (!localMap[item.id]) localMap[item.id] = [];
  localMap[item.id].push({ purchased_date: date, item_name: item.name, category: item.category });
  saveLocalRestockHistory(mergeHistoryMaps(localMap));

  // Supabaseにも保存（テーブルがあれば）
  try {
    const payload = {
      user_id: currentUser.id,
      item_id: item.id,
      item_name: item.name,
      category: item.category,
      purchased_date: date,
      usage_cycle_days: item.usage_cycle_days
    };
    const { error } = await supabaseClient.from('consumable_restock_history').insert([payload]);
    if (error) {
      console.warn('restock history insert skipped:', error.message);
    }
  } catch (err) {
    console.warn('restock history insert skipped:', err);
  }
}

function renderConsumableGroups(items) {
  if (!items.length) {
    consumablesContainer.innerHTML = '<p class="empty-text">登録された消耗品はまだありません。上のフォームから登録しましょう！</p>';
    return;
  }

  const grouped = new Map();
  items.forEach((item) => {
    const cat = item.category || 'その他';
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat).push(item);
  });

  const categories = [...CONSUMABLE_CATEGORIES.filter((c) => grouped.has(c)), ...[...grouped.keys()].filter((c) => !CONSUMABLE_CATEGORIES.includes(c))];
  consumablesContainer.innerHTML = categories.map((category) => {
    const groupItems = (grouped.get(category) || []).sort((a, b) => a.calc.remainingDays - b.calc.remainingDays);
    const cards = groupItems.map((item) => {
      const { calc, prediction } = item;
      const learnedLabel = prediction.historyCount > 0
        ? `学習データ: ${prediction.historyCount}回の買い替え履歴`
        : (prediction.reason.includes('同ジャンル') ? '学習データ: 同ジャンル/類似品目の傾向' : '学習データ: これから蓄積（初期目安を使用）');
      return `
        <article class="consumable-card status-${calc.status}">
          <div class="consumable-header">
            <div>
              <h4>${escapeHtml(item.name)}</h4>
              <p class="consumable-submeta">${escapeHtml(category)} / 基準の目安(手入力): ${prediction.baseCycleDays}日</p>
            </div>
            <span class="status-pill ${calc.status}">${calc.statusText}</span>
          </div>

          <div class="progress-track" aria-label="推定残量 ${calc.remainingPercent}%">
            <div class="progress-fill ${calc.status}" style="width: ${calc.remainingPercent}%"></div>
          </div>

          <div class="consumable-details">
            <span>推定残量目安: <strong>${calc.remainingPercent}%</strong>（AI予測サイクル: ${prediction.predictedCycleDays}日）</span>
            <span>購入日: ${formatDateJP(item.purchased_date)} ／ <strong>AI予測の次回買い替え目安: ${calc.nextDateStr}</strong></span>
            <span class="prediction-note">AI予測根拠: ${escapeHtml(prediction.reason)}（信頼度: ${escapeHtml(prediction.confidence)}）</span>
            <span class="prediction-note">${escapeHtml(learnedLabel)}</span>
          </div>

          <div class="consumable-actions">
            <button type="button" class="btn btn-primary btn-sm restock-btn" data-id="${item.id}">🛒 今日買い替えた（リセット）</button>
            <button type="button" class="btn btn-danger btn-sm delete-item-btn" data-id="${item.id}">削除</button>
          </div>
        </article>
      `;
    }).join('');

    return `
      <section class="category-group">
        <div class="category-group-header">
          <div class="category-group-title-wrap">
            <span class="category-group-icon">📦</span>
            <h4 class="category-group-title">${escapeHtml(category)}</h4>
          </div>
          <span class="category-count">${groupItems.length}件</span>
        </div>
        <div class="consumable-list">
          ${cards}
        </div>
      </section>
    `;
  }).join('');

  consumablesContainer.querySelectorAll('.restock-btn').forEach((btn) => {
    btn.addEventListener('click', () => restockConsumable(btn.dataset.id));
  });

  consumablesContainer.querySelectorAll('.delete-item-btn').forEach((btn) => {
    btn.addEventListener('click', () => deleteConsumable(btn.dataset.id));
  });
}

async function loadConsumables() {
  if (!currentUser) return;
  consumablesContainer.innerHTML = '<p class="loading-text">読み込み中...</p>';

  const { data, error } = await supabaseClient
    .from('consumables')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    consumablesContainer.innerHTML = `<p class="empty-text">データの取得に失敗しました: ${escapeHtml(error.message)}</p>`;
    return;
  }

  loadedConsumables = data || [];
  if (loadedConsumables.length === 0) {
    consumablesContainer.innerHTML = '<p class="empty-text">登録された消耗品はまだありません。上のフォームから登録しましょう！</p>';
    homeAlertSummary.classList.add('hidden');
    return;
  }

  await loadRestockHistory(loadedConsumables.map((item) => item.id));

  const enriched = loadedConsumables.map((item) => enrichConsumableItem(item));

  // ホーム画面への通知表示（AI予測ベース）
  const urgentItems = [...enriched]
    .filter((i) => i.calc.status === 'danger' || i.calc.status === 'warning')
    .sort((a, b) => a.calc.remainingDays - b.calc.remainingDays);
  if (urgentItems.length > 0) {
    const names = urgentItems.slice(0, 3).map((i) => i.name).join('、');
    homeAlertSummary.textContent = `⚠️ AI予測で買い替え時期が近い消耗品が ${urgentItems.length}件 あります（${names}）`;
    homeAlertSummary.classList.remove('hidden');
  } else {
    homeAlertSummary.classList.add('hidden');
  }

  renderConsumableGroups(enriched);
}

consumableForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;

  const name = document.getElementById('itemName').value.trim();
  const category = document.getElementById('itemCategory').value;
  const purchasedDate = purchasedDateInput.value; // 手入力のみ
  const usageCycleDays = parseInt(document.getElementById('usageCycleDays').value, 10); // 手入力のみ

  if (!name || !purchasedDate || !Number.isFinite(usageCycleDays) || usageCycleDays <= 0) {
    showToast('品名・購入日・使用目安日数を確認してください', true);
    return;
  }

  const { error } = await supabaseClient.from('consumables').insert([
    {
      user_id: currentUser.id,
      name,
      category,
      purchased_date: purchasedDate,
      usage_cycle_days: usageCycleDays
    }
  ]);

  if (error) {
    showToast(`登録に失敗しました: ${error.message}`, true);
    return;
  }

  consumableForm.reset();
  purchasedDateInput.value = getTodayISO();
  clearPhotoPreview();
  showToast('消耗品を登録しました！買い替え履歴がたまるとAI予測がより正確になります。');
  loadConsumables();
});

async function restockConsumable(itemId) {
  const item = loadedConsumables.find((c) => String(c.id) === String(itemId));
  if (!item) {
    showToast('対象の消耗品が見つかりませんでした', true);
    return;
  }

  // 今回の購入期間を履歴として記録してから、購入日を今日に更新
  await recordRestockHistory(item);

  const today = getTodayISO();
  const { error } = await supabaseClient
    .from('consumables')
    .update({ purchased_date: today })
    .eq('id', itemId);

  if (error) {
    showToast(`更新に失敗しました: ${error.message}`, true);
    return;
  }

  showToast('購入日を本日に更新しました！次回からAI予測に反映されます。');
  loadConsumables();
}

async function deleteConsumable(itemId) {
  if (!confirm('この消耗品をリストから削除しますか？')) return;

  const { error } = await supabaseClient
    .from('consumables')
    .delete()
    .eq('id', itemId);

  if (error) {
    showToast(`削除に失敗しました: ${error.message}`, true);
    return;
  }

  // ローカル履歴も掃除
  const localMap = loadLocalRestockHistory();
  if (localMap[itemId]) {
    delete localMap[itemId];
    saveLocalRestockHistory(localMap);
  }

  showToast('削除しました');
  loadConsumables();
}

refreshConsumablesBtn.addEventListener('click', loadConsumables);

// =========================================================
// 音声入力（品名）: Web Speech API
// =========================================================
function setupVoiceInput() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    voiceStatus.textContent = 'このブラウザは音声入力に未対応です（Chrome/Edge推奨）。品名は手入力できます。';
    voiceInputBtn.disabled = true;
    return;
  }

  speechRecognition = new SpeechRecognition();
  speechRecognition.lang = 'ja-JP';
  speechRecognition.interimResults = true;
  speechRecognition.continuous = false;

  speechRecognition.onstart = () => {
    isListening = true;
    voiceInputBtn.textContent = '⏹️ 音声入力を停止';
    voiceInputBtn.setAttribute('aria-pressed', 'true');
    voiceStatus.textContent = '聞き取り中... 品名を話してください（例: トイレットペーパー）';
  };

  speechRecognition.onresult = (event) => {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      transcript += event.results[i][0].transcript;
    }
    transcript = transcript.trim();
    if (transcript) {
      itemNameInput.value = transcript;
      const guessed = detectCategoryFromText(transcript);
      if (guessed) itemCategorySelect.value = guessed;
      voiceStatus.textContent = `音声入力結果: 「${transcript}」${guessed ? `（カテゴリ候補: ${guessed}）` : ''}`;
    }
  };

  speechRecognition.onerror = (event) => {
    console.warn('speech recognition error', event.error);
    const messages = {
      'not-allowed': 'マイクの利用が許可されませんでした。ブラウザの権限設定を確認してください。',
      'no-speech': '音声が検出されませんでした。もう一度お試しください。',
      'audio-capture': 'マイクが見つかりませんでした。',
      'network': '音声認識でネットワークエラーが発生しました。'
    };
    voiceStatus.textContent = messages[event.error] || '音声入力でエラーが発生しました。手入力をご利用ください。';
  };

  speechRecognition.onend = () => {
    isListening = false;
    voiceInputBtn.textContent = '🎤 音声入力';
    voiceInputBtn.setAttribute('aria-pressed', 'false');
  };

  voiceInputBtn.addEventListener('click', () => {
    if (!speechRecognition) return;
    if (isListening) {
      speechRecognition.stop();
      return;
    }
    try {
      speechRecognition.start();
    } catch (err) {
      console.warn(err);
      voiceStatus.textContent = '音声入力を開始できませんでした。もう一度お試しください。';
    }
  });
}

// =========================================================
// 写真入力（品名の補助）: 画像プレビュー + OCR(任意)
// =========================================================
function clearPhotoPreview() {
  itemPhotoInput.value = '';
  itemPhotoPreview.removeAttribute('src');
  photoPreviewArea.classList.add('hidden');
  photoStatusText.textContent = '写真を確認してください。「写真から読み取る」で品名候補を抽出します（必要に応じて手で修正してください）。';
}

function setupPhotoInput() {
  itemPhotoInput.addEventListener('change', () => {
    const file = itemPhotoInput.files && itemPhotoInput.files[0];
    if (!file) {
      clearPhotoPreview();
      return;
    }
    const url = URL.createObjectURL(file);
    itemPhotoPreview.src = url;
    photoPreviewArea.classList.remove('hidden');
    photoStatusText.textContent = '写真を読み込みました。「写真から読み取る」を押すと品名候補を抽出します（うまく読めない場合は手入力してください）。';

    // ファイル名から簡易推定（OCRの補助）
    const baseName = file.name.replace(/.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    if (baseName && !/^(img|image|photo|dsc|pxl|screenshot)/i.test(baseName)) {
      if (!itemNameInput.value.trim()) {
        itemNameInput.value = baseName;
      }
      const guessed = detectCategoryFromText(baseName);
      if (guessed) itemCategorySelect.value = guessed;
    }
  });

  clearPhotoBtn.addEventListener('click', clearPhotoPreview);
  analyzePhotoBtn.addEventListener('click', analyzePhotoForName);
}

async function ensureTesseractLoaded() {
  if (window.Tesseract) return window.Tesseract;
  await new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-tesseract="1"]');
    if (existing) {
      existing.addEventListener('load', resolve, { once: true });
      existing.addEventListener('error', reject, { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    script.async = true;
    script.dataset.tesseract = '1';
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return window.Tesseract;
}

function extractProductLikeName(ocrText) {
  const lines = (ocrText || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/[|_~]/g, ' ').replace(/\s+/g, ' ').trim())
    .filter((l) => l.length >= 2)
    .filter((l) => !/^[0-9:：.,/\\-]+$/.test(l));

  if (!lines.length) return '';

  // 商品名らしい行を優先（日本語/英数字を含み、長すぎない）
  const scored = lines.map((line) => {
    let score = 0;
    if (/[ぁ-んァ-ン一-龥]/.test(line)) score += 2;
    if (/[A-Za-z]/.test(line)) score += 1;
    if (/\d/.test(line)) score += 0.2;
    if (line.length >= 4 && line.length <= 24) score += 2;
    if (line.length > 30) score -= 2;
    if (/内容量|ml|g|円|税込|賞味|期限|電話|住所|https?/i.test(line)) score -= 3;
    return { line, score };
  }).sort((a, b) => b.score - a.score);

  const best = scored[0];
  if (!best || best.score < 1) return '';
  return best.line.slice(0, 40);
}

async function analyzePhotoForName() {
  const file = itemPhotoInput.files && itemPhotoInput.files[0];
  if (!file) {
    showToast('先に写真を選択してください', true);
    return;
  }

  analyzePhotoBtn.disabled = true;
  photoStatusText.textContent = '写真を解析中です...（初回はOCRライブラリの読み込みに時間がかかる場合があります）';

  try {
    const Tesseract = await ensureTesseractLoaded();
    const result = await Tesseract.recognize(file, 'jpn+eng', {
      logger: (m) => {
        if (m && m.status === 'recognizing text' && typeof m.progress === 'number') {
          const pct = Math.round(m.progress * 100);
          photoStatusText.textContent = `写真を解析中... ${pct}%`;
        }
      }
    });
    const text = result?.data?.text || '';
    const candidate = extractProductLikeName(text);
    if (candidate) {
      itemNameInput.value = candidate;
      const guessed = detectCategoryFromText(candidate + ' ' + text);
      if (guessed) itemCategorySelect.value = guessed;
      photoStatusText.textContent = `読み取り候補: 「${candidate}」。必要に応じて修正してください（購入日・目安日数は手入力）。`;
      showToast('写真から品名候補を入力しました。内容を確認してください。');
    } else {
      const guessed = detectCategoryFromText(text);
      if (guessed) itemCategorySelect.value = guessed;
      photoStatusText.textContent = '文字をうまく読み取れませんでした。品名は手入力してください（カテゴリ候補のみ反映される場合があります）。';
      showToast('写真から品名を特定できませんでした。手入力してください。', true);
    }
  } catch (err) {
    console.warn('photo analyze failed', err);
    photoStatusText.textContent = '写真解析に失敗しました（通信状況/OCR未対応の可能性）。品名は手入力してください。';
    showToast('写真解析に失敗しました。品名は手入力できます。', true);
  } finally {
    analyzePhotoBtn.disabled = false;
  }
}

// =========================================================
// 初期化処理
// =========================================================
async function initApp() {
  purchasedDateInput.value = getTodayISO();
  renderColumns('all');
  setupVoiceInput();
  setupPhotoInput();

  // 現在のセッションを取得
  const { data: { session } } = await supabaseClient.auth.getSession();
  updateUIForUser(session?.user ?? null);

  // 認証状態の変化を監視
  supabaseClient.auth.onAuthStateChange((_event, newSession) => {
    updateUIForUser(newSession?.user ?? null);
  });
}

initApp();
