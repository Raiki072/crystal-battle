// ===== セーブデータ全体の書き出し／取り込み（用意版・未公開） =====
// 保存デッキ・編集中デッキ・コレクション・コイン・戦績・ノワール学習データ・
// プレイヤー名・各種設定を、1つのJSONファイルにまとめて書き出す／取り込む。
// 開発版と配布用はオリジンが違うためlocalStorageを共有できない。その移行と、
// 機種変更・ブラウザデータ削除への備えが目的。
//
// 形式: {app:'crystal-battle', type:'save-backup', formatVersion:1,
//        exportedAt, appVersion, environment:'development'|'release',
//        data:{'cb-...': '<localStorageの生文字列>', ...}, summary:{...}}
// data は生文字列のまま持つので、配布用に無い概念（スピードバトル用デッキ等）も
// 消えずに保持され、開発版に戻せばそのまま使える。
//
// 取り込みの約束:
// - ファイルに在る項目だけを上書きする。無い項目は今のまま残す（消さない）。
// - 上書き前に、今の全項目を cb-save-import-backup へ自動退避する。
//   「取り込み前に戻す」で退避時点へ正確に戻せる（無かった項目は無い状態へ）。
// - 壊れたファイル・形式違い・巨大ファイルは拒否し、今のデータを変えない。
// - 書き込みに失敗したら取り込み前の状態へロールバックし、成功したふりをしない。
// - 破損退避キー（各キーの -backup / -backup2 / -backup3）は書き出しに含めない。
//   あれはこの端末での破損救済用で、移行先へ持ち込むと古い破損データを
//   復活させかねないため。取り込みでも既存の -backup 系は消さない。
// - cb-save-import-backup 自体も書き出しに含めない（入れ子防止）。

const SAVE_BACKUP_FORMAT_VERSION = 1;
const SAVE_BACKUP_MAX_BYTES = 2 * 1024 * 1024; // 2MB。実データは通常数十KB
const SAVE_BACKUP_STASH_KEY = 'cb-save-import-backup';

// 対象キー一覧（棚卸し結果）。label は要約・エラー表示用。
const SAVE_BACKUP_KEYS = [
  { key: 'cb-saved-decks-by-rule', label: '保存デッキ', kind: 'savedDecksByRule' },
  { key: 'cb-saved-decks', label: '保存デッキ（旧形式）', kind: 'legacyDecks' },
  { key: 'cb-deck-draft-by-rule', label: '編集中デッキ', kind: 'deckDrafts' },
  { key: 'cb-collection', label: 'コレクション', kind: 'collection' },
  { key: 'cb-coins', label: 'コイン', kind: 'coins' },
  { key: 'cb-record', label: '戦績', kind: 'record' },
  { key: 'cb-cpu-learning-v1', label: 'ノワール学習データ', kind: 'cpuLearning' },
  { key: 'cb-noir-deck-history-v1', label: 'ノワール直近10戦デッキ履歴', kind: 'noirDeckHistory' },
  { key: 'cb-player-name', label: 'プレイヤー名', kind: 'playerName' },
  { key: 'cb-cpu-level', label: 'CPUの強さ設定', kind: 'cpuLevel' },
  { key: 'cb-bgm-on', label: 'BGM設定', kind: 'onOff' },
  { key: 'cb-bgm-track', label: 'BGM曲設定', kind: 'bgmTrack' },
  { key: 'cb-deck-bgm-on', label: 'デッキ編集BGM設定', kind: 'onOff' },
  { key: 'cb-se-on', label: 'SE設定', kind: 'onOff' },
  { key: 'cb-stage25d', label: '2.5D表示設定', kind: 'onOff' },
  { key: 'cb-online-rule', label: 'オンラインのルール設定', kind: 'rulePref' },
  { key: 'cb-match-rule', label: 'ランダムマッチングのルール設定', kind: 'matchRulePref' },
  { key: 'cb-placement-required', label: '後衛絶対配置の設定', kind: 'onOff' },
];
const SAVE_BACKUP_KEY_SET = new Set(SAVE_BACKUP_KEYS.map((e) => e.key));

