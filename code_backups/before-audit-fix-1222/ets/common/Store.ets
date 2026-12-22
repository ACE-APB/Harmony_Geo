// 本地持久化：收藏、最近浏览、主题、设置、账号。使用 HarmonyOS Preferences。
import { preferences } from '@kit.ArkData';
import { common } from '@kit.AbilityKit';
import { BusinessError } from '@kit.BasicServicesKit';

const STORE_NAME: string = 'geo_helper_prefs';
const KEY_FAVORITES: string = 'favorites';
const KEY_RECENT: string = 'recent';
const KEY_THEME: string = 'theme';
const KEY_SHOW_RECENT: string = 'show_recent';
const KEY_SUGGESTIONS: string = 'suggestions';
const KEY_USERNAME: string = 'username';
const KEY_ACCOUNTS: string = 'accounts';
const KEY_FONT_SCALE: string = 'font_scale';

export type ThemeMode = 'light' | 'dark' | 'beige' | 'harmony';

export interface UserPreferences {
  studyReminder: boolean;
  autoSaveHistory: boolean;
  communityDigest: boolean;
}

export interface Account {
  username: string;
  passwordHash: string;
  createdAt: number;
  nickname: string;
  avatar: string;
  contact: string;
  preferences: UserPreferences;
  updatedAt: number;
}

export interface AuthResult {
  ok: boolean;
  message: string;
}

let prefStore: preferences.Preferences | null = null;

async function getStore(context: common.Context): Promise<preferences.Preferences> {
  if (prefStore === null) {
    prefStore = await preferences.getPreferences(context, STORE_NAME);
  }
  return prefStore;
}

async function readString(context: common.Context, key: string, fallback: string): Promise<string> {
  try {
    const store = await getStore(context);
    const val = await store.get(key, fallback);
    return val as string;
  } catch (err) {
    const e = err as BusinessError;
    console.error(`[Store] read ${key} failed: ${e.code} ${e.message}`);
    return fallback;
  }
}

async function writeString(context: common.Context, key: string, value: string): Promise<void> {
  try {
    const store = await getStore(context);
    await store.put(key, value);
    await store.flush();
  } catch (err) {
    const e = err as BusinessError;
    console.error(`[Store] write ${key} failed: ${e.code} ${e.message}`);
  }
}

// 收藏：topicId 列表
export async function loadFavorites(context: common.Context): Promise<string[]> {
  const raw = await readString(context, KEY_FAVORITES, '[]');
  try {
    const arr: string[] = JSON.parse(raw) as string[];
    return Array.isArray(arr) ? arr : [];
  } catch (err) {
    return [];
  }
}

export async function saveFavorites(context: common.Context, ids: string[]): Promise<void> {
  await writeString(context, KEY_FAVORITES, JSON.stringify(ids));
}

export async function addFavorite(context: common.Context, id: string): Promise<string[]> {
  const ids = await loadFavorites(context);
  if (ids.indexOf(id) < 0) {
    ids.unshift(id);
    await saveFavorites(context, ids);
  }
  return ids;
}

export async function removeFavorite(context: common.Context, id: string): Promise<string[]> {
  const ids = await loadFavorites(context);
  const next = ids.filter((x: string) => x !== id);
  await saveFavorites(context, next);
  return next;
}

// 最近浏览（最多 8 条）
export async function loadRecent(context: common.Context): Promise<string[]> {
  const raw = await readString(context, KEY_RECENT, '[]');
  try {
    const arr: string[] = JSON.parse(raw) as string[];
    return Array.isArray(arr) ? arr.slice(0, 8) : [];
  } catch (err) {
    return [];
  }
}

export async function addRecent(context: common.Context, id: string): Promise<string[]> {
  const prev = await loadRecent(context);
  const next = [id, ...prev.filter((x: string) => x !== id)].slice(0, 8);
  await writeString(context, KEY_RECENT, JSON.stringify(next));
  return next;
}

export async function clearRecent(context: common.Context): Promise<void> {
  await writeString(context, KEY_RECENT, '[]');
}

// 主题
export async function loadTheme(context: common.Context): Promise<ThemeMode> {
  const v = await readString(context, KEY_THEME, 'light');
  // 兼容旧版本：已移除的风格值统一回退为浅色，避免残留旧样式
  if (v === 'google') {
    return 'light';
  }
  if (v === 'dark' || v === 'beige' || v === 'light' || v === 'harmony') {
    return v as ThemeMode;
  }
  return 'light';
}

export async function saveTheme(context: common.Context, mode: ThemeMode): Promise<void> {
  await writeString(context, KEY_THEME, mode);
}

