if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Index_Params {
    currentTab?: string;
    selectedTopic?: Topic | null;
    searchQuery?: string;
    searchResults?: Topic[];
    submitted?: boolean;
    favorites?: string[];
    recent?: string[];
    theme?: ThemeMode;
    showRecent?: boolean;
    suggestions?: Suggestion[];
    toastText?: string;
    showToastFlag?: boolean;
    expandedQ?: number;
    favDetail?: boolean;
    openFaq?: number;
    confirmTitle?: string;
    confirmMessage?: string;
    confirmAction?: string;
    showConfirm?: boolean;
    suggestTitle?: string;
    suggestContent?: string;
    suggestImage?: string;
    lastSyncedAt?: number;
    username?: string;
    userInput?: string;
    passInput?: string;
    userMode?: string;
    userHint?: string;
    settingsPage?: string;
    fontScale?: number;
    accountCount?: number;
    accountCreatedAt?: number;
    oldPassInput?: string;
    newPassInput?: string;
    confirmPassInput?: string;
    pwdHint?: string;
    checkingUpdate?: boolean;
    updateHint?: string;
    toastTimer?: number;
    context?: common.UIAbilityContext;
    hdsTabController?: HdsTabsController;
    tabChangeFromHds?: boolean;
    tabs?: TabItem[];
    quickKeywords?: string[];
    themeOptions?: ThemeOption[];
    fontOptions?: FontOption[];
    faqs?: FaqItem[];
}
import type common from "@ohos:app.ability.common";
import pasteboard from "@ohos:pasteboard";
import type { BusinessError } from "@ohos:base";
import photoAccessHelper from "@ohos:file.photoAccessHelper";
import { HdsTabs } from "@hms:hds.hdsBaseComponent";
import { HdsTabsController } from "@hms:hds.hdsBaseComponent";
import { hdsMaterial } from "@hms:hds.hdsMaterial";
import type { HdsTabsAttribute } from "@hms:hds.hdsBaseComponent";
import { AppIcon } from "@normalized:N&&&entry/src/main/ets/common/AppIcon&";
import { topics, searchTopics, examRules, methodTopics } from "@normalized:N&&&entry/src/main/ets/data/TopicData&";
import type { Topic, Dimension, RealQuestion, MethodTopic } from "@normalized:N&&&entry/src/main/ets/data/TopicData&";
import { loadFavorites, addFavorite, removeFavorite, clearFavorites, loadRecent, addRecent, clearRecent, loadTheme, saveTheme, loadShowRecent, saveShowRecent, loadSuggestions, addSuggestion, removeSuggestion, clearSuggestions, loadUsername, loadAccounts, registerAccount, loginAccount, changePassword, deleteAccount, loadAccountInfo, logout, loadFontScale, saveFontScale, resetPreferences } from "@normalized:N&&&entry/src/main/ets/common/Store&";
import type { ThemeMode, Suggestion, Account, AuthResult } from "@normalized:N&&&entry/src/main/ets/common/Store&";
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
class Index extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentTab = new ObservedPropertySimplePU('home', this, "currentTab");
        this.__selectedTopic = new ObservedPropertyObjectPU(null, this, "selectedTopic");
        this.__searchQuery = new ObservedPropertySimplePU('', this, "searchQuery");
        this.__searchResults = new ObservedPropertyObjectPU([], this, "searchResults");
        this.__submitted = new ObservedPropertySimplePU(false, this, "submitted");
        this.__favorites = new ObservedPropertyObjectPU([], this, "favorites");
        this.__recent = new ObservedPropertyObjectPU([], this, "recent");
        this.__theme = new ObservedPropertySimplePU('light', this, "theme");
        this.__showRecent = new ObservedPropertySimplePU(true, this, "showRecent");
        this.__suggestions = new ObservedPropertyObjectPU([], this, "suggestions");
        this.__toastText = new ObservedPropertySimplePU('', this, "toastText");
        this.__showToastFlag = new ObservedPropertySimplePU(false, this, "showToastFlag");
        this.__expandedQ = new ObservedPropertySimplePU(-1, this, "expandedQ");
        this.__favDetail = new ObservedPropertySimplePU(false, this, "favDetail");
        this.__openFaq = new ObservedPropertySimplePU(-1, this, "openFaq");
        this.__confirmTitle = new ObservedPropertySimplePU('', this, "confirmTitle");
        this.__confirmMessage = new ObservedPropertySimplePU('', this, "confirmMessage");
        this.__confirmAction = new ObservedPropertySimplePU('', this, "confirmAction");
        this.__showConfirm = new ObservedPropertySimplePU(false, this, "showConfirm");
        this.__suggestTitle = new ObservedPropertySimplePU('', this, "suggestTitle");
        this.__suggestContent = new ObservedPropertySimplePU('', this, "suggestContent");
        this.__suggestImage = new ObservedPropertySimplePU('', this, "suggestImage");
        this.__lastSyncedAt = new ObservedPropertySimplePU(0, this, "lastSyncedAt");
        this.__username = new ObservedPropertySimplePU('', this, "username");
        this.__userInput = new ObservedPropertySimplePU('', this, "userInput");
        this.__passInput = new ObservedPropertySimplePU('', this, "passInput");
        this.__userMode = new ObservedPropertySimplePU('login', this, "userMode");
        this.__userHint = new ObservedPropertySimplePU('', this, "userHint");
        this.__settingsPage = new ObservedPropertySimplePU('root', this, "settingsPage");
        this.__fontScale = new ObservedPropertySimplePU(1, this, "fontScale");
        this.__accountCount = new ObservedPropertySimplePU(0, this, "accountCount");
        this.__accountCreatedAt = new ObservedPropertySimplePU(0, this, "accountCreatedAt");
        this.__oldPassInput = new ObservedPropertySimplePU('', this, "oldPassInput");
        this.__newPassInput = new ObservedPropertySimplePU('', this, "newPassInput");
        this.__confirmPassInput = new ObservedPropertySimplePU('', this, "confirmPassInput");
        this.__pwdHint = new ObservedPropertySimplePU('', this, "pwdHint");
        this.__checkingUpdate = new ObservedPropertySimplePU(false, this, "checkingUpdate");
        this.__updateHint = new ObservedPropertySimplePU('', this, "updateHint");
        this.toastTimer = 0;
        this.context = getContext(this) as common.UIAbilityContext;
        this.hdsTabController = new HdsTabsController();
        this.tabChangeFromHds = false;
        this.tabs = [
            { key: 'home', label: '首页', icon: 'home' },
            { key: 'suggest', label: '建议', icon: 'suggest' },
            { key: 'favorites', label: '收藏', icon: 'star' },
            { key: 'method', label: '方法', icon: 'method' },
            { key: 'random', label: '随机', icon: 'random' },
            { key: 'settings', label: '设置', icon: 'settings' }
        ];
        this.quickKeywords = ['水资源', '自然灾害', '生态', '气候', '人口', '交通'];
        this.themeOptions = [
            { key: 'harmony', label: '鸿蒙风格', desc: 'HarmonyOS 蓝，圆润纯净的系统美学', icon: 'harmony', swatches: ['#0A59F7', '#E7F0FF', '#F1F3F7'] },
            { key: 'google', label: 'Google 风格', desc: '经典 Google 蓝，简洁明快的搜索体验', icon: 'google', swatches: ['#1A73E8', '#E8F0FE', '#FFFFFF'] },
            { key: 'light', label: '浅色模式', desc: '清爽明亮的白色界面', icon: 'sun', swatches: ['#2563EB', '#EAF2FF', '#F4F6FA'] },
            { key: 'dark', label: '深色模式', desc: '夜间护眼，低亮度不刺眼', icon: 'moon', swatches: ['#8AB4FF', '#1B2A44', '#0E1117'] },
            { key: 'beige', label: '米黄色模式', desc: '温暖纸感，长时间阅读更舒适', icon: 'palette', swatches: ['#3B66A8', '#F5EEDE', '#F2EAD7'] }
        ];
        this.fontOptions = [
            { value: 0, label: '小', desc: '信息密度更高' },
            { value: 1, label: '标准', desc: '系统推荐字号' },
            { value: 2, label: '大', desc: '阅读更省力' }
        ];
        this.faqs = [
            { q: '怎么搜索地理主题？', a: '在首页搜索框输入关键词（如"水资源""自然灾害""气候"），也可以点麦克风语音搜索，或拍照搜题：拍一张地理题目，应用会自动提取关键词并匹配答题模板。' },
            { q: '怎么收藏主题？', a: '打开任意主题详情页，点右上角的星标即可收藏；收藏后可在底部"收藏"页查看，再次点星标可取消收藏。' },
            { q: '答题方法论在哪里看？', a: '底部导航"方法"页整理了卷面结构与赋分规律，以及四大方法论模块，建议先背维度再做题。' },
            { q: '我的记录会保存吗？', a: '收藏和建议会保存在本机，可随时查看；最近浏览记录保存在本机，可在本页清除。' },
            { q: '主题颜色能改吗？', a: '可以。进入“设置 → 外观主题”，提供鸿蒙风格 / Google 风格 / 浅色 / 深色 / 米黄色五套主题，选择后立即生效并自动记住，下次打开保持。' },
            { q: '怎么注册账号？', a: '进入“设置 → 账号与安全”，输入 2-20 位用户名和至少 6 位密码即可注册并自动登录。账号与密码（加盐哈希）仅保存在本机，支持修改密码、退出登录和注销账号。' },
            { q: '正文字号可以调整吗？', a: '可以。进入“设置 → 外观主题”，在“正文字号”中选择小 / 标准 / 大，答题正文会立即按新的字号显示，并自动记住。' },
            { q: '数据保存在哪里？', a: '收藏、最近浏览、建议与账号都保存在本机，不会上传服务器。你可以在“设置 → 数据管理”中分别清除，或一键恢复默认设置。' }
        ];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Index_Params) {
        if (params.currentTab !== undefined) {
            this.currentTab = params.currentTab;
        }
        if (params.selectedTopic !== undefined) {
            this.selectedTopic = params.selectedTopic;
        }
        if (params.searchQuery !== undefined) {
            this.searchQuery = params.searchQuery;
        }
        if (params.searchResults !== undefined) {
            this.searchResults = params.searchResults;
        }
        if (params.submitted !== undefined) {
            this.submitted = params.submitted;
        }
        if (params.favorites !== undefined) {
            this.favorites = params.favorites;
        }
        if (params.recent !== undefined) {
            this.recent = params.recent;
        }
        if (params.theme !== undefined) {
            this.theme = params.theme;
        }
        if (params.showRecent !== undefined) {
            this.showRecent = params.showRecent;
        }
        if (params.suggestions !== undefined) {
            this.suggestions = params.suggestions;
        }
        if (params.toastText !== undefined) {
            this.toastText = params.toastText;
        }
        if (params.showToastFlag !== undefined) {
            this.showToastFlag = params.showToastFlag;
        }
        if (params.expandedQ !== undefined) {
            this.expandedQ = params.expandedQ;
        }
        if (params.favDetail !== undefined) {
            this.favDetail = params.favDetail;
        }
        if (params.openFaq !== undefined) {
            this.openFaq = params.openFaq;
        }
        if (params.confirmTitle !== undefined) {
            this.confirmTitle = params.confirmTitle;
        }
        if (params.confirmMessage !== undefined) {
            this.confirmMessage = params.confirmMessage;
        }
        if (params.confirmAction !== undefined) {
            this.confirmAction = params.confirmAction;
        }
        if (params.showConfirm !== undefined) {
            this.showConfirm = params.showConfirm;
        }
        if (params.suggestTitle !== undefined) {
            this.suggestTitle = params.suggestTitle;
        }
        if (params.suggestContent !== undefined) {
            this.suggestContent = params.suggestContent;
        }
        if (params.suggestImage !== undefined) {
            this.suggestImage = params.suggestImage;
        }
        if (params.lastSyncedAt !== undefined) {
            this.lastSyncedAt = params.lastSyncedAt;
        }
        if (params.username !== undefined) {
            this.username = params.username;
        }
        if (params.userInput !== undefined) {
            this.userInput = params.userInput;
        }
        if (params.passInput !== undefined) {
            this.passInput = params.passInput;
        }
        if (params.userMode !== undefined) {
            this.userMode = params.userMode;
        }
        if (params.userHint !== undefined) {
            this.userHint = params.userHint;
        }
        if (params.settingsPage !== undefined) {
            this.settingsPage = params.settingsPage;
        }
        if (params.fontScale !== undefined) {
            this.fontScale = params.fontScale;
        }
        if (params.accountCount !== undefined) {
            this.accountCount = params.accountCount;
        }
        if (params.accountCreatedAt !== undefined) {
            this.accountCreatedAt = params.accountCreatedAt;
        }
        if (params.oldPassInput !== undefined) {
            this.oldPassInput = params.oldPassInput;
        }
        if (params.newPassInput !== undefined) {
            this.newPassInput = params.newPassInput;
        }
        if (params.confirmPassInput !== undefined) {
            this.confirmPassInput = params.confirmPassInput;
        }
        if (params.pwdHint !== undefined) {
            this.pwdHint = params.pwdHint;
        }
        if (params.checkingUpdate !== undefined) {
            this.checkingUpdate = params.checkingUpdate;
        }
        if (params.updateHint !== undefined) {
            this.updateHint = params.updateHint;
        }
        if (params.toastTimer !== undefined) {
            this.toastTimer = params.toastTimer;
        }
        if (params.context !== undefined) {
            this.context = params.context;
        }
        if (params.hdsTabController !== undefined) {
            this.hdsTabController = params.hdsTabController;
        }
        if (params.tabChangeFromHds !== undefined) {
            this.tabChangeFromHds = params.tabChangeFromHds;
        }
        if (params.tabs !== undefined) {
            this.tabs = params.tabs;
        }
        if (params.quickKeywords !== undefined) {
            this.quickKeywords = params.quickKeywords;
        }
        if (params.themeOptions !== undefined) {
            this.themeOptions = params.themeOptions;
        }
        if (params.fontOptions !== undefined) {
            this.fontOptions = params.fontOptions;
        }
        if (params.faqs !== undefined) {
            this.faqs = params.faqs;
        }
    }
    updateStateVars(params: Index_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentTab.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedTopic.purgeDependencyOnElmtId(rmElmtId);
        this.__searchQuery.purgeDependencyOnElmtId(rmElmtId);
        this.__searchResults.purgeDependencyOnElmtId(rmElmtId);
        this.__submitted.purgeDependencyOnElmtId(rmElmtId);
        this.__favorites.purgeDependencyOnElmtId(rmElmtId);
        this.__recent.purgeDependencyOnElmtId(rmElmtId);
        this.__theme.purgeDependencyOnElmtId(rmElmtId);
        this.__showRecent.purgeDependencyOnElmtId(rmElmtId);
        this.__suggestions.purgeDependencyOnElmtId(rmElmtId);
        this.__toastText.purgeDependencyOnElmtId(rmElmtId);
        this.__showToastFlag.purgeDependencyOnElmtId(rmElmtId);
        this.__expandedQ.purgeDependencyOnElmtId(rmElmtId);
        this.__favDetail.purgeDependencyOnElmtId(rmElmtId);
        this.__openFaq.purgeDependencyOnElmtId(rmElmtId);
        this.__confirmTitle.purgeDependencyOnElmtId(rmElmtId);
        this.__confirmMessage.purgeDependencyOnElmtId(rmElmtId);
        this.__confirmAction.purgeDependencyOnElmtId(rmElmtId);
        this.__showConfirm.purgeDependencyOnElmtId(rmElmtId);
        this.__suggestTitle.purgeDependencyOnElmtId(rmElmtId);
        this.__suggestContent.purgeDependencyOnElmtId(rmElmtId);
        this.__suggestImage.purgeDependencyOnElmtId(rmElmtId);
        this.__lastSyncedAt.purgeDependencyOnElmtId(rmElmtId);
        this.__username.purgeDependencyOnElmtId(rmElmtId);
        this.__userInput.purgeDependencyOnElmtId(rmElmtId);
        this.__passInput.purgeDependencyOnElmtId(rmElmtId);
        this.__userMode.purgeDependencyOnElmtId(rmElmtId);
        this.__userHint.purgeDependencyOnElmtId(rmElmtId);
        this.__settingsPage.purgeDependencyOnElmtId(rmElmtId);
        this.__fontScale.purgeDependencyOnElmtId(rmElmtId);
        this.__accountCount.purgeDependencyOnElmtId(rmElmtId);
        this.__accountCreatedAt.purgeDependencyOnElmtId(rmElmtId);
        this.__oldPassInput.purgeDependencyOnElmtId(rmElmtId);
        this.__newPassInput.purgeDependencyOnElmtId(rmElmtId);
        this.__confirmPassInput.purgeDependencyOnElmtId(rmElmtId);
        this.__pwdHint.purgeDependencyOnElmtId(rmElmtId);
        this.__checkingUpdate.purgeDependencyOnElmtId(rmElmtId);
        this.__updateHint.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentTab.aboutToBeDeleted();
        this.__selectedTopic.aboutToBeDeleted();
        this.__searchQuery.aboutToBeDeleted();
        this.__searchResults.aboutToBeDeleted();
        this.__submitted.aboutToBeDeleted();
        this.__favorites.aboutToBeDeleted();
        this.__recent.aboutToBeDeleted();
        this.__theme.aboutToBeDeleted();
        this.__showRecent.aboutToBeDeleted();
        this.__suggestions.aboutToBeDeleted();
        this.__toastText.aboutToBeDeleted();
        this.__showToastFlag.aboutToBeDeleted();
        this.__expandedQ.aboutToBeDeleted();
        this.__favDetail.aboutToBeDeleted();
        this.__openFaq.aboutToBeDeleted();
        this.__confirmTitle.aboutToBeDeleted();
        this.__confirmMessage.aboutToBeDeleted();
        this.__confirmAction.aboutToBeDeleted();
        this.__showConfirm.aboutToBeDeleted();
        this.__suggestTitle.aboutToBeDeleted();
        this.__suggestContent.aboutToBeDeleted();
        this.__suggestImage.aboutToBeDeleted();
        this.__lastSyncedAt.aboutToBeDeleted();
        this.__username.aboutToBeDeleted();
        this.__userInput.aboutToBeDeleted();
        this.__passInput.aboutToBeDeleted();
        this.__userMode.aboutToBeDeleted();
        this.__userHint.aboutToBeDeleted();
        this.__settingsPage.aboutToBeDeleted();
        this.__fontScale.aboutToBeDeleted();
        this.__accountCount.aboutToBeDeleted();
        this.__accountCreatedAt.aboutToBeDeleted();
        this.__oldPassInput.aboutToBeDeleted();
        this.__newPassInput.aboutToBeDeleted();
        this.__confirmPassInput.aboutToBeDeleted();
        this.__pwdHint.aboutToBeDeleted();
        this.__checkingUpdate.aboutToBeDeleted();
        this.__updateHint.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __currentTab: ObservedPropertySimplePU<string>;
    get currentTab() {
        return this.__currentTab.get();
    }
    set currentTab(newValue: string) {
        this.__currentTab.set(newValue);
    }
    private __selectedTopic: ObservedPropertyObjectPU<Topic | null>;
    get selectedTopic() {
        return this.__selectedTopic.get();
    }
    set selectedTopic(newValue: Topic | null) {
        this.__selectedTopic.set(newValue);
    }
    private __searchQuery: ObservedPropertySimplePU<string>;
    get searchQuery() {
        return this.__searchQuery.get();
    }
    set searchQuery(newValue: string) {
        this.__searchQuery.set(newValue);
    }
    private __searchResults: ObservedPropertyObjectPU<Topic[]>;
    get searchResults() {
        return this.__searchResults.get();
    }
    set searchResults(newValue: Topic[]) {
        this.__searchResults.set(newValue);
    }
    private __submitted: ObservedPropertySimplePU<boolean>;
    get submitted() {
        return this.__submitted.get();
    }
    set submitted(newValue: boolean) {
        this.__submitted.set(newValue);
    }
    private __favorites: ObservedPropertyObjectPU<string[]>;
    get favorites() {
        return this.__favorites.get();
    }
    set favorites(newValue: string[]) {
        this.__favorites.set(newValue);
    }
    private __recent: ObservedPropertyObjectPU<string[]>;
    get recent() {
        return this.__recent.get();
    }
    set recent(newValue: string[]) {
        this.__recent.set(newValue);
    }
    private __theme: ObservedPropertySimplePU<ThemeMode>;
    get theme() {
        return this.__theme.get();
    }
    set theme(newValue: ThemeMode) {
        this.__theme.set(newValue);
    }
    private __showRecent: ObservedPropertySimplePU<boolean>;
    get showRecent() {
        return this.__showRecent.get();
    }
    set showRecent(newValue: boolean) {
        this.__showRecent.set(newValue);
    }
    private __suggestions: ObservedPropertyObjectPU<Suggestion[]>;
    get suggestions() {
        return this.__suggestions.get();
    }
    set suggestions(newValue: Suggestion[]) {
        this.__suggestions.set(newValue);
    }
    private __toastText: ObservedPropertySimplePU<string>;
    get toastText() {
        return this.__toastText.get();
    }
    set toastText(newValue: string) {
        this.__toastText.set(newValue);
    }
    private __showToastFlag: ObservedPropertySimplePU<boolean>;
    get showToastFlag() {
        return this.__showToastFlag.get();
    }
    set showToastFlag(newValue: boolean) {
        this.__showToastFlag.set(newValue);
    }
    private __expandedQ: ObservedPropertySimplePU<number>;
    get expandedQ() {
        return this.__expandedQ.get();
    }
    set expandedQ(newValue: number) {
        this.__expandedQ.set(newValue);
    }
    private __favDetail: ObservedPropertySimplePU<boolean>;
    get favDetail() {
        return this.__favDetail.get();
    }
    set favDetail(newValue: boolean) {
        this.__favDetail.set(newValue);
    }
    private __openFaq: ObservedPropertySimplePU<number>;
    get openFaq() {
        return this.__openFaq.get();
    }
    set openFaq(newValue: number) {
        this.__openFaq.set(newValue);
    }
    private __confirmTitle: ObservedPropertySimplePU<string>;
    get confirmTitle() {
        return this.__confirmTitle.get();
    }
    set confirmTitle(newValue: string) {
        this.__confirmTitle.set(newValue);
    }
    private __confirmMessage: ObservedPropertySimplePU<string>;
    get confirmMessage() {
        return this.__confirmMessage.get();
    }
    set confirmMessage(newValue: string) {
        this.__confirmMessage.set(newValue);
    }
    private __confirmAction: ObservedPropertySimplePU<string>;
    get confirmAction() {
        return this.__confirmAction.get();
    }
    set confirmAction(newValue: string) {
        this.__confirmAction.set(newValue);
    }
    private __showConfirm: ObservedPropertySimplePU<boolean>;
    get showConfirm() {
        return this.__showConfirm.get();
    }
    set showConfirm(newValue: boolean) {
        this.__showConfirm.set(newValue);
    }
    // 建议发布表单
    private __suggestTitle: ObservedPropertySimplePU<string>;
    get suggestTitle() {
        return this.__suggestTitle.get();
    }
    set suggestTitle(newValue: string) {
        this.__suggestTitle.set(newValue);
    }
    private __suggestContent: ObservedPropertySimplePU<string>;
    get suggestContent() {
        return this.__suggestContent.get();
    }
    set suggestContent(newValue: string) {
        this.__suggestContent.set(newValue);
    }
    private __suggestImage: ObservedPropertySimplePU<string>;
    get suggestImage() {
        return this.__suggestImage.get();
    }
    set suggestImage(newValue: string) {
        this.__suggestImage.set(newValue);
    }
    private __lastSyncedAt: ObservedPropertySimplePU<number>;
    get lastSyncedAt() {
        return this.__lastSyncedAt.get();
    }
    set lastSyncedAt(newValue: number) {
        this.__lastSyncedAt.set(newValue);
    }
    // 本地用户名
    private __username: ObservedPropertySimplePU<string>;
    get username() {
        return this.__username.get();
    }
    set username(newValue: string) {
        this.__username.set(newValue);
    }
    private __userInput: ObservedPropertySimplePU<string>;
    get userInput() {
        return this.__userInput.get();
    }
    set userInput(newValue: string) {
        this.__userInput.set(newValue);
    }
    private __passInput: ObservedPropertySimplePU<string>;
    get passInput() {
        return this.__passInput.get();
    }
    set passInput(newValue: string) {
        this.__passInput.set(newValue);
    }
    private __userMode: ObservedPropertySimplePU<string>;
    get userMode() {
        return this.__userMode.get();
    }
    set userMode(newValue: string) {
        this.__userMode.set(newValue);
    }
    private __userHint: ObservedPropertySimplePU<string>;
    get userHint() {
        return this.__userHint.get();
    }
    set userHint(newValue: string) {
        this.__userHint.set(newValue);
    }
    // 设置子页面：root / appearance / account / data / about
    private __settingsPage: ObservedPropertySimplePU<string>;
    get settingsPage() {
        return this.__settingsPage.get();
    }
    set settingsPage(newValue: string) {
        this.__settingsPage.set(newValue);
    }
    private __fontScale: ObservedPropertySimplePU<number>;
    get fontScale() {
        return this.__fontScale.get();
    }
    set fontScale(newValue: number) {
        this.__fontScale.set(newValue);
    }
    private __accountCount: ObservedPropertySimplePU<number>;
    get accountCount() {
        return this.__accountCount.get();
    }
    set accountCount(newValue: number) {
        this.__accountCount.set(newValue);
    }
    private __accountCreatedAt: ObservedPropertySimplePU<number>;
    get accountCreatedAt() {
        return this.__accountCreatedAt.get();
    }
    set accountCreatedAt(newValue: number) {
        this.__accountCreatedAt.set(newValue);
    }
    private __oldPassInput: ObservedPropertySimplePU<string>;
    get oldPassInput() {
        return this.__oldPassInput.get();
    }
    set oldPassInput(newValue: string) {
        this.__oldPassInput.set(newValue);
    }
    private __newPassInput: ObservedPropertySimplePU<string>;
    get newPassInput() {
        return this.__newPassInput.get();
    }
    set newPassInput(newValue: string) {
        this.__newPassInput.set(newValue);
    }
    private __confirmPassInput: ObservedPropertySimplePU<string>;
    get confirmPassInput() {
        return this.__confirmPassInput.get();
    }
    set confirmPassInput(newValue: string) {
        this.__confirmPassInput.set(newValue);
    }
    private __pwdHint: ObservedPropertySimplePU<string>;
    get pwdHint() {
        return this.__pwdHint.get();
    }
    set pwdHint(newValue: string) {
        this.__pwdHint.set(newValue);
    }
    private __checkingUpdate: ObservedPropertySimplePU<boolean>;
    get checkingUpdate() {
        return this.__checkingUpdate.get();
    }
    set checkingUpdate(newValue: boolean) {
        this.__checkingUpdate.set(newValue);
    }
    private __updateHint: ObservedPropertySimplePU<string>;
    get updateHint() {
        return this.__updateHint.get();
    }
    set updateHint(newValue: string) {
        this.__updateHint.set(newValue);
    }
    private toastTimer: number;
    private context: common.UIAbilityContext;
    // HDS 沉浸光感底部页签控制器
    private hdsTabController: HdsTabsController;
    private tabChangeFromHds: boolean;
    private tabs: TabItem[];
    private quickKeywords: string[];
    private themeOptions: ThemeOption[];
    private fontOptions: FontOption[];
    private faqs: FaqItem[];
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
        }
        else {
            this.accountCreatedAt = 0;
        }
    }
    // ---------- 主题配色（统一色板） ----------
    // 取值顺序：鸿蒙风格 / Google 风格 / 浅色模式 / 深色模式 / 米黄色模式
    private tone(harmony: string, google: string, light: string, dark: string, beige: string): string {
        if (this.theme === 'harmony')
            return harmony;
        if (this.theme === 'google')
            return google;
        if (this.theme === 'dark')
            return dark;
        if (this.theme === 'beige')
            return beige;
        return light;
    }
    private fs(size: number): number {
        return Math.round(size * this.fontScaleFactor * 10) / 10;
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
        addRecent(this.context, topic.id).then((ids: string[]) => {
            this.recent = ids;
        });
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
            if (this.tabs[i].key === key)
                return i;
        }
        return 0;
    }
    private handleTab(key: string): void {
        if (key === 'random') {
            const idx = Math.floor(Math.random() * topics.length);
            this.openTopic(topics[idx]);
            return;
        }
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
        if (index < 0 || index >= this.tabs.length)
            return;
        const key: string = this.tabs[index].key;
        if (key === 'random') {
            // “随机”仅打开随机主题，不切换当前页签
            this.handleTab('random');
            this.hdsTabController.changeIndex(this.tabPos(this.currentTab));
            return;
        }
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
        if (!this.selectedTopic)
            return;
        const id = this.selectedTopic.id;
        if (this.favDetail) {
            this.favorites = await removeFavorite(this.context, id);
            this.favDetail = false;
            this.showMsg('已取消收藏');
        }
        else {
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
        }
        catch (err) {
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
        }
        catch (err) {
            this.showMsg('复制失败，请稍后重试');
        }
    }
    private async publishSuggestion(): Promise<void> {
        const t = this.suggestTitle.trim();
        const c = this.suggestContent.trim();
        if (t.length === 0) {
            this.showMsg('请填写建议标题');
            return;
        }
        if (c.length === 0) {
            this.showMsg('请填写建议内容');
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
        this.showMsg('已删除该建议');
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
        }
        else if (this.confirmAction === 'clearFav') {
            this.favorites = await clearFavorites(this.context);
            this.showMsg('已清空收藏');
        }
        else if (this.confirmAction === 'clearSuggest') {
            await clearSuggestions(this.context);
            this.suggestions = [];
            this.lastSyncedAt = Date.now();
            this.showMsg('已清空我的建议');
        }
        else if (this.confirmAction === 'resetSettings') {
            await resetPreferences(this.context);
            this.theme = 'light';
            this.fontScale = 1;
            this.showRecent = true;
            this.showMsg('已恢复默认设置');
        }
        else if (this.confirmAction === 'logout') {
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
        }
        else if (this.confirmAction === 'deleteAccount') {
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
    private async setFontScale(value: number): Promise<void> {
        this.fontScale = value;
        await saveFontScale(this.context, value);
        this.showMsg(`正文字号已设为${this.fontScaleLabel}`);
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
            if (t !== undefined && result.length < 6)
                result.push(t);
        }
        return result;
    }
    private favoriteTopics(): Topic[] {
        const result: Topic[] = [];
        for (const id of this.favorites) {
            const t = this.topicById(id);
            if (t !== undefined)
                result.push(t);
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
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create({ alignContent: Alignment.Top });
            Stack.debugLine("entry/src/main/ets/pages/Index.ets(729:5)", "entry");
            Stack.width('100%');
            Stack.height('100%');
            Stack.backgroundColor(this.bgColor);
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 主内容 + 底部导航：主内容限制最大宽度并居中（桌面/平板友好），底部导航始终固定可见
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(731:7)", "entry");
            // 主内容 + 底部导航：主内容限制最大宽度并居中（桌面/平板友好），底部导航始终固定可见
            Column.width('100%');
            // 主内容 + 底部导航：主内容限制最大宽度并居中（桌面/平板友好），底部导航始终固定可见
            Column.height('100%');
            // 主内容 + 底部导航：主内容限制最大宽度并居中（桌面/平板友好），底部导航始终固定可见
            Column.alignItems(HorizontalAlign.Center);
            // 主内容 + 底部导航：主内容限制最大宽度并居中（桌面/平板友好），底部导航始终固定可见
            Column.backgroundColor(this.bgColor);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(732:9)", "entry");
            Column.width('100%');
            Column.constraintSize({ maxWidth: PAGE_MAX_WIDTH });
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.selectedTopic !== null) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.DetailView.bind(this)(ObservedObject.GetRawObject(this.selectedTopic));
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.debugLine("entry/src/main/ets/pages/Index.ets(736:13)", "entry");
                        Scroll.width('100%');
                        Scroll.height('100%');
                        Scroll.scrollBar(BarState.Off);
                        Scroll.edgeEffect(EdgeEffect.Spring);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(737:15)", "entry");
                        Column.width('100%');
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.currentTab === 'home') {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.HomeView.bind(this)();
                            });
                        }
                        else if (this.currentTab === 'suggest') {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.SuggestView.bind(this)();
                            });
                        }
                        else if (this.currentTab === 'favorites') {
                            this.ifElseBranchUpdateFunction(2, () => {
                                this.FavoritesView.bind(this)();
                            });
                        }
                        else if (this.currentTab === 'method') {
                            this.ifElseBranchUpdateFunction(3, () => {
                                this.MethodView.bind(this)();
                            });
                        }
                        else if (this.currentTab === 'settings') {
                            this.ifElseBranchUpdateFunction(4, () => {
                                this.SettingsView.bind(this)();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(5, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    Column.pop();
                    Scroll.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.BottomNav.bind(this)();
        // 主内容 + 底部导航：主内容限制最大宽度并居中（桌面/平板友好），底部导航始终固定可见
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 首页悬浮按钮：左上设置 / 右上分享
            if (this.selectedTopic === null && this.currentTab === 'home') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.HomeFab.bind(this)();
                });
            }
            // 轻提示
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 轻提示
            if (this.showToastFlag) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(770:9)", "entry");
                        Column.width('100%');
                        Column.height('100%');
                        Column.justifyContent(FlexAlign.End);
                        Column.padding({ bottom: 96 });
                        Column.hitTestBehavior(HitTestMode.None);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.toastText);
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(771:11)", "entry");
                        Text.fontSize(this.fs(13));
                        Text.fontColor('#FFFFFF');
                        Text.backgroundColor(this.toastBg);
                        Text.padding({ left: 18, right: 18, top: 10, bottom: 10 });
                        Text.borderRadius(22);
                        Text.shadow({ radius: 16, color: '#40000000', offsetX: 0, offsetY: 6 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            // 确认弹窗
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 确认弹窗
            if (this.showConfirm) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(788:9)", "entry");
                        Column.width('100%');
                        Column.height('100%');
                        Column.backgroundColor(this.maskColor);
                        Column.justifyContent(FlexAlign.Center);
                        Column.onClick(() => { this.showConfirm = false; });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(789:11)", "entry");
                        Column.width('86%');
                        Column.constraintSize({ maxWidth: 360 });
                        Column.padding(20);
                        Column.backgroundColor(this.cardColor);
                        Column.borderRadius(this.cardRadius);
                        Column.shadow(this.dialogShadow);
                        Column.onClick(() => { });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.confirmTitle);
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(790:13)", "entry");
                        Text.fontSize(this.fs(17));
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(this.textColor);
                        Text.width('100%');
                        Text.textAlign(TextAlign.Start);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.confirmMessage);
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(793:13)", "entry");
                        Text.fontSize(this.fs(13.5));
                        Text.fontColor(this.subTextColor);
                        Text.margin({ top: 8 });
                        Text.lineHeight(21);
                        Text.width('100%');
                        Text.textAlign(TextAlign.Start);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(796:13)", "entry");
                        Row.width('100%');
                        Row.margin({ top: 20 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(797:15)", "entry");
                        Row.layoutWeight(1);
                        Row.height(42);
                        Row.justifyContent(FlexAlign.Center);
                        Row.borderRadius(21);
                        Row.backgroundColor(this.grayCard);
                        Row.onClick(() => { this.showConfirm = false; });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('取消');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(798:17)", "entry");
                        Text.fontSize(this.fs(14));
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(this.subTextColor);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(804:15)", "entry");
                        Row.layoutWeight(1);
                        Row.height(42);
                        Row.justifyContent(FlexAlign.Center);
                        Row.borderRadius(21);
                        Row.backgroundColor(this.primaryColor);
                        Row.margin({ left: 10 });
                        Row.shadow(this.buttonShadow);
                        Row.onClick(() => this.doConfirm());
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('确定');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(805:17)", "entry");
                        Text.fontSize(this.fs(14));
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(this.primaryTextColor);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    Row.pop();
                    Column.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Stack.pop();
    }
    HomeFab(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(835:5)", "entry");
            Row.width('100%');
            Row.constraintSize({ maxWidth: PAGE_MAX_WIDTH });
            Row.padding({ left: PAGE_GUTTER, right: PAGE_GUTTER });
            Row.margin({ top: 12 });
            Row.justifyContent(FlexAlign.SpaceBetween);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(836:7)", "entry");
            Row.width(42);
            Row.height(42);
            Row.borderRadius(21);
            Row.backgroundColor(this.fabBg);
            Row.justifyContent(FlexAlign.Center);
            Row.border({ width: 1, color: this.lineColor });
            Row.shadow(this.fabShadow);
            Row.onClick(() => this.handleTab('settings'));
        }, Row);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'settings', iconSize: 19, color: this.subTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 837, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'settings',
                            iconSize: 19,
                            color: this.subTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'settings', iconSize: 19, color: this.subTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/Index.ets(846:7)", "entry");
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(848:7)", "entry");
            Row.width(42);
            Row.height(42);
            Row.borderRadius(21);
            Row.backgroundColor(this.fabBg);
            Row.justifyContent(FlexAlign.Center);
            Row.border({ width: 1, color: this.lineColor });
            Row.shadow(this.fabShadow);
            Row.onClick(() => this.shareApp());
        }, Row);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'share', iconSize: 19, color: this.subTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 849, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'share',
                            iconSize: 19,
                            color: this.subTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'share', iconSize: 19, color: this.subTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Row.pop();
        Row.pop();
    }
    // ---------- 底部导航（HDS 官网沉浸光感） ----------
    NavTabItem(tab: TabItem, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(868:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.borderRadius(18);
            Column.backgroundColor(this.currentTab === tab.key && this.selectedTopic === null ? this.navActiveBg : Color.Transparent);
            Column.justifyContent(FlexAlign.Center);
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, {
                        name: tab.icon,
                        iconSize: 21,
                        color: this.currentTab === tab.key && this.selectedTopic === null ? this.primaryColor : this.faintTextColor,
                        sw: 2,
                        filled: tab.icon === 'star' && this.currentTab === tab.key && this.selectedTopic === null
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 869, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: tab.icon,
                            iconSize: 21,
                            color: this.currentTab === tab.key && this.selectedTopic === null ? this.primaryColor : this.faintTextColor,
                            sw: 2,
                            filled: tab.icon === 'star' && this.currentTab === tab.key && this.selectedTopic === null
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: tab.icon,
                        iconSize: 21,
                        color: this.currentTab === tab.key && this.selectedTopic === null ? this.primaryColor : this.faintTextColor,
                        sw: 2,
                        filled: tab.icon === 'star' && this.currentTab === tab.key && this.selectedTopic === null
                    });
                }
            }, { name: "AppIcon" });
        }
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(tab.label);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(876:7)", "entry");
            Text.fontSize(this.fs(10.5));
            Text.fontWeight(this.currentTab === tab.key && this.selectedTopic === null ? FontWeight.Medium : FontWeight.Normal);
            Text.fontColor(this.currentTab === tab.key && this.selectedTopic === null ? this.primaryColor : this.faintTextColor);
            Text.margin({ top: 3 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    BottomNav(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(891:5)", "entry");
            Column.width('100%');
            Column.padding({ left: 0, right: 0, top: 4, bottom: 2 });
            Column.justifyContent(FlexAlign.Center);
            Column.zIndex(10);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            HdsTabs.create({ controller: this.hdsTabController });
            HdsTabs.debugLine("entry/src/main/ets/pages/Index.ets(892:7)", "entry");
            HdsTabs.width('100%');
            HdsTabs.height(66);
            HdsTabs.vertical(false);
            HdsTabs.barPosition(BarPosition.End);
            HdsTabs.barOverlap(true);
            HdsTabs.scrollable(false);
            HdsTabs.animationDuration(240);
            HdsTabs.barFloatingStyle({
                barBottomMargin: 6,
                barSideMargin: 20,
                // 浅色主题下用浅色胶囊，避免系统深色渲染成黑色
                lightColor: this.navBarBg,
                // 官网沉浸光感：ADAPTIVE 类型 + ADAPTIVE 等级，系统按设备算力自适应材质
                systemMaterialEffect: {
                    materialType: hdsMaterial.MaterialType.ADAPTIVE,
                    materialLevel: hdsMaterial.MaterialLevel.ADAPTIVE
                }
            });
            HdsTabs.onChange((index: number) => this.onHdsTabChange(index));
        }, HdsTabs);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const tab = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    TabContent.create(() => {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Column.create();
                            Column.debugLine("entry/src/main/ets/pages/Index.ets(895:13)", "entry");
                            Column.width('100%');
                            Column.height('100%');
                        }, Column);
                        Column.pop();
                    });
                    TabContent.tabBar({ builder: () => {
                            this.NavTabItem.call(this, tab);
                        } });
                    TabContent.debugLine("entry/src/main/ets/pages/Index.ets(894:11)", "entry");
                }, TabContent);
                TabContent.pop();
            };
            this.forEachUpdateFunction(elmtId, this.tabs, forEachItemGenFunction, (tab: TabItem) => tab.key, false, false);
        }, ForEach);
        ForEach.pop();
        HdsTabs.pop();
        Column.pop();
    }
    // ---------- 通用标题区块 ----------
    PageHeader(title: string, subtitle: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(929:5)", "entry");
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ bottom: 18 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(930:7)", "entry");
            Text.fontSize(this.fs(22));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.textColor);
            Text.letterSpacing(0.3);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(subtitle);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(932:7)", "entry");
            Text.fontSize(this.fs(12.5));
            Text.fontColor(this.subTextColor);
            Text.margin({ top: 5 });
            Text.lineHeight(18);
        }, Text);
        Text.pop();
        Column.pop();
    }
    // 设置页分组标题：图标底块 + 标题 + 说明
    SectionTitleBlock(icon: string, title: string, desc?: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(943:5)", "entry");
            Row.width('100%');
            Row.margin({ top: 22, bottom: 10 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(944:7)", "entry");
            Column.width(28);
            Column.height(28);
            Column.borderRadius(9);
            Column.backgroundColor(this.accentBg);
            Column.justifyContent(FlexAlign.Center);
            Column.margin({ right: 10 });
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: icon, iconSize: 16, color: this.primaryColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 945, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: icon,
                            iconSize: 16,
                            color: this.primaryColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: icon, iconSize: 16, color: this.primaryColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(952:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(953:9)", "entry");
            Text.fontSize(this.fs(15));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.textColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (desc !== undefined && desc.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(desc);
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(955:11)", "entry");
                        Text.fontSize(this.fs(11.5));
                        Text.fontColor(this.faintTextColor);
                        Text.margin({ top: 2 });
                        Text.lineHeight(16);
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Row.pop();
    }
    // ---------- 首页 ----------
    HomeView(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(969:5)", "entry");
            Column.width('100%');
            Column.padding({ left: PAGE_GUTTER, right: PAGE_GUTTER, bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Hero 区
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(971:7)", "entry");
            // Hero 区
            Column.width('100%');
            // Hero 区
            Column.padding(20);
            // Hero 区
            Column.margin({ top: 66 });
            // Hero 区
            Column.borderRadius(this.cardRadius + 6);
            // Hero 区
            Column.linearGradient(this.heroGradient);
            // Hero 区
            Column.shadow(this.fabShadow);
            // Hero 区
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(972:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(973:11)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('广东地理 · 主观题');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(974:13)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.heroSubTextColor);
            Text.letterSpacing(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('答题模板');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(976:13)", "entry");
            Text.fontSize(this.fs(25));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#FFFFFF');
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('先背维度，再做题 · 15 章核心考点');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(978:13)", "entry");
            Text.fontSize(this.fs(12));
            Text.fontColor(this.heroSubTextColor);
            Text.margin({ top: 8 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(984:11)", "entry");
            Column.width(58);
            Column.height(58);
            Column.borderRadius(18);
            Column.backgroundColor('#26FFFFFF');
            Column.border({ width: 1, color: '#40FFFFFF' });
            Column.justifyContent(FlexAlign.Center);
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'method', iconSize: 28, color: '#FFFFFF', sw: 1.7 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 985, col: 13 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'method',
                            iconSize: 28,
                            color: '#FFFFFF',
                            sw: 1.7
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'method', iconSize: 28, color: '#FFFFFF', sw: 1.7
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(995:9)", "entry");
            Row.width('100%');
            Row.margin({ top: 18 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(996:11)", "entry");
            Row.height(38);
            Row.padding({ left: 16, right: 18 });
            Row.borderRadius(19);
            Row.backgroundColor('#FFFFFF');
            Row.shadow({ radius: 10, color: '#33000000', offsetX: 0, offsetY: 3 });
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => this.handleTab('random'));
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.margin({ right: 6 });
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'sparkle', iconSize: 15, color: this.primaryColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 997, col: 13 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'sparkle',
                            iconSize: 15,
                            color: this.primaryColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'sparkle', iconSize: 15, color: this.primaryColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        __Common__.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('随机抽一题');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(998:13)", "entry");
            Text.fontSize(this.fs(13));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.primaryColor);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/Index.ets(1006:11)", "entry");
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`${topics.length} 个模板`);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1008:11)", "entry");
            Text.fontSize(this.fs(12));
            Text.fontColor(this.heroSubTextColor);
        }, Text);
        Text.pop();
        Row.pop();
        // Hero 区
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 搜索框
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1024:7)", "entry");
            // 搜索框
            Row.width('100%');
            // 搜索框
            Row.height(56);
            // 搜索框
            Row.padding({ left: 18, right: 14 });
            // 搜索框
            Row.margin({ top: 16 });
            // 搜索框
            Row.backgroundColor(this.searchBg);
            // 搜索框
            Row.borderRadius(this.searchRadius);
            // 搜索框
            Row.border({ width: 1, color: this.lineColor });
            // 搜索框
            Row.shadow(this.cardShadow);
            // 搜索框
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.margin({ left: 2, right: 10 });
            __Common__.onClick(() => this.doSearch());
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'search', iconSize: 20, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1025, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'search',
                            iconSize: 20,
                            color: this.faintTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'search', iconSize: 20, color: this.faintTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        __Common__.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '搜索主题，如：水资源、自然灾害', text: this.searchQuery });
            TextInput.debugLine("entry/src/main/ets/pages/Index.ets(1028:9)", "entry");
            TextInput.placeholderColor(this.faintTextColor);
            TextInput.fontColor(this.textColor);
            TextInput.caretColor(this.primaryColor);
            TextInput.backgroundColor(Color.Transparent);
            TextInput.layoutWeight(1);
            TextInput.fontSize(this.fs(15));
            TextInput.height(48);
            TextInput.padding({ left: 0, right: 0 });
            TextInput.onChange((value: string) => {
                this.searchQuery = value;
                this.submitted = false;
            });
            TextInput.onSubmit(() => this.doSearch());
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.searchQuery.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(1043:11)", "entry");
                        Column.width(28);
                        Column.height(28);
                        Column.borderRadius(14);
                        Column.backgroundColor(this.theme === 'dark' ? '#33FFFFFF' : '#14000000');
                        Column.justifyContent(FlexAlign.Center);
                        Column.margin({ right: 8 });
                        Column.onClick(() => {
                            this.searchQuery = '';
                            this.submitted = false;
                        });
                    }, Column);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'close', iconSize: 14, color: this.subTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1044, col: 13 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'close',
                                        iconSize: 14,
                                        color: this.subTextColor,
                                        sw: 2
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'close', iconSize: 14, color: this.subTextColor, sw: 2
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.margin({ right: 14 });
            __Common__.onClick(() => this.voiceSearch());
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'mic', iconSize: 20, color: this.primaryColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1055, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'mic',
                            iconSize: 20,
                            color: this.primaryColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'mic', iconSize: 20, color: this.primaryColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        __Common__.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.margin({ right: 2 });
            __Common__.onClick(() => this.imageSearch());
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'camera', iconSize: 20, color: this.subTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1058, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'camera',
                            iconSize: 20,
                            color: this.subTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'camera', iconSize: 20, color: this.subTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        __Common__.pop();
        // 搜索框
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 热门搜索
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/Index.ets(1073:7)", "entry");
            // 热门搜索
            Flex.width('100%');
            // 热门搜索
            Flex.margin({ top: 2 });
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const kw = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(kw);
                    Text.debugLine("entry/src/main/ets/pages/Index.ets(1075:11)", "entry");
                    Text.fontSize(this.fs(12.5));
                    Text.fontColor(this.subTextColor);
                    Text.backgroundColor(this.cardColor);
                    Text.border({ width: 1, color: this.lineColor });
                    Text.padding({ left: 13, right: 13, top: 6, bottom: 6 });
                    Text.borderRadius(15);
                    Text.margin({ right: 8, top: 10 });
                    Text.onClick(() => {
                        this.searchQuery = kw;
                        this.doSearch();
                    });
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, this.quickKeywords, forEachItemGenFunction, (kw: string) => kw, false, false);
        }, ForEach);
        ForEach.pop();
        // 热门搜索
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 搜索结果 OR 最近浏览
            if (this.submitted) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.searchResults.length === 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create();
                                    Column.debugLine("entry/src/main/ets/pages/Index.ets(1095:11)", "entry");
                                    Column.width('100%');
                                    Column.padding({ top: 48, bottom: 24 });
                                    Column.alignItems(HorizontalAlign.Center);
                                }, Column);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create();
                                    Column.debugLine("entry/src/main/ets/pages/Index.ets(1096:13)", "entry");
                                    Column.width(82);
                                    Column.height(82);
                                    Column.borderRadius(41);
                                    Column.backgroundColor(this.grayCard);
                                    Column.justifyContent(FlexAlign.Center);
                                }, Column);
                                {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        if (isInitialRender) {
                                            let componentCall = new AppIcon(this, { name: 'search', iconSize: 32, color: this.faintTextColor, sw: 1.6 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1097, col: 15 });
                                            ViewPU.create(componentCall);
                                            let paramsLambda = () => {
                                                return {
                                                    name: 'search',
                                                    iconSize: 32,
                                                    color: this.faintTextColor,
                                                    sw: 1.6
                                                };
                                            };
                                            componentCall.paramsGenerator_ = paramsLambda;
                                        }
                                        else {
                                            this.updateStateVarsOfChildByElmtId(elmtId, {
                                                name: 'search', iconSize: 32, color: this.faintTextColor, sw: 1.6
                                            });
                                        }
                                    }, { name: "AppIcon" });
                                }
                                Column.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('未找到相关主题，请尝试其他关键词');
                                    Text.debugLine("entry/src/main/ets/pages/Index.ets(1102:13)", "entry");
                                    Text.fontSize(this.fs(13.5));
                                    Text.fontColor(this.subTextColor);
                                    Text.margin({ top: 14 });
                                }, Text);
                                Text.pop();
                                Column.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.SectionTitle.bind(this)(`搜索结果（${this.searchResults.length}）`);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const t = _item;
                                        this.ResultCard.bind(this)(t);
                                    };
                                    this.forEachUpdateFunction(elmtId, this.searchResults, forEachItemGenFunction, (t: Topic) => t.id, false, false);
                                }, ForEach);
                                ForEach.pop();
                            });
                        }
                    }, If);
                    If.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.showRecent && this.recentTopics().length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create();
                                    Row.debugLine("entry/src/main/ets/pages/Index.ets(1111:11)", "entry");
                                    Row.width('100%');
                                    Row.margin({ top: 24, bottom: 10 });
                                    Row.alignItems(VerticalAlign.Center);
                                }, Row);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    __Common__.create();
                                    __Common__.margin({ right: 6 });
                                }, __Common__);
                                {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        if (isInitialRender) {
                                            let componentCall = new AppIcon(this, { name: 'clock', iconSize: 15, color: this.subTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1112, col: 13 });
                                            ViewPU.create(componentCall);
                                            let paramsLambda = () => {
                                                return {
                                                    name: 'clock',
                                                    iconSize: 15,
                                                    color: this.subTextColor,
                                                    sw: 2
                                                };
                                            };
                                            componentCall.paramsGenerator_ = paramsLambda;
                                        }
                                        else {
                                            this.updateStateVarsOfChildByElmtId(elmtId, {
                                                name: 'clock', iconSize: 15, color: this.subTextColor, sw: 2
                                            });
                                        }
                                    }, { name: "AppIcon" });
                                }
                                __Common__.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('最近浏览');
                                    Text.debugLine("entry/src/main/ets/pages/Index.ets(1113:13)", "entry");
                                    Text.fontSize(this.fs(13));
                                    Text.fontWeight(FontWeight.Medium);
                                    Text.fontColor(this.textColor);
                                }, Text);
                                Text.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Blank.create();
                                    Blank.debugLine("entry/src/main/ets/pages/Index.ets(1114:13)", "entry");
                                }, Blank);
                                Blank.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(`${this.recent.length} 条`);
                                    Text.debugLine("entry/src/main/ets/pages/Index.ets(1115:13)", "entry");
                                    Text.fontSize(this.fs(11.5));
                                    Text.fontColor(this.faintTextColor);
                                }, Text);
                                Text.pop();
                                Row.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const t = _item;
                                        this.RecentCard.bind(this)(t);
                                    };
                                    this.forEachUpdateFunction(elmtId, this.recentTopics(), forEachItemGenFunction, (t: Topic) => t.id, false, false);
                                }, ForEach);
                                ForEach.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.SectionTitle.bind(this)('学习路径');
                                this.StepCard.bind(this)('1', '读维度模型', '按「时空、自然、人文」拆解，先搭框架');
                                this.StepCard.bind(this)('2', '记踩分关键词', '每个维度至少 1 点，术语准确不罗嗦');
                                this.StepCard.bind(this)('3', '套用答题模板', '真题精析 + 速记口诀，考前快速回忆');
                            });
                        }
                    }, If);
                    If.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    StepCard(step: string, title: string, desc: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1136:5)", "entry");
            Row.width('100%');
            Row.padding({ left: 14, right: 14, top: 12, bottom: 12 });
            Row.margin({ bottom: 10 });
            Row.backgroundColor(this.cardColor);
            Row.borderRadius(this.cardRadius);
            Row.border({ width: 1, color: this.lineColor });
            Row.shadow(this.cardShadow);
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => this.handleTab('method'));
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(step);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1137:7)", "entry");
            Text.fontSize(this.fs(15));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.primaryColor);
            Text.textAlign(TextAlign.Center);
            Text.width(30);
            Text.height(30);
            Text.borderRadius(15);
            Text.backgroundColor(this.accentBg);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1141:7)", "entry");
            Column.layoutWeight(1);
            Column.margin({ left: 12 });
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1142:9)", "entry");
            Text.fontSize(this.fs(14));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.textColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(desc);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1143:9)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontColor(this.faintTextColor);
            Text.margin({ top: 3 });
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Column.pop();
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'chevronRight', iconSize: 14, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1147, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'chevronRight',
                            iconSize: 14,
                            color: this.faintTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'chevronRight', iconSize: 14, color: this.faintTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Row.pop();
    }
    SectionTitle(title: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1161:5)", "entry");
            Row.width('100%');
            Row.margin({ top: 24, bottom: 10 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1162:7)", "entry");
            Column.width(4);
            Column.height(14);
            Column.borderRadius(2);
            Column.backgroundColor(this.primaryColor);
            Column.margin({ right: 8 });
        }, Column);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1163:7)", "entry");
            Text.fontSize(this.fs(13.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.textColor);
        }, Text);
        Text.pop();
        Row.pop();
    }
    RecentCard(topic: Topic, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1175:5)", "entry");
            Row.width('100%');
            Row.padding({ left: 12, right: 10, top: 11, bottom: 11 });
            Row.margin({ bottom: 10 });
            Row.backgroundColor(this.cardColor);
            Row.borderRadius(this.cardRadius);
            Row.border({ width: 1, color: this.lineColor });
            Row.shadow(this.cardShadow);
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => this.openTopic(topic));
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1176:7)", "entry");
            Column.width(40);
            Column.height(40);
            Column.borderRadius(12);
            Column.backgroundColor(this.accentBg);
            Column.justifyContent(FlexAlign.Center);
            Column.margin({ right: 12 });
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'doc', iconSize: 20, color: this.primaryColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1177, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'doc',
                            iconSize: 20,
                            color: this.primaryColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'doc', iconSize: 20, color: this.primaryColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1184:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.name);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1185:9)", "entry");
            Text.fontSize(this.fs(14.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.textColor);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.chapter);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1187:9)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontColor(this.faintTextColor);
            Text.margin({ top: 3 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1192:7)", "entry");
            Column.width(28);
            Column.height(28);
            Column.borderRadius(14);
            Column.justifyContent(FlexAlign.Center);
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'chevronRight', iconSize: 14, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1193, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'chevronRight',
                            iconSize: 14,
                            color: this.faintTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'chevronRight', iconSize: 14, color: this.faintTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        Row.pop();
    }
    ResultCard(topic: Topic, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1211:5)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.margin({ bottom: 10 });
            Column.backgroundColor(this.cardColor);
            Column.borderRadius(this.cardRadius);
            Column.border({ width: 1, color: this.lineColor });
            Column.shadow(this.cardShadow);
            Column.alignItems(HorizontalAlign.Start);
            Column.onClick(() => this.openTopic(topic));
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1212:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.chapter);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1213:9)", "entry");
            Text.fontSize(this.fs(11));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.primaryColor);
            Text.backgroundColor(this.accentBg);
            Text.padding({ left: 8, right: 8, top: 3, bottom: 3 });
            Text.borderRadius(8);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/Index.ets(1218:9)", "entry");
        }, Blank);
        Blank.pop();
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'chevronRight', iconSize: 14, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1219, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'chevronRight',
                            iconSize: 14,
                            color: this.faintTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'chevronRight', iconSize: 14, color: this.faintTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.name);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1223:7)", "entry");
            Text.fontSize(this.fs(16));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.textColor);
            Text.margin({ top: 8 });
            Text.lineHeight(22);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.desc);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1225:7)", "entry");
            Text.fontSize(this.fs(12.5));
            Text.fontColor(this.subTextColor);
            Text.margin({ top: 6 });
            Text.maxLines(2);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.lineHeight(19);
        }, Text);
        Text.pop();
        Column.pop();
    }
    // ---------- 详情页 ----------
    DetailView(topic: Topic, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1242:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor(this.bgColor);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1243:7)", "entry");
            Row.width('100%');
            Row.padding({ left: 12, right: 16, top: 8, bottom: 8 });
            Row.backgroundColor(this.cardColor);
            Row.border({ width: { bottom: 1 }, color: this.lineColor });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1244:9)", "entry");
            Row.padding({ left: 6, right: 10, top: 8, bottom: 8 });
            Row.borderRadius(18);
            Row.onClick(() => this.closeTopic());
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.margin({ right: 3 });
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'back', iconSize: 19, color: this.subTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1245, col: 11 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'back',
                            iconSize: 19,
                            color: this.subTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'back', iconSize: 19, color: this.subTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        __Common__.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('返回');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1246:11)", "entry");
            Text.fontSize(this.fs(14));
            Text.fontColor(this.subTextColor);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.name);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1252:9)", "entry");
            Text.fontSize(this.fs(14.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.textColor);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1259:9)", "entry");
            Row.padding({ left: 10, right: 12, top: 7, bottom: 7 });
            Row.borderRadius(18);
            Row.backgroundColor(this.favDetail ? this.chipColor : this.grayCard);
            Row.border({ width: 1, color: this.favDetail ? '#33F59E0B' : this.lineColor });
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => this.toggleFavDetail());
        }, Row);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, {
                        name: 'star', iconSize: 17, sw: 2,
                        filled: this.favDetail,
                        color: this.favDetail ? '#F59E0B' : this.subTextColor
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1260, col: 11 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'star',
                            iconSize: 17,
                            sw: 2,
                            filled: this.favDetail,
                            color: this.favDetail ? '#F59E0B' : this.subTextColor
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'star', iconSize: 17, sw: 2,
                        filled: this.favDetail,
                        color: this.favDetail ? '#F59E0B' : this.subTextColor
                    });
                }
            }, { name: "AppIcon" });
        }
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.favDetail ? '已收藏' : '收藏');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1265:11)", "entry");
            Text.fontSize(this.fs(12.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.favDetail ? this.warnColor : this.subTextColor);
            Text.margin({ left: 4 });
        }, Text);
        Text.pop();
        Row.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/Index.ets(1283:7)", "entry");
            Scroll.width('100%');
            Scroll.layoutWeight(1);
            Scroll.scrollBar(BarState.Auto);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1284:9)", "entry");
            Column.width('100%');
            Column.padding({ left: PAGE_GUTTER, right: PAGE_GUTTER, top: 18, bottom: 28 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1285:11)", "entry");
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ bottom: 2 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.chapter);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1286:13)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.primaryColor);
            Text.backgroundColor(this.accentBg);
            Text.padding({ left: 10, right: 10, top: 4, bottom: 4 });
            Text.borderRadius(12);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.name);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1290:13)", "entry");
            Text.fontSize(this.fs(21));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.textColor);
            Text.margin({ top: 10 });
            Text.lineHeight(29);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.desc);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1292:13)", "entry");
            Text.fontSize(this.fs(13.5));
            Text.fontColor(this.subTextColor);
            Text.margin({ top: 6 });
            Text.lineHeight(21);
        }, Text);
        Text.pop();
        Column.pop();
        this.SectionHeader.bind(this)('适用设问', 'quote');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, i: number) => {
                const q = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.debugLine("entry/src/main/ets/pages/Index.ets(1298:13)", "entry");
                    Row.width('100%');
                    Row.margin({ bottom: 8 });
                    Row.alignItems(VerticalAlign.Top);
                }, Row);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/Index.ets(1299:15)", "entry");
                    Column.width(5);
                    Column.height(5);
                    Column.borderRadius(3);
                    Column.backgroundColor(this.primaryColor);
                    Column.margin({ top: 8, right: 10 });
                }, Column);
                Column.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(q);
                    Text.debugLine("entry/src/main/ets/pages/Index.ets(1300:15)", "entry");
                    Text.fontSize(this.fs(13.5));
                    Text.fontColor(this.textColor);
                    Text.layoutWeight(1);
                    Text.lineHeight(21);
                }, Text);
                Text.pop();
                Row.pop();
            };
            this.forEachUpdateFunction(elmtId, topic.questions, forEachItemGenFunction, (q: string, i: number) => `${i}`, true, true);
        }, ForEach);
        ForEach.pop();
        this.SectionHeader.bind(this)('核心维度模型', 'grid');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const d = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/Index.ets(1307:13)", "entry");
                    Column.width('100%');
                    Column.padding({ left: 14, right: 14, top: 12, bottom: 12 });
                    Column.backgroundColor(this.grayCard);
                    Column.borderRadius(this.innerRadius);
                    Column.margin({ bottom: 8 });
                    Column.alignItems(HorizontalAlign.Start);
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(d.name);
                    Text.debugLine("entry/src/main/ets/pages/Index.ets(1308:15)", "entry");
                    Text.fontSize(this.fs(13.5));
                    Text.fontWeight(FontWeight.Medium);
                    Text.fontColor(this.textColor);
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(d.content);
                    Text.debugLine("entry/src/main/ets/pages/Index.ets(1309:15)", "entry");
                    Text.fontSize(this.fs(13));
                    Text.fontColor(this.subTextColor);
                    Text.margin({ top: 5 });
                    Text.lineHeight(20);
                }, Text);
                Text.pop();
                Column.pop();
            };
            this.forEachUpdateFunction(elmtId, topic.dimensions, forEachItemGenFunction, (d: Dimension) => d.name, false, false);
        }, ForEach);
        ForEach.pop();
        this.SectionHeader.bind(this)('得分关键词', 'key');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.debugLine("entry/src/main/ets/pages/Index.ets(1317:11)", "entry");
            Flex.width('100%');
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, i: number) => {
                const k = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(k);
                    Text.debugLine("entry/src/main/ets/pages/Index.ets(1319:15)", "entry");
                    Text.fontSize(this.fs(12));
                    Text.fontWeight(FontWeight.Medium);
                    Text.fontColor(this.warnColor);
                    Text.backgroundColor(this.chipColor);
                    Text.padding({ left: 11, right: 11, top: 5, bottom: 5 });
                    Text.borderRadius(14);
                    Text.margin({ right: 8, bottom: 8 });
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, topic.keywords.split('＋'), forEachItemGenFunction, (k: string, i: number) => `${i}`, true, true);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
        this.SectionHeader.bind(this)('易漏点', 'warn');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1327:11)", "entry");
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor(this.grayCard);
            Column.borderRadius(this.innerRadius);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.misses);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1328:13)", "entry");
            Text.fontSize(this.fs(13.5));
            Text.fontColor(this.textColor);
            Text.lineHeight(21);
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (topic.templates !== undefined && topic.templates.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.SectionHeader.bind(this)('可套用答题模板', 'doc');
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, i: number) => {
                            const tp = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.debugLine("entry/src/main/ets/pages/Index.ets(1336:15)", "entry");
                                Column.width('100%');
                                Column.padding(14);
                                Column.backgroundColor(this.accentBg);
                                Column.borderRadius(this.innerRadius);
                                Column.margin({ bottom: 8 });
                                Column.alignItems(HorizontalAlign.Start);
                            }, Column);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(tp);
                                Text.debugLine("entry/src/main/ets/pages/Index.ets(1337:17)", "entry");
                                Text.fontSize(this.fs(13));
                                Text.fontColor(this.textColor);
                                Text.lineHeight(21);
                            }, Text);
                            Text.pop();
                            Column.pop();
                        };
                        this.forEachUpdateFunction(elmtId, topic.templates, forEachItemGenFunction, (tp: string, i: number) => `${i}`, true, true);
                    }, ForEach);
                    ForEach.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (topic.realQuestions.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.SectionHeader.bind(this)('配套真题精析', 'quote');
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, i: number) => {
                            const rq = _item;
                            this.QuestionCard.bind(this)(rq, i);
                        };
                        this.forEachUpdateFunction(elmtId, topic.realQuestions, forEachItemGenFunction, (rq: RealQuestion, i: number) => `${i}`, true, true);
                    }, ForEach);
                    ForEach.pop();
                });
            }
            // 速记口诀
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 速记口诀
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1352:11)", "entry");
            // 速记口诀
            Column.width('100%');
            // 速记口诀
            Column.padding(18);
            // 速记口诀
            Column.backgroundColor(this.warnBg);
            // 速记口诀
            Column.borderRadius(this.cardRadius);
            // 速记口诀
            Column.margin({ top: 22, bottom: 8 });
            // 速记口诀
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1353:13)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.margin({ right: 7 });
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'sparkle', iconSize: 17, color: this.warnColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1354, col: 15 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'sparkle',
                            iconSize: 17,
                            color: this.warnColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'sparkle', iconSize: 17, color: this.warnColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        __Common__.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('速记口诀');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1355:15)", "entry");
            Text.fontSize(this.fs(13.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.warnColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/Index.ets(1356:15)", "entry");
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1357:15)", "entry");
            Row.padding({ left: 10, right: 12, top: 6, bottom: 6 });
            Row.borderRadius(15);
            Row.backgroundColor(this.mantraPillBg);
            Row.border({ width: 1, color: this.mantraPillBorder });
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => this.showMsg('当前设备暂不支持朗读'));
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.margin({ right: 4 });
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'volume', iconSize: 13, color: this.warnColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1358, col: 17 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'volume',
                            iconSize: 13,
                            color: this.warnColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'volume', iconSize: 13, color: this.warnColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        __Common__.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('朗读');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1359:17)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.warnColor);
        }, Text);
        Text.pop();
        Row.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.mantra);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1367:13)", "entry");
            Text.fontSize(this.fs(14.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.textColor);
            Text.margin({ top: 10 });
            Text.lineHeight(25);
        }, Text);
        Text.pop();
        // 速记口诀
        Column.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    SectionHeader(title: string, icon: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1382:5)", "entry");
            Row.width('100%');
            Row.margin({ top: 22, bottom: 10 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1383:7)", "entry");
            Column.width(26);
            Column.height(26);
            Column.borderRadius(8);
            Column.backgroundColor(this.accentBg);
            Column.justifyContent(FlexAlign.Center);
            Column.margin({ right: 9 });
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: icon, iconSize: 15, color: this.primaryColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1384, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: icon,
                            iconSize: 15,
                            color: this.primaryColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: icon, iconSize: 15, color: this.primaryColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1390:7)", "entry");
            Text.fontSize(this.fs(15));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.textColor);
            Text.letterSpacing(0.2);
        }, Text);
        Text.pop();
        Row.pop();
    }
    QuestionCard(rq: RealQuestion, index: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1397:5)", "entry");
            Column.width('100%');
            Column.backgroundColor(this.cardColor);
            Column.border({ width: 1, color: this.lineColor });
            Column.borderRadius(this.cardRadius);
            Column.clip(true);
            Column.margin({ bottom: 10 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1398:7)", "entry");
            Row.width('100%');
            Row.padding(14);
            Row.alignItems(VerticalAlign.Top);
            Row.onClick(() => { this.expandedQ = this.expandedQ === index ? -1 : index; });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1399:9)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1400:11)", "entry");
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(rq.tag);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1401:13)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.primaryColor);
            Text.backgroundColor(this.accentBg);
            Text.padding({ left: 8, right: 8, top: 3, bottom: 3 });
            Text.borderRadius(8);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(rq.score);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1404:13)", "entry");
            Text.fontSize(this.fs(11));
            Text.fontColor(this.subTextColor);
            Text.backgroundColor(this.grayCard);
            Text.padding({ left: 8, right: 8, top: 3, bottom: 3 });
            Text.borderRadius(8);
            Text.margin({ left: 6 });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(rq.stem);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1408:11)", "entry");
            Text.fontSize(this.fs(13));
            Text.fontColor(this.textColor);
            Text.margin({ top: 8 });
            Text.lineHeight(20);
            Text.maxLines(this.expandedQ === index ? 100 : 2);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1412:9)", "entry");
            Column.width(26);
            Column.height(26);
            Column.borderRadius(13);
            Column.backgroundColor(this.expandedQ === index ? this.accentBg : this.grayCard);
            Column.justifyContent(FlexAlign.Center);
            Column.margin({ left: 8 });
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, {
                        name: this.expandedQ === index ? 'chevronUp' : 'chevronDown',
                        iconSize: 15, color: this.expandedQ === index ? this.primaryColor : this.faintTextColor, sw: 2
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1413, col: 11 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: this.expandedQ === index ? 'chevronUp' : 'chevronDown',
                            iconSize: 15,
                            color: this.expandedQ === index ? this.primaryColor : this.faintTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: this.expandedQ === index ? 'chevronUp' : 'chevronDown',
                        iconSize: 15, color: this.expandedQ === index ? this.primaryColor : this.faintTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.expandedQ === index) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(1428:9)", "entry");
                        Column.width('100%');
                        Column.padding({ left: 14, right: 14, top: 12, bottom: 12 });
                        Column.backgroundColor(this.grayCard);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(rq.source);
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(1429:11)", "entry");
                        Text.fontSize(this.fs(11.5));
                        Text.fontColor(this.faintTextColor);
                        Text.margin({ bottom: 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, j: number) => {
                            const p = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.debugLine("entry/src/main/ets/pages/Index.ets(1431:13)", "entry");
                                Row.width('100%');
                                Row.margin({ bottom: 6 });
                                Row.alignItems(VerticalAlign.Top);
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.debugLine("entry/src/main/ets/pages/Index.ets(1432:15)", "entry");
                                Column.width(5);
                                Column.height(5);
                                Column.borderRadius(3);
                                Column.backgroundColor(this.warnColor);
                                Column.margin({ top: 7, right: 8 });
                            }, Column);
                            Column.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(p);
                                Text.debugLine("entry/src/main/ets/pages/Index.ets(1433:15)", "entry");
                                Text.fontSize(this.fs(13));
                                Text.fontColor(this.textColor);
                                Text.layoutWeight(1);
                                Text.lineHeight(20);
                            }, Text);
                            Text.pop();
                            Row.pop();
                        };
                        this.forEachUpdateFunction(elmtId, rq.points, forEachItemGenFunction, (p: string, j: number) => `${j}`, true, true);
                    }, ForEach);
                    ForEach.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    // ---------- 方法页 ----------
    MethodView(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1449:5)", "entry");
            Column.width('100%');
            Column.padding({ left: PAGE_GUTTER, right: PAGE_GUTTER, top: 20, bottom: 24 });
        }, Column);
        this.PageHeader.bind(this)('答题总方法论', '第一章 · 先背维度，再做题');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 卷面结构与赋分规律（深色重点卡片）
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1453:7)", "entry");
            // 卷面结构与赋分规律（深色重点卡片）
            Column.width('100%');
            // 卷面结构与赋分规律（深色重点卡片）
            Column.padding(18);
            // 卷面结构与赋分规律（深色重点卡片）
            Column.backgroundColor('#1C2738');
            // 卷面结构与赋分规律（深色重点卡片）
            Column.borderRadius(this.cardRadius);
            // 卷面结构与赋分规律（深色重点卡片）
            Column.border({ width: 1, color: '#1AFFFFFF' });
            // 卷面结构与赋分规律（深色重点卡片）
            Column.margin({ bottom: 16 });
            // 卷面结构与赋分规律（深色重点卡片）
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1454:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1455:11)", "entry");
            Column.width(30);
            Column.height(30);
            Column.borderRadius(9);
            Column.backgroundColor('#26FFFFFF');
            Column.justifyContent(FlexAlign.Center);
            Column.margin({ right: 10 });
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'doc', iconSize: 16, color: '#8CB4FF', sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1456, col: 13 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'doc',
                            iconSize: 16,
                            color: '#8CB4FF',
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'doc', iconSize: 16, color: '#8CB4FF', sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('卷面结构与赋分规律');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1462:11)", "entry");
            Text.fontSize(this.fs(15.5));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#FFFFFF');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`• ${examRules.structure}`);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1465:9)", "entry");
            Text.fontSize(this.fs(13));
            Text.fontColor('#C9D3E0');
            Text.margin({ top: 12 });
            Text.lineHeight(21);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`• ${examRules.scoring}`);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1466:9)", "entry");
            Text.fontSize(this.fs(13));
            Text.fontColor('#C9D3E0');
            Text.margin({ top: 8 });
            Text.lineHeight(21);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`• ${examRules.topics}`);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1467:9)", "entry");
            Text.fontSize(this.fs(13));
            Text.fontColor('#C9D3E0');
            Text.margin({ top: 8 });
            Text.lineHeight(21);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`• ${examRules.gd}`);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1468:9)", "entry");
            Text.fontSize(this.fs(13));
            Text.fontColor('#C9D3E0');
            Text.margin({ top: 8 });
            Text.lineHeight(21);
        }, Text);
        Text.pop();
        // 卷面结构与赋分规律（深色重点卡片）
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const m = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/Index.ets(1475:9)", "entry");
                    Column.width('100%');
                    Column.padding(16);
                    Column.backgroundColor(this.cardColor);
                    Column.borderRadius(this.cardRadius);
                    Column.border({ width: 1, color: this.lineColor });
                    Column.shadow(this.cardShadow);
                    Column.margin({ bottom: 12 });
                    Column.alignItems(HorizontalAlign.Start);
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.debugLine("entry/src/main/ets/pages/Index.ets(1476:11)", "entry");
                    Row.width('100%');
                    Row.alignItems(VerticalAlign.Center);
                }, Row);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/Index.ets(1477:13)", "entry");
                    Column.width(34);
                    Column.height(34);
                    Column.borderRadius(11);
                    Column.backgroundColor(this.accentBg);
                    Column.justifyContent(FlexAlign.Center);
                    Column.margin({ right: 10 });
                }, Column);
                {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        if (isInitialRender) {
                            let componentCall = new AppIcon(this, { name: 'method', iconSize: 17, color: this.primaryColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1478, col: 15 });
                            ViewPU.create(componentCall);
                            let paramsLambda = () => {
                                return {
                                    name: 'method',
                                    iconSize: 17,
                                    color: this.primaryColor,
                                    sw: 2
                                };
                            };
                            componentCall.paramsGenerator_ = paramsLambda;
                        }
                        else {
                            this.updateStateVarsOfChildByElmtId(elmtId, {
                                name: 'method', iconSize: 17, color: this.primaryColor, sw: 2
                            });
                        }
                    }, { name: "AppIcon" });
                }
                Column.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/Index.ets(1484:13)", "entry");
                    Column.layoutWeight(1);
                    Column.alignItems(HorizontalAlign.Start);
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(m.name);
                    Text.debugLine("entry/src/main/ets/pages/Index.ets(1485:15)", "entry");
                    Text.fontSize(this.fs(15));
                    Text.fontWeight(FontWeight.Bold);
                    Text.fontColor(this.textColor);
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(m.desc);
                    Text.debugLine("entry/src/main/ets/pages/Index.ets(1486:15)", "entry");
                    Text.fontSize(this.fs(11.5));
                    Text.fontColor(this.faintTextColor);
                    Text.margin({ top: 2 });
                }, Text);
                Text.pop();
                Column.pop();
                Row.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    ForEach.create();
                    const forEachItemGenFunction = (_item, i: number) => {
                        const c = _item;
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Row.create();
                            Row.debugLine("entry/src/main/ets/pages/Index.ets(1493:13)", "entry");
                            Row.width('100%');
                            Row.margin({ top: 10 });
                            Row.alignItems(VerticalAlign.Top);
                        }, Row);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Row.create();
                            Row.debugLine("entry/src/main/ets/pages/Index.ets(1494:15)", "entry");
                            Row.width(22);
                            Row.height(22);
                            Row.borderRadius(11);
                            Row.backgroundColor(this.accentBg);
                            Row.justifyContent(FlexAlign.Center);
                        }, Row);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Text.create(`${i + 1}`);
                            Text.debugLine("entry/src/main/ets/pages/Index.ets(1495:17)", "entry");
                            Text.fontSize(this.fs(11.5));
                            Text.fontWeight(FontWeight.Medium);
                            Text.fontColor(this.primaryColor);
                        }, Text);
                        Text.pop();
                        Row.pop();
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Text.create(c);
                            Text.debugLine("entry/src/main/ets/pages/Index.ets(1500:15)", "entry");
                            Text.fontSize(this.fs(13));
                            Text.fontColor(this.textColor);
                            Text.layoutWeight(1);
                            Text.margin({ left: 10 });
                            Text.lineHeight(20);
                        }, Text);
                        Text.pop();
                        Row.pop();
                    };
                    this.forEachUpdateFunction(elmtId, m.content, forEachItemGenFunction, (c: string, i: number) => `${i}`, true, true);
                }, ForEach);
                ForEach.pop();
                Column.pop();
            };
            this.forEachUpdateFunction(elmtId, methodTopics, forEachItemGenFunction, (m: MethodTopic) => m.id, false, false);
        }, ForEach);
        ForEach.pop();
        Column.pop();
    }
    // ---------- 收藏页 ----------
    FavoritesView(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1517:5)", "entry");
            Column.width('100%');
            Column.padding({ left: PAGE_GUTTER, right: PAGE_GUTTER, top: 20, bottom: 24 });
        }, Column);
        this.PageHeader.bind(this)('我的收藏', '收藏的主题会保存在这里，方便快速复习');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.favoriteTopics().length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(1521:9)", "entry");
                        Column.width('100%');
                        Column.padding({ top: 48, bottom: 24 });
                        Column.alignItems(HorizontalAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(1522:11)", "entry");
                        Column.width(84);
                        Column.height(84);
                        Column.borderRadius(42);
                        Column.backgroundColor(this.grayCard);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'star', iconSize: 34, color: this.faintTextColor, sw: 1.5 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1523, col: 13 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'star',
                                        iconSize: 34,
                                        color: this.faintTextColor,
                                        sw: 1.5
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'star', iconSize: 34, color: this.faintTextColor, sw: 1.5
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('还没有收藏的主题，去首页看看吧');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(1528:11)", "entry");
                        Text.fontSize(this.fs(13.5));
                        Text.fontColor(this.subTextColor);
                        Text.margin({ top: 14 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const t = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.debugLine("entry/src/main/ets/pages/Index.ets(1532:11)", "entry");
                                Row.width('100%');
                                Row.padding(14);
                                Row.margin({ bottom: 10 });
                                Row.backgroundColor(this.cardColor);
                                Row.borderRadius(this.cardRadius);
                                Row.border({ width: 1, color: this.lineColor });
                                Row.shadow(this.cardShadow);
                                Row.alignItems(VerticalAlign.Center);
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.debugLine("entry/src/main/ets/pages/Index.ets(1533:13)", "entry");
                                Column.layoutWeight(1);
                                Column.alignItems(HorizontalAlign.Start);
                                Column.onClick(() => this.openTopic(t));
                            }, Column);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.debugLine("entry/src/main/ets/pages/Index.ets(1534:15)", "entry");
                                Row.width('100%');
                                Row.alignItems(VerticalAlign.Center);
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(t.chapter);
                                Text.debugLine("entry/src/main/ets/pages/Index.ets(1535:17)", "entry");
                                Text.fontSize(this.fs(11));
                                Text.fontWeight(FontWeight.Medium);
                                Text.fontColor(this.primaryColor);
                                Text.backgroundColor(this.accentBg);
                                Text.padding({ left: 8, right: 8, top: 3, bottom: 3 });
                                Text.borderRadius(8);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(t.name);
                                Text.debugLine("entry/src/main/ets/pages/Index.ets(1538:17)", "entry");
                                Text.fontSize(this.fs(15));
                                Text.fontWeight(FontWeight.Medium);
                                Text.fontColor(this.textColor);
                                Text.margin({ left: 8 });
                                Text.maxLines(1);
                                Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                                Text.layoutWeight(1);
                            }, Text);
                            Text.pop();
                            Row.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(t.desc);
                                Text.debugLine("entry/src/main/ets/pages/Index.ets(1541:15)", "entry");
                                Text.fontSize(this.fs(12.5));
                                Text.fontColor(this.subTextColor);
                                Text.margin({ top: 6 });
                                Text.lineHeight(18);
                                Text.maxLines(1);
                                Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                            }, Text);
                            Text.pop();
                            Column.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.debugLine("entry/src/main/ets/pages/Index.ets(1547:13)", "entry");
                                Column.width(36);
                                Column.height(36);
                                Column.borderRadius(18);
                                Column.backgroundColor(this.chipColor);
                                Column.justifyContent(FlexAlign.Center);
                                Column.margin({ left: 10 });
                                Column.onClick(() => this.removeFav(t.id));
                            }, Column);
                            {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    if (isInitialRender) {
                                        let componentCall = new AppIcon(this, { name: 'star', iconSize: 19, color: '#F59E0B', sw: 2, filled: true }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1548, col: 15 });
                                        ViewPU.create(componentCall);
                                        let paramsLambda = () => {
                                            return {
                                                name: 'star',
                                                iconSize: 19,
                                                color: '#F59E0B',
                                                sw: 2,
                                                filled: true
                                            };
                                        };
                                        componentCall.paramsGenerator_ = paramsLambda;
                                    }
                                    else {
                                        this.updateStateVarsOfChildByElmtId(elmtId, {
                                            name: 'star', iconSize: 19, color: '#F59E0B', sw: 2, filled: true
                                        });
                                    }
                                }, { name: "AppIcon" });
                            }
                            Column.pop();
                            Row.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.favoriteTopics(), forEachItemGenFunction, (t: Topic) => t.id, false, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    // ---------- 建议页（发布建议） ----------
    SuggestView(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1572:5)", "entry");
            Column.width('100%');
            Column.padding({ left: PAGE_GUTTER, right: PAGE_GUTTER, top: 20, bottom: 24 });
        }, Column);
        this.PageHeader.bind(this)('发布建议', '像创作者发布作品一样，把你想说的建议写下来，配图可选');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 发布表单
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1576:7)", "entry");
            // 发布表单
            Column.width('100%');
            // 发布表单
            Column.padding(16);
            // 发布表单
            Column.backgroundColor(this.cardColor);
            // 发布表单
            Column.borderRadius(this.cardRadius);
            // 发布表单
            Column.border({ width: 1, color: this.lineColor });
            // 发布表单
            Column.shadow(this.cardShadow);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '建议标题（必填）', text: this.suggestTitle });
            TextInput.debugLine("entry/src/main/ets/pages/Index.ets(1577:9)", "entry");
            TextInput.placeholderColor(this.faintTextColor);
            TextInput.fontColor(this.textColor);
            TextInput.caretColor(this.primaryColor);
            TextInput.fontSize(this.fs(14.5));
            TextInput.fontWeight(FontWeight.Medium);
            TextInput.backgroundColor(this.grayCard);
            TextInput.borderRadius(this.innerRadius);
            TextInput.padding({ left: 14, right: 14 });
            TextInput.height(46);
            TextInput.width('100%');
            TextInput.onChange((v: string) => { this.suggestTitle = v; });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextArea.create({ placeholder: '详细说说你的建议或想法（必填）', text: this.suggestContent });
            TextArea.debugLine("entry/src/main/ets/pages/Index.ets(1587:9)", "entry");
            TextArea.placeholderColor(this.faintTextColor);
            TextArea.fontColor(this.textColor);
            TextArea.caretColor(this.primaryColor);
            TextArea.fontSize(this.fs(13.5));
            TextArea.backgroundColor(this.grayCard);
            TextArea.borderRadius(this.innerRadius);
            TextArea.padding(14);
            TextArea.width('100%');
            TextArea.height(96);
            TextArea.margin({ top: 10 });
            TextArea.onChange((v: string) => { this.suggestContent = v; });
        }, TextArea);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1597:9)", "entry");
            Row.width('100%');
            Row.margin({ top: 14 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.suggestImage.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create({ alignContent: Alignment.TopEnd });
                        Stack.debugLine("entry/src/main/ets/pages/Index.ets(1599:13)", "entry");
                        Stack.width(96);
                        Stack.height(68);
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(this.suggestImage);
                        Image.debugLine("entry/src/main/ets/pages/Index.ets(1600:15)", "entry");
                        Image.width(96);
                        Image.height(68);
                        Image.borderRadius(this.innerRadius);
                        Image.objectFit(ImageFit.Cover);
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(1602:15)", "entry");
                        Column.width(22);
                        Column.height(22);
                        Column.borderRadius(11);
                        Column.backgroundColor('#99000000');
                        Column.justifyContent(FlexAlign.Center);
                        Column.margin({ top: 4, right: 4 });
                        Column.onClick(() => { this.suggestImage = ''; });
                    }, Column);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'close', iconSize: 12, color: '#FFFFFF', sw: 2.4 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1603, col: 17 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'close',
                                        iconSize: 12,
                                        color: '#FFFFFF',
                                        sw: 2.4
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'close', iconSize: 12, color: '#FFFFFF', sw: 2.4
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                    Column.pop();
                    Stack.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(1611:13)", "entry");
                        Column.width(96);
                        Column.height(68);
                        Column.borderRadius(this.innerRadius);
                        Column.backgroundColor(this.grayCard);
                        Column.border({ width: 1, style: BorderStyle.Dashed, color: this.faintTextColor });
                        Column.justifyContent(FlexAlign.Center);
                        Column.onClick(() => this.pickImage());
                    }, Column);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'image', iconSize: 22, color: this.faintTextColor, sw: 1.8 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1612, col: 15 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'image',
                                        iconSize: 22,
                                        color: this.faintTextColor,
                                        sw: 1.8
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'image', iconSize: 22, color: this.faintTextColor, sw: 1.8
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('添加配图');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(1613:15)", "entry");
                        Text.fontSize(this.fs(10.5));
                        Text.fontColor(this.faintTextColor);
                        Text.margin({ top: 4 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/Index.ets(1622:11)", "entry");
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1624:11)", "entry");
            Row.padding({ left: 22, right: 22, top: 11, bottom: 11 });
            Row.borderRadius(22);
            Row.backgroundColor(this.primaryColor);
            Row.shadow(this.buttonShadow);
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => this.publishSuggestion());
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.margin({ right: 6 });
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'send', iconSize: 14, color: this.primaryTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1625, col: 13 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'send',
                            iconSize: 14,
                            color: this.primaryTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'send', iconSize: 14, color: this.primaryTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        __Common__.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('发布');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1626:13)", "entry");
            Text.fontSize(this.fs(14));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.primaryTextColor);
        }, Text);
        Text.pop();
        Row.pop();
        Row.pop();
        // 发布表单
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 我的发布
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1643:7)", "entry");
            // 我的发布
            Row.width('100%');
            // 我的发布
            Row.margin({ top: 24, bottom: 10 });
            // 我的发布
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.margin({ right: 6 });
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'list', iconSize: 16, color: this.subTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1644, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'list',
                            iconSize: 16,
                            color: this.subTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'list', iconSize: 16, color: this.subTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        __Common__.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('我的发布');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1645:9)", "entry");
            Text.fontSize(this.fs(14));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.textColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.lastSyncedAt > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(`${this.hhmm(this.lastSyncedAt)} 更新`);
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(1647:11)", "entry");
                        Text.fontSize(this.fs(11));
                        Text.fontColor(this.faintTextColor);
                        Text.margin({ left: 8 });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/Index.ets(1649:9)", "entry");
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1650:9)", "entry");
            Column.width(32);
            Column.height(32);
            Column.borderRadius(16);
            Column.backgroundColor(this.grayCard);
            Column.justifyContent(FlexAlign.Center);
            Column.onClick(() => this.refreshSuggestions());
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'refresh', iconSize: 17, color: this.subTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1651, col: 11 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'refresh',
                            iconSize: 17,
                            color: this.subTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'refresh', iconSize: 17, color: this.subTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        // 我的发布
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.suggestions.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(1661:9)", "entry");
                        Column.width('100%');
                        Column.padding({ top: 44, bottom: 24 });
                        Column.alignItems(HorizontalAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(1662:11)", "entry");
                        Column.width(84);
                        Column.height(84);
                        Column.borderRadius(42);
                        Column.backgroundColor(this.grayCard);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'suggest', iconSize: 34, color: this.faintTextColor, sw: 1.5 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1663, col: 13 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'suggest',
                                        iconSize: 34,
                                        color: this.faintTextColor,
                                        sw: 1.5
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'suggest', iconSize: 34, color: this.faintTextColor, sw: 1.5
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('还没有发布过建议，写一条试试吧');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(1668:11)", "entry");
                        Text.fontSize(this.fs(13.5));
                        Text.fontColor(this.subTextColor);
                        Text.margin({ top: 14 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const s = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.debugLine("entry/src/main/ets/pages/Index.ets(1672:11)", "entry");
                                Row.width('100%');
                                Row.padding(12);
                                Row.margin({ bottom: 10 });
                                Row.backgroundColor(this.cardColor);
                                Row.borderRadius(this.cardRadius);
                                Row.border({ width: 1, color: this.lineColor });
                                Row.shadow(this.cardShadow);
                                Row.alignItems(VerticalAlign.Top);
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (s.imageUri.length > 0) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Image.create(s.imageUri);
                                            Image.debugLine("entry/src/main/ets/pages/Index.ets(1674:15)", "entry");
                                            Image.width(92);
                                            Image.height(72);
                                            Image.borderRadius(this.innerRadius);
                                            Image.objectFit(ImageFit.Cover);
                                        }, Image);
                                    });
                                }
                                else {
                                    this.ifElseBranchUpdateFunction(1, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Column.create();
                                            Column.debugLine("entry/src/main/ets/pages/Index.ets(1676:15)", "entry");
                                            Column.width(92);
                                            Column.height(72);
                                            Column.borderRadius(this.innerRadius);
                                            Column.backgroundColor(this.grayCard);
                                            Column.justifyContent(FlexAlign.Center);
                                        }, Column);
                                        {
                                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                                if (isInitialRender) {
                                                    let componentCall = new AppIcon(this, { name: 'doc', iconSize: 26, color: this.faintTextColor, sw: 1.6 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1677, col: 17 });
                                                    ViewPU.create(componentCall);
                                                    let paramsLambda = () => {
                                                        return {
                                                            name: 'doc',
                                                            iconSize: 26,
                                                            color: this.faintTextColor,
                                                            sw: 1.6
                                                        };
                                                    };
                                                    componentCall.paramsGenerator_ = paramsLambda;
                                                }
                                                else {
                                                    this.updateStateVarsOfChildByElmtId(elmtId, {
                                                        name: 'doc', iconSize: 26, color: this.faintTextColor, sw: 1.6
                                                    });
                                                }
                                            }, { name: "AppIcon" });
                                        }
                                        Column.pop();
                                    });
                                }
                            }, If);
                            If.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.debugLine("entry/src/main/ets/pages/Index.ets(1683:13)", "entry");
                                Column.layoutWeight(1);
                                Column.margin({ left: 12 });
                                Column.alignItems(HorizontalAlign.Start);
                            }, Column);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.debugLine("entry/src/main/ets/pages/Index.ets(1684:15)", "entry");
                                Row.width('100%');
                                Row.alignItems(VerticalAlign.Center);
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(s.title);
                                Text.debugLine("entry/src/main/ets/pages/Index.ets(1685:17)", "entry");
                                Text.fontSize(this.fs(14.5));
                                Text.fontWeight(FontWeight.Medium);
                                Text.fontColor(this.textColor);
                                Text.maxLines(1);
                                Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                                Text.layoutWeight(1);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create('已发布');
                                Text.debugLine("entry/src/main/ets/pages/Index.ets(1687:17)", "entry");
                                Text.fontSize(this.fs(10));
                                Text.fontWeight(FontWeight.Medium);
                                Text.fontColor(this.greenColor);
                                Text.backgroundColor(this.greenBg);
                                Text.padding({ left: 8, right: 8, top: 3, bottom: 3 });
                                Text.borderRadius(9);
                                Text.margin({ left: 6 });
                            }, Text);
                            Text.pop();
                            Row.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(s.content);
                                Text.debugLine("entry/src/main/ets/pages/Index.ets(1691:15)", "entry");
                                Text.fontSize(this.fs(12.5));
                                Text.fontColor(this.subTextColor);
                                Text.margin({ top: 5 });
                                Text.maxLines(2);
                                Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                                Text.lineHeight(18);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.debugLine("entry/src/main/ets/pages/Index.ets(1693:15)", "entry");
                                Row.margin({ top: 7 });
                                Row.alignItems(VerticalAlign.Center);
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                __Common__.create();
                                __Common__.margin({ right: 3 });
                            }, __Common__);
                            {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    if (isInitialRender) {
                                        let componentCall = new AppIcon(this, { name: 'clock', iconSize: 11, color: this.faintTextColor, sw: 1.8 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1694, col: 17 });
                                        ViewPU.create(componentCall);
                                        let paramsLambda = () => {
                                            return {
                                                name: 'clock',
                                                iconSize: 11,
                                                color: this.faintTextColor,
                                                sw: 1.8
                                            };
                                        };
                                        componentCall.paramsGenerator_ = paramsLambda;
                                    }
                                    else {
                                        this.updateStateVarsOfChildByElmtId(elmtId, {
                                            name: 'clock', iconSize: 11, color: this.faintTextColor, sw: 1.8
                                        });
                                    }
                                }, { name: "AppIcon" });
                            }
                            __Common__.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(this.timeStr(s.createdAt));
                                Text.debugLine("entry/src/main/ets/pages/Index.ets(1695:17)", "entry");
                                Text.fontSize(this.fs(11));
                                Text.fontColor(this.faintTextColor);
                            }, Text);
                            Text.pop();
                            Row.pop();
                            Column.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.debugLine("entry/src/main/ets/pages/Index.ets(1700:13)", "entry");
                                Column.width(32);
                                Column.height(32);
                                Column.borderRadius(16);
                                Column.justifyContent(FlexAlign.Center);
                                Column.margin({ left: 4 });
                                Column.onClick(() => this.deleteSuggestion(s.id));
                            }, Column);
                            {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    if (isInitialRender) {
                                        let componentCall = new AppIcon(this, { name: 'trash', iconSize: 16, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1701, col: 15 });
                                        ViewPU.create(componentCall);
                                        let paramsLambda = () => {
                                            return {
                                                name: 'trash',
                                                iconSize: 16,
                                                color: this.faintTextColor,
                                                sw: 2
                                            };
                                        };
                                        componentCall.paramsGenerator_ = paramsLambda;
                                    }
                                    else {
                                        this.updateStateVarsOfChildByElmtId(elmtId, {
                                            name: 'trash', iconSize: 16, color: this.faintTextColor, sw: 2
                                        });
                                    }
                                }, { name: "AppIcon" });
                            }
                            Column.pop();
                            Row.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.suggestions, forEachItemGenFunction, (s: Suggestion) => s.id, false, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    // ---------- 设置页 ----------
    SettingsView(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1724:5)", "entry");
            Column.width('100%');
            Column.padding({ left: PAGE_GUTTER, right: PAGE_GUTTER, top: 20, bottom: 28 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.settingsPage === 'root') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.SettingsRoot.bind(this)();
                });
            }
            else if (this.settingsPage === 'appearance') {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.AppearancePage.bind(this)();
                });
            }
            else if (this.settingsPage === 'account') {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.AccountPage.bind(this)();
                });
            }
            else if (this.settingsPage === 'data') {
                this.ifElseBranchUpdateFunction(3, () => {
                    this.DataPage.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(4, () => {
                    this.AboutPage.bind(this)();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    DividerLine(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1743:5)", "entry");
            Column.width('100%');
            Column.height(1);
            Column.backgroundColor(this.lineColor);
            Column.opacity(0.9);
        }, Column);
        Column.pop();
    }
    SettingsBackHeader(title: string, subtitle?: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1752:5)", "entry");
            Row.width('100%');
            Row.margin({ bottom: 16 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1753:7)", "entry");
            Row.width(38);
            Row.height(38);
            Row.borderRadius(19);
            Row.backgroundColor(this.cardColor);
            Row.border({ width: 1, color: this.lineColor });
            Row.shadow(this.fabShadow);
            Row.justifyContent(FlexAlign.Center);
            Row.margin({ right: 12 });
            Row.onClick(() => this.goSettingsPage('root'));
        }, Row);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'back', iconSize: 17, color: this.textColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1754, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'back',
                            iconSize: 17,
                            color: this.textColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'back', iconSize: 17, color: this.textColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1764:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1765:9)", "entry");
            Text.fontSize(this.fs(20));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.textColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (subtitle !== undefined && subtitle.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(subtitle);
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(1767:11)", "entry");
                        Text.fontSize(this.fs(11.5));
                        Text.fontColor(this.faintTextColor);
                        Text.margin({ top: 3 });
                        Text.maxLines(1);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Row.pop();
    }
    SettingsNavRow(icon: string, title: string, value: string | undefined, tint: string, action: () => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1781:5)", "entry");
            Row.width('100%');
            Row.padding({ left: 14, right: 14, top: 11, bottom: 11 });
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(action);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1782:7)", "entry");
            Column.width(34);
            Column.height(34);
            Column.borderRadius(11);
            Column.backgroundColor(this.grayCard);
            Column.justifyContent(FlexAlign.Center);
            Column.margin({ right: 12 });
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: icon, iconSize: 17, color: tint, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1783, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: icon,
                            iconSize: 17,
                            color: tint,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: icon, iconSize: 17, color: tint, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1790:7)", "entry");
            Text.fontSize(this.fs(14.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.textColor);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (value !== undefined && value.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(value);
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(1793:9)", "entry");
                        Text.fontSize(this.fs(12));
                        Text.fontColor(this.faintTextColor);
                        Text.maxLines(1);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                        Text.constraintSize({ maxWidth: 148 });
                        Text.margin({ right: 4 });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'chevronRight', iconSize: 15, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1798, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'chevronRight',
                            iconSize: 15,
                            color: this.faintTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'chevronRight', iconSize: 15, color: this.faintTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Row.pop();
    }
    SettingsActionRow(icon: string, title: string, desc: string | undefined, tint: string, action: () => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1808:5)", "entry");
            Row.width('100%');
            Row.padding({ left: 14, right: 14, top: 11, bottom: 11 });
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(action);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1809:7)", "entry");
            Column.width(34);
            Column.height(34);
            Column.borderRadius(11);
            Column.backgroundColor(this.grayCard);
            Column.justifyContent(FlexAlign.Center);
            Column.margin({ right: 12 });
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: icon, iconSize: 17, color: tint, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1810, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: icon,
                            iconSize: 17,
                            color: tint,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: icon, iconSize: 17, color: tint, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1817:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1818:9)", "entry");
            Text.fontSize(this.fs(14.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(tint === this.dangerColor ? this.dangerColor : this.textColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (desc !== undefined && desc.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(desc);
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(1820:11)", "entry");
                        Text.fontSize(this.fs(11.5));
                        Text.fontColor(this.faintTextColor);
                        Text.margin({ top: 3 });
                        Text.maxLines(2);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'chevronRight', iconSize: 15, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1827, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'chevronRight',
                            iconSize: 15,
                            color: this.faintTextColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'chevronRight', iconSize: 15, color: this.faintTextColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Row.pop();
    }
    SettingsRoot(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1837:5)", "entry");
            Column.width('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1838:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1839:9)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('设置');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1840:11)", "entry");
            Text.fontSize(this.fs(26));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.textColor);
            Text.letterSpacing(0.4);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('个性化你的学习体验');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1841:11)", "entry");
            Text.fontSize(this.fs(12.5));
            Text.fontColor(this.subTextColor);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('v1.2.0');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1845:9)", "entry");
            Text.fontSize(this.fs(11));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.primaryColor);
            Text.backgroundColor(this.accentBg);
            Text.padding({ left: 10, right: 10, top: 5, bottom: 5 });
            Text.borderRadius(10);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 账户卡片
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1854:7)", "entry");
            // 账户卡片
            Column.width('100%');
            // 账户卡片
            Column.padding(18);
            // 账户卡片
            Column.margin({ top: 18 });
            // 账户卡片
            Column.borderRadius(this.cardRadius + 4);
            // 账户卡片
            Column.linearGradient(this.heroGradient);
            // 账户卡片
            Column.shadow(this.fabShadow);
            // 账户卡片
            Column.alignItems(HorizontalAlign.Start);
            // 账户卡片
            Column.onClick(() => this.goSettingsPage('account'));
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1855:9)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1856:11)", "entry");
            Column.width(52);
            Column.height(52);
            Column.borderRadius(26);
            Column.backgroundColor('#33FFFFFF');
            Column.border({ width: 1, color: '#4DFFFFFF' });
            Column.justifyContent(FlexAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.username.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.username.substring(0, 1).toUpperCase());
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(1858:15)", "entry");
                        Text.fontSize(this.fs(22));
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#FFFFFF');
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'user', iconSize: 24, color: '#FFFFFF', sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1861, col: 15 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'user',
                                        iconSize: 24,
                                        color: '#FFFFFF',
                                        sw: 2
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'user', iconSize: 24, color: '#FFFFFF', sw: 2
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1869:11)", "entry");
            Column.layoutWeight(1);
            Column.margin({ left: 14 });
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.username.length > 0 ? this.username : '未登录');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1870:13)", "entry");
            Text.fontSize(this.fs(17));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#FFFFFF');
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.username.length > 0 ? '已登录 · 本机账号' : '登录后保存身份与偏好');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1873:13)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontColor(this.heroSubTextColor);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1880:11)", "entry");
            Row.padding({ left: 14, right: 10, top: 7, bottom: 7 });
            Row.borderRadius(16);
            Row.backgroundColor('#33FFFFFF');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.username.length > 0 ? '管理' : '登录');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1881:13)", "entry");
            Text.fontSize(this.fs(12.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#FFFFFF');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.margin({ left: 2 });
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'chevronRight', iconSize: 12, color: '#FFFFFF', sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1883, col: 13 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'chevronRight',
                            iconSize: 12,
                            color: '#FFFFFF',
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'chevronRight', iconSize: 12, color: '#FFFFFF', sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        __Common__.pop();
        Row.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1893:9)", "entry");
            Row.width('100%');
            Row.padding({ top: 14, bottom: 4 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1894:11)", "entry");
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`${topics.length}`);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1895:13)", "entry");
            Text.fontSize(this.fs(18));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#FFFFFF');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('答题模板');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1896:13)", "entry");
            Text.fontSize(this.fs(10.5));
            Text.fontColor(this.heroSubTextColor);
            Text.margin({ top: 3 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1898:11)", "entry");
            Column.width(1);
            Column.height(24);
            Column.backgroundColor('#33FFFFFF');
        }, Column);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1899:11)", "entry");
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`${this.favorites.length}`);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1900:13)", "entry");
            Text.fontSize(this.fs(18));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#FFFFFF');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('收藏');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1901:13)", "entry");
            Text.fontSize(this.fs(10.5));
            Text.fontColor(this.heroSubTextColor);
            Text.margin({ top: 3 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1903:11)", "entry");
            Column.width(1);
            Column.height(24);
            Column.backgroundColor('#33FFFFFF');
        }, Column);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1904:11)", "entry");
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`${this.suggestions.length}`);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1905:13)", "entry");
            Text.fontSize(this.fs(18));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#FFFFFF');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('建议');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1906:13)", "entry");
            Text.fontSize(this.fs(10.5));
            Text.fontColor(this.heroSubTextColor);
            Text.margin({ top: 3 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        // 账户卡片
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 通用
            Text.create('通用');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1923:7)", "entry");
            // 通用
            Text.fontSize(this.fs(12));
            // 通用
            Text.fontWeight(FontWeight.Medium);
            // 通用
            Text.fontColor(this.faintTextColor);
            // 通用
            Text.width('100%');
            // 通用
            Text.margin({ top: 22, bottom: 8, left: 4 });
        }, Text);
        // 通用
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1926:7)", "entry");
            Column.width('100%');
            Column.backgroundColor(this.cardColor);
            Column.borderRadius(this.cardRadius);
            Column.border({ width: 1, color: this.lineColor });
            Column.shadow(this.cardShadow);
            Column.clip(true);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.SettingsNavRow.bind(this)('palette', '外观主题', this.currentThemeLabel, this.primaryColor, () => this.goSettingsPage('appearance'));
        this.DividerLine.bind(this)();
        this.SettingsNavRow.bind(this)('grid', '正文字号', this.fontScaleLabel, this.primaryColor, () => this.goSettingsPage('appearance'));
        this.DividerLine.bind(this)();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1934:9)", "entry");
            Row.width('100%');
            Row.padding({ left: 14, right: 14, top: 9, bottom: 9 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1935:11)", "entry");
            Column.width(34);
            Column.height(34);
            Column.borderRadius(11);
            Column.backgroundColor(this.grayCard);
            Column.justifyContent(FlexAlign.Center);
            Column.margin({ right: 12 });
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: this.isDark ? 'moon' : 'sun', iconSize: 17, color: this.primaryColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1936, col: 13 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: this.isDark ? 'moon' : 'sun',
                            iconSize: 17,
                            color: this.primaryColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: this.isDark ? 'moon' : 'sun', iconSize: 17, color: this.primaryColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1942:11)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('深色模式');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1943:13)", "entry");
            Text.fontSize(this.fs(14.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.textColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('夜间阅读更舒适');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1944:13)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontColor(this.faintTextColor);
            Text.margin({ top: 3 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Toggle.create({ type: ToggleType.Switch, isOn: this.isDark });
            Toggle.debugLine("entry/src/main/ets/pages/Index.ets(1948:11)", "entry");
            Toggle.selectedColor(this.primaryColor);
            Toggle.switchPointColor('#FFFFFF');
            Toggle.onChange((isOn: boolean) => {
                if (isOn !== this.isDark) {
                    this.changeTheme(isOn ? 'dark' : 'light');
                }
            });
        }, Toggle);
        Toggle.pop();
        Row.pop();
        this.DividerLine.bind(this)();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(1963:9)", "entry");
            Row.width('100%');
            Row.padding({ left: 14, right: 14, top: 9, bottom: 9 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1964:11)", "entry");
            Column.width(34);
            Column.height(34);
            Column.borderRadius(11);
            Column.backgroundColor(this.grayCard);
            Column.justifyContent(FlexAlign.Center);
            Column.margin({ right: 12 });
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'clock', iconSize: 17, color: this.primaryColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 1965, col: 13 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'clock',
                            iconSize: 17,
                            color: this.primaryColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'clock', iconSize: 17, color: this.primaryColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1971:11)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('首页显示最近浏览');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1972:13)", "entry");
            Text.fontSize(this.fs(14.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.textColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('关闭后首页不再展示最近浏览');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1973:13)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontColor(this.faintTextColor);
            Text.margin({ top: 3 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Toggle.create({ type: ToggleType.Switch, isOn: this.showRecent });
            Toggle.debugLine("entry/src/main/ets/pages/Index.ets(1977:11)", "entry");
            Toggle.selectedColor(this.primaryColor);
            Toggle.switchPointColor('#FFFFFF');
            Toggle.onChange((isOn: boolean) => this.toggleShowRecent(isOn));
        }, Toggle);
        Toggle.pop();
        Row.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 学习与反馈
            Text.create('学习与反馈');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(1995:7)", "entry");
            // 学习与反馈
            Text.fontSize(this.fs(12));
            // 学习与反馈
            Text.fontWeight(FontWeight.Medium);
            // 学习与反馈
            Text.fontColor(this.faintTextColor);
            // 学习与反馈
            Text.width('100%');
            // 学习与反馈
            Text.margin({ top: 20, bottom: 8, left: 4 });
        }, Text);
        // 学习与反馈
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(1998:7)", "entry");
            Column.width('100%');
            Column.backgroundColor(this.cardColor);
            Column.borderRadius(this.cardRadius);
            Column.border({ width: 1, color: this.lineColor });
            Column.shadow(this.cardShadow);
            Column.clip(true);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.SettingsNavRow.bind(this)('stats', '数据管理', `${this.favorites.length} 收藏 · ${this.suggestions.length} 建议`, this.primaryColor, () => this.goSettingsPage('data'));
        this.DividerLine.bind(this)();
        this.SettingsActionRow.bind(this)('suggest', '意见反馈', '把使用中的想法告诉我们', this.primaryColor, () => this.handleTab('suggest'));
        this.DividerLine.bind(this)();
        this.SettingsActionRow.bind(this)('share', '分享应用', '把地理答题模板推荐给同学', this.primaryColor, () => this.shareApp());
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 关于
            Text.create('关于');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2018:7)", "entry");
            // 关于
            Text.fontSize(this.fs(12));
            // 关于
            Text.fontWeight(FontWeight.Medium);
            // 关于
            Text.fontColor(this.faintTextColor);
            // 关于
            Text.width('100%');
            // 关于
            Text.margin({ top: 20, bottom: 8, left: 4 });
        }, Text);
        // 关于
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2021:7)", "entry");
            Column.width('100%');
            Column.backgroundColor(this.cardColor);
            Column.borderRadius(this.cardRadius);
            Column.border({ width: 1, color: this.lineColor });
            Column.shadow(this.cardShadow);
            Column.clip(true);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.SettingsNavRow.bind(this)('info', '关于应用', 'v1.2.0', this.primaryColor, () => this.goSettingsPage('about'));
        this.DividerLine.bind(this)();
        this.SettingsActionRow.bind(this)('refresh', '检查更新', 'v1.2.0 · 已是最新版本', this.primaryColor, () => this.checkUpdate());
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 恢复默认设置
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(2037:7)", "entry");
            // 恢复默认设置
            Row.width('100%');
            // 恢复默认设置
            Row.height(46);
            // 恢复默认设置
            Row.margin({ top: 20 });
            // 恢复默认设置
            Row.justifyContent(FlexAlign.Center);
            // 恢复默认设置
            Row.backgroundColor(this.cardColor);
            // 恢复默认设置
            Row.borderRadius(23);
            // 恢复默认设置
            Row.border({ width: 1, color: this.lineColor });
            // 恢复默认设置
            Row.alignItems(VerticalAlign.Center);
            // 恢复默认设置
            Row.onClick(() => this.askConfirm('恢复默认设置？', '主题、字号与最近浏览开关将恢复默认，收藏与建议数据不受影响。', 'resetSettings'));
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.margin({ right: 7 });
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'refresh', iconSize: 16, color: this.dangerColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2038, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'refresh',
                            iconSize: 16,
                            color: this.dangerColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'refresh', iconSize: 16, color: this.dangerColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        __Common__.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('恢复默认设置');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2039:9)", "entry");
            Text.fontSize(this.fs(14));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.dangerColor);
        }, Text);
        Text.pop();
        // 恢复默认设置
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('地理答题模板 · 广东地理主观题\n所有数据仅保存在本机');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2050:7)", "entry");
            Text.fontSize(this.fs(11));
            Text.fontColor(this.faintTextColor);
            Text.lineHeight(17);
            Text.width('100%');
            Text.textAlign(TextAlign.Center);
            Text.margin({ top: 16 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // ---------- 设置 · 外观 ----------
    AppearancePage(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2060:5)", "entry");
            Column.width('100%');
        }, Column);
        this.SettingsBackHeader.bind(this)('外观', '主题与字号，立即生效并自动记住');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('主题风格');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2063:7)", "entry");
            Text.fontSize(this.fs(12));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.faintTextColor);
            Text.width('100%');
            Text.margin({ bottom: 8, left: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const opt = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.debugLine("entry/src/main/ets/pages/Index.ets(2067:9)", "entry");
                    Row.width('100%');
                    Row.padding(12);
                    Row.margin({ bottom: 8 });
                    Row.backgroundColor(this.theme === opt.key ? this.accentBg : this.cardColor);
                    Row.borderRadius(this.cardRadius);
                    Row.border({ width: this.theme === opt.key ? 1.5 : 1, color: this.theme === opt.key ? this.primaryColor : this.lineColor });
                    Row.shadow(this.cardShadow);
                    Row.alignItems(VerticalAlign.Center);
                    Row.onClick(() => this.changeTheme(opt.key));
                }, Row);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Stack.create();
                    Stack.debugLine("entry/src/main/ets/pages/Index.ets(2068:11)", "entry");
                    Stack.width(44);
                    Stack.height(44);
                    Stack.margin({ right: 12 });
                }, Stack);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/Index.ets(2069:13)", "entry");
                    Column.width(44);
                    Column.height(44);
                    Column.borderRadius(13);
                    Column.backgroundColor(opt.swatches[2]);
                    Column.border({ width: 1, color: this.lineColor });
                }, Column);
                Column.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/Index.ets(2073:13)", "entry");
                    Column.width(18);
                    Column.height(18);
                    Column.borderRadius(9);
                    Column.backgroundColor(opt.swatches[0]);
                }, Column);
                Column.pop();
                Stack.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/Index.ets(2080:11)", "entry");
                    Column.layoutWeight(1);
                    Column.alignItems(HorizontalAlign.Start);
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(opt.label);
                    Text.debugLine("entry/src/main/ets/pages/Index.ets(2081:13)", "entry");
                    Text.fontSize(this.fs(14.5));
                    Text.fontWeight(FontWeight.Medium);
                    Text.fontColor(this.theme === opt.key ? this.primaryColor : this.textColor);
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(opt.desc);
                    Text.debugLine("entry/src/main/ets/pages/Index.ets(2083:13)", "entry");
                    Text.fontSize(this.fs(11.5));
                    Text.fontColor(this.faintTextColor);
                    Text.margin({ top: 3 });
                    Text.maxLines(1);
                    Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                }, Text);
                Text.pop();
                Column.pop();
                {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        if (isInitialRender) {
                            let componentCall = new AppIcon(this, {
                                name: this.theme === opt.key ? 'check' : 'circle',
                                iconSize: 19,
                                color: this.theme === opt.key ? this.primaryColor : this.faintTextColor,
                                sw: 2
                            }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2089, col: 11 });
                            ViewPU.create(componentCall);
                            let paramsLambda = () => {
                                return {
                                    name: this.theme === opt.key ? 'check' : 'circle',
                                    iconSize: 19,
                                    color: this.theme === opt.key ? this.primaryColor : this.faintTextColor,
                                    sw: 2
                                };
                            };
                            componentCall.paramsGenerator_ = paramsLambda;
                        }
                        else {
                            this.updateStateVarsOfChildByElmtId(elmtId, {
                                name: this.theme === opt.key ? 'check' : 'circle',
                                iconSize: 19,
                                color: this.theme === opt.key ? this.primaryColor : this.faintTextColor,
                                sw: 2
                            });
                        }
                    }, { name: "AppIcon" });
                }
                Row.pop();
            };
            this.forEachUpdateFunction(elmtId, this.themeOptions, forEachItemGenFunction, (opt: ThemeOption) => opt.key, false, false);
        }, ForEach);
        ForEach.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('正文字号');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2107:7)", "entry");
            Text.fontSize(this.fs(12));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.faintTextColor);
            Text.width('100%');
            Text.margin({ top: 12, bottom: 8, left: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2110:7)", "entry");
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor(this.cardColor);
            Column.borderRadius(this.cardRadius);
            Column.border({ width: 1, color: this.lineColor });
            Column.shadow(this.cardShadow);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(2111:9)", "entry");
            Row.width('100%');
            Row.padding(4);
            Row.backgroundColor(this.grayCard);
            Row.borderRadius(18);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const f = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/Index.ets(2113:13)", "entry");
                    Column.layoutWeight(1);
                    Column.height(58);
                    Column.justifyContent(FlexAlign.Center);
                    Column.borderRadius(14);
                    Column.backgroundColor(this.fontScale === f.value ? this.primaryColor : Color.Transparent);
                    Column.onClick(() => this.setFontScale(f.value));
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(f.label);
                    Text.debugLine("entry/src/main/ets/pages/Index.ets(2114:15)", "entry");
                    Text.fontSize(this.fs(15));
                    Text.fontWeight(FontWeight.Medium);
                    Text.fontColor(this.fontScale === f.value ? this.primaryTextColor : this.textColor);
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(f.desc);
                    Text.debugLine("entry/src/main/ets/pages/Index.ets(2116:15)", "entry");
                    Text.fontSize(this.fs(9.5));
                    Text.fontColor(this.fontScale === f.value ? this.primaryTextColor : this.faintTextColor);
                    Text.margin({ top: 2 });
                }, Text);
                Text.pop();
                Column.pop();
            };
            this.forEachUpdateFunction(elmtId, this.fontOptions, forEachItemGenFunction, (f: FontOption) => `${f.value}`, false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2131:9)", "entry");
            Column.width('100%');
            Column.padding(14);
            Column.margin({ top: 12 });
            Column.backgroundColor(this.isDark ? this.grayCard : this.accentBg);
            Column.borderRadius(this.innerRadius);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('示例：分析某地缺水原因');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2132:11)", "entry");
            Text.fontSize(this.fs(14));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.textColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('自然：降水少且变率大、蒸发强、径流量小、时空分配不均；人为：人口城市密集、工农业需水量大、水污染与浪费。');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2134:11)", "entry");
            Text.fontSize(this.fs(13));
            Text.fontColor(this.subTextColor);
            Text.margin({ top: 6 });
            Text.lineHeight(this.fs(21));
        }, Text);
        Text.pop();
        Column.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('提示：字号只影响正文与答题内容，导航与标题保持稳定。');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2153:7)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontColor(this.faintTextColor);
            Text.width('100%');
            Text.margin({ top: 12 });
            Text.lineHeight(18);
        }, Text);
        Text.pop();
        Column.pop();
    }
    // ---------- 设置 · 账号 ----------
    AccountPage(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2163:5)", "entry");
            Column.width('100%');
        }, Column);
        this.SettingsBackHeader.bind(this)('账号与安全', '离线账号，账号信息仅保存在本机');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.username.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(2167:9)", "entry");
                        Row.width('100%');
                        Row.padding(18);
                        Row.borderRadius(this.cardRadius + 2);
                        Row.linearGradient(this.heroGradient);
                        Row.shadow(this.fabShadow);
                        Row.alignItems(VerticalAlign.Center);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(2168:11)", "entry");
                        Column.width(56);
                        Column.height(56);
                        Column.borderRadius(28);
                        Column.backgroundColor('#33FFFFFF');
                        Column.border({ width: 1, color: '#4DFFFFFF' });
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.username.substring(0, 1).toUpperCase());
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(2169:13)", "entry");
                        Text.fontSize(this.fs(24));
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#FFFFFF');
                    }, Text);
                    Text.pop();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(2176:11)", "entry");
                        Column.layoutWeight(1);
                        Column.margin({ left: 14 });
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.username);
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(2177:13)", "entry");
                        Text.fontSize(this.fs(18));
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#FFFFFF');
                        Text.maxLines(1);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.accountCreatedAt > 0 ? `注册于 ${this.timeStr(this.accountCreatedAt)}` : '本机账号');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(2179:13)", "entry");
                        Text.fontSize(this.fs(11.5));
                        Text.fontColor(this.heroSubTextColor);
                        Text.margin({ top: 4 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(2183:11)", "entry");
                        Column.width(30);
                        Column.height(30);
                        Column.borderRadius(15);
                        Column.backgroundColor('#33FFFFFF');
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'check', iconSize: 16, color: '#FFFFFF', sw: 2.4 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2184, col: 13 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'check',
                                        iconSize: 16,
                                        color: '#FFFFFF',
                                        sw: 2.4
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'check', iconSize: 16, color: '#FFFFFF', sw: 2.4
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                    Column.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('修改密码');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(2196:9)", "entry");
                        Text.fontSize(this.fs(12));
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(this.faintTextColor);
                        Text.width('100%');
                        Text.margin({ top: 20, bottom: 8, left: 4 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(2199:9)", "entry");
                        Column.width('100%');
                        Column.padding(14);
                        Column.backgroundColor(this.cardColor);
                        Column.borderRadius(this.cardRadius);
                        Column.border({ width: 1, color: this.lineColor });
                        Column.shadow(this.cardShadow);
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(2200:11)", "entry");
                        Row.width('100%');
                        Row.height(46);
                        Row.backgroundColor(this.grayCard);
                        Row.borderRadius(this.innerRadius);
                        Row.alignItems(VerticalAlign.Center);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        __Common__.create();
                        __Common__.margin({ left: 14 });
                    }, __Common__);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'lock', iconSize: 16, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2201, col: 13 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'lock',
                                        iconSize: 16,
                                        color: this.faintTextColor,
                                        sw: 2
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'lock', iconSize: 16, color: this.faintTextColor, sw: 2
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                    __Common__.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ placeholder: '原密码', text: this.oldPassInput });
                        TextInput.debugLine("entry/src/main/ets/pages/Index.ets(2202:13)", "entry");
                        TextInput.type(InputType.Password);
                        TextInput.showPasswordIcon(true);
                        TextInput.placeholderColor(this.faintTextColor);
                        TextInput.fontColor(this.textColor);
                        TextInput.caretColor(this.primaryColor);
                        TextInput.fontSize(this.fs(14));
                        TextInput.backgroundColor(Color.Transparent);
                        TextInput.layoutWeight(1);
                        TextInput.height(44);
                        TextInput.padding({ left: 8, right: 12 });
                        TextInput.onChange((v: string) => { this.oldPassInput = v; });
                    }, TextInput);
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(2213:11)", "entry");
                        Row.width('100%');
                        Row.height(46);
                        Row.margin({ top: 10 });
                        Row.backgroundColor(this.grayCard);
                        Row.borderRadius(this.innerRadius);
                        Row.alignItems(VerticalAlign.Center);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        __Common__.create();
                        __Common__.margin({ left: 14 });
                    }, __Common__);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'lock', iconSize: 16, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2214, col: 13 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'lock',
                                        iconSize: 16,
                                        color: this.faintTextColor,
                                        sw: 2
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'lock', iconSize: 16, color: this.faintTextColor, sw: 2
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                    __Common__.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ placeholder: '新密码（至少 6 位）', text: this.newPassInput });
                        TextInput.debugLine("entry/src/main/ets/pages/Index.ets(2215:13)", "entry");
                        TextInput.type(InputType.Password);
                        TextInput.showPasswordIcon(true);
                        TextInput.placeholderColor(this.faintTextColor);
                        TextInput.fontColor(this.textColor);
                        TextInput.caretColor(this.primaryColor);
                        TextInput.fontSize(this.fs(14));
                        TextInput.backgroundColor(Color.Transparent);
                        TextInput.layoutWeight(1);
                        TextInput.height(44);
                        TextInput.padding({ left: 8, right: 12 });
                        TextInput.onChange((v: string) => { this.newPassInput = v; });
                    }, TextInput);
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(2226:11)", "entry");
                        Row.width('100%');
                        Row.height(46);
                        Row.margin({ top: 10 });
                        Row.backgroundColor(this.grayCard);
                        Row.borderRadius(this.innerRadius);
                        Row.alignItems(VerticalAlign.Center);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        __Common__.create();
                        __Common__.margin({ left: 14 });
                    }, __Common__);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'check', iconSize: 16, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2227, col: 13 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'check',
                                        iconSize: 16,
                                        color: this.faintTextColor,
                                        sw: 2
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'check', iconSize: 16, color: this.faintTextColor, sw: 2
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                    __Common__.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ placeholder: '再次输入新密码', text: this.confirmPassInput });
                        TextInput.debugLine("entry/src/main/ets/pages/Index.ets(2228:13)", "entry");
                        TextInput.type(InputType.Password);
                        TextInput.showPasswordIcon(true);
                        TextInput.placeholderColor(this.faintTextColor);
                        TextInput.fontColor(this.textColor);
                        TextInput.caretColor(this.primaryColor);
                        TextInput.fontSize(this.fs(14));
                        TextInput.backgroundColor(Color.Transparent);
                        TextInput.layoutWeight(1);
                        TextInput.height(44);
                        TextInput.padding({ left: 8, right: 12 });
                        TextInput.onChange((v: string) => { this.confirmPassInput = v; });
                    }, TextInput);
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.pwdHint.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create();
                                    Row.debugLine("entry/src/main/ets/pages/Index.ets(2240:13)", "entry");
                                    Row.width('100%');
                                    Row.margin({ top: 10 });
                                    Row.alignItems(VerticalAlign.Center);
                                }, Row);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    __Common__.create();
                                    __Common__.margin({ right: 5 });
                                }, __Common__);
                                {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        if (isInitialRender) {
                                            let componentCall = new AppIcon(this, { name: 'warn', iconSize: 13, color: this.dangerColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2241, col: 15 });
                                            ViewPU.create(componentCall);
                                            let paramsLambda = () => {
                                                return {
                                                    name: 'warn',
                                                    iconSize: 13,
                                                    color: this.dangerColor,
                                                    sw: 2
                                                };
                                            };
                                            componentCall.paramsGenerator_ = paramsLambda;
                                        }
                                        else {
                                            this.updateStateVarsOfChildByElmtId(elmtId, {
                                                name: 'warn', iconSize: 13, color: this.dangerColor, sw: 2
                                            });
                                        }
                                    }, { name: "AppIcon" });
                                }
                                __Common__.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(this.pwdHint);
                                    Text.debugLine("entry/src/main/ets/pages/Index.ets(2242:15)", "entry");
                                    Text.fontSize(this.fs(12));
                                    Text.fontColor(this.dangerColor);
                                    Text.layoutWeight(1);
                                }, Text);
                                Text.pop();
                                Row.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(2246:11)", "entry");
                        Row.width('100%');
                        Row.height(46);
                        Row.margin({ top: 12 });
                        Row.justifyContent(FlexAlign.Center);
                        Row.linearGradient(this.primaryGradient);
                        Row.borderRadius(23);
                        Row.shadow(this.buttonShadow);
                        Row.onClick(() => this.submitChangePassword());
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('保存新密码');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(2247:13)", "entry");
                        Text.fontSize(this.fs(14.5));
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor('#FFFFFF');
                    }, Text);
                    Text.pop();
                    Row.pop();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('账号操作');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(2263:9)", "entry");
                        Text.fontSize(this.fs(12));
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(this.faintTextColor);
                        Text.width('100%');
                        Text.margin({ top: 20, bottom: 8, left: 4 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(2266:9)", "entry");
                        Column.width('100%');
                        Column.backgroundColor(this.cardColor);
                        Column.borderRadius(this.cardRadius);
                        Column.border({ width: 1, color: this.lineColor });
                        Column.shadow(this.cardShadow);
                        Column.clip(true);
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.SettingsActionRow.bind(this)('logout', '退出登录', '下次可用同一账号重新登录', this.subTextColor, () => this.askConfirm('退出登录？', '退出后可再次用同一用户名和密码登录。', 'logout'));
                    this.DividerLine.bind(this)();
                    this.SettingsActionRow.bind(this)('trash', '注销账号', '删除本机账号及登录状态，不可恢复', this.dangerColor, () => this.askConfirm('注销账号？', `将删除账号「${this.username}」，此操作不可恢复。`, 'deleteAccount'));
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(2280:9)", "entry");
                        Row.width('100%');
                        Row.padding(4);
                        Row.backgroundColor(this.grayCard);
                        Row.borderRadius(24);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('登录');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(2281:11)", "entry");
                        Text.fontSize(this.fs(14));
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(this.userMode === 'login' ? this.primaryTextColor : this.subTextColor);
                        Text.textAlign(TextAlign.Center);
                        Text.layoutWeight(1);
                        Text.height(40);
                        Text.lineHeight(40);
                        Text.borderRadius(20);
                        Text.backgroundColor(this.userMode === 'login' ? this.primaryColor : Color.Transparent);
                        Text.onClick(() => { this.userMode = 'login'; this.userHint = ''; });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('注册');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(2288:11)", "entry");
                        Text.fontSize(this.fs(14));
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(this.userMode === 'register' ? this.primaryTextColor : this.subTextColor);
                        Text.textAlign(TextAlign.Center);
                        Text.layoutWeight(1);
                        Text.height(40);
                        Text.lineHeight(40);
                        Text.borderRadius(20);
                        Text.backgroundColor(this.userMode === 'register' ? this.primaryColor : Color.Transparent);
                        Text.onClick(() => { this.userMode = 'register'; this.userHint = ''; });
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/Index.ets(2299:9)", "entry");
                        Column.width('100%');
                        Column.padding(16);
                        Column.margin({ top: 14 });
                        Column.backgroundColor(this.cardColor);
                        Column.borderRadius(this.cardRadius);
                        Column.border({ width: 1, color: this.lineColor });
                        Column.shadow(this.cardShadow);
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(2300:11)", "entry");
                        Row.width('100%');
                        Row.height(46);
                        Row.backgroundColor(this.grayCard);
                        Row.borderRadius(this.innerRadius);
                        Row.alignItems(VerticalAlign.Center);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        __Common__.create();
                        __Common__.margin({ left: 14 });
                    }, __Common__);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'user', iconSize: 16, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2301, col: 13 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'user',
                                        iconSize: 16,
                                        color: this.faintTextColor,
                                        sw: 2
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'user', iconSize: 16, color: this.faintTextColor, sw: 2
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                    __Common__.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ placeholder: '用户名（2-20 位）', text: this.userInput });
                        TextInput.debugLine("entry/src/main/ets/pages/Index.ets(2302:13)", "entry");
                        TextInput.placeholderColor(this.faintTextColor);
                        TextInput.fontColor(this.textColor);
                        TextInput.caretColor(this.primaryColor);
                        TextInput.fontSize(this.fs(14));
                        TextInput.maxLength(20);
                        TextInput.backgroundColor(Color.Transparent);
                        TextInput.layoutWeight(1);
                        TextInput.height(44);
                        TextInput.padding({ left: 8, right: 12 });
                        TextInput.onChange((v: string) => { this.userInput = v; });
                    }, TextInput);
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(2312:11)", "entry");
                        Row.width('100%');
                        Row.height(46);
                        Row.margin({ top: 10 });
                        Row.backgroundColor(this.grayCard);
                        Row.borderRadius(this.innerRadius);
                        Row.alignItems(VerticalAlign.Center);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        __Common__.create();
                        __Common__.margin({ left: 14 });
                    }, __Common__);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'lock', iconSize: 16, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2313, col: 13 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'lock',
                                        iconSize: 16,
                                        color: this.faintTextColor,
                                        sw: 2
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'lock', iconSize: 16, color: this.faintTextColor, sw: 2
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                    __Common__.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ placeholder: '密码（至少 6 位）', text: this.passInput });
                        TextInput.debugLine("entry/src/main/ets/pages/Index.ets(2314:13)", "entry");
                        TextInput.type(InputType.Password);
                        TextInput.showPasswordIcon(true);
                        TextInput.placeholderColor(this.faintTextColor);
                        TextInput.fontColor(this.textColor);
                        TextInput.caretColor(this.primaryColor);
                        TextInput.fontSize(this.fs(14));
                        TextInput.backgroundColor(Color.Transparent);
                        TextInput.layoutWeight(1);
                        TextInput.height(44);
                        TextInput.padding({ left: 8, right: 12 });
                        TextInput.onChange((v: string) => { this.passInput = v; });
                    }, TextInput);
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.userMode === 'register') {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create();
                                    Row.debugLine("entry/src/main/ets/pages/Index.ets(2326:13)", "entry");
                                    Row.width('100%');
                                    Row.height(46);
                                    Row.margin({ top: 10 });
                                    Row.backgroundColor(this.grayCard);
                                    Row.borderRadius(this.innerRadius);
                                    Row.alignItems(VerticalAlign.Center);
                                }, Row);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    __Common__.create();
                                    __Common__.margin({ left: 14 });
                                }, __Common__);
                                {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        if (isInitialRender) {
                                            let componentCall = new AppIcon(this, { name: 'check', iconSize: 16, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2327, col: 15 });
                                            ViewPU.create(componentCall);
                                            let paramsLambda = () => {
                                                return {
                                                    name: 'check',
                                                    iconSize: 16,
                                                    color: this.faintTextColor,
                                                    sw: 2
                                                };
                                            };
                                            componentCall.paramsGenerator_ = paramsLambda;
                                        }
                                        else {
                                            this.updateStateVarsOfChildByElmtId(elmtId, {
                                                name: 'check', iconSize: 16, color: this.faintTextColor, sw: 2
                                            });
                                        }
                                    }, { name: "AppIcon" });
                                }
                                __Common__.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    TextInput.create({ placeholder: '确认密码', text: this.confirmPassInput });
                                    TextInput.debugLine("entry/src/main/ets/pages/Index.ets(2328:15)", "entry");
                                    TextInput.type(InputType.Password);
                                    TextInput.showPasswordIcon(true);
                                    TextInput.placeholderColor(this.faintTextColor);
                                    TextInput.fontColor(this.textColor);
                                    TextInput.caretColor(this.primaryColor);
                                    TextInput.fontSize(this.fs(14));
                                    TextInput.backgroundColor(Color.Transparent);
                                    TextInput.layoutWeight(1);
                                    TextInput.height(44);
                                    TextInput.padding({ left: 8, right: 12 });
                                    TextInput.onChange((v: string) => { this.confirmPassInput = v; });
                                }, TextInput);
                                Row.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.userHint.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create();
                                    Row.debugLine("entry/src/main/ets/pages/Index.ets(2341:13)", "entry");
                                    Row.width('100%');
                                    Row.margin({ top: 10 });
                                    Row.alignItems(VerticalAlign.Center);
                                }, Row);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    __Common__.create();
                                    __Common__.margin({ right: 5 });
                                }, __Common__);
                                {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        if (isInitialRender) {
                                            let componentCall = new AppIcon(this, { name: 'warn', iconSize: 13, color: this.dangerColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2342, col: 15 });
                                            ViewPU.create(componentCall);
                                            let paramsLambda = () => {
                                                return {
                                                    name: 'warn',
                                                    iconSize: 13,
                                                    color: this.dangerColor,
                                                    sw: 2
                                                };
                                            };
                                            componentCall.paramsGenerator_ = paramsLambda;
                                        }
                                        else {
                                            this.updateStateVarsOfChildByElmtId(elmtId, {
                                                name: 'warn', iconSize: 13, color: this.dangerColor, sw: 2
                                            });
                                        }
                                    }, { name: "AppIcon" });
                                }
                                __Common__.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(this.userHint);
                                    Text.debugLine("entry/src/main/ets/pages/Index.ets(2343:15)", "entry");
                                    Text.fontSize(this.fs(12));
                                    Text.fontColor(this.dangerColor);
                                    Text.layoutWeight(1);
                                }, Text);
                                Text.pop();
                                Row.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(2347:11)", "entry");
                        Row.width('100%');
                        Row.height(48);
                        Row.margin({ top: 16 });
                        Row.justifyContent(FlexAlign.Center);
                        Row.linearGradient(this.primaryGradient);
                        Row.borderRadius(24);
                        Row.shadow(this.buttonShadow);
                        Row.onClick(() => this.submitUser());
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.userMode === 'login' ? '登录' : '注册并登录');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(2348:13)", "entry");
                        Text.fontSize(this.fs(15));
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor('#FFFFFF');
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.userMode === 'login' ? '还没有账号？立即注册' : '已有账号？返回登录');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(2358:11)", "entry");
                        Text.fontSize(this.fs(13));
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(this.primaryColor);
                        Text.width('100%');
                        Text.textAlign(TextAlign.Center);
                        Text.padding({ top: 14, bottom: 2 });
                        Text.onClick(() => {
                            this.userMode = this.userMode === 'login' ? 'register' : 'login';
                            this.userHint = '';
                        });
                    }, Text);
                    Text.pop();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(2373:9)", "entry");
                        Row.width('100%');
                        Row.padding({ left: 4, right: 4 });
                        Row.margin({ top: 14 });
                        Row.alignItems(VerticalAlign.Top);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        __Common__.create();
                        __Common__.margin({ right: 6 });
                    }, __Common__);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'info', iconSize: 14, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2374, col: 11 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'info',
                                        iconSize: 14,
                                        color: this.faintTextColor,
                                        sw: 2
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'info', iconSize: 14, color: this.faintTextColor, sw: 2
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                    __Common__.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.accountCount > 0 ? `本机已注册 ${this.accountCount} 个账号，密码加盐哈希保存在本机。`
                            : '账号完全离线保存，不上传服务器；密码经加盐哈希处理。');
                        Text.debugLine("entry/src/main/ets/pages/Index.ets(2375:11)", "entry");
                        Text.fontSize(this.fs(11.5));
                        Text.fontColor(this.faintTextColor);
                        Text.layoutWeight(1);
                        Text.lineHeight(18);
                    }, Text);
                    Text.pop();
                    Row.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    // ---------- 设置 · 数据 ----------
    DataPage(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2389:5)", "entry");
            Column.width('100%');
        }, Column);
        this.SettingsBackHeader.bind(this)('数据管理', '清理本机数据，所有操作不可恢复');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(2392:7)", "entry");
            Row.width('100%');
        }, Row);
        this.StatTile.bind(this)(`${topics.length}`, '答题模板', 'method');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2394:9)", "entry");
            Column.width(10);
        }, Column);
        Column.pop();
        this.StatTile.bind(this)(`${this.favorites.length}`, '收藏主题', 'star');
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(2398:7)", "entry");
            Row.width('100%');
            Row.margin({ top: 10 });
        }, Row);
        this.StatTile.bind(this)(`${this.recent.length}`, '最近浏览', 'clock');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2400:9)", "entry");
            Column.width(10);
        }, Column);
        Column.pop();
        this.StatTile.bind(this)(`${this.suggestions.length}`, '我的建议', 'suggest');
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('清理数据');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2405:7)", "entry");
            Text.fontSize(this.fs(12));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.faintTextColor);
            Text.width('100%');
            Text.margin({ top: 20, bottom: 8, left: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2408:7)", "entry");
            Column.width('100%');
            Column.backgroundColor(this.cardColor);
            Column.borderRadius(this.cardRadius);
            Column.border({ width: 1, color: this.lineColor });
            Column.shadow(this.cardShadow);
            Column.clip(true);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.SettingsActionRow.bind(this)('clock', '清除最近浏览记录', `当前 ${this.recent.length} 条记录`, this.subTextColor, () => this.askConfirm('清除最近浏览？', '首页的最近浏览记录将被清空，此操作不可恢复。', 'clearRecent'));
        this.DividerLine.bind(this)();
        this.SettingsActionRow.bind(this)('star', '清空全部收藏', `当前 ${this.favorites.length} 个收藏主题`, this.subTextColor, () => this.askConfirm('清空全部收藏？', `将删除已收藏的 ${this.favorites.length} 个主题，此操作不可恢复。`, 'clearFav'));
        this.DividerLine.bind(this)();
        this.SettingsActionRow.bind(this)('suggest', '清空我的建议', `当前 ${this.suggestions.length} 条建议`, this.subTextColor, () => this.askConfirm('清空我的建议？', '将删除本机保存的全部建议内容，此操作不可恢复。', 'clearSuggest'));
        this.DividerLine.bind(this)();
        this.SettingsActionRow.bind(this)('trash', '恢复默认设置', '重置主题、字号与最近浏览开关', this.dangerColor, () => this.askConfirm('恢复默认设置？', '主题、字号与最近浏览开关将恢复默认，收藏与建议数据不受影响。', 'resetSettings'));
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('收藏、最近浏览与建议均保存在本机 Preferences 中，卸载应用后会被系统清除。');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2428:7)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontColor(this.faintTextColor);
            Text.lineHeight(18);
            Text.width('100%');
            Text.margin({ top: 14 });
            Text.padding({ left: 4, right: 4 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    StatTile(value: string, label: string, icon: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2437:5)", "entry");
            Column.layoutWeight(1);
            Column.padding({ top: 14, bottom: 14 });
            Column.backgroundColor(this.cardColor);
            Column.borderRadius(this.cardRadius);
            Column.border({ width: 1, color: this.lineColor });
            Column.shadow(this.cardShadow);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(2438:7)", "entry");
            Row.width(30);
            Row.height(30);
            Row.borderRadius(10);
            Row.backgroundColor(this.isDark ? this.grayCard : this.accentBg);
            Row.justifyContent(FlexAlign.Center);
        }, Row);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: icon, iconSize: 16, color: this.primaryColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2439, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: icon,
                            iconSize: 16,
                            color: this.primaryColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: icon, iconSize: 16, color: this.primaryColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2445:7)", "entry");
            Text.fontSize(this.fs(22));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.textColor);
            Text.margin({ top: 10 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2446:7)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontColor(this.faintTextColor);
            Text.margin({ top: 3 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    // ---------- 设置 · 关于 ----------
    AboutPage(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2460:5)", "entry");
            Column.width('100%');
        }, Column);
        this.SettingsBackHeader.bind(this)('关于', '版本信息与使用说明');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2463:7)", "entry");
            Column.width('100%');
            Column.padding({ top: 22, bottom: 20, left: 14, right: 14 });
            Column.backgroundColor(this.cardColor);
            Column.borderRadius(this.cardRadius + 2);
            Column.border({ width: 1, color: this.lineColor });
            Column.shadow(this.cardShadow);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(2464:9)", "entry");
            Row.width('100%');
            Row.justifyContent(FlexAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2465:11)", "entry");
            Column.width(72);
            Column.height(72);
            Column.borderRadius(20);
            Column.linearGradient(this.heroGradient);
            Column.justifyContent(FlexAlign.Center);
            Column.shadow(this.fabShadow);
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'method', iconSize: 34, color: '#FFFFFF', sw: 1.8 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2466, col: 13 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'method',
                            iconSize: 34,
                            color: '#FFFFFF',
                            sw: 1.8
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'method', iconSize: 34, color: '#FFFFFF', sw: 1.8
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('地理答题模板');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2475:9)", "entry");
            Text.fontSize(this.fs(18));
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(this.textColor);
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('广东地理 · 主观题答题模板');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2476:9)", "entry");
            Text.fontSize(this.fs(12.5));
            Text.fontColor(this.subTextColor);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('v1.2.0');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2477:9)", "entry");
            Text.fontSize(this.fs(11));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.primaryColor);
            Text.backgroundColor(this.accentBg);
            Text.padding({ left: 10, right: 10, top: 4, bottom: 4 });
            Text.borderRadius(10);
            Text.margin({ top: 10 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('覆盖 15 章核心考点，按「维度模型 + 踩分关键词 + 易漏点 + 真题 + 口诀」组织，帮助快速搭建答题框架。');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2480:9)", "entry");
            Text.fontSize(this.fs(12));
            Text.fontColor(this.subTextColor);
            Text.lineHeight(19);
            Text.textAlign(TextAlign.Center);
            Text.width('100%');
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('应用');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2490:7)", "entry");
            Text.fontSize(this.fs(12));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.faintTextColor);
            Text.width('100%');
            Text.margin({ top: 20, bottom: 8, left: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2493:7)", "entry");
            Column.width('100%');
            Column.backgroundColor(this.cardColor);
            Column.borderRadius(this.cardRadius);
            Column.border({ width: 1, color: this.lineColor });
            Column.shadow(this.cardShadow);
            Column.clip(true);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(2494:9)", "entry");
            Row.width('100%');
            Row.padding({ left: 14, right: 14, top: 11, bottom: 11 });
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => this.checkUpdate());
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2495:11)", "entry");
            Column.width(34);
            Column.height(34);
            Column.borderRadius(11);
            Column.backgroundColor(this.grayCard);
            Column.justifyContent(FlexAlign.Center);
            Column.margin({ right: 12 });
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new AppIcon(this, { name: 'refresh', iconSize: 17, color: this.primaryColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2496, col: 13 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            name: 'refresh',
                            iconSize: 17,
                            color: this.primaryColor,
                            sw: 2
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        name: 'refresh', iconSize: 17, color: this.primaryColor, sw: 2
                    });
                }
            }, { name: "AppIcon" });
        }
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2502:11)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('检查更新');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2503:13)", "entry");
            Text.fontSize(this.fs(14.5));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.textColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.updateHint.length > 0 ? this.updateHint : 'v1.2.0 · 已是最新版本');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2504:13)", "entry");
            Text.fontSize(this.fs(11.5));
            Text.fontColor(this.updateHint === '已是最新版本 v1.2.0' ? this.greenColor : this.faintTextColor);
            Text.margin({ top: 3 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.checkingUpdate) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        LoadingProgress.create();
                        LoadingProgress.debugLine("entry/src/main/ets/pages/Index.ets(2510:13)", "entry");
                        LoadingProgress.width(22);
                        LoadingProgress.height(22);
                        LoadingProgress.color(this.primaryColor);
                    }, LoadingProgress);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new AppIcon(this, { name: 'chevronRight', iconSize: 15, color: this.faintTextColor, sw: 2 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2512, col: 13 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        name: 'chevronRight',
                                        iconSize: 15,
                                        color: this.faintTextColor,
                                        sw: 2
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    name: 'chevronRight', iconSize: 15, color: this.faintTextColor, sw: 2
                                });
                            }
                        }, { name: "AppIcon" });
                    }
                });
            }
        }, If);
        If.pop();
        Row.pop();
        this.DividerLine.bind(this)();
        this.SettingsActionRow.bind(this)('share', '分享应用', '把模板推荐给同学', this.primaryColor, () => this.shareApp());
        this.DividerLine.bind(this)();
        this.SettingsActionRow.bind(this)('suggest', '意见反馈', '告诉我们你的想法', this.primaryColor, () => this.handleTab('suggest'));
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('协议与说明');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2533:7)", "entry");
            Text.fontSize(this.fs(12));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.faintTextColor);
            Text.width('100%');
            Text.margin({ top: 20, bottom: 8, left: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2536:7)", "entry");
            Column.width('100%');
            Column.backgroundColor(this.cardColor);
            Column.borderRadius(this.cardRadius);
            Column.border({ width: 1, color: this.lineColor });
            Column.shadow(this.cardShadow);
            Column.clip(true);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.SettingsActionRow.bind(this)('info', '隐私说明', '数据本地保存，不采集不上传', this.primaryColor, () => this.askConfirm('隐私说明', '本应用不采集任何个人数据，收藏、最近浏览、建议与账号信息均保存在设备本地，不会上传服务器。卸载应用后数据由系统清除。', 'none'));
        this.DividerLine.bind(this)();
        this.SettingsActionRow.bind(this)('doc', '使用说明', '常见问题与使用技巧', this.primaryColor, () => this.openFaq = this.openFaq === 0 ? -1 : 0);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('常见问题');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2551:7)", "entry");
            Text.fontSize(this.fs(12));
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.faintTextColor);
            Text.width('100%');
            Text.margin({ top: 20, bottom: 8, left: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(2554:7)", "entry");
            Column.width('100%');
            Column.backgroundColor(this.cardColor);
            Column.borderRadius(this.cardRadius);
            Column.border({ width: 1, color: this.lineColor });
            Column.shadow(this.cardShadow);
            Column.clip(true);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, i: number) => {
                const f = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/Index.ets(2556:11)", "entry");
                    Column.width('100%');
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.debugLine("entry/src/main/ets/pages/Index.ets(2557:13)", "entry");
                    Row.width('100%');
                    Row.padding({ left: 14, right: 14, top: 14, bottom: 14 });
                    Row.onClick(() => { this.openFaq = this.openFaq === i ? -1 : i; });
                    Row.alignItems(VerticalAlign.Center);
                }, Row);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(f.q);
                    Text.debugLine("entry/src/main/ets/pages/Index.ets(2558:15)", "entry");
                    Text.fontSize(this.fs(13.5));
                    Text.fontWeight(FontWeight.Medium);
                    Text.fontColor(this.textColor);
                    Text.layoutWeight(1);
                    Text.lineHeight(this.fs(20));
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    __Common__.create();
                    __Common__.margin({ left: 8 });
                }, __Common__);
                {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        if (isInitialRender) {
                            let componentCall = new AppIcon(this, {
                                name: this.openFaq === i ? 'chevronUp' : 'chevronDown',
                                iconSize: 15, sw: 2,
                                color: this.openFaq === i ? this.primaryColor : this.faintTextColor
                            }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 2560, col: 15 });
                            ViewPU.create(componentCall);
                            let paramsLambda = () => {
                                return {
                                    name: this.openFaq === i ? 'chevronUp' : 'chevronDown',
                                    iconSize: 15,
                                    sw: 2,
                                    color: this.openFaq === i ? this.primaryColor : this.faintTextColor
                                };
                            };
                            componentCall.paramsGenerator_ = paramsLambda;
                        }
                        else {
                            this.updateStateVarsOfChildByElmtId(elmtId, {
                                name: this.openFaq === i ? 'chevronUp' : 'chevronDown',
                                iconSize: 15, sw: 2,
                                color: this.openFaq === i ? this.primaryColor : this.faintTextColor
                            });
                        }
                    }, { name: "AppIcon" });
                }
                __Common__.pop();
                Row.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (this.openFaq === i) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(f.a);
                                Text.debugLine("entry/src/main/ets/pages/Index.ets(2571:15)", "entry");
                                Text.fontSize(this.fs(12.5));
                                Text.fontColor(this.subTextColor);
                                Text.lineHeight(this.fs(20));
                                Text.width('100%');
                                Text.padding({ left: 14, right: 14, bottom: 14 });
                            }, Text);
                            Text.pop();
                        });
                    }
                    else {
                        this.ifElseBranchUpdateFunction(1, () => {
                        });
                    }
                }, If);
                If.pop();
                Column.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (i < this.faqs.length - 1) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.DividerLine.bind(this)();
                        });
                    }
                    else {
                        this.ifElseBranchUpdateFunction(1, () => {
                        });
                    }
                }, If);
                If.pop();
            };
            this.forEachUpdateFunction(elmtId, this.faqs, forEachItemGenFunction, (f: FaqItem, i: number) => `${i}`, true, true);
        }, ForEach);
        ForEach.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('© 2026 地理答题模板 · 保留所有权利');
            Text.debugLine("entry/src/main/ets/pages/Index.ets(2588:7)", "entry");
            Text.fontSize(this.fs(11));
            Text.fontColor(this.faintTextColor);
            Text.width('100%');
            Text.textAlign(TextAlign.Center);
            Text.margin({ top: 20, bottom: 4 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
    }
    static getEntryName(): string {
        return "Index";
    }
}
registerNamedRoute(() => new Index(undefined, {}), "", { bundleName: "com.apb.geohelper", moduleName: "entry", pagePath: "pages/Index", pageFullPath: "entry/src/main/ets/pages/Index", integratedHsp: "false", moduleType: "followWithHap" });