function saveBackupIsPlainObject(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}
function saveBackupIsIntArray(v, maxLen) {
  return Array.isArray(v) && v.length <= maxLen && v.every((n) => Number.isInteger(n) && n >= 0 && n <= 9999);
}
// 保存デッキ1件の構造チェック。デッキとして成立するか（枚数・重複・進化元）は
// ここでは見ない。削除済みカード入りや編集中の不完全な形も、そのまま保持するため。
function saveBackupValidDeckEntry(d) {
  return saveBackupIsPlainObject(d)
    && (d.name === undefined || (typeof d.name === 'string' && d.name.length <= 100))
    && saveBackupIsIntArray(d.front, 30)
    && saveBackupIsIntArray(d.back, 30)
    && saveBackupIsIntArray(d.magic, 30);
}
function saveBackupParseJson(raw) {
  try { return { ok: true, value: JSON.parse(raw) }; } catch (e) { return { ok: false }; }
}

// 1キー分の生文字列を検証する。{ok:true} か {ok:false,error}
function saveBackupValidateValue(entry, raw) {
  const bad = (why) => ({ ok: false, error: entry.label + '（' + entry.key + '）が壊れています：' + why });
  if (typeof raw !== 'string') return bad('文字列ではありません');
  if (raw.length > SAVE_BACKUP_MAX_BYTES) return bad('大きすぎます');
  switch (entry.kind) {
    case 'coins':
      return /^\d{1,12}$/.test(raw.trim()) ? { ok: true } : bad('コイン数が数字ではありません');
    case 'playerName':
      return raw.length <= 200 ? { ok: true } : bad('長すぎます');
    case 'cpuLevel':
      return ['weak', 'normal', 'strong', 'master'].includes(raw) ? { ok: true } : bad('知らない値です');
    case 'onOff':
      return raw === '0' || raw === '1' ? { ok: true } : bad('知らない値です');
    case 'bgmTrack':
      return /^\d{1,2}$/.test(raw) && +raw <= 20 ? { ok: true } : bad('知らない値です');
    case 'rulePref':
      return raw === 'current' || raw === 'new' ? { ok: true } : bad('知らない値です');
    case 'matchRulePref':
      return raw === 'current' || raw === 'new' || raw === 'any' ? { ok: true } : bad('知らない値です');
    default:
      break;
  }
  const parsed = saveBackupParseJson(raw);
  if (!parsed.ok) return bad('JSONとして読めません');
  const v = parsed.value;
  switch (entry.kind) {
    case 'savedDecksByRule': {
      if (!saveBackupIsPlainObject(v)) return bad('形式が違います');
      for (const rule of ['current', 'new']) {
        if (v[rule] === undefined) continue;
        if (!Array.isArray(v[rule]) || v[rule].length > 100 || !v[rule].every(saveBackupValidDeckEntry)) {
          return bad('保存デッキの形が違います');
        }
      }
      return { ok: true };
    }
    case 'legacyDecks':
      return Array.isArray(v) && v.length <= 100 && v.every(saveBackupValidDeckEntry)
        ? { ok: true } : bad('保存デッキの形が違います');
    case 'deckDrafts': {
      if (!saveBackupIsPlainObject(v)) return bad('形式が違います');
      for (const rule of Object.keys(v)) {
        const d = v[rule];
        if (d === null || d === undefined) continue;
        if (!saveBackupValidDeckEntry(d)) return bad('編集中デッキの形が違います');
      }
      return { ok: true };
    }
    case 'collection': {
      if (!saveBackupIsPlainObject(v)) return bad('形式が違います');
      const keys = Object.keys(v);
      if (keys.length > 1000) return bad('種類が多すぎます');
      for (const k of keys) {
        if (!/^\d{1,4}$/.test(k) || typeof v[k] !== 'number' || !isFinite(v[k]) || v[k] < 0 || v[k] > 100000) {
          return bad('所持数の形が違います');
        }
      }
      return { ok: true };
    }
    case 'record': {
      if (!saveBackupIsPlainObject(v)) return bad('形式が違います');
      if (typeof v.win !== 'number' || typeof v.lose !== 'number') return bad('勝敗数がありません');
      if (v.history !== undefined && !Array.isArray(v.history)) return bad('履歴の形が違います');
      return { ok: true };
    }
    case 'cpuLearning': {
      if (!saveBackupIsPlainObject(v)) return bad('形式が違います');
      for (const k of ['cards', 'deckCards', 'summons', 'magic', 'lastDecks', 'deckHistory']) {
        if (v[k] !== undefined && !saveBackupIsPlainObject(v[k])) return bad(k + ' の形が違います');
      }
      for (const k of ['battles', 'masterBattles', 'playerWins', 'playerLosses', 'actions']) {
        if (v[k] !== undefined && (typeof v[k] !== 'number' || !isFinite(v[k]) || v[k] < 0)) {
          return bad(k + ' の形が違います');
        }
      }
      return { ok: true };
    }
    case 'noirDeckHistory': {
      if (!Array.isArray(v) || v.length > 10) return bad('デッキ履歴の形が違います');
      for (const e of v) {
        if (!saveBackupIsPlainObject(e) || !saveBackupIsIntArray(e.cards, 30)) return bad('デッキ履歴の形が違います');
        if (e.at !== undefined && (typeof e.at !== 'number' || !isFinite(e.at))) return bad('デッキ履歴の形が違います');
        if (e.rule !== undefined && e.rule !== 'current' && e.rule !== 'new') return bad('デッキ履歴の形が違います');
      }
      return { ok: true };
    }
    default:
      return bad('知らない種類です');
  }
}