// 是否显示最近浏览
export async function loadShowRecent(context: common.Context): Promise<boolean> {
  const v = await readString(context, KEY_SHOW_RECENT, '1');
  return v !== '0';
}

export async function saveShowRecent(context: common.Context, show: boolean): Promise<void> {
  await writeString(context, KEY_SHOW_RECENT, show ? '1' : '0');
}

// 正文字号：0 小 / 1 标准 / 2 大
export async function loadFontScale(context: common.Context): Promise<number> {
  const v = await readString(context, KEY_FONT_SCALE, '1');
  const n = Number(v);
  if (n === 0 || n === 1 || n === 2) {
    return n;
  }
  return 1;
}

export async function saveFontScale(context: common.Context, scale: number): Promise<void> {
  await writeString(context, KEY_FONT_SCALE, `${scale}`);
}

export interface Suggestion {
  id: string;
  title: string;
  content: string;
  imageUri: string;
  createdAt: number;
}

export async function loadSuggestions(context: common.Context): Promise<Suggestion[]> {
  const raw = await readString(context, KEY_SUGGESTIONS, '[]');
  try {
    const arr: Suggestion[] = JSON.parse(raw) as Suggestion[];
    return Array.isArray(arr) ? arr : [];
  } catch (err) {
    return [];
  }
}

export async function addSuggestion(context: common.Context, title: string, content: string, imageUri: string): Promise<void> {
  const list = await loadSuggestions(context);
  const item: Suggestion = {
    id: `sg_${Date.now()}_${Math.floor(Math.random() * 1000000)}`,
    title: title,
    content: content,
    imageUri: imageUri,
    createdAt: Date.now()
  };
  list.unshift(item);
  await writeString(context, KEY_SUGGESTIONS, JSON.stringify(list.slice(0, 50)));
}

export async function removeSuggestion(context: common.Context, id: string): Promise<Suggestion[]> {
  const list = await loadSuggestions(context);
  const next = list.filter((s: Suggestion) => s.id !== id);
  await writeString(context, KEY_SUGGESTIONS, JSON.stringify(next));
  return next;
}

export async function clearSuggestions(context: common.Context): Promise<void> {
  await writeString(context, KEY_SUGGESTIONS, '[]');
}

// 清空全部收藏
export async function clearFavorites(context: common.Context): Promise<string[]> {
  await writeString(context, KEY_FAVORITES, '[]');
  return [];
}

// ---------- 本地账号 ----------
// 本机离线账号体系：密码以加盐哈希形式保存，不保存明文。
function hashPassword(raw: string): string {
  const text = `geo::${raw}::v1`;
  let h: number = 5381;
  for (let i = 0; i < text.length; i++) {
    h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  }
  let h2: number = 52711;
  for (let i = text.length - 1; i >= 0; i--) {
    h2 = ((h2 * 31) ^ text.charCodeAt(i)) >>> 0;
  }
  return `${h.toString(16)}${h2.toString(16)}`;
}

function defaultPreferences(): UserPreferences {
  const p: UserPreferences = {
    studyReminder: true,
    autoSaveHistory: true,
    communityDigest: false
  };
  return p;
}

// 兼容旧版本账号：缺失的资料字段补全默认值，避免升级后读取失败
function normalizeAccount(item: Account): Account {
  const p: UserPreferences = defaultPreferences();
  const rawPref: UserPreferences = item.preferences;
  if (rawPref !== undefined && rawPref !== null) {
    p.studyReminder = typeof rawPref.studyReminder === 'boolean' ? rawPref.studyReminder : true;
    p.autoSaveHistory = typeof rawPref.autoSaveHistory === 'boolean' ? rawPref.autoSaveHistory : true;
    p.communityDigest = typeof rawPref.communityDigest === 'boolean' ? rawPref.communityDigest : false;
  }
  const acc: Account = {
    username: item.username,
    passwordHash: item.passwordHash,
    createdAt: typeof item.createdAt === 'number' ? item.createdAt : 0,
    nickname: typeof item.nickname === 'string' && item.nickname.length > 0 ? item.nickname : item.username,
    avatar: typeof item.avatar === 'string' ? item.avatar : '',
    contact: typeof item.contact === 'string' ? item.contact : '',
    preferences: p,
    updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : 0
  };
  return acc;
}

export async function loadAccounts(context: common.Context): Promise<Account[]> {
  const raw = await readString(context, KEY_ACCOUNTS, '[]');
  try {
    const arr: Account[] = JSON.parse(raw) as Account[];
    if (!Array.isArray(arr)) {
      return [];
    }
    const result: Account[] = [];
    for (const item of arr) {
      if (item !== null && item !== undefined &&
        typeof item.username === 'string' && typeof item.passwordHash === 'string') {
        result.push(normalizeAccount(item));
      }
    }
    return result;
  } catch (err) {
    return [];
  }
}

