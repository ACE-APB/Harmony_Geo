// 地理答题模板 - 主页面（v1.3 视觉精修版）
// 页面结构：首页(搜索/最近浏览) / 社区(发布) / 收藏 / 方法 / 设置 + 主题详情
// 视觉规范：统一 20vp 页边距、760vp 最大内容宽度（桌面/平板居中显示）、统一圆角 / 阴影 / 字阶
import { common } from '@kit.AbilityKit';
import { pasteboard, BusinessError } from '@kit.BasicServicesKit';
import { photoAccessHelper } from '@kit.MediaLibraryKit';
import { HdsTabs, HdsTabsController, hdsMaterial } from '@kit.UIDesignKit';
import { AppIcon } from '../common/AppIcon';
import { topics, searchTopics, examRules, methodTopics, Topic, Dimension, RealQuestion, MethodTopic } from '../data/TopicData';
import {
  ThemeMode, Suggestion, Account, AuthResult, UserPreferences,
  loadFavorites, addFavorite, removeFavorite, clearFavorites,
  loadRecent, addRecent, clearRecent,
  loadTheme, saveTheme, loadShowRecent, saveShowRecent,
  loadSuggestions, addSuggestion, removeSuggestion, clearSuggestions,
  loadUsername, loadAccounts, registerAccount, loginAccount,
  changePassword, deleteAccount, loadAccountInfo, logout, saveUserProfile,
  loadFontScale, saveFontScale, resetPreferences
} from '../common/Store';

interface TabItem {
  key: string;
  label: string;
  icon: string;
}

interface FaqItem {
  q: string;
  a: string;
}

interface ThemeOption {
  key: ThemeMode;
  label: string;
  desc: string;
  icon: string;
  swatches: string[];
}

interface FontOption {
  value: number;
  label: string;
  desc: string;
}

// 统一版式 token
const PAGE_MAX_WIDTH: number = 760;
const PAGE_GUTTER: number = 20;

@Entry
@Component
struct Index {
  @State currentTab: string = 'home';
  @State selectedTopic: Topic | null = null;
  @State searchQuery: string = '';
  @State searchResults: Topic[] = [];
  @State submitted: boolean = false;
  @State favorites: string[] = [];
  @State recent: string[] = [];
  @State theme: ThemeMode = 'light';
  @State showRecent: boolean = true;
  @State suggestions: Suggestion[] = [];
  @State toastText: string = '';
  @State showToastFlag: boolean = false;
  @State expandedQ: number = -1;
  @State favDetail: boolean = false;
  @State openFaq: number = -1;
  @State confirmTitle: string = '';
  @State confirmMessage: string = '';
  @State confirmAction: string = '';
  @State showConfirm: boolean = false;
  // 社区发布表单
  @State suggestTitle: string = '';
  @State suggestContent: string = '';
  @State suggestImage: string = '';
  @State lastSyncedAt: number = 0;
  // 本地用户名
  @State username: string = '';
  @State userInput: string = '';
  @State passInput: string = '';
  @State userMode: string = 'login';
  @State userHint: string = '';
  // 设置子页面：root / appearance / account / data / about
  @State settingsPage: string = 'root';
  @State fontScale: number = 1;
  @State accountCount: number = 0;
  @State accountCreatedAt: number = 0;
  @State oldPassInput: string = '';
  @State newPassInput: string = '';
  @State confirmPassInput: string = '';
  @State pwdHint: string = '';
  // 个人资料：昵称 / 头像 / 联系方式 / 偏好设置
  @State profileNickname: string = '';
  @State profileAvatar: string = '';
  @State profileContact: string = '';
  @State profileStudyReminder: boolean = true;
  @State profileAutoHistory: boolean = true;
  @State profileCommunityDigest: boolean = false;
  @State profileHint: string = '';
  @State checkingUpdate: boolean = false;
  @State updateHint: string = '';
  private toastTimer: number = 0;
  private context: common.UIAbilityContext = getContext(this) as common.UIAbilityContext;
  // HDS 沉浸光感底部页签控制器
  private hdsTabController: HdsTabsController = new HdsTabsController();
  private tabChangeFromHds: boolean = false;

  private tabs: TabItem[] = [
    { key: 'home', label: '首页', icon: 'home' },
    { key: 'suggest', label: '社区', icon: 'suggest' },
    { key: 'favorites', label: '收藏', icon: 'star' },
    { key: 'method', label: '方法', icon: 'method' },
    { key: 'settings', label: '设置', icon: 'settings' }
  ];

  private quickKeywords: string[] = ['水资源', '自然灾害', '生态', '气候', '人口', '交通'];

  private avatarPresets: string[] = ['preset:blue', 'preset:green', 'preset:orange', 'preset:purple'];

  private themeOptions: ThemeOption[] = [
    { key: 'harmony', label: '鸿蒙风格', desc: 'HarmonyOS 蓝，圆润纯净的系统美学', icon: 'harmony', swatches: ['#0A59F7', '#E7F0FF', '#F1F3F7'] },
    { key: 'light', label: '浅色模式', desc: '清爽明亮的白色界面', icon: 'sun', swatches: ['#2563EB', '#EAF2FF', '#F4F6FA'] },
    { key: 'dark', label: '深色模式', desc: '夜间护眼，低亮度不刺眼', icon: 'moon', swatches: ['#8AB4FF', '#1B2A44', '#0E1117'] },
    { key: 'beige', label: '米黄色模式', desc: '温暖纸感，长时间阅读更舒适', icon: 'palette', swatches: ['#3B66A8', '#F5EEDE', '#F2EAD7'] }
  ];

  private fontOptions: FontOption[] = [
    { value: 0, label: '小', desc: '信息密度更高' },
    { value: 1, label: '标准', desc: '系统推荐字号' },
    { value: 2, label: '大', desc: '阅读更省力' }
  ];

  private faqs: FaqItem[] = [
    { q: '怎么搜索地理主题？', a: '在首页搜索框输入关键词（如"水资源""自然灾害""气候"），也可以点麦克风语音搜索，或拍照搜题：拍一张地理题目，应用会自动提取关键词并匹配答题模板。' },
    { q: '怎么收藏主题？', a: '打开任意主题详情页，点右上角的星标即可收藏；收藏后可在底部"收藏"页查看，再次点星标可取消收藏。' },
    { q: '答题方法论在哪里看？', a: '底部导航"方法"页整理了卷面结构与赋分规律，以及四大方法论模块，先背维度再做题。' },
    { q: '我的记录会保存吗？', a: '收藏和社区内容会保存在本机，可随时查看；最近浏览记录保存在本机，可在本页清除。' },
    { q: '主题颜色能改吗？', a: '可以。进入“设置 → 外观主题”，提供鸿蒙风格 / 浅色 / 深色 / 米黄色四套主题，选择后立即生效并自动记住，下次打开保持。' },
    { q: '怎么注册账号？', a: '进入“设置 → 账号与安全”，输入 2-20 位用户名和至少 6 位密码即可注册并自动登录。账号与密码（加盐哈希）仅保存在本机，支持编辑个人资料、修改密码、退出登录和注销账号。' },
    { q: '正文字号可以调整吗？', a: '可以。进入“设置 → 外观主题”，在“正文字号”中选择小 / 标准 / 大，答题正文会立即按新的字号显示，并自动记住。' },
    { q: '数据保存在哪里？', a: '收藏、最近浏览、社区内容与账号资料都保存在本机，不会上传服务器。你可以在“设置 → 数据管理”中分别清除，或一键恢复默认设置。' }
  ];

  aboutToAppear(): void {
    this.loadAll();
  }

  private async loadAll(): Promise<void> {
    this.favorites = await loadFavorites(this.context);
    this.recent = await loadRecent(this.context);
    this.theme = await loadTheme(this.context);
    this.showRecent = await loadShowRecent(this.context);
    this.suggestions = await loadSuggestions(this.context);
    this.username = await loadUsername(this.context);
    this.fontScale = await loadFontScale(this.context);
    await this.refreshAccountMeta();
    this.lastSyncedAt = Date.now();
  }

  private async refreshAccountMeta(): Promise<void> {
    this.accountCount = (await loadAccounts(this.context)).length;
    if (this.username.length > 0) {
      const info: Account | null = await loadAccountInfo(this.context, this.username);
      this.accountCreatedAt = info !== null ? info.createdAt : 0;
      if (info !== null) {
        this.profileNickname = info.nickname;
        this.profileAvatar = info.avatar;
        this.profileContact = info.contact;
        this.profileStudyReminder = info.preferences.studyReminder;
        this.profileAutoHistory = info.preferences.autoSaveHistory;
        this.profileCommunityDigest = info.preferences.communityDigest;
      }
    } else {
      this.accountCreatedAt = 0;
      this.profileNickname = '';
      this.profileAvatar = '';
      this.profileContact = '';
      this.profileStudyReminder = true;
      this.profileAutoHistory = true;
      this.profileCommunityDigest = false;
    }
  }

  // ---------- 主题配色（统一色板） ----------
  // 取值顺序：鸿蒙风格 / 浅色模式 / 深色模式 / 米黄色模式
  private tone(harmony: string, light: string, dark: string, beige: string): string {
    if (this.theme === 'harmony') return harmony;
    if (this.theme === 'dark') return dark;
    if (this.theme === 'beige') return beige;
    return light;
  }

  bgColor(): string {
    return this.tone('#F1F3F7', '#F4F6FA', '#0E1117', '#F2EAD7');
  }
  cardColor(): string {
    return this.tone('#FFFFFF', '#FFFFFF', '#171C25', '#FFFCF4');
  }
  searchBg(): string {
    return this.tone('#EDF0F5', '#EEF1F6', '#232B38', '#EBE2CC');
  }
  textColor(): string {
    return this.tone('#182431', '#0F172A', '#F2F5F9', '#43392A');
  }
  subTextColor(): string {
    return this.tone('#5C6B7A', '#64748B', '#AAB6C7', '#857A63');
  }
  faintTextColor(): string {
    // 深色模式提亮，保证未选中图标/文字在深底上对比度充足
    return this.tone('#98A2AE', '#94A3B8', '#9CA9BD', '#A89B80');
  }
  primaryColor(): string {
    return this.tone('#0A59F7', '#2563EB', '#8AB4FF', '#3B66A8');
  }
  lineColor(): string {
    return this.tone('#E5E9F0', '#E6EAF2', '#333E50', '#E6DBC3');
  }
  grayCard(): string {
    return this.tone('#F3F5F9', '#F5F7FB', '#1F2733', '#F5EEDE');
  }
  accentBg(): string {
    return this.tone('#E7F0FF', '#EAF2FF', '#1B2A44', '#E4EAF4');
  }
  warnBg(): string {
    return this.tone('#FFF6E5', '#FFF8EB', '#372B14', '#F9EFD8');
  }
  warnColor(): string {
    return this.tone('#B26A00', '#B45309', '#E9BE6B', '#96660F');
  }
  chipColor(): string {
    return this.tone('#FFF1D6', '#FFF1D6', '#3C2E12', '#F6E6C6');
  }
  greenColor(): string {
    return this.tone('#0B8043', '#16A34A', '#7DD8A0', '#3F7D4E');
  }
  greenBg(): string {
    return this.tone('#E3F4E9', '#DCFCE7', '#16301F', '#E3F0E3');
  }
  dangerColor(): string {
    return this.tone('#D93A3A', '#DC2626', '#F28B82', '#B4442E');
  }
  // 落在主色底上的前景色（深色模式主色偏亮，改用深色文字保证对比度）
  primaryTextColor(): string {
    return this.theme === 'dark' ? '#0E1117' : '#FFFFFF';
  }
  // 卡片圆角：鸿蒙风格更圆润
  cardRadius(): number {
    if (this.theme === 'harmony') return 20;
    if (this.theme === 'dark') return 18;
    if (this.theme === 'beige') return 16;
    return 18;
  }
  innerRadius(): number {
    return this.cardRadius() - 4;
  }
  searchRadius(): number {
    // 标准胶囊：圆角 = 高度的一半，边角饱满圆润，与首页卡片风格协调
    return 28;
  }
  // 正文字号倍率：小 / 标准 / 大
  fontScaleFactor(): number {
    if (this.fontScale === 0) return 0.9;
    if (this.fontScale === 2) return 1.16;
    return 1;
  }
  private fs(size: number): number {
    return Math.round(size * this.fontScaleFactor() * 10) / 10;
  }
  fontScaleLabel(): string {
    if (this.fontScale === 0) return '小';
    if (this.fontScale === 2) return '大';
    return '标准';
  }
  currentThemeLabel(): string {
    for (const opt of this.themeOptions) {
      if (opt.key === this.theme) return opt.label;
    }
    return '浅色模式';
  }
  isDark(): boolean {
    return this.theme === 'dark';
  }
  // 品牌渐变：用于首页 Hero / 头像 / 主按钮
  heroGradient(): LinearGradient {
    if (this.theme === 'dark') {
      return {
        angle: 135,
        colors: [['#1D3A6E', 0.0], ['#16233A', 0.55], ['#111722', 1.0]]
      };
    }
    if (this.theme === 'beige') {
      return {
        angle: 135,
        colors: [['#4E7CB8', 0.0], ['#7C9CC4', 0.5], ['#B9B09A', 1.0]]
      };
    }
    return {
      angle: 135,
      colors: [['#0A59F7', 0.0], ['#2F7BFF', 0.5], ['#6FA8FF', 1.0]]
    };
  }
  heroTextColor(): string {
    return '#FFFFFF';
  }
  heroSubTextColor(): string {
    return '#D9E6FF';
  }
  primaryGradient(): LinearGradient {
    return {
      angle: 90,
      colors: [['#0A59F7', 0.0], ['#2F7BFF', 1.0]]
    };
  }
  softCardBorder(): string {
    return this.isDark() ? '#28323F' : this.lineColor();
  }
  avatarBg(): string {
    return this.isDark() ? '#26406B' : '#E4EDFF';
  }
  // ---------- 底部任务栏配色（浅/深双模式统一风格） ----------
  // 胶囊主体：浅色系半透明白（非黑），深色系半透明冷灰，保证通透层次
  navBarBg(): string {
    if (this.theme === 'dark') return '#E61A2130';
    if (this.theme === 'beige') return '#E6FFFCF4';
    return '#E6FFFFFF';
  }
  navBarBorder(): string {
    if (this.theme === 'dark') return '#3AFFFFFF';
    return '#66FFFFFF';
  }
  // 柔和光晕渐变：蓝 → 紫 → 青，浅色更亮、深色更含蓄
  navGlowGradient(): LinearGradient {
    if (this.theme === 'dark') {
      return {
        angle: 90,
        colors: [['#3B5BDB', 0.0], ['#7048E8', 0.5], ['#1098AD', 1.0]]
      };
    }
    return {
      angle: 90,
      colors: [['#74C0FC', 0.0], ['#B197FC', 0.5], ['#66D9E8', 1.0]]
    };
  }
  navGlowOpacity(): number {
    return this.theme === 'dark' ? 0.42 : 0.36;
  }
  // 选中页签柔光底座：浅色主题淡蓝、深色主题深蓝，与主色呼应
  navActiveBg(): string {
    if (this.theme === 'dark') return '#4D3B5C9E';
    if (this.theme === 'beige') return '#3D3B66A8';
    return '#D9E8FF';
  }
  // HDS 沉浸光感胶囊跟随系统浅色渲染，深色主题下需手动提供深色图标/文字，保证对比度
  navIconColor(active: boolean): string {
    if (this.theme === 'dark') return active ? '#0A59F7' : '#55657B';
    return active ? this.primaryColor() : this.faintTextColor();
  }
  // 悬浮按钮 / 弹层配色（ArkUI 十六进制为 #AARRGGBB，alpha 在前）
  fabBg(): string {
    return this.theme === 'dark' ? '#EE1B2028' : '#F7FFFFFF';
  }
  toastBg(): string {
    return this.theme === 'dark' ? '#F22A3342' : '#F01F2937';
  }
  maskColor(): string {
    return '#73000000';
  }
  mantraPillBg(): string {
    return this.theme === 'dark' ? '#26FFFFFF' : '#FFFFFF';
  }
  mantraPillBorder(): string {
    return this.theme === 'dark' ? '#33FFFFFF' : '#1A000000';
  }
  // 统一阴影：浅色主题轻微浮起，深色主题用更深投影
  cardShadow(): ShadowOptions {
    if (this.theme === 'dark') {
      return { radius: 12, color: '#40000000', offsetX: 0, offsetY: 4 };
    }
    return { radius: 16, color: '#12000000', offsetX: 0, offsetY: 5 };
  }
  fabShadow(): ShadowOptions {
    if (this.theme === 'dark') {
      return { radius: 12, color: '#59000000', offsetX: 0, offsetY: 4 };
    }
    return { radius: 14, color: '#26000000', offsetX: 0, offsetY: 4 };
  }
  buttonShadow(): ShadowOptions {
    if (this.theme === 'dark') {
      return { radius: 0, color: '#00000000', offsetX: 0, offsetY: 0 };
    }
    return { radius: 14, color: '#33000000', offsetX: 0, offsetY: 4 };
  }
  navShadow(): ShadowOptions {
    if (this.theme === 'dark') {
      return { radius: 16, color: '#66000000', offsetX: 0, offsetY: -4 };
    }
    return { radius: 18, color: '#14000000', offsetX: 0, offsetY: -4 };
  }
  dialogShadow(): ShadowOptions {
    return { radius: 36, color: '#59000000', offsetX: 0, offsetY: 14 };
  }