// data（{key:生文字列}）から要約を作る。検証済み前提だが、読めないものは null 扱い。
function saveBackupSummary(data) {
  const get = (key) => (data && typeof data[key] === 'string' ? data[key] : null);
  const getJson = (key) => {
    const raw = get(key);
    if (raw === null) return null;
    const p = saveBackupParseJson(raw);
    return p.ok ? p.value : null;
  };
  const decks = getJson('cb-saved-decks-by-rule');
  const legacy = getJson('cb-saved-decks');
  const drafts = getJson('cb-deck-draft-by-rule');
  const collection = getJson('cb-collection');
  const record = getJson('cb-record');
  const learning = getJson('cb-cpu-learning-v1');
  const noirHistory = getJson('cb-noir-deck-history-v1');
  const coinsRaw = get('cb-coins');
  const nameRaw = get('cb-player-name');
  let collectionKinds = null;
  let collectionTotal = null;
  if (saveBackupIsPlainObject(collection)) {
    const entries = Object.entries(collection).filter(([, n]) => typeof n === 'number' && n > 0);
    collectionKinds = entries.length;
    collectionTotal = entries.reduce((s, [, n]) => s + Math.floor(n), 0);
  }
  return {
    savedDecksCurrent: decks && Array.isArray(decks.current) ? decks.current.length : null,
    savedDecksNew: decks && Array.isArray(decks.new) ? decks.new.length : null,
    legacyDecks: Array.isArray(legacy) ? legacy.length : null,
    draftCurrent: !!(drafts && saveBackupIsPlainObject(drafts.current)),
    draftNew: !!(drafts && saveBackupIsPlainObject(drafts.new)),
    collectionKinds,
    collectionTotal,
    coins: coinsRaw !== null && /^\d+$/.test(coinsRaw.trim()) ? parseInt(coinsRaw, 10) : null,
    record: record && typeof record.win === 'number'
      ? { win: Math.floor(record.win), lose: Math.floor(record.lose || 0) } : null,
    learningBattles: learning && typeof learning.battles === 'number' ? Math.floor(learning.battles) : null,
    noirHistoryCount: Array.isArray(noirHistory) ? noirHistory.length : null,
    learningMasterBattles: learning && typeof learning.masterBattles === 'number'
      ? Math.floor(learning.masterBattles) : null,
    playerName: nameRaw !== null ? nameRaw.trim() : null,
    presentKeys: SAVE_BACKUP_KEYS.filter((e) => get(e.key) !== null).map((e) => e.key),
    absentLabels: SAVE_BACKUP_KEYS.filter((e) => get(e.key) === null).map((e) => e.label),
  };
}

// storage から対象キーを集める。在るものだけ data に入れる。
function saveBackupCollect(storage) {
  const data = {};
  for (const entry of SAVE_BACKUP_KEYS) {
    let raw = null;
    try { raw = storage.getItem(entry.key); } catch (e) { raw = null; }
    if (raw !== null && raw !== undefined) data[entry.key] = String(raw);
  }
  return data;
}