async function saveAccounts(context: common.Context, list: Account[]): Promise<void> {
  await writeString(context, KEY_ACCOUNTS, JSON.stringify(list));
}

function findAccount(list: Account[], username: string): Account | null {
  for (const item of list) {
    if (item.username === username) {
      return item;
    }
  }
  return null;
}

export async function loadUsername(context: common.Context): Promise<string> {
  return await readString(context, KEY_USERNAME, '');
}

export async function saveUsername(context: common.Context, name: string): Promise<void> {
  await writeString(context, KEY_USERNAME, name);
}

export async function registerAccount(context: common.Context, username: string, password: string): Promise<AuthResult> {
  const name = username.trim();
  if (name.length < 2 || name.length > 20) {
    return { ok: false, message: '用户名需 2-20 位' };
  }
  if (password.length < 6) {
    return { ok: false, message: '密码至少 6 位' };
  }
  const list = await loadAccounts(context);
  if (findAccount(list, name) !== null) {
    return { ok: false, message: '该用户名已被注册' };
  }
  const now: number = Date.now();
  const account: Account = {
    username: name,
    passwordHash: hashPassword(password),
    createdAt: now,
    nickname: name,
    avatar: '',
    contact: '',
    preferences: defaultPreferences(),
    updatedAt: now
  };
  list.push(account);
  await saveAccounts(context, list);
  await saveUsername(context, name);
  return { ok: true, message: '注册成功，已自动登录' };
}

export async function loginAccount(context: common.Context, username: string, password: string): Promise<AuthResult> {
  const name = username.trim();
  if (name.length === 0) {
    return { ok: false, message: '请输入用户名' };
  }
  if (password.length === 0) {
    return { ok: false, message: '请输入密码' };
  }
  const list = await loadAccounts(context);
  const account = findAccount(list, name);
  if (account === null) {
    return { ok: false, message: '账号不存在，请先注册' };
  }
  if (account.passwordHash !== hashPassword(password)) {
    return { ok: false, message: '用户名或密码错误' };
  }
  await saveUsername(context, name);
  return { ok: true, message: '登录成功' };
}

export async function changePassword(context: common.Context, username: string,
  oldPassword: string, newPassword: string): Promise<AuthResult> {
  if (newPassword.length < 6) {
    return { ok: false, message: '新密码至少 6 位' };
  }
  const list = await loadAccounts(context);
  const account = findAccount(list, username);
  if (account === null) {
    return { ok: false, message: '账号不存在' };
  }
  if (account.passwordHash !== hashPassword(oldPassword)) {
    return { ok: false, message: '原密码不正确' };
  }
  for (const item of list) {
    if (item.username === username) {
      item.passwordHash = hashPassword(newPassword);
    }
  }
  await saveAccounts(context, list);
  return { ok: true, message: '密码已更新' };
}

export async function deleteAccount(context: common.Context, username: string): Promise<void> {
  const list = await loadAccounts(context);
  await saveAccounts(context, list.filter((a: Account) => a.username !== username));
  if ((await loadUsername(context)) === username) {
    await saveUsername(context, '');
  }
}

export async function loadAccountInfo(context: common.Context, username: string): Promise<Account | null> {
  return findAccount(await loadAccounts(context), username);
}

// 保存个人资料：昵称、头像、联系方式与偏好设置随账号一起持久化到本机 Preferences
export async function saveUserProfile(context: common.Context, username: string, nickname: string,
  avatar: string, contact: string, preferences: UserPreferences): Promise<AuthResult> {
  const list = await loadAccounts(context);
  let found: boolean = false;
  for (const item of list) {
    if (item.username === username) {
      item.nickname = nickname.trim().length > 0 ? nickname.trim() : username;
      item.avatar = avatar;
      item.contact = contact.trim();
      item.preferences = preferences;
      item.updatedAt = Date.now();
      found = true;
    }
  }
  if (!found) {
    return { ok: false, message: '账号不存在，请重新登录' };
  }
  await saveAccounts(context, list);
  return { ok: true, message: '个人资料已保存' };
}

export async function logout(context: common.Context): Promise<void> {
  await saveUsername(context, '');
}

// 恢复默认设置：主题、字号、最近浏览开关（不影响账号与数据）
export async function resetPreferences(context: common.Context): Promise<void> {
  await writeString(context, KEY_THEME, 'light');
  await writeString(context, KEY_SHOW_RECENT, '1');
  await writeString(context, KEY_FONT_SCALE, '1');
}