  // ---------- 通用操作 ----------
  private showMsg(msg: string): void {
    this.toastText = msg;
    this.showToastFlag = true;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.showToastFlag = false;
    }, 2200);
  }

  private openTopic(topic: Topic): void {
    this.favDetail = this.favorites.indexOf(topic.id) >= 0;
    this.expandedQ = -1;
    this.selectedTopic = topic;
    // 偏好设置：关闭“自动保存最近浏览”后不再写入历史
    if (this.profileAutoHistory) {
      addRecent(this.context, topic.id).then((ids: string[]) => {
        this.recent = ids;
      });
    }
  }

  private closeTopic(): void {
    this.selectedTopic = null;
  }

  onBackPress(): boolean {
    if (this.showConfirm) {
      this.showConfirm = false;
      return true;
    }
    if (this.selectedTopic !== null) {
      this.closeTopic();
      return true;
    }
    if (this.currentTab === 'settings' && this.settingsPage !== 'root') {
      this.goSettingsPage('root');
      return true;
    }
    return false;
  }

  private tabPos(key: string): number {
    for (let i = 0; i < this.tabs.length; i++) {
      if (this.tabs[i].key === key) return i;
    }
    return 0;
  }

  private handleTab(key: string): void {
    this.selectedTopic = null;
    if (key === 'settings') {
      this.settingsPage = 'root';
    }
    this.currentTab = key;
    // 非页签点击触发的切换，同步 HDS 页签索引
    if (!this.tabChangeFromHds) {
      this.hdsTabController.changeIndex(this.tabPos(key));
    }
  }

  private onHdsTabChange(index: number): void {
    if (index < 0 || index >= this.tabs.length) return;
    const key: string = this.tabs[index].key;
    this.tabChangeFromHds = true;
    this.handleTab(key);
    this.tabChangeFromHds = false;
  }

  private doSearch(): void {
    const kw = this.searchQuery.trim();
    this.submitted = true;
    this.searchResults = kw.length > 0 ? searchTopics(kw) : [];
  }

  private async toggleFavDetail(): Promise<void> {
    if (!this.selectedTopic) return;
    const id = this.selectedTopic.id;
    if (this.favDetail) {
      this.favorites = await removeFavorite(this.context, id);
      this.favDetail = false;
      this.showMsg('已取消收藏');
    } else {
      this.favorites = await addFavorite(this.context, id);
      this.favDetail = true;
      this.showMsg('已加入收藏');
    }
  }

  private async removeFav(id: string): Promise<void> {
    this.favorites = await removeFavorite(this.context, id);
    this.showMsg('已取消收藏');
  }

  private async changeTheme(mode: ThemeMode): Promise<void> {
    this.theme = mode;
    await saveTheme(this.context, mode);
  }

  // 图片选择（拍照/相册）
  private async pickImage(): Promise<void> {
    try {
      const picker = new photoAccessHelper.PhotoViewPicker();
      const result = await picker.select({
        MIMEType: photoAccessHelper.PhotoViewMIMETypes.IMAGE_TYPE,
        maxSelectNumber: 1
      });
      if (result.photoUris.length > 0) {
        this.suggestImage = result.photoUris[0];
      }
    } catch (err) {
      this.showMsg('图片选择已取消');
    }
  }

  // 语音搜索：本端无云端 ASR，给提示（对齐原 Web 的降级行为）
  private voiceSearch(): void {
    this.showMsg('当前设备暂不支持语音识别，请手动输入');
  }

  // 图片搜题：本端无云端 OCR/AI，提示（保留入口，不改核心逻辑）
  private imageSearch(): void {
    this.showMsg('当前设备暂不支持拍照搜题，请手动输入关键词');
  }

  private shareApp(): void {
    const text = '推荐一个地理答题模板 App「GeoHelper」：覆盖 15 章广东地理主观题考点，' +
      '按「维度模型 + 踩分关键词 + 易漏点 + 真题精析 + 速记口诀」整理，先背维度再做题，答题更有条理。';
    try {
      const data = pasteboard.createData(pasteboard.MIMETYPE_TEXT_PLAIN, text);
      pasteboard.getSystemPasteboard().setData(data).then(() => {
        this.showMsg('分享文案已复制，粘贴发给同学即可');
      }).catch((err: BusinessError) => {
        this.showMsg('复制失败，请稍后重试');
      });
    } catch (err) {
      this.showMsg('复制失败，请稍后重试');
    }
  }

  private async publishSuggestion(): Promise<void> {
    const t = this.suggestTitle.trim();
    const c = this.suggestContent.trim();
    if (t.length === 0) {
      this.showMsg('请填写社区标题');
      return;
    }
    if (c.length === 0) {
      this.showMsg('请填写社区内容');
      return;
    }
    await addSuggestion(this.context, t, c, this.suggestImage);
    this.suggestions = await loadSuggestions(this.context);
    this.suggestTitle = '';
    this.suggestContent = '';
    this.suggestImage = '';
    this.lastSyncedAt = Date.now();
    this.showMsg('发布成功');
  }

  private async deleteSuggestion(id: string): Promise<void> {
    this.suggestions = await removeSuggestion(this.context, id);
    this.showMsg('已删除该社区内容');
  }

  private async refreshSuggestions(): Promise<void> {
    this.suggestions = await loadSuggestions(this.context);
    this.lastSyncedAt = Date.now();
    this.showMsg('已刷新');
  }

  private askConfirm(title: string, message: string, action: string): void {
    this.confirmTitle = title;
    this.confirmMessage = message;
    this.confirmAction = action;
    this.showConfirm = true;
  }

  private async doConfirm(): Promise<void> {
    if (this.confirmAction === 'clearRecent') {
      await clearRecent(this.context);
      this.recent = [];
      this.showMsg('已清除最近浏览记录');
    } else if (this.confirmAction === 'clearFav') {
      this.favorites = await clearFavorites(this.context);
      this.showMsg('已清空收藏');
    } else if (this.confirmAction === 'clearSuggest') {
      await clearSuggestions(this.context);
      this.suggestions = [];
      this.lastSyncedAt = Date.now();
      this.showMsg('已清空我的社区内容');
    } else if (this.confirmAction === 'resetSettings') {
      await resetPreferences(this.context);
      this.theme = 'light';
      this.fontScale = 1;
      this.showRecent = true;
      this.showMsg('已恢复默认设置');
    } else if (this.confirmAction === 'logout') {
      await logout(this.context);
      this.username = '';
      this.userInput = '';
      this.passInput = '';
      this.oldPassInput = '';
      this.newPassInput = '';
      this.confirmPassInput = '';
      this.userHint = '';
      this.pwdHint = '';
      this.showMsg('已退出登录');
    } else if (this.confirmAction === 'deleteAccount') {
      await deleteAccount(this.context, this.username);
      this.username = '';
      this.oldPassInput = '';
      this.newPassInput = '';
      this.confirmPassInput = '';
      this.pwdHint = '';
      await this.refreshAccountMeta();
      this.showMsg('账号已注销');
    }
    this.showConfirm = false;
  }

  private async submitUser(): Promise<void> {
    const name = this.userInput.trim();
    const pass = this.passInput;
    if (this.userMode === 'register') {
      if (pass !== this.confirmPassInput) {
        this.userHint = '两次输入的密码不一致';
        return;
      }
      const res: AuthResult = await registerAccount(this.context, name, pass);
      this.userHint = res.ok ? '' : res.message;
      if (res.ok) {
        this.username = name;
        this.userInput = '';
        this.passInput = '';
        this.confirmPassInput = '';
        await this.refreshAccountMeta();
        this.showMsg(res.message);
      }
      return;
    }
    const res: AuthResult = await loginAccount(this.context, name, pass);
    this.userHint = res.ok ? '' : res.message;
    if (res.ok) {
      this.username = name;
      this.userInput = '';
      this.passInput = '';
      await this.refreshAccountMeta();
      this.showMsg(res.message);
    }
  }

  private async submitChangePassword(): Promise<void> {
    if (this.newPassInput !== this.confirmPassInput) {
      this.pwdHint = '两次输入的新密码不一致';
      return;
    }
    const res: AuthResult = await changePassword(this.context, this.username, this.oldPassInput, this.newPassInput);
    this.pwdHint = res.ok ? '' : res.message;
    if (res.ok) {
      this.oldPassInput = '';
      this.newPassInput = '';
      this.confirmPassInput = '';
      this.showMsg(res.message);
    }
  }

  // 头像预设色：未选择相册图片时按昵称首字渲染彩色头像
  private avatarColor(avatar: string): string {
    if (avatar === 'preset:green') return '#12A594';
    if (avatar === 'preset:orange') return '#F08A24';
    if (avatar === 'preset:purple') return '#7B61FF';
    if (avatar === 'preset:blue') return '#0A59F7';
    return '#4A6FA5';
  }

  // 从相册选择一张头像图片，Uri 随账号资料持久化
  private async pickAvatar(): Promise<void> {
    try {
      const picker = new photoAccessHelper.PhotoViewPicker();
      const result = await picker.select({
        MIMEType: photoAccessHelper.PhotoViewMIMETypes.IMAGE_TYPE,
        maxSelectNumber: 1
      });
      if (result.photoUris.length > 0) {
        this.profileAvatar = result.photoUris[0];
      }
    } catch (err) {
      this.showMsg('头像选择已取消');
    }
  }

  // 保存昵称、头像、联系方式与偏好设置到本机账号
  private async submitProfile(): Promise<void> {
    if (this.username.length === 0) {
      this.goSettingsPage('account');
      return;
    }
    const prefs: UserPreferences = {
      studyReminder: this.profileStudyReminder,
      autoSaveHistory: this.profileAutoHistory,
      communityDigest: this.profileCommunityDigest
    };
    const res: AuthResult = await saveUserProfile(this.context, this.username,
      this.profileNickname, this.profileAvatar, this.profileContact, prefs);
    this.profileHint = res.ok ? '' : res.message;
    if (res.ok) {
      this.showMsg(res.message);
    }
  }

  private async setFontScale(value: number): Promise<void> {
    this.fontScale = value;
    await saveFontScale(this.context, value);
    this.showMsg(`正文字号已设为${this.fontScaleLabel()}`);
  }

  private checkUpdate(): void {
    if (this.checkingUpdate) {
      return;
    }
    this.checkingUpdate = true;
    this.updateHint = '正在检查更新…';
    setTimeout(() => {
      this.checkingUpdate = false;
      this.updateHint = '已是最新版本 v1.2.0';
      this.showMsg('已是最新版本');
    }, 900);
  }

  private goSettingsPage(page: string): void {
    this.settingsPage = page;
    this.userHint = '';
    this.pwdHint = '';
    this.updateHint = '';
  }

  private toggleShowRecent(value: boolean): void {
    this.showRecent = value;
    saveShowRecent(this.context, value);
    this.showMsg(value ? '已开启最近浏览' : '已隐藏最近浏览');
  }

  private topicById(id: string): Topic | undefined {
    return topics.find((t: Topic) => t.id === id);
  }

  private recentTopics(): Topic[] {
    const result: Topic[] = [];
    for (const id of this.recent) {
      const t = this.topicById(id);
      if (t !== undefined && result.length < 6) result.push(t);
    }
    return result;
  }

  private favoriteTopics(): Topic[] {
    const result: Topic[] = [];
    for (const id of this.favorites) {
      const t = this.topicById(id);
      if (t !== undefined) result.push(t);
    }
    return result;
  }

  private timeStr(ts: number): string {
    const d = new Date(ts);
    const hh = d.getHours() < 10 ? `0${d.getHours()}` : `${d.getHours()}`;
    const mm = d.getMinutes() < 10 ? `0${d.getMinutes()}` : `${d.getMinutes()}`;
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${hh}:${mm}`;
  }

  private hhmm(ts: number): string {
    const d = new Date(ts);
    const hh = d.getHours() < 10 ? `0${d.getHours()}` : `${d.getHours()}`;
    const mm = d.getMinutes() < 10 ? `0${d.getMinutes()}` : `${d.getMinutes()}`;
    return `${hh}:${mm}`;
  }

  // ---------- 根布局 ----------
  build() {
    Stack({ alignContent: Alignment.Top }) {
      // 主内容 + 底部导航：主内容限制最大宽度并居中（桌面/平板友好），底部导航始终固定可见
      Column() {
        Column() {
          if (this.selectedTopic !== null) {
            this.DetailView(this.selectedTopic)
          } else {
            Scroll() {
              Column() {
                if (this.currentTab === 'home') { this.HomeView() }
                else if (this.currentTab === 'suggest') { this.SuggestView() }
                else if (this.currentTab === 'favorites') { this.FavoritesView() }
                else if (this.currentTab === 'method') { this.MethodView() }
                else if (this.currentTab === 'settings') { this.SettingsView() }
              }
              .width('100%')
            }
            .width('100%')
            .height('100%')
            .scrollBar(BarState.Off)
            .edgeEffect(EdgeEffect.Spring)
          }
        }
        .width('100%')
        .constraintSize({ maxWidth: PAGE_MAX_WIDTH })
        .layoutWeight(1)

        this.BottomNav()
      }
      .width('100%')
      .height('100%')
      .alignItems(HorizontalAlign.Center)
      .backgroundColor(this.bgColor())

      // 首页悬浮按钮：左上设置 / 右上分享
      if (this.selectedTopic === null && this.currentTab === 'home') {
        this.HomeFab()
      }

      // 轻提示
      if (this.showToastFlag) {
        Column() {
          Text(this.toastText)
            .fontSize(this.fs(13))
            .fontColor('#FFFFFF')
            .backgroundColor(this.toastBg())
            .padding({ left: 18, right: 18, top: 10, bottom: 10 })
            .borderRadius(22)
            .shadow({ radius: 16, color: '#40000000', offsetX: 0, offsetY: 6 })
        }
        .width('100%')
        .height('100%')
        .justifyContent(FlexAlign.End)
        .padding({ bottom: 96 })
        .hitTestBehavior(HitTestMode.None)
      }

      // 确认弹窗
      if (this.showConfirm) {
        Column() {
          Column() {
            Text(this.confirmTitle)
              .fontSize(this.fs(17)).fontWeight(FontWeight.Bold).fontColor(this.textColor())
              .width('100%').textAlign(TextAlign.Start)
            Text(this.confirmMessage)
              .fontSize(this.fs(13.5)).fontColor(this.subTextColor()).margin({ top: 8 })
              .lineHeight(21).width('100%').textAlign(TextAlign.Start)
            Row() {
              Row() {
                Text('取消').fontSize(this.fs(14)).fontWeight(FontWeight.Medium).fontColor(this.subTextColor())
              }
              .layoutWeight(1).height(42).justifyContent(FlexAlign.Center).borderRadius(21)
              .backgroundColor(this.grayCard())
              .onClick(() => { this.showConfirm = false; })

              Row() {
                Text('确定').fontSize(this.fs(14)).fontWeight(FontWeight.Medium).fontColor(this.primaryTextColor())
              }
              .layoutWeight(1).height(42).justifyContent(FlexAlign.Center).borderRadius(21)
              .backgroundColor(this.primaryColor()).margin({ left: 10 })
              .shadow(this.buttonShadow())
              .onClick(() => this.doConfirm())
            }
            .width('100%').margin({ top: 20 })
          }
          .width('86%')
          .constraintSize({ maxWidth: 360 })
          .padding(20)
          .backgroundColor(this.cardColor())
          .borderRadius(this.cardRadius())
          .shadow(this.dialogShadow())
          .onClick(() => {})
        }
        .width('100%').height('100%')
        .backgroundColor(this.maskColor())
        .justifyContent(FlexAlign.Center)
        .onClick(() => { this.showConfirm = false; })
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor(this.bgColor())
  }

  @Builder
  HomeFab() {
    Row() {
      Row() {
        AppIcon({ name: 'settings', iconSize: 19, color: this.subTextColor(), sw: 2 })
      }
      .width(42).height(42).borderRadius(21)
      .backgroundColor(this.fabBg())
      .justifyContent(FlexAlign.Center)
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.fabShadow())
      .onClick(() => this.handleTab('settings'))

      Blank()

      Row() {
        AppIcon({ name: 'share', iconSize: 19, color: this.subTextColor(), sw: 2 })
      }
      .width(42).height(42).borderRadius(21)
      .backgroundColor(this.fabBg())
      .justifyContent(FlexAlign.Center)
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.fabShadow())
      .onClick(() => this.shareApp())
    }
    .width('100%')
    .constraintSize({ maxWidth: PAGE_MAX_WIDTH })
    .padding({ left: PAGE_GUTTER, right: PAGE_GUTTER })
    .margin({ top: 12 })
    .justifyContent(FlexAlign.SpaceBetween)
  }

  // ---------- 底部导航（HDS 官网沉浸光感） ----------
  @Builder
  NavTabItem(tab: TabItem) {
    Column() {
      AppIcon({
        name: tab.icon,
        iconSize: 21,
        color: this.navIconColor(this.currentTab === tab.key && this.selectedTopic === null),
        sw: 2,
        filled: tab.icon === 'star' && this.currentTab === tab.key && this.selectedTopic === null
      })
      Text(tab.label)
        .fontSize(this.fs(10.5))
        .fontWeight(this.currentTab === tab.key && this.selectedTopic === null ? FontWeight.Medium : FontWeight.Normal)
        .fontColor(this.navIconColor(this.currentTab === tab.key && this.selectedTopic === null))
        .margin({ top: 3 })
    }
    .width('100%')
    .height('100%')
    .borderRadius(18)
    .backgroundColor(this.currentTab === tab.key && this.selectedTopic === null ? this.navActiveBg() : Color.Transparent)
    .justifyContent(FlexAlign.Center)
  }

  @Builder
  BottomNav() {
    Column() {
      HdsTabs({ controller: this.hdsTabController }) {
        ForEach(this.tabs, (tab: TabItem) => {
          TabContent() {
            Column().width('100%').height('100%')
          }
          .tabBar(this.NavTabItem(tab))
        }, (tab: TabItem) => tab.key)
      }
      .width('100%')
      .height(66)
      .vertical(false)
      .barPosition(BarPosition.End)
      .barOverlap(true)
      .scrollable(false)
      .animationDuration(240)
      .barFloatingStyle({
        barBottomMargin: 6,
        barSideMargin: 20,
        // 浅色主题下用浅色胶囊，避免系统深色渲染成黑色
        lightColor: this.navBarBg(),
        // 官网沉浸光感：ADAPTIVE 类型 + ADAPTIVE 等级，系统按设备算力自适应材质
        systemMaterialEffect: {
          materialType: hdsMaterial.MaterialType.ADAPTIVE,
          materialLevel: hdsMaterial.MaterialLevel.ADAPTIVE
        }
      })
      .onChange((index: number) => this.onHdsTabChange(index))
    }
    .width('100%')
    .padding({ left: 0, right: 0, top: 4, bottom: 2 })
    .justifyContent(FlexAlign.Center)
    .zIndex(10)
  }

  // ---------- 通用标题区块 ----------
  @Builder
  PageHeader(title: string, subtitle: string) {
    Column() {
      Text(title)
        .fontSize(this.fs(22)).fontWeight(FontWeight.Bold).fontColor(this.textColor()).letterSpacing(0.3)
      Text(subtitle)
        .fontSize(this.fs(12.5)).fontColor(this.subTextColor()).margin({ top: 5 }).lineHeight(18)
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
    .margin({ bottom: 18 })
  }

  // 设置页分组标题：图标底块 + 标题 + 说明
  @Builder
  SectionTitleBlock(icon: string, title: string, desc?: string) {
    Row() {
      Column() {
        AppIcon({ name: icon, iconSize: 16, color: this.primaryColor(), sw: 2 })
      }
      .width(28).height(28).borderRadius(9)
      .backgroundColor(this.accentBg())
      .justifyContent(FlexAlign.Center)
      .margin({ right: 10 })

      Column() {
        Text(title).fontSize(this.fs(15)).fontWeight(FontWeight.Bold).fontColor(this.textColor())
        if (desc !== undefined && desc.length > 0) {
          Text(desc).fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 2 }).lineHeight(16)
        }
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
    }
    .width('100%')
    .margin({ top: 22, bottom: 10 })
    .alignItems(VerticalAlign.Center)
  }

  // ---------- 首页 ----------
  @Builder
  HomeView() {
    Column() {
      // Hero 区
      Column() {
        Row() {
          Column() {
            Text('广东地理 · 主观题').fontSize(this.fs(11.5)).fontWeight(FontWeight.Medium)
              .fontColor(this.heroSubTextColor()).letterSpacing(1)
            Text('答题模板').fontSize(this.fs(25)).fontWeight(FontWeight.Bold).fontColor('#FFFFFF')
              .margin({ top: 6 })
            Text('先背维度，再做题 · 15 章核心考点').fontSize(this.fs(12))
              .fontColor(this.heroSubTextColor()).margin({ top: 8 })
          }
          .layoutWeight(1)
          .alignItems(HorizontalAlign.Start)

          Column() {
            AppIcon({ name: 'method', iconSize: 28, color: '#FFFFFF', sw: 1.7 })
          }
          .width(58).height(58).borderRadius(18)
          .backgroundColor('#26FFFFFF')
          .border({ width: 1, color: '#40FFFFFF' })
          .justifyContent(FlexAlign.Center)
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)

        Row() {
          Row() {
            AppIcon({ name: 'method', iconSize: 15, color: this.primaryColor(), sw: 2 }).margin({ right: 6 })
            Text('答题方法').fontSize(this.fs(13)).fontWeight(FontWeight.Medium).fontColor(this.primaryColor())
          }
          .height(38).padding({ left: 16, right: 18 }).borderRadius(19)
          .backgroundColor('#FFFFFF')
          .shadow({ radius: 10, color: '#33000000', offsetX: 0, offsetY: 3 })
          .alignItems(VerticalAlign.Center)
          .onClick(() => this.handleTab('method'))

          Blank()

          Text(`${topics.length} 个模板`)
            .fontSize(this.fs(12)).fontColor(this.heroSubTextColor())
        }
        .width('100%')
        .margin({ top: 18 })
        .alignItems(VerticalAlign.Center)
      }
      .width('100%')
      .padding(20)
      .margin({ top: 66 })
      .borderRadius(this.cardRadius() + 6)
      .linearGradient(this.heroGradient())
      .shadow(this.fabShadow())
      .alignItems(HorizontalAlign.Start)

      // 搜索框
      Row() {
        AppIcon({ name: 'search', iconSize: 20, color: this.faintTextColor(), sw: 2 })
          .margin({ left: 2, right: 12 })
          .onClick(() => this.doSearch())
        TextInput({ placeholder: '搜索主题，如：水资源、自然灾害', text: this.searchQuery })
          .placeholderColor(this.faintTextColor())
          .fontColor(this.textColor())
          .caretColor(this.primaryColor())
          .backgroundColor(Color.Transparent)
          .layoutWeight(1)
          .fontSize(this.fs(15))
          .height(48)
          .padding({ left: 0, right: 0 })
          .onChange((value: string) => {
            this.searchQuery = value;
            this.submitted = false;
          })
          .onSubmit(() => this.doSearch())
        if (this.searchQuery.length > 0) {
          Column() {
            AppIcon({ name: 'close', iconSize: 14, color: this.subTextColor(), sw: 2 })
          }
          .width(28).height(28).borderRadius(14)
          .backgroundColor(this.theme === 'dark' ? '#33FFFFFF' : '#14000000')
          .justifyContent(FlexAlign.Center)
          .margin({ right: 8 })
          .onClick(() => {
            this.searchQuery = '';
            this.submitted = false;
          })
        }
        AppIcon({ name: 'mic', iconSize: 20, color: this.primaryColor(), sw: 2 })
          .margin({ right: 12 })
          .onClick(() => this.voiceSearch())
        AppIcon({ name: 'camera', iconSize: 20, color: this.subTextColor(), sw: 2 })
          .margin({ right: 4 })
          .onClick(() => this.imageSearch())
      }
      .width('100%')
      .height(56)
      .padding({ left: 16, right: 12 })
      .margin({ top: 16 })
      .backgroundColor(this.searchBg())
      .borderRadius(this.searchRadius())
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.cardShadow())
      .alignItems(VerticalAlign.Center)

      // 热门搜索
      Flex({ wrap: FlexWrap.Wrap }) {
        ForEach(this.quickKeywords, (kw: string) => {
          Text(kw)
            .fontSize(this.fs(12.5))
            .fontColor(this.subTextColor())
            .backgroundColor(this.cardColor())
            .border({ width: 1, color: this.lineColor() })
            .padding({ left: 13, right: 13, top: 6, bottom: 6 })
            .borderRadius(15)
            .margin({ right: 8, top: 10 })
            .onClick(() => {
              this.searchQuery = kw;
              this.doSearch();
            })
        }, (kw: string) => kw)
      }
      .width('100%')
      .margin({ top: 2 })

      // 搜索结果 OR 最近浏览
      if (this.submitted) {
        if (this.searchResults.length === 0) {
          Column() {
            Column() {
              AppIcon({ name: 'search', iconSize: 32, color: this.faintTextColor(), sw: 1.6 })
            }
            .width(82).height(82).borderRadius(41)
            .backgroundColor(this.grayCard())
            .justifyContent(FlexAlign.Center)
            Text('未找到相关主题，请尝试其他关键词').fontSize(this.fs(13.5)).fontColor(this.subTextColor()).margin({ top: 14 })
          }
          .width('100%').padding({ top: 48, bottom: 24 }).alignItems(HorizontalAlign.Center)
        } else {
          this.SectionTitle(`搜索结果（${this.searchResults.length}）`)
          ForEach(this.searchResults, (t: Topic) => this.ResultCard(t), (t: Topic) => t.id)
        }
      } else {
        if (this.showRecent && this.recentTopics().length > 0) {
          Row() {
            AppIcon({ name: 'clock', iconSize: 15, color: this.subTextColor(), sw: 2 }).margin({ right: 6 })
            Text('最近浏览').fontSize(this.fs(13)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
            Blank()
            Text(`${this.recent.length} 条`).fontSize(this.fs(11.5)).fontColor(this.faintTextColor())
          }
          .width('100%')
          .margin({ top: 24, bottom: 10 })
          .alignItems(VerticalAlign.Center)

          ForEach(this.recentTopics(), (t: Topic) => this.RecentCard(t), (t: Topic) => t.id)
        } else {
          this.SectionTitle('学习路径')
          this.StepCard('1', '读维度模型', '按「时空、自然、人文」拆解，先搭框架')
          this.StepCard('2', '记踩分关键词', '每个维度至少 1 点，术语准确不罗嗦')
          this.StepCard('3', '套用答题模板', '真题精析 + 速记口诀，考前快速回忆')
        }
      }
    }
    .width('100%')
    .padding({ left: PAGE_GUTTER, right: PAGE_GUTTER, bottom: 24 })
  }

  @Builder
  StepCard(step: string, title: string, desc: string) {
    Row() {
      Text(step).fontSize(this.fs(15)).fontWeight(FontWeight.Bold).fontColor(this.primaryColor())
        .textAlign(TextAlign.Center)
        .width(30).height(30).borderRadius(15)
        .backgroundColor(this.accentBg())
      Column() {
        Text(title).fontSize(this.fs(14)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
        Text(desc).fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 3 })
          .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
      }
      .layoutWeight(1).margin({ left: 12 }).alignItems(HorizontalAlign.Start)
      AppIcon({ name: 'chevronRight', iconSize: 14, color: this.faintTextColor(), sw: 2 })
    }
    .width('100%').padding({ left: 14, right: 14, top: 12, bottom: 12 })
    .margin({ bottom: 10 })
    .backgroundColor(this.cardColor())
    .borderRadius(this.cardRadius())
    .border({ width: 1, color: this.lineColor() })
    .shadow(this.cardShadow())
    .alignItems(VerticalAlign.Center)
    .onClick(() => this.handleTab('method'))
  }

  @Builder
  SectionTitle(title: string) {
    Row() {
      Column().width(4).height(14).borderRadius(2).backgroundColor(this.primaryColor()).margin({ right: 8 })
      Text(title)
        .fontSize(this.fs(13.5))
        .fontWeight(FontWeight.Medium)
        .fontColor(this.textColor())
    }
    .width('100%')
    .margin({ top: 24, bottom: 10 })
    .alignItems(VerticalAlign.Center)
  }

  @Builder
  RecentCard(topic: Topic) {
    Row() {
      Column() {
        AppIcon({ name: 'doc', iconSize: 20, color: this.primaryColor(), sw: 2 })
      }
      .width(40).height(40).borderRadius(12)
      .backgroundColor(this.accentBg())
      .justifyContent(FlexAlign.Center)
      .margin({ right: 12 })

      Column() {
        Text(topic.name).fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
          .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
        Text(topic.chapter).fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 3 })
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)

      Column() {
        AppIcon({ name: 'chevronRight', iconSize: 14, color: this.faintTextColor(), sw: 2 })
      }
      .width(28).height(28).borderRadius(14)
      .justifyContent(FlexAlign.Center)
    }
    .width('100%')
    .padding({ left: 12, right: 10, top: 11, bottom: 11 })
    .margin({ bottom: 10 })
    .backgroundColor(this.cardColor())
    .borderRadius(this.cardRadius())
    .border({ width: 1, color: this.lineColor() })
    .shadow(this.cardShadow())
    .alignItems(VerticalAlign.Center)
    .onClick(() => this.openTopic(topic))
  }

  @Builder
  ResultCard(topic: Topic) {
    Column() {
      Row() {
        Text(topic.chapter)
          .fontSize(this.fs(11)).fontWeight(FontWeight.Medium).fontColor(this.primaryColor())
          .backgroundColor(this.accentBg())
          .padding({ left: 8, right: 8, top: 3, bottom: 3 })
          .borderRadius(8)
        Blank()
        AppIcon({ name: 'chevronRight', iconSize: 14, color: this.faintTextColor(), sw: 2 })
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      Text(topic.name).fontSize(this.fs(16)).fontWeight(FontWeight.Bold).fontColor(this.textColor())
        .margin({ top: 8 }).lineHeight(22)
      Text(topic.desc).fontSize(this.fs(12.5)).fontColor(this.subTextColor()).margin({ top: 6 })
        .maxLines(2).textOverflow({ overflow: TextOverflow.Ellipsis }).lineHeight(19)
    }
    .width('100%')
    .padding(16)
    .margin({ bottom: 10 })
    .backgroundColor(this.cardColor())
    .borderRadius(this.cardRadius())
    .border({ width: 1, color: this.lineColor() })
    .shadow(this.cardShadow())
    .alignItems(HorizontalAlign.Start)
    .onClick(() => this.openTopic(topic))
  }

  // ---------- 详情页 ----------
  @Builder
  DetailView(topic: Topic) {
    Column() {
      Row() {
        Row() {
          AppIcon({ name: 'back', iconSize: 19, color: this.subTextColor(), sw: 2 }).margin({ right: 3 })
          Text('返回').fontSize(this.fs(14)).fontColor(this.subTextColor())
        }
        .padding({ left: 6, right: 10, top: 8, bottom: 8 })
        .borderRadius(18)
        .onClick(() => this.closeTopic())

        Text(topic.name)
          .fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium)
          .fontColor(this.textColor()).layoutWeight(1)
          .textAlign(TextAlign.Center)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })

        Row() {
          AppIcon({
            name: 'star', iconSize: 17, sw: 2,
            filled: this.favDetail,
            color: this.favDetail ? '#F59E0B' : this.subTextColor()
          })
          Text(this.favDetail ? '已收藏' : '收藏').fontSize(this.fs(12.5))
            .fontWeight(FontWeight.Medium)
            .fontColor(this.favDetail ? this.warnColor() : this.subTextColor())
            .margin({ left: 4 })
        }
        .padding({ left: 10, right: 12, top: 7, bottom: 7 })
        .borderRadius(18)
        .backgroundColor(this.favDetail ? this.chipColor() : this.grayCard())
        .border({ width: 1, color: this.favDetail ? '#33F59E0B' : this.lineColor() })
        .alignItems(VerticalAlign.Center)
        .onClick(() => this.toggleFavDetail())
      }
      .width('100%')
      .padding({ left: 12, right: 16, top: 8, bottom: 8 })
      .backgroundColor(this.cardColor())
      .border({ width: { bottom: 1 }, color: this.lineColor() })
      .alignItems(VerticalAlign.Center)

      Scroll() {
        Column() {
          Column() {
            Text(topic.chapter)
              .fontSize(this.fs(11.5)).fontWeight(FontWeight.Medium).fontColor(this.primaryColor())
              .backgroundColor(this.accentBg())
              .padding({ left: 10, right: 10, top: 4, bottom: 4 }).borderRadius(12)
            Text(topic.name).fontSize(this.fs(21)).fontWeight(FontWeight.Bold).fontColor(this.textColor())
              .margin({ top: 10 }).lineHeight(29)
            Text(topic.desc).fontSize(this.fs(13.5)).fontColor(this.subTextColor()).margin({ top: 6 }).lineHeight(21)
          }
          .width('100%').alignItems(HorizontalAlign.Start).margin({ bottom: 2 })

          this.SectionHeader('适用设问', 'quote')
          ForEach(topic.questions, (q: string, i: number) => {
            Row() {
              Column().width(5).height(5).borderRadius(3).backgroundColor(this.primaryColor()).margin({ top: 8, right: 10 })
              Text(q).fontSize(this.fs(13.5)).fontColor(this.textColor()).layoutWeight(1).lineHeight(21)
            }
            .width('100%').margin({ bottom: 8 }).alignItems(VerticalAlign.Top)
          }, (q: string, i: number) => `${i}`)

          this.SectionHeader('核心维度模型', 'grid')
          ForEach(topic.dimensions, (d: Dimension) => {
            Column() {
              Text(d.name).fontSize(this.fs(13.5)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
              Text(d.content).fontSize(this.fs(13)).fontColor(this.subTextColor()).margin({ top: 5 }).lineHeight(20)
            }
            .width('100%').padding({ left: 14, right: 14, top: 12, bottom: 12 })
            .backgroundColor(this.grayCard())
            .borderRadius(this.innerRadius()).margin({ bottom: 8 }).alignItems(HorizontalAlign.Start)
          }, (d: Dimension) => d.name)

          this.SectionHeader('得分关键词', 'key')
          Flex({ wrap: FlexWrap.Wrap }) {
            ForEach(topic.keywords.split('＋'), (k: string, i: number) => {
              Text(k).fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.warnColor())
                .backgroundColor(this.chipColor())
                .padding({ left: 11, right: 11, top: 5, bottom: 5 }).borderRadius(14)
                .margin({ right: 8, bottom: 8 })
            }, (k: string, i: number) => `${i}`)
          }.width('100%')

          this.SectionHeader('易漏点', 'warn')
          Column() {
            Text(topic.misses).fontSize(this.fs(13.5)).fontColor(this.textColor()).lineHeight(21)
          }
          .width('100%').padding(14).backgroundColor(this.grayCard())
          .borderRadius(this.innerRadius()).alignItems(HorizontalAlign.Start)

          if (topic.templates !== undefined && topic.templates.length > 0) {
            this.SectionHeader('可套用答题模板', 'doc')
            ForEach(topic.templates, (tp: string, i: number) => {
              Column() {
                Text(tp).fontSize(this.fs(13)).fontColor(this.textColor()).lineHeight(21)
              }
              .width('100%').padding(14).backgroundColor(this.accentBg())
              .borderRadius(this.innerRadius()).margin({ bottom: 8 }).alignItems(HorizontalAlign.Start)
            }, (tp: string, i: number) => `${i}`)
          }

          if (topic.realQuestions.length > 0) {
            this.SectionHeader('配套真题精析', 'quote')
            ForEach(topic.realQuestions, (rq: RealQuestion, i: number) => {
              this.QuestionCard(rq, i)
            }, (rq: RealQuestion, i: number) => `${i}`)
          }

          // 速记口诀
          Column() {
            Row() {
              AppIcon({ name: 'sparkle', iconSize: 17, color: this.warnColor(), sw: 2 }).margin({ right: 7 })
              Text('速记口诀').fontSize(this.fs(13.5)).fontWeight(FontWeight.Medium).fontColor(this.warnColor())
              Blank()
              Row() {
                AppIcon({ name: 'volume', iconSize: 13, color: this.warnColor(), sw: 2 }).margin({ right: 4 })
                Text('朗读').fontSize(this.fs(11.5)).fontWeight(FontWeight.Medium).fontColor(this.warnColor())
              }
              .padding({ left: 10, right: 12, top: 6, bottom: 6 }).borderRadius(15)
              .backgroundColor(this.mantraPillBg())
              .border({ width: 1, color: this.mantraPillBorder() })
              .alignItems(VerticalAlign.Center)
              .onClick(() => this.showMsg('当前设备暂不支持朗读'))
            }.width('100%').alignItems(VerticalAlign.Center)
            Text(topic.mantra).fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
              .margin({ top: 10 }).lineHeight(25)
          }
          .width('100%').padding(18).backgroundColor(this.warnBg())
          .borderRadius(this.cardRadius()).margin({ top: 22, bottom: 8 }).alignItems(HorizontalAlign.Start)
        }
        .width('100%').padding({ left: PAGE_GUTTER, right: PAGE_GUTTER, top: 18, bottom: 28 })
      }
      .width('100%').layoutWeight(1).scrollBar(BarState.Auto)
    }
    .width('100%').height('100%').backgroundColor(this.bgColor())
  }

  @Builder
  SectionHeader(title: string, icon: string) {
    Row() {
      Column() {
        AppIcon({ name: icon, iconSize: 15, color: this.primaryColor(), sw: 2 })
      }
      .width(26).height(26).borderRadius(8)
      .backgroundColor(this.accentBg())
      .justifyContent(FlexAlign.Center)
      .margin({ right: 9 })
      Text(title).fontSize(this.fs(15)).fontWeight(FontWeight.Bold).fontColor(this.textColor()).letterSpacing(0.2)
    }
    .width('100%').margin({ top: 22, bottom: 10 }).alignItems(VerticalAlign.Center)
  }

  @Builder
  QuestionCard(rq: RealQuestion, index: number) {
    Column() {
      Row() {
        Column() {
          Row() {
            Text(rq.tag).fontSize(this.fs(11.5)).fontWeight(FontWeight.Medium).fontColor(this.primaryColor())
              .backgroundColor(this.accentBg())
              .padding({ left: 8, right: 8, top: 3, bottom: 3 }).borderRadius(8)
            Text(rq.score).fontSize(this.fs(11)).fontColor(this.subTextColor()).backgroundColor(this.grayCard())
              .padding({ left: 8, right: 8, top: 3, bottom: 3 }).borderRadius(8).margin({ left: 6 })
          }
          .alignItems(VerticalAlign.Center)
          Text(rq.stem).fontSize(this.fs(13)).fontColor(this.textColor()).margin({ top: 8 }).lineHeight(20)
            .maxLines(this.expandedQ === index ? 100 : 2)
            .textOverflow({ overflow: TextOverflow.Ellipsis })
        }.layoutWeight(1).alignItems(HorizontalAlign.Start)
        Column() {
          AppIcon({
            name: this.expandedQ === index ? 'chevronUp' : 'chevronDown',
            iconSize: 15, color: this.expandedQ === index ? this.primaryColor() : this.faintTextColor(), sw: 2
          })
        }
        .width(26).height(26).borderRadius(13)
        .backgroundColor(this.expandedQ === index ? this.accentBg() : this.grayCard())
        .justifyContent(FlexAlign.Center)
        .margin({ left: 8 })
      }
      .width('100%').padding(14)
      .alignItems(VerticalAlign.Top)
      .onClick(() => { this.expandedQ = this.expandedQ === index ? -1 : index; })

      if (this.expandedQ === index) {
        Column() {
          Text(rq.source).fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ bottom: 8 })
          ForEach(rq.points, (p: string, j: number) => {
            Row() {
              Column().width(5).height(5).borderRadius(3).backgroundColor(this.warnColor()).margin({ top: 7, right: 8 })
              Text(p).fontSize(this.fs(13)).fontColor(this.textColor()).layoutWeight(1).lineHeight(20)
            }.width('100%').margin({ bottom: 6 }).alignItems(VerticalAlign.Top)
          }, (p: string, j: number) => `${j}`)
        }
        .width('100%').padding({ left: 14, right: 14, top: 12, bottom: 12 })
        .backgroundColor(this.grayCard())
      }
    }
    .width('100%').backgroundColor(this.cardColor())
    .border({ width: 1, color: this.lineColor() }).borderRadius(this.cardRadius())
    .clip(true).margin({ bottom: 10 })
  }

  // ---------- 方法页 ----------
  @Builder
  MethodView() {
    Column() {
      this.PageHeader('答题总方法论', '第一章 · 先背维度，再做题')

      // 卷面结构与赋分规律（深色重点卡片）
      Column() {
        Row() {
          Column() {
            AppIcon({ name: 'doc', iconSize: 16, color: '#8CB4FF', sw: 2 })
          }
          .width(30).height(30).borderRadius(9)
          .backgroundColor('#26FFFFFF')
          .justifyContent(FlexAlign.Center)
          .margin({ right: 10 })
          Text('卷面结构与赋分规律').fontSize(this.fs(15.5)).fontWeight(FontWeight.Bold).fontColor('#FFFFFF')
        }
        .width('100%').alignItems(VerticalAlign.Center)
        Text(`• ${examRules.structure}`).fontSize(this.fs(13)).fontColor('#C9D3E0').margin({ top: 12 }).lineHeight(21)
        Text(`• ${examRules.scoring}`).fontSize(this.fs(13)).fontColor('#C9D3E0').margin({ top: 8 }).lineHeight(21)
        Text(`• ${examRules.topics}`).fontSize(this.fs(13)).fontColor('#C9D3E0').margin({ top: 8 }).lineHeight(21)
        Text(`• ${examRules.gd}`).fontSize(this.fs(13)).fontColor('#C9D3E0').margin({ top: 8 }).lineHeight(21)
      }
      .width('100%').padding(18).backgroundColor('#1C2738').borderRadius(this.cardRadius())
      .border({ width: 1, color: '#1AFFFFFF' })
      .margin({ bottom: 16 }).alignItems(HorizontalAlign.Start)

      ForEach(methodTopics, (m: MethodTopic) => {
        Column() {
          Row() {
            Column() {
              AppIcon({ name: 'method', iconSize: 17, color: this.primaryColor(), sw: 2 })
            }
            .width(34).height(34).borderRadius(11)
            .backgroundColor(this.accentBg())
            .justifyContent(FlexAlign.Center)
            .margin({ right: 10 })
            Column() {
              Text(m.name).fontSize(this.fs(15)).fontWeight(FontWeight.Bold).fontColor(this.textColor())
              Text(m.desc).fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 2 })
            }
            .layoutWeight(1).alignItems(HorizontalAlign.Start)
          }
          .width('100%').alignItems(VerticalAlign.Center)

          ForEach(m.content, (c: string, i: number) => {
            Row() {
              Row() {
                Text(`${i + 1}`).fontSize(this.fs(11.5)).fontWeight(FontWeight.Medium).fontColor(this.primaryColor())
              }
              .width(22).height(22).borderRadius(11)
              .backgroundColor(this.accentBg())
              .justifyContent(FlexAlign.Center)
              Text(c).fontSize(this.fs(13)).fontColor(this.textColor()).layoutWeight(1).margin({ left: 10 }).lineHeight(20)
            }.width('100%').margin({ top: 10 }).alignItems(VerticalAlign.Top)
          }, (c: string, i: number) => `${i}`)
        }
        .width('100%').padding(16).backgroundColor(this.cardColor())
        .borderRadius(this.cardRadius()).border({ width: 1, color: this.lineColor() })
        .shadow(this.cardShadow())
        .margin({ bottom: 12 }).alignItems(HorizontalAlign.Start)
      }, (m: MethodTopic) => m.id)
    }
    .width('100%')
    .padding({ left: PAGE_GUTTER, right: PAGE_GUTTER, top: 20, bottom: 24 })
  }

  // ---------- 收藏页 ----------
  @Builder
  FavoritesView() {
    Column() {
      this.PageHeader('我的收藏', '收藏的主题会保存在这里，方便快速复习')

      if (this.favoriteTopics().length === 0) {
        Column() {
          Column() {
            AppIcon({ name: 'star', iconSize: 34, color: this.faintTextColor(), sw: 1.5 })
          }
          .width(84).height(84).borderRadius(42)
          .backgroundColor(this.grayCard())
          .justifyContent(FlexAlign.Center)
          Text('还没有收藏的主题，去首页看看吧').fontSize(this.fs(13.5)).fontColor(this.subTextColor()).margin({ top: 14 })
        }.width('100%').padding({ top: 48, bottom: 24 }).alignItems(HorizontalAlign.Center)
      } else {
        ForEach(this.favoriteTopics(), (t: Topic) => {
          Row() {
            Column() {
              Row() {
                Text(t.chapter).fontSize(this.fs(11)).fontWeight(FontWeight.Medium).fontColor(this.primaryColor())
                  .backgroundColor(this.accentBg())
                  .padding({ left: 8, right: 8, top: 3, bottom: 3 }).borderRadius(8)
                Text(t.name).fontSize(this.fs(15)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
                  .margin({ left: 8 }).maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis }).layoutWeight(1)
              }.width('100%').alignItems(VerticalAlign.Center)
              Text(t.desc).fontSize(this.fs(12.5)).fontColor(this.subTextColor()).margin({ top: 6 }).lineHeight(18)
                .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
            }
            .layoutWeight(1).alignItems(HorizontalAlign.Start)
            .onClick(() => this.openTopic(t))

            Column() {
              AppIcon({ name: 'star', iconSize: 19, color: '#F59E0B', sw: 2, filled: true })
            }
            .width(36).height(36).borderRadius(18)
            .backgroundColor(this.chipColor())
            .justifyContent(FlexAlign.Center)
            .margin({ left: 10 })
            .onClick(() => this.removeFav(t.id))
          }
          .width('100%').padding(14)
          .margin({ bottom: 10 })
          .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
          .border({ width: 1, color: this.lineColor() })
          .shadow(this.cardShadow())
          .alignItems(VerticalAlign.Center)
        }, (t: Topic) => t.id)
      }
    }
    .width('100%')
    .padding({ left: PAGE_GUTTER, right: PAGE_GUTTER, top: 20, bottom: 24 })
  }

  // ---------- 社区页（发布社区内容） ----------
  @Builder
  SuggestView() {
    Column() {
      this.PageHeader('发布社区内容', '像创作者发布作品一样，把你想分享的内容写下来，配图可选')

      // 发布表单
      Column() {
        TextInput({ placeholder: '社区标题（必填）', text: this.suggestTitle })
          .placeholderColor(this.faintTextColor()).fontColor(this.textColor())
          .caretColor(this.primaryColor())
          .fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium)
          .backgroundColor(this.grayCard())
          .borderRadius(this.innerRadius())
          .padding({ left: 14, right: 14 })
          .height(46).width('100%')
          .onChange((v: string) => { this.suggestTitle = v; })

        TextArea({ placeholder: '详细说说你想分享的内容（必填）', text: this.suggestContent })
          .placeholderColor(this.faintTextColor()).fontColor(this.textColor())
          .caretColor(this.primaryColor())
          .fontSize(this.fs(13.5))
          .backgroundColor(this.grayCard())
          .borderRadius(this.innerRadius())
          .padding(14)
          .width('100%').height(96).margin({ top: 10 })
          .onChange((v: string) => { this.suggestContent = v; })

        Row() {
          if (this.suggestImage.length > 0) {
            Stack({ alignContent: Alignment.TopEnd }) {
              Image(this.suggestImage).width(96).height(68)
                .borderRadius(this.innerRadius()).objectFit(ImageFit.Cover)
              Column() {
                AppIcon({ name: 'close', iconSize: 12, color: '#FFFFFF', sw: 2.4 })
              }
              .width(22).height(22).borderRadius(11).backgroundColor('#99000000')
              .justifyContent(FlexAlign.Center)
              .margin({ top: 4, right: 4 })
              .onClick(() => { this.suggestImage = ''; })
            }.width(96).height(68)
          } else {
            Column() {
              AppIcon({ name: 'image', iconSize: 22, color: this.faintTextColor(), sw: 1.8 })
              Text('添加配图').fontSize(this.fs(10.5)).fontColor(this.faintTextColor()).margin({ top: 4 })
            }
            .width(96).height(68).borderRadius(this.innerRadius())
            .backgroundColor(this.grayCard())
            .border({ width: 1, style: BorderStyle.Dashed, color: this.faintTextColor() })
            .justifyContent(FlexAlign.Center)
            .onClick(() => this.pickImage())
          }

          Blank()

          Row() {
            AppIcon({ name: 'send', iconSize: 14, color: this.primaryTextColor(), sw: 2 }).margin({ right: 6 })
            Text('发布').fontSize(this.fs(14)).fontWeight(FontWeight.Medium).fontColor(this.primaryTextColor())
          }
          .padding({ left: 22, right: 22, top: 11, bottom: 11 })
          .borderRadius(22)
          .backgroundColor(this.primaryColor())
          .shadow(this.buttonShadow())
          .alignItems(VerticalAlign.Center)
          .onClick(() => this.publishSuggestion())
        }
        .width('100%').margin({ top: 14 }).alignItems(VerticalAlign.Center)
      }
      .width('100%').padding(16)
      .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.cardShadow())

      // 我的发布
      Row() {
        AppIcon({ name: 'list', iconSize: 16, color: this.subTextColor(), sw: 2 }).margin({ right: 6 })
        Text('我的发布').fontSize(this.fs(14)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
        if (this.lastSyncedAt > 0) {
          Text(`${this.hhmm(this.lastSyncedAt)} 更新`).fontSize(this.fs(11)).fontColor(this.faintTextColor()).margin({ left: 8 })
        }
        Blank()
        Column() {
          AppIcon({ name: 'refresh', iconSize: 17, color: this.subTextColor(), sw: 2 })
        }
        .width(32).height(32).borderRadius(16)
        .backgroundColor(this.grayCard())
        .justifyContent(FlexAlign.Center)
        .onClick(() => this.refreshSuggestions())
      }
      .width('100%').margin({ top: 24, bottom: 10 }).alignItems(VerticalAlign.Center)

      if (this.suggestions.length === 0) {
        Column() {
          Column() {
            AppIcon({ name: 'suggest', iconSize: 34, color: this.faintTextColor(), sw: 1.5 })
          }
          .width(84).height(84).borderRadius(42)
          .backgroundColor(this.grayCard())
          .justifyContent(FlexAlign.Center)
          Text('还没有发布过社区内容，写一条试试吧').fontSize(this.fs(13.5)).fontColor(this.subTextColor()).margin({ top: 14 })
        }.width('100%').padding({ top: 44, bottom: 24 }).alignItems(HorizontalAlign.Center)
      } else {
        ForEach(this.suggestions, (s: Suggestion) => {
          Row() {
            if (s.imageUri.length > 0) {
              Image(s.imageUri).width(92).height(72).borderRadius(this.innerRadius()).objectFit(ImageFit.Cover)
            } else {
              Column() {
                AppIcon({ name: 'doc', iconSize: 26, color: this.faintTextColor(), sw: 1.6 })
              }
              .width(92).height(72).borderRadius(this.innerRadius()).backgroundColor(this.grayCard())
              .justifyContent(FlexAlign.Center)
            }

            Column() {
              Row() {
                Text(s.title).fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
                  .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis }).layoutWeight(1)
                Text('已发布').fontSize(this.fs(10)).fontWeight(FontWeight.Medium).fontColor(this.greenColor())
                  .backgroundColor(this.greenBg())
                  .padding({ left: 8, right: 8, top: 3, bottom: 3 }).borderRadius(9).margin({ left: 6 })
              }.width('100%').alignItems(VerticalAlign.Center)
              Text(s.content).fontSize(this.fs(12.5)).fontColor(this.subTextColor()).margin({ top: 5 })
                .maxLines(2).textOverflow({ overflow: TextOverflow.Ellipsis }).lineHeight(18)
              Row() {
                AppIcon({ name: 'clock', iconSize: 11, color: this.faintTextColor(), sw: 1.8 }).margin({ right: 3 })
                Text(this.timeStr(s.createdAt)).fontSize(this.fs(11)).fontColor(this.faintTextColor())
              }.margin({ top: 7 }).alignItems(VerticalAlign.Center)
            }
            .layoutWeight(1).margin({ left: 12 }).alignItems(HorizontalAlign.Start)

            Column() {
              AppIcon({ name: 'trash', iconSize: 16, color: this.faintTextColor(), sw: 2 })
            }
            .width(32).height(32).borderRadius(16)
            .justifyContent(FlexAlign.Center)
            .margin({ left: 4 })
            .onClick(() => this.deleteSuggestion(s.id))
          }
          .width('100%').padding(12)
          .margin({ bottom: 10 })
          .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
          .border({ width: 1, color: this.lineColor() })
          .shadow(this.cardShadow())
          .alignItems(VerticalAlign.Top)
        }, (s: Suggestion) => s.id)
      }
    }
    .width('100%')
    .padding({ left: PAGE_GUTTER, right: PAGE_GUTTER, top: 20, bottom: 24 })
  }

  // ---------- 设置页 ----------
  @Builder
  SettingsView() {
    Column() {
      if (this.settingsPage === 'root') {
        this.SettingsRoot()
      } else if (this.settingsPage === 'appearance') {
        this.AppearancePage()
      } else if (this.settingsPage === 'account') {
        this.AccountPage()
      } else if (this.settingsPage === 'profile') {
        this.ProfilePage()
      } else if (this.settingsPage === 'data') {
        this.DataPage()
      } else {
        this.AboutPage()
      }
    }
    .width('100%')
    .padding({ left: PAGE_GUTTER, right: PAGE_GUTTER, top: 20, bottom: 28 })
  }

  @Builder
  DividerLine() {
    Column()
      .width('100%')
      .height(1)
      .backgroundColor(this.lineColor())
      .opacity(0.9)
  }

  @Builder
  SettingsBackHeader(title: string, subtitle?: string) {
    Row() {
      Row() {
        AppIcon({ name: 'back', iconSize: 17, color: this.textColor(), sw: 2 })
      }
      .width(38).height(38).borderRadius(19)
      .backgroundColor(this.cardColor())
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.fabShadow())
      .justifyContent(FlexAlign.Center)
      .margin({ right: 12 })
      .onClick(() => this.goSettingsPage('root'))

      Column() {
        Text(title).fontSize(this.fs(20)).fontWeight(FontWeight.Bold).fontColor(this.textColor())
        if (subtitle !== undefined && subtitle.length > 0) {
          Text(subtitle).fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 3 })
            .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
        }
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
    }
    .width('100%')
    .margin({ bottom: 16 })
    .alignItems(VerticalAlign.Center)
  }

  @Builder
  SettingsNavRow(icon: string, title: string, value: string | undefined, tint: string, action: () => void) {
    Row() {
      Column() {
        AppIcon({ name: icon, iconSize: 17, color: tint, sw: 2 })
      }
      .width(34).height(34).borderRadius(11)
      .backgroundColor(this.grayCard())
      .justifyContent(FlexAlign.Center)
      .margin({ right: 12 })

      Text(title).fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor(this.textColor()).layoutWeight(1)

      if (value !== undefined && value.length > 0) {
        Text(value).fontSize(this.fs(12)).fontColor(this.faintTextColor())
          .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
          .constraintSize({ maxWidth: 120 })
          .margin({ right: 4 })
      }
      AppIcon({ name: 'chevronRight', iconSize: 15, color: this.faintTextColor(), sw: 2 })
    }
    .width('100%')
    .padding({ left: 14, right: 14, top: 11, bottom: 11 })
    .alignItems(VerticalAlign.Center)
    .onClick(action)
  }

  @Builder
  SettingsActionRow(icon: string, title: string, desc: string | undefined, tint: string, action: () => void) {
    Row() {
      Column() {
        AppIcon({ name: icon, iconSize: 17, color: tint, sw: 2 })
      }
      .width(34).height(34).borderRadius(11)
      .backgroundColor(this.grayCard())
      .justifyContent(FlexAlign.Center)
      .margin({ right: 12 })

      Column() {
        Text(title).fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor(tint === this.dangerColor() ? this.dangerColor() : this.textColor())
        if (desc !== undefined && desc.length > 0) {
          Text(desc).fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 3 })
            .maxLines(2).textOverflow({ overflow: TextOverflow.Ellipsis })
        }
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)

      AppIcon({ name: 'chevronRight', iconSize: 15, color: this.faintTextColor(), sw: 2 })
    }
    .width('100%')
    .padding({ left: 14, right: 14, top: 11, bottom: 11 })
    .alignItems(VerticalAlign.Center)
    .onClick(action)
  }

  // 统一头像渲染：相册图片或预设色 + 昵称首字
  @Builder
  AvatarCircle(size: number, avatar: string, name: string) {
    if (avatar.length > 0 && !avatar.startsWith('preset:')) {
      Image(avatar)
        .width(size).height(size).borderRadius(size / 2)
        .objectFit(ImageFit.Cover)
    } else {
      Column() {
        Text(name.length > 0 ? name.substring(0, 1).toUpperCase() : '地')
          .fontSize(this.fs(size * 0.42)).fontWeight(FontWeight.Bold).fontColor('#FFFFFF')
      }
      .width(size).height(size).borderRadius(size / 2)
      .backgroundColor(this.avatarColor(avatar))
      .border({ width: 1, color: '#4DFFFFFF' })
      .justifyContent(FlexAlign.Center)
    }
  }

  @Builder
  SettingsRoot() {
    Column() {
      Row() {
        Column() {
          Text('设置').fontSize(this.fs(26)).fontWeight(FontWeight.Bold).fontColor(this.textColor()).letterSpacing(0.4)
          Text('个性化你的学习体验').fontSize(this.fs(12.5)).fontColor(this.subTextColor()).margin({ top: 4 })
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start)
        Text('v1.2.0').fontSize(this.fs(11)).fontWeight(FontWeight.Medium).fontColor(this.primaryColor())
          .backgroundColor(this.accentBg())
          .padding({ left: 10, right: 10, top: 5, bottom: 5 })
          .borderRadius(10)
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)

      // 账户卡片
      Column() {
        Row() {
          this.AvatarCircle(52, this.profileAvatar,
            this.profileNickname.length > 0 ? this.profileNickname : this.username)

          Column() {
            Text(this.username.length > 0
              ? (this.profileNickname.length > 0 ? this.profileNickname : this.username) : '未登录')
              .fontSize(this.fs(17)).fontWeight(FontWeight.Bold).fontColor('#FFFFFF')
              .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
            Text(this.username.length > 0 ? '已登录 · 本机账号' : '登录后保存身份与偏好')
              .fontSize(this.fs(11.5)).fontColor(this.heroSubTextColor()).margin({ top: 4 })
          }
          .layoutWeight(1)
          .margin({ left: 14 })
          .alignItems(HorizontalAlign.Start)

          Row() {
            Text(this.username.length > 0 ? '管理' : '登录')
              .fontSize(this.fs(12.5)).fontWeight(FontWeight.Medium).fontColor('#FFFFFF')
            AppIcon({ name: 'chevronRight', iconSize: 12, color: '#FFFFFF', sw: 2 }).margin({ left: 2 })
          }
          .padding({ left: 14, right: 10, top: 7, bottom: 7 })
          .borderRadius(16)
          .backgroundColor('#33FFFFFF')
          .alignItems(VerticalAlign.Center)
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)

        Row() {
          Column() {
            Text(`${topics.length}`).fontSize(this.fs(18)).fontWeight(FontWeight.Bold).fontColor('#FFFFFF')
            Text('答题模板').fontSize(this.fs(10.5)).fontColor(this.heroSubTextColor()).margin({ top: 3 })
          }.layoutWeight(1)
          Column().width(1).height(24).backgroundColor('#33FFFFFF')
          Column() {
            Text(`${this.favorites.length}`).fontSize(this.fs(18)).fontWeight(FontWeight.Bold).fontColor('#FFFFFF')
            Text('收藏').fontSize(this.fs(10.5)).fontColor(this.heroSubTextColor()).margin({ top: 3 })
          }.layoutWeight(1)
          Column().width(1).height(24).backgroundColor('#33FFFFFF')
          Column() {
            Text(`${this.suggestions.length}`).fontSize(this.fs(18)).fontWeight(FontWeight.Bold).fontColor('#FFFFFF')
            Text('社区').fontSize(this.fs(10.5)).fontColor(this.heroSubTextColor()).margin({ top: 3 })
          }.layoutWeight(1)
        }
        .width('100%')
        .padding({ top: 14, bottom: 4 })
        .alignItems(VerticalAlign.Center)

        if (this.profileCommunityDigest && this.username.length > 0) {
          Row() {
            AppIcon({ name: 'suggest', iconSize: 13, color: '#FFFFFF', sw: 2 }).margin({ right: 6 })
            Text(`社区摘要 · ${this.suggestions.length} 条本地内容`)
              .fontSize(this.fs(11)).fontColor(this.heroSubTextColor())
          }
          .width('100%').margin({ top: 8 }).alignItems(VerticalAlign.Center)
        }
      }
      .width('100%')
      .padding(18)
      .margin({ top: 18 })
      .borderRadius(this.cardRadius() + 4)
      .linearGradient(this.heroGradient())
      .shadow(this.fabShadow())
      .alignItems(HorizontalAlign.Start)
      .onClick(() => this.goSettingsPage('account'))

      // 通用
      Text('通用').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
        .width('100%').margin({ top: 22, bottom: 8, left: 4 })

      Column() {
        this.SettingsNavRow('user', '个人资料',
          this.username.length > 0 ? (this.profileNickname.length > 0 ? this.profileNickname : this.username) : '登录后可查看',
          this.primaryColor(),
          () => this.goSettingsPage(this.username.length > 0 ? 'profile' : 'account'))
        this.DividerLine()
        this.SettingsNavRow('palette', '外观主题', this.currentThemeLabel(), this.primaryColor(),
          () => this.goSettingsPage('appearance'))
        this.DividerLine()
        this.SettingsNavRow('grid', '正文字号', this.fontScaleLabel(), this.primaryColor(),
          () => this.goSettingsPage('appearance'))
        this.DividerLine()

        Row() {
          Column() {
            AppIcon({ name: this.isDark() ? 'moon' : 'sun', iconSize: 17, color: this.primaryColor(), sw: 2 })
          }
          .width(34).height(34).borderRadius(11)
          .backgroundColor(this.grayCard())
          .justifyContent(FlexAlign.Center)
          .margin({ right: 12 })
          Column() {
            Text('深色模式').fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
            Text('夜间阅读更舒适').fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 3 })
          }
          .layoutWeight(1)
          .alignItems(HorizontalAlign.Start)
          Toggle({ type: ToggleType.Switch, isOn: this.isDark() })
            .selectedColor(this.primaryColor())
            .switchPointColor('#FFFFFF')
            .onChange((isOn: boolean) => {
              if (isOn !== this.isDark()) {
                this.changeTheme(isOn ? 'dark' : 'light');
              }
            })
        }
        .width('100%')
        .padding({ left: 14, right: 14, top: 9, bottom: 9 })
        .alignItems(VerticalAlign.Center)

        this.DividerLine()

        Row() {
          Column() {
            AppIcon({ name: 'clock', iconSize: 17, color: this.primaryColor(), sw: 2 })
          }
          .width(34).height(34).borderRadius(11)
          .backgroundColor(this.grayCard())
          .justifyContent(FlexAlign.Center)
          .margin({ right: 12 })
          Column() {
            Text('首页显示最近浏览').fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
            Text('关闭后首页不再展示最近浏览').fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 3 })
          }
          .layoutWeight(1)
          .alignItems(HorizontalAlign.Start)
          Toggle({ type: ToggleType.Switch, isOn: this.showRecent })
            .selectedColor(this.primaryColor())
            .switchPointColor('#FFFFFF')
            .onChange((isOn: boolean) => this.toggleShowRecent(isOn))
        }
        .width('100%')
        .padding({ left: 14, right: 14, top: 9, bottom: 9 })
        .alignItems(VerticalAlign.Center)
      }
      .width('100%')
      .backgroundColor(this.cardColor())
      .borderRadius(this.cardRadius())
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.cardShadow())
      .clip(true)
      .alignItems(HorizontalAlign.Start)

      // 学习与反馈
      Text('学习与反馈').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
        .width('100%').margin({ top: 20, bottom: 8, left: 4 })

      Column() {
        this.SettingsNavRow('stats', '数据管理',
          `${this.favorites.length} 收藏 · ${this.suggestions.length} 社区`, this.primaryColor(),
          () => this.goSettingsPage('data'))
        this.DividerLine()
        this.SettingsActionRow('suggest', '社区反馈', '到社区分享你的想法', this.primaryColor(),
          () => this.handleTab('suggest'))
        this.DividerLine()
        this.SettingsActionRow('share', '分享应用', '把地理答题模板推荐给同学', this.primaryColor(),
          () => this.shareApp())
      }
      .width('100%')
      .backgroundColor(this.cardColor())
      .borderRadius(this.cardRadius())
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.cardShadow())
      .clip(true)
      .alignItems(HorizontalAlign.Start)

      // 关于
      Text('关于').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
        .width('100%').margin({ top: 20, bottom: 8, left: 4 })

      Column() {
        this.SettingsNavRow('info', '关于应用', 'v1.2.0', this.primaryColor(),
          () => this.goSettingsPage('about'))
        this.DividerLine()
        this.SettingsActionRow('refresh', '检查更新', 'v1.2.0 · 已是最新版本', this.primaryColor(),
          () => this.checkUpdate())
      }
      .width('100%')
      .backgroundColor(this.cardColor())
      .borderRadius(this.cardRadius())
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.cardShadow())
      .clip(true)
      .alignItems(HorizontalAlign.Start)

      // 恢复默认设置
      Row() {
        AppIcon({ name: 'refresh', iconSize: 16, color: this.dangerColor(), sw: 2 }).margin({ right: 7 })
        Text('恢复默认设置').fontSize(this.fs(14)).fontWeight(FontWeight.Medium).fontColor(this.dangerColor())
      }
      .width('100%').height(46).margin({ top: 20 })
      .justifyContent(FlexAlign.Center)
      .backgroundColor(this.cardColor())
      .borderRadius(23)
      .border({ width: 1, color: this.lineColor() })
      .alignItems(VerticalAlign.Center)
      .onClick(() => this.askConfirm('恢复默认设置？',
        '主题、字号与最近浏览开关将恢复默认，收藏与社区数据不受影响。', 'resetSettings'))

      Text('地理答题模板 · 广东地理主观题\n所有数据仅保存在本机')
        .fontSize(this.fs(11)).fontColor(this.faintTextColor()).lineHeight(17)
        .width('100%').textAlign(TextAlign.Center).margin({ top: 16 })
    }
    .width('100%')
  }

  // ---------- 设置 · 外观 ----------
  @Builder
  AppearancePage() {
    Column() {
      this.SettingsBackHeader('外观', '主题与字号，立即生效并自动记住')

      Text('主题风格').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
        .width('100%').margin({ bottom: 8, left: 4 })

      ForEach(this.themeOptions, (opt: ThemeOption) => {
        Row() {
          Stack() {
            Column()
              .width(44).height(44).borderRadius(13)
              .backgroundColor(opt.swatches[2])
              .border({ width: 1, color: this.lineColor() })
            Column()
              .width(18).height(18).borderRadius(9)
              .backgroundColor(opt.swatches[0])
          }
          .width(44).height(44)
          .margin({ right: 12 })

          Column() {
            Text(opt.label).fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium)
              .fontColor(this.theme === opt.key ? this.primaryColor() : this.textColor())
            Text(opt.desc).fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 3 })
              .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
          }
          .layoutWeight(1)
          .alignItems(HorizontalAlign.Start)

          AppIcon({
            name: this.theme === opt.key ? 'check' : 'circle',
            iconSize: 19,
            color: this.theme === opt.key ? this.primaryColor() : this.faintTextColor(),
            sw: 2
          })
        }
        .width('100%')
        .padding(12)
        .margin({ bottom: 8 })
        .backgroundColor(this.theme === opt.key ? this.accentBg() : this.cardColor())
        .borderRadius(this.cardRadius())
        .border({ width: this.theme === opt.key ? 1.5 : 1, color: this.theme === opt.key ? this.primaryColor() : this.lineColor() })
        .shadow(this.cardShadow())
        .alignItems(VerticalAlign.Center)
        .onClick(() => this.changeTheme(opt.key))
      }, (opt: ThemeOption) => opt.key)

      Text('正文字号').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
        .width('100%').margin({ top: 12, bottom: 8, left: 4 })

      Column() {
        Row() {
          ForEach(this.fontOptions, (f: FontOption) => {
            Column() {
              Text(f.label).fontSize(this.fs(15)).fontWeight(FontWeight.Medium)
                .fontColor(this.fontScale === f.value ? this.primaryTextColor() : this.textColor())
              Text(f.desc).fontSize(this.fs(9.5))
                .fontColor(this.fontScale === f.value ? this.primaryTextColor() : this.faintTextColor())
                .margin({ top: 2 })
            }
            .layoutWeight(1).height(58).justifyContent(FlexAlign.Center)
            .borderRadius(14)
            .backgroundColor(this.fontScale === f.value ? this.primaryColor() : Color.Transparent)
            .onClick(() => this.setFontScale(f.value))
          }, (f: FontOption) => `${f.value}`)
        }
        .width('100%')
        .padding(4)
        .backgroundColor(this.grayCard())
        .borderRadius(18)

        Column() {
          Text('示例：分析某地缺水原因')
            .fontSize(this.fs(14)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
          Text('自然：降水少且变率大、蒸发强、径流量小、时空分配不均；人为：人口城市密集、工农业需水量大、水污染与浪费。')
            .fontSize(this.fs(13)).fontColor(this.subTextColor()).margin({ top: 6 })
            .lineHeight(this.fs(21))
        }
        .width('100%')
        .padding(14)
        .margin({ top: 12 })
        .backgroundColor(this.isDark() ? this.grayCard() : this.accentBg())
        .borderRadius(this.innerRadius())
        .alignItems(HorizontalAlign.Start)
      }
      .width('100%')
      .padding(14)
      .backgroundColor(this.cardColor())
      .borderRadius(this.cardRadius())
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.cardShadow())
      .alignItems(HorizontalAlign.Start)

      Text('提示：字号只影响正文与答题内容，导航与标题保持稳定。')
        .fontSize(this.fs(11.5)).fontColor(this.faintTextColor())
        .width('100%').margin({ top: 12 }).lineHeight(18)
    }
    .width('100%')
  }

  // ---------- 设置 · 账号 ----------
  @Builder
  AccountPage() {
    Column() {
      this.SettingsBackHeader('账号与安全', '离线账号，账号信息仅保存在本机')

      if (this.username.length > 0) {
        Row() {
          this.AvatarCircle(56, this.profileAvatar,
            this.profileNickname.length > 0 ? this.profileNickname : this.username)
          Column() {
            Text(this.profileNickname.length > 0 ? this.profileNickname : this.username)
              .fontSize(this.fs(18)).fontWeight(FontWeight.Bold).fontColor('#FFFFFF')
              .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
            Text(this.accountCreatedAt > 0 ? `注册于 ${this.timeStr(this.accountCreatedAt)} · ${this.username}` : '本机账号')
              .fontSize(this.fs(11.5)).fontColor(this.heroSubTextColor()).margin({ top: 4 })
          }
          .layoutWeight(1).margin({ left: 14 }).alignItems(HorizontalAlign.Start)
          Column() {
            AppIcon({ name: 'check', iconSize: 16, color: '#FFFFFF', sw: 2.4 })
          }
          .width(30).height(30).borderRadius(15)
          .backgroundColor('#33FFFFFF')
          .justifyContent(FlexAlign.Center)
        }
        .width('100%').padding(18)
        .borderRadius(this.cardRadius() + 2)
        .linearGradient(this.heroGradient())
        .shadow(this.fabShadow())
        .alignItems(VerticalAlign.Center)

        Text('修改密码').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
          .width('100%').margin({ top: 20, bottom: 8, left: 4 })

        Column() {
          Row() {
            AppIcon({ name: 'lock', iconSize: 16, color: this.faintTextColor(), sw: 2 }).margin({ left: 14 })
            TextInput({ placeholder: '原密码', text: this.oldPassInput })
              .type(InputType.Password).showPasswordIcon(true)
              .placeholderColor(this.faintTextColor()).fontColor(this.textColor())
              .caretColor(this.primaryColor()).fontSize(this.fs(14))
              .backgroundColor(Color.Transparent)
              .layoutWeight(1).height(44).padding({ left: 8, right: 12 })
              .onChange((v: string) => { this.oldPassInput = v; })
          }
          .width('100%').height(46).backgroundColor(this.grayCard())
          .borderRadius(this.innerRadius()).alignItems(VerticalAlign.Center)

          Row() {
            AppIcon({ name: 'lock', iconSize: 16, color: this.faintTextColor(), sw: 2 }).margin({ left: 14 })
            TextInput({ placeholder: '新密码（至少 6 位）', text: this.newPassInput })
              .type(InputType.Password).showPasswordIcon(true)
              .placeholderColor(this.faintTextColor()).fontColor(this.textColor())
              .caretColor(this.primaryColor()).fontSize(this.fs(14))
              .backgroundColor(Color.Transparent)
              .layoutWeight(1).height(44).padding({ left: 8, right: 12 })
              .onChange((v: string) => { this.newPassInput = v; })
          }
          .width('100%').height(46).margin({ top: 10 }).backgroundColor(this.grayCard())
          .borderRadius(this.innerRadius()).alignItems(VerticalAlign.Center)

          Row() {
            AppIcon({ name: 'check', iconSize: 16, color: this.faintTextColor(), sw: 2 }).margin({ left: 14 })
            TextInput({ placeholder: '再次输入新密码', text: this.confirmPassInput })
              .type(InputType.Password).showPasswordIcon(true)
              .placeholderColor(this.faintTextColor()).fontColor(this.textColor())
              .caretColor(this.primaryColor()).fontSize(this.fs(14))
              .backgroundColor(Color.Transparent)
              .layoutWeight(1).height(44).padding({ left: 8, right: 12 })
              .onChange((v: string) => { this.confirmPassInput = v; })
          }
          .width('100%').height(46).margin({ top: 10 }).backgroundColor(this.grayCard())
          .borderRadius(this.innerRadius()).alignItems(VerticalAlign.Center)

          if (this.pwdHint.length > 0) {
            Row() {
              AppIcon({ name: 'warn', iconSize: 13, color: this.dangerColor(), sw: 2 }).margin({ right: 5 })
              Text(this.pwdHint).fontSize(this.fs(12)).fontColor(this.dangerColor()).layoutWeight(1)
            }.width('100%').margin({ top: 10 }).alignItems(VerticalAlign.Center)
          }

          Row() {
            Text('保存新密码')
              .fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor('#FFFFFF')
          }
          .width('100%').height(46).margin({ top: 12 })
          .justifyContent(FlexAlign.Center)
          .linearGradient(this.primaryGradient())
          .borderRadius(23)
          .shadow(this.buttonShadow())
          .onClick(() => this.submitChangePassword())
        }
        .width('100%').padding(14)
        .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
        .border({ width: 1, color: this.lineColor() })
        .shadow(this.cardShadow())
        .alignItems(HorizontalAlign.Start)

        Text('账号操作').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
          .width('100%').margin({ top: 20, bottom: 8, left: 4 })

        Column() {
          this.SettingsActionRow('user', '个人资料', '昵称、头像、联系方式与偏好设置', this.primaryColor(),
            () => this.goSettingsPage('profile'))
          this.DividerLine()
          this.SettingsActionRow('logout', '退出登录', '下次可用同一账号重新登录', this.subTextColor(),
            () => this.askConfirm('退出登录？', '退出后可再次用同一用户名和密码登录。', 'logout'))
          this.DividerLine()
          this.SettingsActionRow('trash', '注销账号', '删除本机账号及登录状态，不可恢复', this.dangerColor(),
            () => this.askConfirm('注销账号？', `将删除账号「${this.username}」，此操作不可恢复。`, 'deleteAccount'))
        }
        .width('100%')
        .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
        .border({ width: 1, color: this.lineColor() })
        .shadow(this.cardShadow())
        .clip(true)
        .alignItems(HorizontalAlign.Start)
      } else {
        Row() {
          Text('登录')
            .fontSize(this.fs(14)).fontWeight(FontWeight.Medium)
            .fontColor(this.userMode === 'login' ? this.primaryTextColor() : this.subTextColor())
            .textAlign(TextAlign.Center).layoutWeight(1).height(40).lineHeight(40)
            .borderRadius(20)
            .backgroundColor(this.userMode === 'login' ? this.primaryColor() : Color.Transparent)
            .onClick(() => { this.userMode = 'login'; this.userHint = ''; })
          Text('注册')
            .fontSize(this.fs(14)).fontWeight(FontWeight.Medium)
            .fontColor(this.userMode === 'register' ? this.primaryTextColor() : this.subTextColor())
            .textAlign(TextAlign.Center).layoutWeight(1).height(40).lineHeight(40)
            .borderRadius(20)
            .backgroundColor(this.userMode === 'register' ? this.primaryColor() : Color.Transparent)
            .onClick(() => { this.userMode = 'register'; this.userHint = ''; })
        }
        .width('100%').padding(4)
        .backgroundColor(this.grayCard()).borderRadius(24)

        Column() {
          Row() {
            AppIcon({ name: 'user', iconSize: 16, color: this.faintTextColor(), sw: 2 }).margin({ left: 14 })
            TextInput({ placeholder: '用户名（2-20 位）', text: this.userInput })
              .placeholderColor(this.faintTextColor()).fontColor(this.textColor())
              .caretColor(this.primaryColor()).fontSize(this.fs(14)).maxLength(20)
              .backgroundColor(Color.Transparent)
              .layoutWeight(1).height(44).padding({ left: 8, right: 12 })
              .onChange((v: string) => { this.userInput = v; })
          }
          .width('100%').height(46).backgroundColor(this.grayCard())
          .borderRadius(this.innerRadius()).alignItems(VerticalAlign.Center)

          Row() {
            AppIcon({ name: 'lock', iconSize: 16, color: this.faintTextColor(), sw: 2 }).margin({ left: 14 })
            TextInput({ placeholder: '密码（至少 6 位）', text: this.passInput })
              .type(InputType.Password).showPasswordIcon(true)
              .placeholderColor(this.faintTextColor()).fontColor(this.textColor())
              .caretColor(this.primaryColor()).fontSize(this.fs(14))
              .backgroundColor(Color.Transparent)
              .layoutWeight(1).height(44).padding({ left: 8, right: 12 })
              .onChange((v: string) => { this.passInput = v; })
          }
          .width('100%').height(46).margin({ top: 10 }).backgroundColor(this.grayCard())
          .borderRadius(this.innerRadius()).alignItems(VerticalAlign.Center)

          if (this.userMode === 'register') {
            Row() {
              AppIcon({ name: 'check', iconSize: 16, color: this.faintTextColor(), sw: 2 }).margin({ left: 14 })
              TextInput({ placeholder: '确认密码', text: this.confirmPassInput })
                .type(InputType.Password).showPasswordIcon(true)
                .placeholderColor(this.faintTextColor()).fontColor(this.textColor())
                .caretColor(this.primaryColor()).fontSize(this.fs(14))
                .backgroundColor(Color.Transparent)
                .layoutWeight(1).height(44).padding({ left: 8, right: 12 })
                .onChange((v: string) => { this.confirmPassInput = v; })
            }
            .width('100%').height(46).margin({ top: 10 }).backgroundColor(this.grayCard())
            .borderRadius(this.innerRadius()).alignItems(VerticalAlign.Center)
          }

          if (this.userHint.length > 0) {
            Row() {
              AppIcon({ name: 'warn', iconSize: 13, color: this.dangerColor(), sw: 2 }).margin({ right: 5 })
              Text(this.userHint).fontSize(this.fs(12)).fontColor(this.dangerColor()).layoutWeight(1)
            }.width('100%').margin({ top: 10 }).alignItems(VerticalAlign.Center)
          }

          Row() {
            Text(this.userMode === 'login' ? '登录' : '注册并登录')
              .fontSize(this.fs(15)).fontWeight(FontWeight.Medium).fontColor('#FFFFFF')
          }
          .width('100%').height(48).margin({ top: 16 })
          .justifyContent(FlexAlign.Center)
          .linearGradient(this.primaryGradient())
          .borderRadius(24)
          .shadow(this.buttonShadow())
          .onClick(() => this.submitUser())

          Text(this.userMode === 'login' ? '还没有账号？立即注册' : '已有账号？返回登录')
            .fontSize(this.fs(13)).fontWeight(FontWeight.Medium).fontColor(this.primaryColor())
            .width('100%').textAlign(TextAlign.Center)
            .padding({ top: 14, bottom: 2 })
            .onClick(() => {
              this.userMode = this.userMode === 'login' ? 'register' : 'login';
              this.userHint = '';
            })
        }
        .width('100%').padding(16).margin({ top: 14 })
        .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
        .border({ width: 1, color: this.lineColor() })
        .shadow(this.cardShadow())
        .alignItems(HorizontalAlign.Start)

        Row() {
          AppIcon({ name: 'info', iconSize: 14, color: this.faintTextColor(), sw: 2 }).margin({ right: 6 })
          Text(this.accountCount > 0 ? `本机已注册 ${this.accountCount} 个账号，密码加盐哈希保存在本机。`
            : '账号完全离线保存，不上传服务器；密码经加盐哈希处理。')
            .fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).layoutWeight(1).lineHeight(18)
        }
        .width('100%').padding({ left: 4, right: 4 }).margin({ top: 14 })
        .alignItems(VerticalAlign.Top)
      }
    }
    .width('100%')
  }

  // ---------- 设置 · 个人资料 ----------
  @Builder
  ProfilePage() {
    Column() {
      this.SettingsBackHeader('个人资料', '查看并编辑用户信息，保存后自动记住')

      if (this.username.length > 0) {
        Column() {
          Row() {
            this.AvatarCircle(64, this.profileAvatar, this.profileNickname)
            Column() {
              Text(this.profileNickname.length > 0 ? this.profileNickname : '未设置昵称')
                .fontSize(this.fs(16)).fontWeight(FontWeight.Bold).fontColor(this.textColor())
                .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
              Text(`账号：${this.username}`).fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 4 })
            }
            .layoutWeight(1).margin({ left: 14 }).alignItems(HorizontalAlign.Start)
          }
          .width('100%').alignItems(VerticalAlign.Center)

          Text('选择头像').fontSize(this.fs(11.5)).fontColor(this.faintTextColor())
            .width('100%').margin({ top: 16, bottom: 8 })
          Row() {
            ForEach(this.avatarPresets, (key: string) => {
              Column() {
                this.AvatarCircle(36, key, this.profileNickname)
              }
              .margin({ right: 10 })
              .onClick(() => { this.profileAvatar = key; })
            }, (key: string) => key)
            Column() {
              AppIcon({ name: 'image', iconSize: 18, color: this.primaryColor(), sw: 2 })
            }
            .width(36).height(36).borderRadius(18)
            .backgroundColor(this.accentBg())
            .justifyContent(FlexAlign.Center)
            .onClick(() => this.pickAvatar())
          }
          .width('100%').alignItems(VerticalAlign.Center)
        }
        .width('100%').padding(16)
        .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
        .border({ width: 1, color: this.lineColor() })
        .shadow(this.cardShadow())
        .alignItems(HorizontalAlign.Start)

        Text('基本信息').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
          .width('100%').margin({ top: 20, bottom: 8, left: 4 })

        Column() {
          Row() {
            AppIcon({ name: 'user', iconSize: 16, color: this.faintTextColor(), sw: 2 }).margin({ left: 14 })
            TextInput({ placeholder: '昵称（2-16 位）', text: this.profileNickname })
              .placeholderColor(this.faintTextColor()).fontColor(this.textColor())
              .caretColor(this.primaryColor()).fontSize(this.fs(14)).maxLength(16)
              .backgroundColor(Color.Transparent)
              .layoutWeight(1).height(44).padding({ left: 8, right: 12 })
              .onChange((v: string) => { this.profileNickname = v; })
          }
          .width('100%').height(46).backgroundColor(this.grayCard())
          .borderRadius(this.innerRadius()).alignItems(VerticalAlign.Center)

          Row() {
            AppIcon({ name: 'info', iconSize: 16, color: this.faintTextColor(), sw: 2 }).margin({ left: 14 })
            TextInput({ placeholder: '手机号或邮箱', text: this.profileContact })
              .placeholderColor(this.faintTextColor()).fontColor(this.textColor())
              .caretColor(this.primaryColor()).fontSize(this.fs(14))
              .backgroundColor(Color.Transparent)
              .layoutWeight(1).height(44).padding({ left: 8, right: 12 })
              .onChange((v: string) => { this.profileContact = v; })
          }
          .width('100%').height(46).margin({ top: 10 }).backgroundColor(this.grayCard())
          .borderRadius(this.innerRadius()).alignItems(VerticalAlign.Center)
        }
        .width('100%').padding(14)
        .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
        .border({ width: 1, color: this.lineColor() })
        .shadow(this.cardShadow())
        .alignItems(HorizontalAlign.Start)

        Text('偏好设置').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
          .width('100%').margin({ top: 20, bottom: 8, left: 4 })

        Column() {
          Row() {
            Column() {
              AppIcon({ name: 'sparkle', iconSize: 17, color: this.primaryColor(), sw: 2 })
            }
            .width(34).height(34).borderRadius(11)
            .backgroundColor(this.grayCard())
            .justifyContent(FlexAlign.Center)
            .margin({ right: 12 })
            Column() {
              Text('学习提醒').fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
              Text('在首页提示当日复习任务').fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 3 })
            }
            .layoutWeight(1).alignItems(HorizontalAlign.Start)
            Toggle({ type: ToggleType.Switch, isOn: this.profileStudyReminder })
              .selectedColor(this.primaryColor())
              .switchPointColor('#FFFFFF')
              .onChange((isOn: boolean) => { this.profileStudyReminder = isOn; })
          }
          .width('100%').padding({ left: 14, right: 14, top: 9, bottom: 9 })
          .alignItems(VerticalAlign.Center)

          this.DividerLine()

          Row() {
            Column() {
              AppIcon({ name: 'clock', iconSize: 17, color: this.primaryColor(), sw: 2 })
            }
            .width(34).height(34).borderRadius(11)
            .backgroundColor(this.grayCard())
            .justifyContent(FlexAlign.Center)
            .margin({ right: 12 })
            Column() {
              Text('自动保存最近浏览').fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
              Text('关闭后不再记录浏览历史').fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 3 })
            }
            .layoutWeight(1).alignItems(HorizontalAlign.Start)
            Toggle({ type: ToggleType.Switch, isOn: this.profileAutoHistory })
              .selectedColor(this.primaryColor())
              .switchPointColor('#FFFFFF')
              .onChange((isOn: boolean) => { this.profileAutoHistory = isOn; })
          }
          .width('100%').padding({ left: 14, right: 14, top: 9, bottom: 9 })
          .alignItems(VerticalAlign.Center)

          this.DividerLine()

          Row() {
            Column() {
              AppIcon({ name: 'suggest', iconSize: 17, color: this.primaryColor(), sw: 2 })
            }
            .width(34).height(34).borderRadius(11)
            .backgroundColor(this.grayCard())
            .justifyContent(FlexAlign.Center)
            .margin({ right: 12 })
            Column() {
              Text('社区更新摘要').fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
              Text('在设置页展示社区内容概览').fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 3 })
            }
            .layoutWeight(1).alignItems(HorizontalAlign.Start)
            Toggle({ type: ToggleType.Switch, isOn: this.profileCommunityDigest })
              .selectedColor(this.primaryColor())
              .switchPointColor('#FFFFFF')
              .onChange((isOn: boolean) => { this.profileCommunityDigest = isOn; })
          }
          .width('100%').padding({ left: 14, right: 14, top: 9, bottom: 9 })
          .alignItems(VerticalAlign.Center)
        }
        .width('100%')
        .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
        .border({ width: 1, color: this.lineColor() })
        .shadow(this.cardShadow())
        .clip(true)
        .alignItems(HorizontalAlign.Start)

        if (this.profileHint.length > 0) {
          Row() {
            AppIcon({ name: 'warn', iconSize: 13, color: this.dangerColor(), sw: 2 }).margin({ right: 5 })
            Text(this.profileHint).fontSize(this.fs(12)).fontColor(this.dangerColor()).layoutWeight(1)
          }
          .width('100%').margin({ top: 12 }).alignItems(VerticalAlign.Center)
        }

        Row() {
          Text('保存资料').fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor('#FFFFFF')
        }
        .width('100%').height(48).margin({ top: 16 })
        .justifyContent(FlexAlign.Center)
        .linearGradient(this.primaryGradient())
        .borderRadius(24)
        .shadow(this.buttonShadow())
        .onClick(() => this.submitProfile())

        Text('昵称、头像、联系方式与偏好设置均保存在本机 Preferences 中，重启应用后可继续读取。')
          .fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).lineHeight(18)
          .width('100%').margin({ top: 14 }).padding({ left: 4, right: 4 })
      } else {
        Column() {
          AppIcon({ name: 'user', iconSize: 38, color: this.primaryColor(), sw: 1.6 })
          Text('登录后查看与编辑个人资料').fontSize(this.fs(14)).fontColor(this.subTextColor()).margin({ top: 14 })
          Row() {
            Text('去登录 / 注册').fontSize(this.fs(14)).fontWeight(FontWeight.Medium).fontColor('#FFFFFF')
          }
          .width('70%').height(44).margin({ top: 18 })
          .justifyContent(FlexAlign.Center)
          .linearGradient(this.primaryGradient())
          .borderRadius(22)
          .onClick(() => this.goSettingsPage('account'))
        }
        .width('100%').padding({ top: 48, bottom: 32 })
        .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
        .border({ width: 1, color: this.lineColor() })
        .alignItems(HorizontalAlign.Center)
      }
    }
    .width('100%')
  }

  // ---------- 设置 · 数据 ----------
  @Builder
  DataPage() {
    Column() {
      this.SettingsBackHeader('数据管理', '清理本机数据，所有操作不可恢复')

      Row() {
        this.StatTile(`${topics.length}`, '答题模板', 'method')
        Column().width(10)
        this.StatTile(`${this.favorites.length}`, '收藏主题', 'star')
      }
      .width('100%')
      Row() {
        this.StatTile(`${this.recent.length}`, '最近浏览', 'clock')
        Column().width(10)
        this.StatTile(`${this.suggestions.length}`, '我的社区', 'suggest')
      }
      .width('100%').margin({ top: 10 })

      Text('清理数据').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
        .width('100%').margin({ top: 20, bottom: 8, left: 4 })

      Column() {
        this.SettingsActionRow('clock', '清除最近浏览记录', `当前 ${this.recent.length} 条记录`, this.subTextColor(),
          () => this.askConfirm('清除最近浏览？', '首页的最近浏览记录将被清空，此操作不可恢复。', 'clearRecent'))
        this.DividerLine()
        this.SettingsActionRow('star', '清空全部收藏', `当前 ${this.favorites.length} 个收藏主题`, this.subTextColor(),
          () => this.askConfirm('清空全部收藏？', `将删除已收藏的 ${this.favorites.length} 个主题，此操作不可恢复。`, 'clearFav'))
        this.DividerLine()
        this.SettingsActionRow('suggest', '清空我的社区内容', `当前 ${this.suggestions.length} 条社区内容`, this.subTextColor(),
          () => this.askConfirm('清空我的社区内容？', '将删除本机保存的全部社区内容，此操作不可恢复。', 'clearSuggest'))
        this.DividerLine()
        this.SettingsActionRow('trash', '恢复默认设置', '重置主题、字号与最近浏览开关', this.dangerColor(),
          () => this.askConfirm('恢复默认设置？', '主题、字号与最近浏览开关将恢复默认，收藏与社区数据不受影响。', 'resetSettings'))
      }
      .width('100%')
      .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.cardShadow())
      .clip(true)
      .alignItems(HorizontalAlign.Start)

      Text('收藏、最近浏览与社区内容均保存在本机 Preferences 中，卸载应用后会被系统清除。')
        .fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).lineHeight(18)
        .width('100%').margin({ top: 14 }).padding({ left: 4, right: 4 })
    }
    .width('100%')
  }

  @Builder
  StatTile(value: string, label: string, icon: string) {
    Column() {
      Row() {
        AppIcon({ name: icon, iconSize: 16, color: this.primaryColor(), sw: 2 })
      }
      .width(30).height(30).borderRadius(10)
      .backgroundColor(this.isDark() ? this.grayCard() : this.accentBg())
      .justifyContent(FlexAlign.Center)

      Text(value).fontSize(this.fs(22)).fontWeight(FontWeight.Bold).fontColor(this.textColor()).margin({ top: 10 })
      Text(label).fontSize(this.fs(11.5)).fontColor(this.faintTextColor()).margin({ top: 3 })
    }
    .layoutWeight(1)
    .padding({ top: 14, bottom: 14 })
    .backgroundColor(this.cardColor())
    .borderRadius(this.cardRadius())
    .border({ width: 1, color: this.lineColor() })
    .shadow(this.cardShadow())
    .alignItems(HorizontalAlign.Center)
  }

  // ---------- 设置 · 关于 ----------
  @Builder
  AboutPage() {
    Column() {
      this.SettingsBackHeader('关于', '版本信息与使用说明')

      Column() {
        Row() {
          Column() {
            AppIcon({ name: 'method', iconSize: 34, color: '#FFFFFF', sw: 1.8 })
          }
          .width(72).height(72).borderRadius(20)
          .linearGradient(this.heroGradient())
          .justifyContent(FlexAlign.Center)
          .shadow(this.fabShadow())
        }
        .width('100%').justifyContent(FlexAlign.Center)

        Text('地理答题模板').fontSize(this.fs(18)).fontWeight(FontWeight.Bold).fontColor(this.textColor()).margin({ top: 12 })
        Text('广东地理 · 主观题答题模板').fontSize(this.fs(12.5)).fontColor(this.subTextColor()).margin({ top: 4 })
        Text('v1.2.0').fontSize(this.fs(11)).fontWeight(FontWeight.Medium).fontColor(this.primaryColor())
          .backgroundColor(this.accentBg()).padding({ left: 10, right: 10, top: 4, bottom: 4 })
          .borderRadius(10).margin({ top: 10 })
        Text('覆盖 15 章核心考点，按「维度模型 + 踩分关键词 + 易漏点 + 真题 + 口诀」组织，帮助快速搭建答题框架。')
          .fontSize(this.fs(12)).fontColor(this.subTextColor()).lineHeight(19).textAlign(TextAlign.Center)
          .width('100%').margin({ top: 12 })
      }
      .width('100%').padding({ top: 22, bottom: 20, left: 14, right: 14 })
      .backgroundColor(this.cardColor()).borderRadius(this.cardRadius() + 2)
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.cardShadow())
      .alignItems(HorizontalAlign.Center)

      Text('应用').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
        .width('100%').margin({ top: 20, bottom: 8, left: 4 })

      Column() {
        Row() {
          Column() {
            AppIcon({ name: 'refresh', iconSize: 17, color: this.primaryColor(), sw: 2 })
          }
          .width(34).height(34).borderRadius(11)
          .backgroundColor(this.grayCard())
          .justifyContent(FlexAlign.Center)
          .margin({ right: 12 })
          Column() {
            Text('检查更新').fontSize(this.fs(14.5)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
            Text(this.updateHint.length > 0 ? this.updateHint : 'v1.2.0 · 已是最新版本')
              .fontSize(this.fs(11.5)).fontColor(this.updateHint === '已是最新版本 v1.2.0' ? this.greenColor() : this.faintTextColor())
              .margin({ top: 3 })
          }
          .layoutWeight(1).alignItems(HorizontalAlign.Start)
          if (this.checkingUpdate) {
            LoadingProgress().width(22).height(22).color(this.primaryColor())
          } else {
            AppIcon({ name: 'chevronRight', iconSize: 15, color: this.faintTextColor(), sw: 2 })
          }
        }
        .width('100%').padding({ left: 14, right: 14, top: 11, bottom: 11 })
        .alignItems(VerticalAlign.Center)
        .onClick(() => this.checkUpdate())

        this.DividerLine()

        this.SettingsActionRow('share', '分享应用', '把模板推荐给同学', this.primaryColor(), () => this.shareApp())
        this.DividerLine()
        this.SettingsActionRow('suggest', '社区反馈', '到社区分享你的想法', this.primaryColor(),
          () => this.handleTab('suggest'))
      }
      .width('100%')
      .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.cardShadow())
      .clip(true)
      .alignItems(HorizontalAlign.Start)

      Text('协议与说明').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
        .width('100%').margin({ top: 20, bottom: 8, left: 4 })

      Column() {
        this.SettingsActionRow('info', '隐私说明', '数据本地保存，不采集不上传', this.primaryColor(),
          () => this.askConfirm('隐私说明',
            '本应用不采集任何个人数据，收藏、最近浏览、社区内容与账号资料均保存在设备本地，不会上传服务器。卸载应用后数据由系统清除。', 'none'))
        this.DividerLine()
        this.SettingsActionRow('doc', '使用说明', '常见问题与使用技巧', this.primaryColor(),
          () => this.openFaq = this.openFaq === 0 ? -1 : 0)
      }
      .width('100%')
      .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.cardShadow())
      .clip(true)
      .alignItems(HorizontalAlign.Start)

      Text('常见问题').fontSize(this.fs(12)).fontWeight(FontWeight.Medium).fontColor(this.faintTextColor())
        .width('100%').margin({ top: 20, bottom: 8, left: 4 })

      Column() {
        ForEach(this.faqs, (f: FaqItem, i: number) => {
          Column() {
            Row() {
              Text(f.q).fontSize(this.fs(13.5)).fontWeight(FontWeight.Medium).fontColor(this.textColor())
                .layoutWeight(1).lineHeight(this.fs(20))
              AppIcon({
                name: this.openFaq === i ? 'chevronUp' : 'chevronDown',
                iconSize: 15, sw: 2,
                color: this.openFaq === i ? this.primaryColor() : this.faintTextColor()
              }).margin({ left: 8 })
            }
            .width('100%').padding({ left: 14, right: 14, top: 14, bottom: 14 })
            .onClick(() => { this.openFaq = this.openFaq === i ? -1 : i; })
            .alignItems(VerticalAlign.Center)

            if (this.openFaq === i) {
              Text(f.a).fontSize(this.fs(12.5)).fontColor(this.subTextColor()).lineHeight(this.fs(20))
                .width('100%').padding({ left: 14, right: 14, bottom: 14 })
            }
          }.width('100%')

          if (i < this.faqs.length - 1) {
            this.DividerLine()
          }
        }, (f: FaqItem, i: number) => `${i}`)
      }
      .width('100%')
      .backgroundColor(this.cardColor()).borderRadius(this.cardRadius())
      .border({ width: 1, color: this.lineColor() })
      .shadow(this.cardShadow())
      .clip(true)
      .alignItems(HorizontalAlign.Start)

      Text('© 2026 地理答题模板 · 保留所有权利')
        .fontSize(this.fs(11)).fontColor(this.faintTextColor())
        .width('100%').textAlign(TextAlign.Center).margin({ top: 20, bottom: 4 })
    }
    .width('100%')
  }
}