function saveBackupBuild(storage, opts) {
  const o = opts || {};
  const data = saveBackupCollect(storage);
  return {
    app: 'crystal-battle',
    type: 'save-backup',
    formatVersion: SAVE_BACKUP_FORMAT_VERSION,
    exportedAt: (o.now ? new Date(o.now) : new Date()).toISOString(),
    appVersion: o.appVersion || '',
    environment: o.environment || 'unknown',
    data,
    summary: saveBackupSummary(data),
  };
}

// ファイル本文を検証する。今のデータには一切触らない。
// 成功: {ok:true, obj, summary, warnings:[...]} / 失敗: {ok:false, error}
function saveBackupParse(text) {
  if (typeof text !== 'string' || !text.trim()) return { ok: false, error: 'ファイルが空です' };
  // 文字数でざっくり上限判定（UTF-8バイト数はこれ以上になるため安全側）
  if (text.length > SAVE_BACKUP_MAX_BYTES) {
    return { ok: false, error: 'ファイルが大きすぎます（' + Math.round(SAVE_BACKUP_MAX_BYTES / 1024 / 1024) + 'MBまで）' };
  }
  const parsed = saveBackupParseJson(text);
  if (!parsed.ok) return { ok: false, error: 'JSONとして読めません。セーブデータの書き出しファイルか確認してね' };
  const obj = parsed.value;
  if (!saveBackupIsPlainObject(obj)) return { ok: false, error: '形式が違います' };
  if (obj.app !== 'crystal-battle' || obj.type !== 'save-backup') {
    return { ok: false, error: 'クリスタルバトルのセーブデータ書き出しファイルではありません（デッキ単体のファイルはデッキ編集画面から取り込んでね）' };
  }
  if (obj.formatVersion !== SAVE_BACKUP_FORMAT_VERSION) {
    return { ok: false, error: '形式バージョン ' + String(obj.formatVersion) + ' には対応していません（対応は ' + SAVE_BACKUP_FORMAT_VERSION + '）' };
  }
  if (!saveBackupIsPlainObject(obj.data)) return { ok: false, error: '中身（data）がありません' };
  const warnings = [];
  const data = {};
  for (const key of Object.keys(obj.data)) {
    if (!SAVE_BACKUP_KEY_SET.has(key)) {
      warnings.push('知らない項目「' + key + '」は取り込まずに飛ばします');
      continue;
    }
    data[key] = obj.data[key];
  }
  if (!Object.keys(data).length) return { ok: false, error: '取り込める項目が1つもありません' };
  for (const entry of SAVE_BACKUP_KEYS) {
    if (!(entry.key in data)) continue;
    const check = saveBackupValidateValue(entry, data[entry.key]);
    if (!check.ok) return { ok: false, error: check.error };
  }
  const clean = {
    app: obj.app,
    type: obj.type,
    formatVersion: obj.formatVersion,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : '',
    appVersion: typeof obj.appVersion === 'string' ? obj.appVersion : '',
    environment: typeof obj.environment === 'string' ? obj.environment : 'unknown',
    data,
  };
  return { ok: true, obj: clean, summary: saveBackupSummary(data), warnings };
}

// 現在の全対象キーの正確なスナップショット（在る／無いも含む）。
function saveBackupSnapshot(storage) {
  const present = {};
  const absent = [];
  for (const entry of SAVE_BACKUP_KEYS) {
    let raw = null;
    try { raw = storage.getItem(entry.key); } catch (e) { raw = null; }
    if (raw === null || raw === undefined) absent.push(entry.key);
    else present[entry.key] = String(raw);
  }
  return { present, absent };
}

// スナップショットへ正確に戻す（在ったものは書き戻し、無かったものは消す）。
function saveBackupRestoreSnapshot(storage, snapshot) {
  let ok = true;
  for (const key of snapshot.absent) {
    try { storage.removeItem(key); if (storage.getItem(key) !== null) ok = false; } catch (e) { ok = false; }
  }
  for (const key of Object.keys(snapshot.present)) {
    try {
      storage.setItem(key, snapshot.present[key]);
      if (storage.getItem(key) !== snapshot.present[key]) ok = false;
    } catch (e) { ok = false; }
  }
  return ok;
}

// 取り込み本体。検証済み obj を受け取る。
// 1) 今の状態を退避キーへ保存（失敗したら何も変えずに中止）
// 2) ファイルに在る項目だけ上書きし、1件ごとに読み戻して確認
// 3) 失敗したら取り込み前へロールバック
function saveBackupApply(storage, obj, opts) {
  const o = opts || {};
  const before = saveBackupSnapshot(storage);
  const stash = {
    app: 'crystal-battle',
    type: 'save-backup-stash',
    formatVersion: SAVE_BACKUP_FORMAT_VERSION,
    stashedAt: (o.now ? new Date(o.now) : new Date()).toISOString(),
    reason: 'import',
    fromExportedAt: obj.exportedAt || '',
    present: before.present,
    absent: before.absent,
  };
  let stashRaw;
  try { stashRaw = JSON.stringify(stash); } catch (e) { return { ok: false, error: '取り込み前の退避を作れませんでした' }; }
  try {
    storage.setItem(SAVE_BACKUP_STASH_KEY, stashRaw);
    if (storage.getItem(SAVE_BACKUP_STASH_KEY) !== stashRaw) throw new Error('verify');
  } catch (e) {
    return { ok: false, error: '取り込み前のデータを退避できませんでした（保存容量やプライベートモードを確認してね）。今のデータは変更していません' };
  }
  for (const entry of SAVE_BACKUP_KEYS) {
    if (!(entry.key in obj.data)) continue;
    try {
      storage.setItem(entry.key, obj.data[entry.key]);
      if (storage.getItem(entry.key) !== obj.data[entry.key]) throw new Error('verify');
    } catch (e) {
      const rolledBack = saveBackupRestoreSnapshot(storage, before);
      return {
        ok: false,
        rolledBack,
        error: entry.label + 'の書き込みに失敗しました。'
          + (rolledBack
            ? '取り込み前の状態に戻しました'
            : '取り込み前への復旧も一部失敗しました。「取り込み前に戻す」を試してね'),
      };
    }
  }
  return { ok: true, stashedAt: stash.stashedAt };
}

function saveBackupStashInfo(storage) {
  let raw = null;
  try { raw = storage.getItem(SAVE_BACKUP_STASH_KEY); } catch (e) { raw = null; }
  if (!raw) return null;
  const parsed = saveBackupParseJson(raw);
  if (!parsed.ok || !saveBackupIsPlainObject(parsed.value)) return { broken: true };
  const v = parsed.value;
  if (v.app !== 'crystal-battle' || v.type !== 'save-backup-stash' || !saveBackupIsPlainObject(v.present)) {
    return { broken: true };
  }
  return { broken: false, stashedAt: typeof v.stashedAt === 'string' ? v.stashedAt : '', stash: v };
}

// 「取り込み前に戻す」。退避時点へ正確に戻す。失敗時は戻す前の状態へロールバック。
function saveBackupRestoreStash(storage) {
  const info = saveBackupStashInfo(storage);
  if (!info) return { ok: false, error: '戻せる退避データがありません' };
  if (info.broken) return { ok: false, error: '退避データが壊れているため戻せません。今のデータは変更していません' };
  const stash = info.stash;
  const present = {};
  for (const key of Object.keys(stash.present)) {
    if (!SAVE_BACKUP_KEY_SET.has(key) || typeof stash.present[key] !== 'string') {
      return { ok: false, error: '退避データの形式が違うため戻せません。今のデータは変更していません' };
    }
    present[key] = stash.present[key];
  }
  const absent = SAVE_BACKUP_KEYS.map((e) => e.key).filter((k) => !(k in present));
  const before = saveBackupSnapshot(storage);
  if (!saveBackupRestoreSnapshot(storage, { present, absent })) {
    const rolledBack = saveBackupRestoreSnapshot(storage, before);
    return {
      ok: false,
      rolledBack,
      error: '戻す途中で書き込みに失敗しました。'
        + (rolledBack ? '戻す前の状態に復旧しました' : '復旧も一部失敗しました。もう一度「取り込み前に戻す」を試してね'),
    };
  }
  return { ok: true, stashedAt: info.stashedAt };
}

// ===== ここから画面（ブラウザのみ） =====
function saveBackupEnvironment() {
  // スピードバトル開始ボタンが在るのが開発版、無いのが配布用。
  // 同じコードを両環境に載せても、文言と環境表示が破綻しないための判定。
  return document.getElementById('startBtnNew') ? 'development' : 'release';
}
function saveBackupEnvLabel(env) {
  return env === 'development' ? '開発版' : env === 'release' ? '配布用' : '不明な環境';
}
function saveBackupDateLabel(iso) {
  if (!iso) return '日時不明';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const z = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '/' + z(d.getMonth() + 1) + '/' + z(d.getDate())
    + ' ' + z(d.getHours()) + ':' + z(d.getMinutes());
}
// 要約を画面用テキストにする。配布用では「スピードバトル」と言わず、
// もう一方のルール用データも消えずに保持されることだけを伝える。
function saveBackupSummaryLines(summary, obj, isDev) {
  const lines = [];
  lines.push('書き出し元：' + saveBackupEnvLabel(obj.environment)
    + (obj.appVersion ? ' ' + obj.appVersion : '')
    + '／' + saveBackupDateLabel(obj.exportedAt));
  const deckParts = [];
  if (summary.savedDecksCurrent !== null) {
    deckParts.push(isDev ? 'オリジナル用 ' + summary.savedDecksCurrent + '件' : summary.savedDecksCurrent + '件');
  }
  if (summary.savedDecksNew) {
    deckParts.push(isDev
      ? 'スピードバトル用 ' + summary.savedDecksNew + '件'
      : 'もう一方のルール用 ' + summary.savedDecksNew + '件（この版では表示されないけど、データは消えずに保持されるよ）');
  }
  if (summary.legacyDecks) deckParts.push('旧形式 ' + summary.legacyDecks + '件');
  lines.push('保存デッキ：' + (deckParts.length ? deckParts.join('／') : 'なし'));
  const draftParts = [];
  if (summary.draftCurrent) draftParts.push(isDev ? 'オリジナル用' : 'あり');
  if (summary.draftNew) draftParts.push(isDev ? 'スピードバトル用' : 'もう一方のルール用（保持のみ）');
  lines.push('編集中デッキ：' + (draftParts.length ? draftParts.join('／') : 'なし'));
  lines.push('コレクション：' + (summary.collectionKinds === null
    ? 'なし' : summary.collectionKinds + '種（合計' + summary.collectionTotal + '枚）'));
  lines.push('コイン：' + (summary.coins === null ? 'なし' : summary.coins + 'コイン'));
  lines.push('戦績：' + (summary.record === null
    ? 'なし' : summary.record.win + '勝 ' + summary.record.lose + '敗'));
  lines.push('ノワール学習：' + (summary.learningBattles === null
    ? 'なし'
    : summary.learningBattles + '戦分'
      + (summary.learningMasterBattles !== null ? '（うち最強戦 ' + summary.learningMasterBattles + '戦）' : '')));
  lines.push('ノワール直近10戦デッキ履歴：' + (summary.noirHistoryCount === null || summary.noirHistoryCount === undefined
    ? 'なし' : summary.noirHistoryCount + '戦分'));
  lines.push('プレイヤー名：' + (summary.playerName === null
    ? 'なし' : summary.playerName === '' ? '（空欄＝「プレイヤー」）' : '「' + summary.playerName + '」'));
  if (summary.absentLabels.length) {
    lines.push('ファイルに無い項目（今のまま残るよ）：' + summary.absentLabels.join('、'));
  }
  return lines;
}

// 取り込み／復旧後に、メモリ内の状態を保存内容へ合わせ直す。
// これをしないと古いキャッシュ（特にノワール学習）が次の保存で上書きしてしまう。
function saveBackupRefreshInMemory() {
  try { cpuLearnCache = null; } catch (e) { /* 未定義環境では無視 */ }
  try {
    playerName = sanitizePlayerName(localStorage.getItem('cb-player-name') || '') || PLAYER_NAME_DEFAULT;
    const inp = document.getElementById('playerNameInput');
    if (inp && inp.dataset) inp.dataset.dirty = '';
  } catch (e) { /* noop */ }
  try {
    const lv = localStorage.getItem('cb-cpu-level');
    cpuLevel = ['weak', 'normal', 'strong', 'master'].includes(lv) ? lv : 'normal';
    const sel = document.getElementById('cpuLevel');
    if (sel) sel.value = cpuLevel;
  } catch (e) { /* noop */ }
  try {
    bgmOn = localStorage.getItem('cb-bgm-on') !== '0';
    deckBgmOn = localStorage.getItem('cb-deck-bgm-on') !== '0';
    const track = parseInt(localStorage.getItem('cb-bgm-track'), 10);
    if (track >= 0 && typeof BGM_TRACKS !== 'undefined' && track < BGM_TRACKS.length) bgmTrack = track;
    if (typeof bgmLabel === 'function') bgmLabel();
  } catch (e) { /* noop */ }
  try {
    seOn = localStorage.getItem('cb-se-on') !== '0';
    if (typeof seLabel === 'function') seLabel();
  } catch (e) { /* noop */ }
  try {
    stage25dOn = localStorage.getItem('cb-stage25d') !== '0';
    if (typeof stage25dApply === 'function') stage25dApply();
  } catch (e) { /* noop */ }
  try {
    const or = document.getElementById('onlineRule');
    const ov = localStorage.getItem('cb-online-rule');
    if (or && (ov === 'current' || ov === 'new')) or.value = ov;
    const mr = document.getElementById('matchRule');
    const mv = localStorage.getItem('cb-match-rule');
    if (mr && (mv === 'current' || mv === 'new' || mv === 'any')) mr.value = mv;
    if (mv === 'current' || mv === 'new' || mv === 'any') matchRulePref = mv;
  } catch (e) { /* noop */ }
  try {
    placementRequired = localStorage.getItem('cb-placement-required') !== '0';
    battlePlacementRequired = placementRequired;
    if (typeof renderPlacementToggle === 'function') renderPlacementToggle();
  } catch (e) { /* noop */ }
  try {
    deckEditComps.current = null;
    deckEditComps.new = null;
    deckComp = null;
    deckCompFromDraft = false;
  } catch (e) { /* noop */ }
  try { if (typeof renderMenuInfo === 'function') renderMenuInfo(); } catch (e) { /* noop */ }
  try {
    const pa = document.getElementById('packArea');
    if (pa && typeof ownedHtml === 'function') pa.innerHTML = ownedHtml();
  } catch (e) { /* noop */ }
  try { if (typeof applyPlayerName === 'function') applyPlayerName(); } catch (e) { /* noop */ }
}

function saveBackupInitUi() {
  const exportBtn = document.getElementById('saveExportBtn');
  const importBtn = document.getElementById('saveImportBtn');
  const fileInput = document.getElementById('saveImportFile');
  const statusEl = document.getElementById('saveBackupStatus');
  const confirmEl = document.getElementById('saveImportConfirm');
  const confirmTextEl = document.getElementById('saveImportConfirmText');
  const confirmYesBtn = document.getElementById('saveImportYesBtn');
  const confirmNoBtn = document.getElementById('saveImportNoBtn');
  const restoreBtn = document.getElementById('saveRestoreBtn');
  const copyBtn = document.getElementById('saveCopyBtn');
  const copyArea = document.getElementById('saveCopyArea');
  const copyText = document.getElementById('saveCopyText');
  if (!exportBtn || !importBtn || !fileInput || !statusEl) return;

  let pendingImport = null;

  const setStatus = (msg) => { statusEl.textContent = msg; statusEl.classList.remove('hidden'); };
  const refreshRestoreBtn = () => {
    if (!restoreBtn) return;
    const info = saveBackupStashInfo(localStorage);
    if (info && !info.broken) {
      restoreBtn.textContent = '↩ 取り込み前に戻す（' + saveBackupDateLabel(info.stashedAt) + ' 時点）';
      restoreBtn.classList.remove('hidden');
    } else {
      restoreBtn.classList.add('hidden');
    }
  };
  const buildExport = () => saveBackupBuild(localStorage, {
    appVersion: typeof APP_VERSION !== 'undefined' ? APP_VERSION : '',
    environment: saveBackupEnvironment(),
  });

  exportBtn.onclick = () => {
    const obj = buildExport();
    const text = JSON.stringify(obj, null, 2);
    const stamp = typeof deckFileStamp === 'function' ? deckFileStamp() : '';
    const filename = 'crystal-battle-save-' + (stamp || 'backup') + '.json';
    try {
      const blob = new Blob([text], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatus('📤 セーブデータ全体を「' + filename + '」に書き出したよ。機種変更やブラウザデータ削除の前に、このファイルを取っておいてね。');
    } catch (e) {
      setStatus('書き出しに失敗しました。下の「コピー用テキスト」からコピーして保存してね。');
      if (copyArea && copyText) {
        copyText.value = text;
        copyArea.classList.remove('hidden');
      }
    }
  };

  if (copyBtn && copyArea && copyText) {
    copyBtn.onclick = () => {
      if (!copyArea.classList.contains('hidden')) {
        copyArea.classList.add('hidden');
        return;
      }
      copyText.value = JSON.stringify(buildExport(), null, 2);
      copyArea.classList.remove('hidden');
      copyText.focus();
      copyText.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(copyText.value)
          .then(() => setStatus('📋 コピー用テキストをクリップボードにコピーしたよ。メモ等に貼って保存してね。'))
          .catch(() => setStatus('📋 下のテキストを長押しで全選択してコピーしてね。'));
      } else {
        setStatus('📋 下のテキストを長押しで全選択してコピーしてね。');
      }
    };
  }

  importBtn.onclick = () => { fileInput.value = ''; fileInput.click(); };
  fileInput.onchange = () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    if (file.size > SAVE_BACKUP_MAX_BYTES) {
      pendingImport = null;
      if (confirmEl) confirmEl.classList.add('hidden');
      setStatus('⚠️ ファイルが大きすぎます（' + Math.round(SAVE_BACKUP_MAX_BYTES / 1024 / 1024) + 'MBまで）。今のデータは変更していません。');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setStatus('⚠️ ファイルを読めませんでした。今のデータは変更していません。');
    reader.onload = () => {
      const result = saveBackupParse(String(reader.result || ''));
      if (!result.ok) {
        pendingImport = null;
        if (confirmEl) confirmEl.classList.add('hidden');
        setStatus('⚠️ ' + result.error + '。今のデータは変更していません。');
        return;
      }
      pendingImport = result.obj;
      const isDev = saveBackupEnvironment() === 'development';
      const lines = saveBackupSummaryLines(result.summary, result.obj, isDev);
      if (result.warnings.length) lines.push('注意：' + result.warnings.join('／'));
      lines.push('この内容で今のセーブデータを上書きする？（取り込む前のデータは自動で退避して、あとから戻せるよ）');
      if (confirmTextEl) confirmTextEl.textContent = lines.join('\n');
      if (confirmEl) confirmEl.classList.remove('hidden');
      setStatus('📥 ファイルの中身を確認してね。まだ上書きしていないよ。');
      if (confirmEl && confirmEl.scrollIntoView) confirmEl.scrollIntoView({ block: 'nearest' });
    };
    reader.readAsText(file);
  };

  if (confirmNoBtn) {
    confirmNoBtn.onclick = () => {
      pendingImport = null;
      if (confirmEl) confirmEl.classList.add('hidden');
      setStatus('取り込みをやめたよ。今のデータは変更していません。');
    };
  }
  if (confirmYesBtn) {
    confirmYesBtn.onclick = () => {
      if (!pendingImport) return;
      const result = saveBackupApply(localStorage, pendingImport);
      pendingImport = null;
      if (confirmEl) confirmEl.classList.add('hidden');
      if (!result.ok) {
        setStatus('⚠️ ' + result.error);
        refreshRestoreBtn();
        return;
      }
      saveBackupRefreshInMemory();
      refreshRestoreBtn();
      setStatus('✅ セーブデータを取り込んだよ。保存デッキ・コレクション・戦績・ノワールの学習も反映済み。間違えたら「取り込み前に戻す」で戻せるよ。');
    };
  }
  if (restoreBtn) {
    restoreBtn.onclick = () => {
      const result = saveBackupRestoreStash(localStorage);
      if (!result.ok) {
        setStatus('⚠️ ' + result.error);
        return;
      }
      saveBackupRefreshInMemory();
      refreshRestoreBtn();
      setStatus('↩ 取り込み前（' + saveBackupDateLabel(result.stashedAt) + ' 時点）のセーブデータに戻したよ。');
    };
  }
  refreshRestoreBtn();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', saveBackupInitUi);
  } else {
    saveBackupInitUi();
  }
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SAVE_BACKUP_KEYS,
    SAVE_BACKUP_MAX_BYTES,
    SAVE_BACKUP_STASH_KEY,
    saveBackupBuild,
    saveBackupCollect,
    saveBackupParse,
    saveBackupSummary,
    saveBackupApply,
    saveBackupRestoreStash,
    saveBackupStashInfo,
    saveBackupSnapshot,
    saveBackupValidateValue,
    saveBackupSummaryLines,
  };
}
