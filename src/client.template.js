/**
 * Browser half of the Islands UI skin.
 *
 * Publishes the stylesheet, marks the host parts, and registers the skin's own
 * chrome. The stylesheet lives in src/*.css, the host bridge and the two DOM
 * controllers in src/host/, and build.mjs inlines all of them — the module
 * loader has no filesystem access, so the built client.js is self-contained.
 */
window.__ModuleLoader__.load({
  id: 'dsh-islands-ui',
  factory(require) {
    const React = require('react');
    const ReactDOM = require('react-dom');
    const h = React.createElement;
    /**
     * The product icon set: `@deepseek-ai/dsh-client-ui-primitives` is a
     * platform seed module, so the skin may require it like React. Every glyph
     * this set already carries is drawn from it, which keeps Islands aligned
     * with the rest of the app and lets a theme's `icons` replacements reach
     * the skin too. Only artwork the set does not have stays local (the
     * Islands brand mark, the workspace house, the locate crosshair).
     */
    const {
      IconCheckOutlineRegular,
      IconChevronDownOutlineRegular,
      IconClockOutlineRegular,
      IconCordisPluginOutlineRegular,
      IconDataOutlineRegular,
      IconDownloadOutlineRegular,
      IconLayersOutlineMedium,
      IconPanelLeftOutlineRegular,
      IconPinFillRegular,
      IconPluginPinwheelOutlineRegular,
      IconPlusOutlineRegular,
      IconRefreshOutlineRegular,
      IconSettingsOutlineRegular,
      IconWarningTriangleOutlineRegular,
    } = require('@deepseek-ai/dsh-client-ui-primitives');
    /*__HOST_RUNTIME__*/
    /*__LUCIDE_ICONS__*/
    /*__WORKSPACE_ICONS__*/
    /*__CARET_MODULE__*/
    /*__FOOT_MODULE__*/
    /*__FOOTER_MODULE__*/
    /*__COLLAPSE_MODULE__*/
    /*__COMPAT_GATE_MODULE__*/
    /*__YIELD_MODULE__*/
    /*__PLUGIN_VERSION__*/
    const CSS = '__ISLANDS_CSS__';

    // The top bar's left lead is window chrome: on the desktop it clears the
    // traffic lights, in a browser there is nothing to clear. `data-platform`
    // answers that only for the shells that write it, so the browser surface is
    // marked explicitly, before the stylesheet below lands, and the bar's first
    // paint is already on the right side of the question.
    markSurface();

    const ATTRIBUTE = SKIN_ATTR;
    const STORAGE_KEY = 'dsh-islands-ui:enabled';
    const WORKSPACE_ATTR = 'data-islands-workspace-collapsed';
    /** Inline no-op that wakes the desktop caption-colour observer. */
    const CAPTION_SYNC_PROPERTY = '--isl-caption-sync';
    /** Escape hatch, session scoped so the next launch re-runs the check. */
    const FORCE_KEY = 'dsh-islands-ui:force';
    /**
     * Contracts every Islands layout depends on. They do not exist when
     * `apply()` runs (the shell mounts afterwards), so the gate waits for the
     * root slot and only then decides whether this build still matches.
     */
    const CORE_CONTRACTS = [HOST.ROOT_SLOT, HOST.SIDEBAR_SLOT];
    const CORE_PARTS = ['layout-frame', 'center-column', 'sidebar-root'];
    const FRAME = partSelector('layout-frame');

    let animateTimer;
    let skinRegistrar = null;
    let publishRightbarWidth = null;
    let activated = false;
    /** Release reported by the client boot, and the structure observed on the page. */
    let shellVersion = null;
    let shellStructure = 'unknown';
    let styleTag = null;
    let compatState = { status: 'checking', missing: [], forced: false, version: null, structure: 'unknown' };
    const compatListeners = new Set();
    /** Dismisses the compatibility toast while one is on screen. */
    let compatToastDismiss = null;
    /** Runtime yield state; `active` until another participant wins the sidebar. */
    let yieldState = { status: 'active', since: null, retries: 0 };
    const yieldListeners = new Set();

    /** Copy for the preference row; the row is the only user-facing string. */
    const COPY = {
      zh: {
        title: 'Islands 界面',
        description: '悬浮岛屿式布局：圆角面板、常驻左侧导航栏与独立的工作区列表。关闭后立即恢复默认外观。',
        topbarCollapse: '折叠工作区',
        topbarExpand: '展开工作区',
        openRight: '打开侧边栏',
        closeRight: '关闭侧边栏',
        workspace: '工作区',
        pinned: '置顶',
        untitled: '未命名会话',
        changeWorkspaceIcon: '更改图标…',
        iconDialogTitle: '工作区图标',
        iconDialogHint: '图标来自Lucide',
        iconBrandAria: '打开 dsh-islands-ui 设置',
        iconSearch: '搜索图标…',
        iconNoResults: '没有匹配的图标',
        iconDefault: '默认',
        iconReset: '恢复默认',
        iconCancel: '取消',
        iconSave: '保存',
        workspaceIconsBulkTitle: '统一工作区图标',
        workspaceIconsBulkDesc:
          '一键把所有工作区的图标改成 folder；之后仍可单独修改任何一个工作区。',
        workspaceIconsBulkButton: '全部改为 folder',
        workspaceIconsBulkConfirmTitle: '把所有工作区图标改为 folder？',
        workspaceIconsBulkConfirmDesc:
          '会覆盖每个工作区当前的图标。此操作可随时再次执行。',
        workspaceIconsBulkConfirm: '确认修改',
        workspaceIconsBulkCancel: '取消',
        workspaceIconsBulkDone: '已更新 {count} 个工作区',
        workspaceIconsBulkEmpty: '没有找到工作区',
        locate: '定位到会话',
        unpin: '取消置顶',
        schedules: '自动化任务',
        plugins: '插件',
        settings: '设置',
        railTitle: '左侧栏图标',
        railHint: '点击切换显示；按住图标拖动可排序',
        railShow: '显示在左侧栏',
        railHide: '从左侧栏移除',
        noExtras: '左侧栏还没有图标',
        enable: '启用 Islands 界面',
        enableDesc: '关闭后立即恢复 DSH 默认外观，设置会保留。',
        settingsGroupBasic: '基础设置',
        settingsGroupInput: '输入设置',
        settingsGroupIcons: '图标设置',
        accent: '强调色',
        accentDesc: '用于选中状态、滑块、发送按钮等。',
        accentDefault: '跟随主题',
        accentCustom: '自定义颜色',
        modelOverride: '覆写模型选择器',
        modelOverrideDesc:
          '开启后由 Islands 的模型与推理等级菜单接管；关闭时使用 DSH 原生选择器，可访问「启用智能体团队协作」等原生选项。',
        models: '选择模型',
        effort: '推理等级',
        back: '返回',
        noEffort: '该模型没有可调推理等级',
        reset: '恢复默认',
        loading: '加载中…',
        pick: '选择模型',
        empty: '没有可用模型',
        failed: '切换失败',
        updateAvailable: '发现新版本 {version}',
        updateAvailablePlain: '发现新版本',
        updateDownloading: '正在下载更新 {percent}%',
        updateDownloadingPlain: '正在下载更新',
        updateDownloadingDetail: '正在下载更新：{percent}%\n目标版本：{version}',
        updateVerifying: '正在校验更新文件…',
        updateInstalling: '正在准备重启…',
        updateReady: '安装并重启',
        updateReadyDetail: '新版本 {version} 已准备就绪，点击安装并重启',
        updateRetry: '重试更新',
        updateFailedCheck: '检查更新失败，请稍后重试。',
        updateFailedCheckNetwork: '检查更新失败，请检查网络连接后重试。',
        updateFailedDownload: '下载更新失败，请重试。',
        updateFailedDownloadNetwork: '下载更新失败，请检查网络连接后重试。',
        updateFailedInstall: '安装更新失败，请稍后重试。',
        updateFailedInstallNetwork: '安装更新失败，请检查网络连接后重试。',
        updateFailedStop: '未能安全停止任务，更新尚未安装，请稍后重试。',
        updateFailedTasksChanged: '有新任务开始运行，请重新确认是否停止任务并更新。',
        updateFailedTasksUnavailable: '无法确认任务状态，请在工作区就绪后重试更新。',
        updateFailedFullscreen: '无法退出全屏，请退出全屏后重试更新。',
        updateFailedGeneric: '更新失败，请稍后重试。',
        updateConfigUnavailable: '配置不可用',
        updateConfigRead: '更新已暂停：无法读取配置文件',
        updateConfigFormat: '更新已暂停：配置文件格式有误',
        updateConfigChannel: '更新已暂停：channel 只能是 nightly 或 stable',
        updateConfigCleanup: '更新已暂停：无法清理旧更新，请重启应用',
        updateConfigGeneric: '更新已暂停：配置不可用',
        compatTitle: 'Islands UI 已自动关闭',
        compatBody: '当前 DSH 构建的界面结构与插件不匹配，皮肤已回退到默认外观，以免出现双栏重叠或控件遮挡。',
        compatView: '查看插件设置',
        compatMissing: '缺失的界面契约',
        compatBannerTitle: '皮肤已自动停用：界面结构不匹配',
        compatBannerBody:
          'Islands UI 的样式依赖 DSH 公开的插槽、相位等契约，以及皮肤写回的部件标记。当前构建缺少核心契约，浮岛布局、原生导航隐藏和工作区折叠都会失效，因此插件没有启用皮肤，DSH 保持默认外观。',
        compatFix: '处理方式：把 Islands UI 更新到适配当前 DSH 的版本，或回退 DSH。若确认界面正常，可临时强制启用（下次启动会重新检测）。',
        compatForce: '仍然启用',
        compatForced: '已强制启用，本次会话跳过自动检测。',
        compatDismiss: '关闭提示',
        compatDetected: '检测到 DSH',
        compatStructure: '侧栏结构',
        pluginVersion: 'Islands UI 版本',
        compatStructureFlat: '平铺',
        compatStructureScroll: '滚动容器',
        yieldTitle: '皮肤已临时让位',
        yieldBody:
          '检测到其他插件或模式在反复收起侧栏，皮肤已暂停显示，避免双方互相打断。你的启用设置没有改变。',
        yieldHint: '侧栏一旦稳定展开就会自动恢复；连续三次失败会询问你怎么处理。也可以立即重试。',
        yieldRetry: '立即重试',
        yieldDisable: '关闭皮肤',
        yieldDismiss: '取消',
        yieldSince: '发生于',
        yieldToastTitle: 'Islands UI 主题没有生效',
        yieldToastBody: '可能是其他插件影响，没有主题生效的条件，你可以关闭主题，或者立即再试一次。',
        yieldMute: '不再提示',
        smoothCaret: '平滑输入光标',
        smoothCaretDesc: '仅作用于对话输入框：光标随文字平滑滑动，颜色跟随强调色；关闭后使用原生输入光标。',
        smoothCaretCompat: '当前 DSH 构建与平滑光标不兼容，已自动回退原生光标；此开关暂不可用。',
        smoothCaretYielded: '检测到其他光标插件，平滑光标已让位；停用该插件后会自动恢复。',
        workspaceShortcut: '接管 ⌘B / Ctrl+B',
        workspaceShortcutDesc:
          '开启时用这两个组合键折叠 / 展开工作区；关闭后交还给 DSH 自己的绑定（Web 端左栏是 ⌥⌘B，可在「快捷键」里改绑），皮肤不再拦截。',
      },
      en: {
        title: 'Islands interface',
        description:
          'Floating-island layout with rounded panels, a persistent rail and an islanded workspace list. Turn off to return to the default look immediately.',
        topbarCollapse: 'Collapse workspace',
        topbarExpand: 'Expand workspace',
        openRight: 'Open side panel',
        closeRight: 'Close side panel',
        workspace: 'Workspace',
        pinned: 'Pinned',
        untitled: 'Untitled session',
        changeWorkspaceIcon: 'Change icon…',
        iconDialogTitle: 'Workspace icon',
        iconDialogHint: 'Icons from Lucide',
        iconBrandAria: 'Open dsh-islands-ui settings',
        iconSearch: 'Search icons…',
        iconNoResults: 'No matching icons',
        iconDefault: 'Default',
        iconReset: 'Reset to default',
        iconCancel: 'Cancel',
        iconSave: 'Save',
        workspaceIconsBulkTitle: 'Set all workspace icons',
        workspaceIconsBulkDesc:
          'Set every workspace icon to folder in one click; any workspace can still be changed individually afterwards.',
        workspaceIconsBulkButton: 'Set all to folder',
        workspaceIconsBulkConfirmTitle: 'Set every workspace icon to folder?',
        workspaceIconsBulkConfirmDesc:
          "This overwrites each workspace's current icon. You can run it again at any time.",
        workspaceIconsBulkConfirm: 'Change all',
        workspaceIconsBulkCancel: 'Cancel',
        workspaceIconsBulkDone: 'Updated {count} workspaces',
        workspaceIconsBulkEmpty: 'No workspaces found',
        locate: 'Reveal in workspace',
        unpin: 'Unpin session',
        schedules: 'Automation',
        plugins: 'Plugins',
        settings: 'Settings',
        railTitle: 'Left rail icons',
        railHint: 'Click to show or hide; drag an icon to reorder',
        railShow: 'Show in the left rail',
        railHide: 'Remove from the left rail',
        noExtras: 'No icons on the left rail',
        enable: 'Enable Islands UI',
        enableDesc: 'Turn off to restore the default appearance immediately; your settings are kept.',
        settingsGroupBasic: 'Basic settings',
        settingsGroupInput: 'Input settings',
        settingsGroupIcons: 'Icon settings',
        accent: 'Accent color',
        accentDesc: 'Used for selected states, sliders, the send button and more.',
        accentDefault: 'Follow theme',
        accentCustom: 'Custom color',
        modelOverride: 'Override the model selector',
        modelOverrideDesc:
          'Let the Islands model and reasoning menu replace the native selector. Turn off to use the native selector and its built-in options, such as agent team collaboration.',
        models: 'Select model',
        effort: 'Reasoning',
        back: 'Back',
        noEffort: 'This model has no adjustable reasoning level',
        reset: 'Reset to default',
        loading: 'Loading…',
        pick: 'Select model',
        empty: 'No models available',
        failed: 'Selection failed',
        updateAvailable: 'Update {version} available',
        updateAvailablePlain: 'Update available',
        updateDownloading: 'Downloading update {percent}%',
        updateDownloadingPlain: 'Downloading update',
        updateDownloadingDetail: 'Downloading update: {percent}%\nTarget version: {version}',
        updateVerifying: 'Verifying update files…',
        updateInstalling: 'Preparing to restart…',
        updateReady: 'Install and restart',
        updateReadyDetail: 'Version {version} is ready. Click to install and restart.',
        updateRetry: 'Retry update',
        updateFailedCheck: 'Could not check for updates. Please try again later.',
        updateFailedCheckNetwork: 'Could not check for updates. Check your connection and try again.',
        updateFailedDownload: 'Could not download the update. Please try again.',
        updateFailedDownloadNetwork: 'Could not download the update. Check your connection and try again.',
        updateFailedInstall: 'Could not install the update. Please try again later.',
        updateFailedInstallNetwork: 'Could not install the update. Check your connection and try again.',
        updateFailedStop: 'Could not safely stop the tasks. The update has not been installed. Please try again later.',
        updateFailedTasksChanged: 'New tasks have started. Confirm again to stop the tasks and update.',
        updateFailedTasksUnavailable: 'Task status is unavailable. Try updating again when the workspace is ready.',
        updateFailedFullscreen: 'Could not exit fullscreen. Exit fullscreen, then retry the update.',
        updateFailedGeneric: 'The update failed. Please try again later.',
        updateConfigUnavailable: 'Configuration unavailable',
        updateConfigRead: 'Updates paused: cannot read settings file',
        updateConfigFormat: 'Updates paused: invalid settings file',
        updateConfigChannel: 'Updates paused: channel must be nightly or stable',
        updateConfigCleanup: 'Updates paused: cannot discard previous update; restart the app',
        updateConfigGeneric: 'Updates paused: configuration unavailable',
        compatTitle: 'Islands UI turned itself off',
        compatBody:
          'This DSH build no longer matches the plugin, so the skin fell back to the default look instead of overlapping panels.',
        compatView: 'Open plugin settings',
        compatMissing: 'Missing interface contracts',
        compatBannerTitle: 'Skin disabled: interface structure changed',
        compatBannerBody:
          'Islands UI styles itself against the host contracts for slots and phases, plus the part marks the skin writes back. This build is missing the core contracts, so the island layout, the hidden native navigation and the workspace collapse would all break. The skin therefore stayed off and DSH keeps its default look.',
        compatFix:
          'Update Islands UI to a release that matches this DSH build, or roll DSH back. If the interface looks fine, you can enable it anyway for this session.',
        compatForce: 'Enable anyway',
        compatForced: 'Enabled manually; automatic detection is skipped for this session.',
        compatDismiss: 'Dismiss',
        compatDetected: 'Detected DSH',
        compatStructure: 'Sidebar structure',
        pluginVersion: 'Islands UI version',
        compatStructureFlat: 'flat',
        compatStructureScroll: 'scroll containers',
        yieldTitle: 'Skin stepped aside',
        yieldBody:
          'Another plugin or mode keeps collapsing the sidebar, so the skin stopped drawing instead of trading it back and forth. Your enabled setting is unchanged.',
        yieldHint: 'It comes back once the sidebar settles; after three failed attempts it asks you what to do. You can also retry now.',
        yieldRetry: 'Try again',
        yieldDisable: 'Turn skin off',
        yieldDismiss: 'Cancel',
        yieldSince: 'Since',
        yieldToastTitle: 'The Islands UI theme is not applying',
        yieldToastBody: 'Another plugin is probably in the way, so the theme has nothing to apply to. Turn the skin off, or try again now.',
        yieldMute: "Don't ask again",
        smoothCaret: 'Smooth input caret',
        smoothCaretDesc:
          'Applies to the conversation composer: the caret glides between positions and follows the accent color; turn off to use the native caret.',
        smoothCaretCompat:
          'This DSH build is not compatible with the smooth caret; the native caret is used and this switch is unavailable.',
        smoothCaretYielded:
          'Another caret plugin is active; the smooth caret yields to it and resumes when that plugin is disabled.',
        workspaceShortcut: 'Take over ⌘B / Ctrl+B',
        workspaceShortcutDesc:
          "On: the chord collapses and expands the workspace. Off: leave it to DSH's own binding (the web sidebar toggle is ⌥⌘B, rebindable in Keyboard shortcuts) and the skin stops intercepting it.",
      },
    };

    let localeService;
    let layoutService;
    let slotsService;
    let shortcutsService;
    let uiWorkspaceService;
    let workspacesService;
    let modelDirectories;
    const RAIL_PIN_KEY = 'dsh-islands-ui:rail-pins';
    /** Order + visibility of every left-rail panel entry. */
    const RAIL_CONFIG_KEY = 'dsh-islands-ui:rail';
    const ACCENT_KEY = 'dsh-islands-ui:accent';
    /** Off by default: the native selector keeps its options, team mode included. */
    const MODEL_OVERRIDE_KEY = 'dsh-islands-ui:model-override';
    /** Whether the skin takes the ⌘B / Ctrl+B workspace toggle chord over. */
    const WORKSPACE_SHORTCUT_KEY = 'dsh-islands-ui:workspace-shortcut';
    const DEFAULT_ACCENT = '#4176e6';
    const ACCENT_PRESETS = ['#4176e6', '#7c5cff', '#1f9d63', '#e07a2e', '#d94f8a', '#d64545'];
    const listeners = new Set();
    const modelOverrideListeners = new Set();
    const workspaceShortcutListeners = new Set();

    function readStored() {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        return stored === null ? true : stored === '1';
      } catch {
        return true;
      }
    }

    let enabled = readStored();
    let modelOverride = readModelOverride();
    let workspaceShortcut = readWorkspaceShortcut();

    /**
     * Set while the yield guard has stood the skin down: the host sidebar is
     * being collapsed by someone else faster than the skin can restore it, and
     * keeping the skin on would turn that into a fight. The user's preference
     * (`enabled`) is untouched; only the attribute and the host writes stop.
     */
    let skinSuspended = false;
    /**
     * Installed by the model picker controller. `syncAttribute` calls it so a
     * skin that steps aside hands the native selector back, and one that
     * returns takes the composer over again only if the user asked for it.
     */
    let syncModelPickerOverride = null;
    /** Filled by the conversion effect so the settings page can ask for a retry. */
    let yieldRetry = null;
    /** Dismisses the yield prompt while one is on screen. */
    let yieldToastDismiss = null;
    /** "Don't ask again" — session only, never persisted, gone on reload. */
    let yieldPromptMuted = false;

    function syncAttribute() {
      const body = document.body;
      if (body === null) return;
      if (enabled && !skinSuspended) {
        body.setAttribute(ATTRIBUTE, '');
        // Desktop colours the Windows caption buttons from a probe that reads
        // --dsw-specific-sidebar-fill. Its observer watches body's style and
        // data-ds-dark-theme, not the skin's data-islands-ui, so the caption is
        // otherwise measured before this attribute turns the token white.
        // Writing the custom property nudges that observer to re-measure.
        body.style.setProperty(CAPTION_SYNC_PROPERTY, '1');
      } else {
        body.removeAttribute(ATTRIBUTE);
        body.style.removeProperty(CAPTION_SYNC_PROPERTY);
        // The skin's collapse is its own state; turning the skin off must hand
        // the sidebar back to the host exactly as it was. Publishing through
        // the helper also resets the top bar's aria state.
        setWorkspaceCollapsed(false);
        body.removeAttribute('data-islands-animating');
      }
      syncModelPickerOverride?.();
    }

    function subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }

    function getSnapshot() {
      return enabled;
    }

    function setEnabled(next) {
      enabled = next === true;
      try {
        window.localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
      } catch {
        /* private mode: the choice still applies for this page. */
      }
      if (!enabled) closeWorkspaceIconDialog();
      syncAttribute();
      syncCaretOverlay();
      for (const listener of listeners) listener();
    }

    /**
     * The workspace-icon picker: one occurrence at a time. The workspace row's
     * context-menu action opens it; the overlay entry below renders it.
     */
    let workspaceIconDialog = null;
    const workspaceIconDialogListeners = new Set();
    let workspaceIconDialogSeq = 0;

    function openWorkspaceIconDialog(workspaceId, displayTitle) {
      if (!enabled || skinSuspended) return;
      workspaceIconDialogSeq += 1;
      workspaceIconDialog = { workspaceId, displayTitle, seq: workspaceIconDialogSeq };
      for (const listener of workspaceIconDialogListeners) listener();
    }

    function closeWorkspaceIconDialog() {
      if (workspaceIconDialog === null) return;
      workspaceIconDialog = null;
      for (const listener of workspaceIconDialogListeners) listener();
    }

    function subscribeWorkspaceIconDialog(listener) {
      workspaceIconDialogListeners.add(listener);
      return () => workspaceIconDialogListeners.delete(listener);
    }

    function getWorkspaceIconDialogSnapshot() {
      return workspaceIconDialog;
    }

    function readModelOverride() {
      try {
        return window.localStorage.getItem(MODEL_OVERRIDE_KEY) === '1';
      } catch {
        return false;
      }
    }

    function subscribeModelOverride(listener) {
      modelOverrideListeners.add(listener);
      return () => modelOverrideListeners.delete(listener);
    }

    function getModelOverrideSnapshot() {
      return modelOverride;
    }

    function useModelOverride() {
      return React.useSyncExternalStore(subscribeModelOverride, getModelOverrideSnapshot);
    }

    function setModelOverride(next) {
      modelOverride = next === true;
      try {
        window.localStorage.setItem(MODEL_OVERRIDE_KEY, modelOverride ? '1' : '0');
      } catch {
        /* private mode: the choice still applies for this page. */
      }
      // The controller removes or re-registers the slot occupant; the settings
      // switch itself renders from the same store.
      for (const listener of modelOverrideListeners) listener();
    }

    /**
     * Whether the skin answers ⌘B / Ctrl+B itself. Off hands the chord back to
     * the host's own `sidebar.left.toggle` (on the web that is ⌥⌘B), so a user
     * who wants the native collapse does not have to turn the skin off.
     */
    function readWorkspaceShortcut() {
      try {
        const stored = window.localStorage.getItem(WORKSPACE_SHORTCUT_KEY);
        return stored === null ? true : stored === '1';
      } catch {
        return true;
      }
    }

    function subscribeWorkspaceShortcut(listener) {
      workspaceShortcutListeners.add(listener);
      return () => workspaceShortcutListeners.delete(listener);
    }

    function getWorkspaceShortcutSnapshot() {
      return workspaceShortcut;
    }

    function useWorkspaceShortcut() {
      return React.useSyncExternalStore(subscribeWorkspaceShortcut, getWorkspaceShortcutSnapshot);
    }

    function setWorkspaceShortcut(next) {
      workspaceShortcut = next === true;
      try {
        window.localStorage.setItem(WORKSPACE_SHORTCUT_KEY, workspaceShortcut ? '1' : '0');
      } catch {
        /* private mode: the choice still applies for this page. */
      }
      for (const listener of workspaceShortcutListeners) listener();
    }

    function shortcutKeys(id, fallback = '') {
      try {
        const row = shortcutsService?.catalog?.getSnapshot?.().find((value) => value.id === id);
        const keys = row?.keys;
        if (Array.isArray(keys) && keys.length > 0) {
          const mac =
            document.documentElement.getAttribute('data-platform') === 'darwin' ||
            /Mac/i.test(navigator.platform ?? '');
          return keys.join(mac ? '' : '+');
        }
      } catch {
        /* ignore */
      }
      return fallback;
    }

    function withShortcut(label, id, fallback = '') {
      const keys = shortcutKeys(id, fallback);
      return keys === '' ? label : `${label} (${keys})`;
    }

    function useEnabled() {
      return React.useSyncExternalStore(subscribe, getSnapshot);
    }

    function setCompat(next) {
      compatState = next;
      for (const listener of compatListeners) listener();
    }

    function subscribeCompat(listener) {
      compatListeners.add(listener);
      return () => compatListeners.delete(listener);
    }

    function getCompatSnapshot() {
      return compatState;
    }

    function useCompat() {
      return React.useSyncExternalStore(subscribeCompat, getCompatSnapshot);
    }

    function setYieldState(next) {
      yieldState = next;
      for (const listener of yieldListeners) listener();
    }

    function subscribeYield(listener) {
      yieldListeners.add(listener);
      return () => yieldListeners.delete(listener);
    }

    function getYieldSnapshot() {
      return yieldState;
    }

    function useYield() {
      return React.useSyncExternalStore(subscribeYield, getYieldSnapshot);
    }

    /** The smooth caret keeps its own compatibility state; see src/host/caret.js. */
    function useCaretCompat() {
      return React.useSyncExternalStore(subscribeCaretCompat, getCaretCompatSnapshot);
    }

    function currentCopy() {
      try {
        return String(localeService?.getSnapshot?.().active ?? 'en').toLowerCase().startsWith('zh')
          ? COPY.zh
          : COPY.en;
      } catch {
        return COPY.en;
      }
    }

    function isForced() {
      try {
        return window.sessionStorage.getItem(FORCE_KEY) === '1';
      } catch {
        return false;
      }
    }

    /**
     * The DSH release this page booted with. The client module system publishes
     * it in `window.__DSH_BOOT__.release` (shared with the CLI version), so a
     * plugin can pick the stylesheet written for the running shell without a
     * Host round trip.
     */
    function readDshVersion() {
      try {
        const release = window.__DSH_BOOT__?.release;
        return typeof release?.version === 'string' && release.version !== '' ? release.version : null;
      } catch {
        return null;
      }
    }

    /**
     * Structure the mounted shell actually uses, read from the parts the walker
     * wrote. This is display information only: the stylesheet never branches on
     * a release number.
     */
    function detectStructure() {
      if (document.querySelector(partSelector('sidebar-scroll-region')) !== null) return 'scroll';
      if (document.querySelector(partSelector('region-area')) !== null) return 'flat';
      return 'unknown';
    }

    /** Which host contracts or core parts of the running build are gone. */
    function missingAnchors() {
      const missing = [];
      for (const selector of CORE_CONTRACTS) {
        if (document.querySelector(selector) === null) missing.push(selector);
      }
      for (const part of CORE_PARTS) {
        if (document.querySelector(partSelector(part)) === null) missing.push(partSelector(part));
      }
      return missing;
    }

    function readAccent() {
      try {
        const stored = window.localStorage.getItem(ACCENT_KEY);
        return stored !== null && /^#[0-9a-f]{6}$/iu.test(stored) ? stored : null;
      } catch {
        return null;
      }
    }

    function applyAccent(color) {
      const body = document.body;
      if (body === null) return;
      if (color === null) {
        body.removeAttribute('data-islands-accent');
        body.style.removeProperty('--isl-accent');
      } else {
        body.setAttribute('data-islands-accent', '');
        body.style.setProperty('--isl-accent', color);
      }
    }

    function storeAccent(color) {
      try {
        if (color === null) window.localStorage.removeItem(ACCENT_KEY);
        else window.localStorage.setItem(ACCENT_KEY, color);
      } catch {
        /* private mode: keep the session choice. */
      }
    }

    function useLocale() {
      return React.useSyncExternalStore(
        (listener) => (localeService === undefined ? () => {} : localeService.subscribe(listener)),
        () => (localeService === undefined ? 'en' : localeService.getSnapshot().active),
      );
    }

    /**
     * The window-side sidebar toggle. The product set already carries the
     * divider-on-the-left panel glyph, so the skin renders it instead of
     * drawing its own.
     */
    function PanelGlyph() {
      return h(IconPanelLeftOutlineRegular, { size: 16 });
    }

    /**
     * The right sidebar toggle. The set has no mirror panel glyph, so the same
     * symbol is flipped with `scaleX(-1)` exactly as the host's own right rail
     * does (`.isl-rightToggle svg` in `src/30-conversation.css`).
     */
    function RightPanelGlyph() {
      return h(IconPanelLeftOutlineRegular, { size: 16 });
    }

    /** Model glyph for the composer chip; the host's own selector uses data-outline. */
    function ModelGlyph() {
      return h(IconDataOutlineRegular, { size: 14 });
    }

    function CheckGlyph({ size = 14 }) {
      return h(IconCheckOutlineRegular, { size });
    }

    function ChevronGlyph() {
      return h(IconChevronDownOutlineRegular, { size: 12 });
    }

    /** Restore-default control; the set's refresh arrow carries that meaning. */
    function ResetGlyph() {
      return h(IconRefreshOutlineRegular, { size: 14 });
    }

    function DownloadGlyph({ size = 16 }) {
      return h(IconDownloadOutlineRegular, { size });
    }

    /** Restart-to-apply control; the set's refresh arrow carries that meaning. */
    function RestartGlyph({ size = 16 }) {
      return h(IconRefreshOutlineRegular, { size });
    }

    /** Clamped download percentage, or null when the host reported none. */
    function updatePercent(state) {
      const raw = Number(state?.percent);
      if (!Number.isFinite(raw)) return null;
      return Math.max(0, Math.min(100, Math.round(raw)));
    }

    /**
     * Progress ring drawn inside the disc edge. `downloading` is determinate:
     * the circle carries `pathLength="100"`, so the dash is a percentage and
     * the CSS transition smooths the steps. The other busy phases have no
     * numbers to show, so the same ring sweeps instead — steady while files
     * are verified, faster and breathing while the app prepares to restart.
     */
    function UpdateRing({ phase, percent }) {
      const indeterminate = percent === null || phase !== 'downloading';
      const motion = phase === 'installing' ? 'is-install' : 'is-verify';
      return h(
        'svg',
        {
          className: `isl-updateRing${indeterminate ? ` ${motion}` : ''}`,
          viewBox: '0 0 30 30',
          'aria-hidden': true,
          focusable: 'false',
        },
        h('circle', { className: 'isl-updateRingTrack', cx: 15, cy: 15, r: 12, pathLength: 100 }),
        h('circle', {
          className: 'isl-updateRingBar',
          cx: 15,
          cy: 15,
          r: 12,
          pathLength: 100,
          strokeDasharray: indeterminate ? undefined : `${percent} ${100 - percent}`,
        }),
      );
    }

    /**
     * Glyph for the rail update button. A download in flight has none: the ring
     * is the whole state, and the centre stays clear so the arc reads as
     * progress instead of decoration.
     */
    function UpdateGlyph({ phase, size = 16 }) {
      if (phase === 'downloading') return null;
      if (phase === 'available' || phase === 'error') return h(DownloadGlyph, { size });
      if (phase === 'verifying') return h(CheckGlyph, { size });
      return h(RestartGlyph, { size });
    }

    function readRailPins() {
      try {
        const raw = window.localStorage.getItem(RAIL_PIN_KEY);
        const parsed = raw === null ? [] : JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
      } catch {
        return [];
      }
    }

    function uniqueRailIds(values) {
      const seen = new Set();
      const result = [];
      for (const value of values) {
        if (typeof value !== 'string' || value === '' || seen.has(value)) continue;
        seen.add(value);
        result.push(value);
      }
      return result;
    }

    /**
     * The rail shows every panel entry by default and remembers the user's
     * order and the entries they hid. Configurations written by 1.0.x only
     * stored pins, so they are read once and migrated into an order prefix.
     */
    function readRailConfig() {
      try {
        const raw = window.localStorage.getItem(RAIL_CONFIG_KEY);
        if (raw !== null) {
          const parsed = JSON.parse(raw);
          return {
            order: uniqueRailIds(Array.isArray(parsed?.order) ? parsed.order : []),
            hidden: uniqueRailIds(Array.isArray(parsed?.hidden) ? parsed.hidden : []),
          };
        }
      } catch {
        /* fall through to the legacy pin list */
      }
      return { order: uniqueRailIds(['schedules', 'plugins', ...readRailPins()]), hidden: [] };
    }

    function writeRailConfig(config) {
      try {
        window.localStorage.setItem(RAIL_CONFIG_KEY, JSON.stringify(config));
        // The legacy key only seeds the first migration; drop it once the new
        // configuration exists so clearing that key really resets the rail.
        window.localStorage.removeItem(RAIL_PIN_KEY);
      } catch {
        /* private mode: keep the arrangement for this session only. */
      }
    }

    function HouseGlyph() {
      return h('svg', { width: 18, height: 18, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M3 8.6 10 3l7 5.6V16a1 1 0 0 1-1 1h-4v-4.5H8V17H4a1 1 0 0 1-1-1V8.6Z', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round' }));
    }

    function ClockGlyph() {
      return h(IconClockOutlineRegular, { size: 18 });
    }

    /**
     * The Plugins panel's own icon: DSH's sidebar paints the same pinwheel for
     * its `plugins` entry, so a fallback tile reads as the same destination.
     */
    function PluginsGlyph() {
      return h(IconPluginPinwheelOutlineRegular, { size: 18 });
    }

    function PlugGlyph() {
      return h(IconCordisPluginOutlineRegular, { size: 17 });
    }

    function PlusGlyph() {
      return h(IconPlusOutlineRegular, { size: 18 });
    }

    function GearGlyph() {
      return h(IconSettingsOutlineRegular, { size: 18 });
    }

    /**
     * Best effort selection of one settings section once the dialog is up. The
     * settings navigation has no service of its own, so the row is matched by
     * its label inside the dialog and simply skipped when it is not there.
     */
    function revealSettingsSection(label) {
      if (typeof label !== 'string' || label === '') return;
      let attempts = 0;
      const tick = () => {
        attempts += 1;
        const scope = document.querySelector(HOST.SETTINGS_DIALOG) ?? document;
        const cells = [
          ...scope.querySelectorAll(`button, a, [role="tab"], [role="option"], ${partSelector('settings-nav-cell')}`),
        ];
        const target = cells.find((cell) => (cell.textContent ?? '').trim() === label);
        if (target instanceof HTMLElement) {
          target.click();
          return;
        }
        if (attempts < 12) window.setTimeout(tick, 120);
      };
      window.setTimeout(tick, 140);
    }

    /** The Settings row inside the account menu, if that menu is open. */
    function accountSettingsItem() {
      return [
        ...document.querySelectorAll('[role="menu"] [role="menuitem"], [role="menu"] [role="menuitemradio"], [role="menu"] button, [role="menu"] a'),
      ].find((element) => /设置|Settings|偏好|Preferences/i.test(element.textContent ?? '')) ?? null;
    }

    function openSettings(options) {
      const section = options?.section;
      // The dialog may already be open (the compatibility banner lives inside
      // it); clicking the toggle again would close it.
      if (document.querySelector(HOST.SETTINGS_DIALOG) !== null) {
        revealSettingsSection(section);
        return;
      }
      // Some builds expose a direct settings trigger in the sidebar foot; the
      // account menu path remains for builds that fold Settings into a menu.
      const direct = document.querySelector(HOST.SETTINGS_TRIGGER);
      if (direct instanceof HTMLElement) {
        direct.click();
        revealSettingsSection(section);
        return;
      }
      const trigger = document.querySelector(`${partSelector('foot-area')} button[aria-haspopup="menu"]`);
      if (trigger instanceof HTMLElement) {
        // Click the account menu's Settings row as soon as it exists. Waiting a
        // fixed delay lets the account menu paint and reads as an extra step.
        // A mutation observer fires before the next paint, so the menu never
        // becomes the visible intermediate state.
        let observer = null;
        let timer = null;
        const stop = () => {
          observer?.disconnect();
          observer = null;
          if (timer !== null) window.clearTimeout(timer);
          timer = null;
        };
        const clickSettings = () => {
          if (document.querySelector(HOST.SETTINGS_DIALOG) !== null) {
            stop();
            return true;
          }
          const item = accountSettingsItem();
          if (!(item instanceof HTMLElement)) return false;
          stop();
          item.click();
          return true;
        };
        if (trigger.getAttribute('aria-expanded') !== 'true') trigger.click();
        if (!clickSettings()) {
          observer = new MutationObserver(() => {
            clickSettings();
          });
          observer.observe(document.body, { childList: true, subtree: true });
          timer = window.setTimeout(stop, 800);
        }
        revealSettingsSection(section);
        return;
      }
      try {
        const row = (shortcutsService?.catalog?.getSnapshot?.() ?? []).find(
          (value) => value.id === 'settings.open' && value.binding !== null && value.binding !== undefined,
        );
        if (row?.binding !== undefined) {
          const modifiers = new Set(row.binding.modifiers ?? []);
          window.dispatchEvent(
            new KeyboardEvent('keydown', {
              code: row.binding.code,
              key: ',',
              metaKey: modifiers.has('meta'),
              ctrlKey: modifiers.has('control'),
              altKey: modifiers.has('alt'),
              shiftKey: modifiers.has('shift'),
              bubbles: true,
              cancelable: true,
            }),
          );
        }
      } catch {
        /* ignore */
      }
      revealSettingsSection(section);
    }

    /**
     * Locate-in-list affordance on a pinned session row. The product set has no
     * crosshair glyph, so this one stays local artwork.
     */
    function LocateGlyph() {
      return h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
        h('circle', { cx: 8, cy: 8, r: 4, stroke: 'currentColor', strokeWidth: 1.3 }),
        h('path', { d: 'M8 1.5v2.2M8 12.3v2.2M1.5 8h2.2M12.3 8h2.2', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round' }));
    }

    function defaultPinIcon() {
      try {
        const entries = slotsService?.entriesOfSlot?.('contextMenu.icon') ?? [];
        const entry =
          entries.find((value) => value.options?.key === 'workspace.unpin') ??
          entries.find((value) => value.options?.key === 'workspace.pin');
        if (entry?.component !== undefined) return h(entry.component, { size: 14 });
      } catch {
        /* fall back to the local glyph */
      }
      return h(PinGlyph);
    }

    /** A second click while the list is still opening must not race the first. */
    let locating = false;

    /**
     * Escape a value for a quoted attribute selector. Row keys are ids, but a
     * session id never gets concatenated into a selector without this.
     */
    function rowKeyValue(value) {
      return String(value).replaceAll('\\', '\\\\').replaceAll('"', '\\"');
    }

    /** One paint, with a timer fallback for a background window. */
    function nextFrame() {
      return new Promise((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        requestAnimationFrame(done);
        window.setTimeout(done, 120);
      });
    }

    /**
     * Reveal a pinned session in the workspace list.
     *
     * The Workspace row is the host's `treeitem` and toggles on a plain click,
     * but its descendants also carry `aria-expanded`: the "..." context-menu
     * trigger and the overflow button. Expanding through a descendant lookup
     * therefore clicked the menu trigger, opened the Workspace menu at the
     * viewport origin (the row actions are hidden until hover, so the trigger
     * has no rect) and left the group collapsed. Match the session by its row
     * key instead of by title, and toggle the row itself.
     */
    async function revealPinnedSession(sessionId, workspaceId) {
      if (locating) return;
      locating = true;
      try {
        const sessionSelector = `[data-row-key="session:${rowKeyValue(sessionId)}"]`;
        const findSession = () => document.querySelector(sessionSelector);
        const projectRows = () => [...document.querySelectorAll(HOST.WORKSPACE_ROW)];
        const expanded = (row) => row.getAttribute('aria-expanded') === 'true';
        const rowKey = (row) => row.getAttribute('data-row-key');
        const findWorkspace = (id) =>
          document.querySelector(`[data-row-key="workspace:${rowKeyValue(id)}"]`);
        // HoverCard wraps both Workspace and session anchors in a span, so a
        // row's parent is not its group section. A section is the child of the
        // tree itself or of an enclosing role=group.
        const sectionOf = (row) => {
          let node = row.parentElement;
          while (node !== null) {
            const parent = node.parentElement;
            if (parent === null) return null;
            const role = parent.getAttribute('role');
            if (role === 'group' || role === 'tree') return node;
            node = parent;
          }
          return null;
        };

        let row = findSession();
        const reopened = new Set();

        // Expand collapsed Workspaces until the target mounts. A single pass
        // is not enough: opening a nested Workspace mounts its children
        // collapsed, and those children need their own click.
        for (let pass = 0; row === null && pass < 16; pass += 1) {
          const collapsed = projectRows().filter((project) => !expanded(project));
          if (collapsed.length === 0) break;
          for (const project of collapsed) {
            if (!project.isConnected || expanded(project)) continue;
            project.click();
            reopened.add(rowKey(project));
          }
          await nextFrame();
          row = findSession();
        }

        // The host only paints a small window of sessions per group. The
        // target is normally pinned to the front, but when it sits behind the
        // overflow button, raise that group's watermark until the row exists.
        for (let step = 0; row === null && step < 10; step += 1) {
          const owner = workspaceId === undefined ? null : findWorkspace(workspaceId);
          const section = owner === null ? null : sectionOf(owner);
          const overflow =
            section?.querySelector(':scope > [data-row-key^="overflow:"]') ??
            (workspaceId === undefined
              ? document.querySelector('[data-row-key="overflow:"]')
              : null);
          if (!(overflow instanceof HTMLElement)) break;
          overflow.click();
          await nextFrame();
          row = findSession();
        }

        // The owning Workspace is the project row in the same group section;
        // nested ancestors are the project rows above each enclosing
        // role=group. Keep them open after undoing the temporary expansion.
        const keep = new Set();
        if (row !== null) {
          let section = sectionOf(row);
          let owner = section?.querySelector(HOST.WORKSPACE_ROW) ?? null;
          while (section !== null && owner !== null) {
            keep.add(rowKey(owner));
            const group = section.parentElement;
            if (!(group instanceof HTMLElement) || group.getAttribute('role') !== 'group') break;
            section = group.parentElement;
            owner = section instanceof HTMLElement ? section.querySelector(HOST.WORKSPACE_ROW) : null;
          }
        }

        // Restore the groups this run opened only to make the target
        // reachable. Walk deepest first so a child's expansion state is
        // reverted before its parent unmounts it.
        for (const key of [...reopened].reverse()) {
          if (keep.has(key)) continue;
          const project = projectRows().find((candidate) => rowKey(candidate) === key);
          if (project !== undefined && project.isConnected && expanded(project)) project.click();
        }

        if (row === null) return;
        await nextFrame();

        const target = findSession();
        if (!(target instanceof HTMLElement)) return;
        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        target.classList.add('isl-located');
        window.setTimeout(() => target.classList.remove('isl-located'), 1400);
      } catch {
        /* The sidebar belongs to the host; a failed locate leaves it as it is. */
      } finally {
        locating = false;
      }
    }

    /**
     * The pinned row's unpin affordance. The host already paints the same glyph
     * for its own `workspace.unpin` menu entry, and `defaultPinIcon` prefers
     * that registration; this is the fallback when the menu table is empty.
     */
    function PinGlyph() {
      return h(IconPinFillRegular, { size: 14 });
    }

    /** Hover label delay; moving between tiles swaps the label without it. */
    const RAIL_TIP_DELAY_MS = 340;

    /**
     * One hover label for the rail chain (panel tiles and the settings gear).
     * The rail clips horizontally, so the pill is portalled to <body> and
     * parked at fixed coordinates beside the tile that owns it: it must not be
     * a child of the focused button or a sibling inside the scrolling rail.
     */
    function useRailTip() {
      const [tip, setTip] = React.useState(null);
      const timerRef = React.useRef(0);
      const shownRef = React.useRef(false);
      shownRef.current = tip !== null;

      const hide = React.useCallback(() => {
        window.clearTimeout(timerRef.current);
        timerRef.current = 0;
        setTip(null);
      }, []);

      const anchorRef = React.useRef(null);

      // Re-measures the tile that owns the label. Identity is preserved when
      // nothing moved so a scroll elsewhere in the app costs no re-render.
      const place = React.useCallback((node, label) => {
        const rect = node.getBoundingClientRect();
        setTip((prev) => {
          const left = Math.round(rect.right) + 8;
          const top = Math.round(rect.top + rect.height / 2);
          if (prev !== null && prev.left === left && prev.top === top && prev.label === label) return prev;
          return { label, left, top };
        });
      }, []);

      const show = React.useCallback((node, label, immediate = false) => {
        if (!(node instanceof Element) || typeof label !== 'string' || label === '') return;
        window.clearTimeout(timerRef.current);
        anchorRef.current = { node, label };
        // A second tile while the label is already open swaps it in place;
        // only the first hover waits, so the rail never flickers on the way
        // down the column.
        if (immediate || shownRef.current) place(node, label);
        else timerRef.current = window.setTimeout(() => place(node, label), RAIL_TIP_DELAY_MS);
      }, [place]);

      React.useEffect(() => () => window.clearTimeout(timerRef.current), []);

      // Keep the parked label glued to its tile: the rail scrolls, the window
      // resizes, and the transcript streaming above must not evict it either —
      // only a tile that left the document takes the label with it.
      React.useEffect(() => {
        if (tip === null) return undefined;
        const sync = () => {
          const anchor = anchorRef.current;
          if (anchor === null || !anchor.node.isConnected) {
            hide();
            return;
          }
          place(anchor.node, anchor.label);
        };
        window.addEventListener('scroll', sync, true);
        window.addEventListener('resize', sync);
        return () => {
          window.removeEventListener('scroll', sync, true);
          window.removeEventListener('resize', sync);
        };
      }, [tip, hide, place]);

      const node = tip === null
        ? null
        : ReactDOM.createPortal(
            h(
              'div',
              {
                className: 'isl-railTip',
                'aria-hidden': true,
                style: { left: `${tip.left}px`, top: `${tip.top}px` },
              },
              tip.label,
            ),
            document.body,
          );
      return { show, hide, node };
    }

    /**
     * Left rail: the workspace home plus every panel launcher registered in
     * `sidebar.panellist`. Entries are shown directly, reordered by dragging,
     * and shown or hidden from the right-click management menu.
     */
    function IslandsRail({ usePanelInfo }) {
      const active = usePanelInfo((info) => info.activePanelId ?? null);
      const [config, setConfig] = React.useState(readRailConfig);
      const [menu, setMenu] = React.useState(null);
      const [dragId, setDragId] = React.useState(null);
      const [ripples, setRipples] = React.useState([]);
      const rippleSeq = React.useRef(0);
      const [, refreshEntries] = React.useState(0);
      const railRef = React.useRef(null);
      const menuRef = React.useRef(null);
      const itemRefs = React.useRef(new Map());
      const configRef = React.useRef(config);
      const dragRef = React.useRef(null);
      const suppressClickRef = React.useRef(false);
      const tip = useRailTip();
      const lang = useLocale() ?? 'en';
      const copy = String(lang).toLowerCase().startsWith('zh') ? COPY.zh : COPY.en;
      configRef.current = config;

      const allEntries = (() => {
        try {
          const seen = new Set();
          return (slotsService?.entriesOfSlot('sidebar.panellist') ?? []).flatMap((entry) => {
            const id = entry.options.id;
            if (typeof id !== 'string' || id === '' || seen.has(id)) return [];
            seen.add(id);
            return [{
              id,
              order: entry.options.order ?? 0,
              label: typeof entry.options.label === 'function' ? entry.options.label() : entry.options.label,
              registrant: entry.registrant,
              component: entry.component,
            }];
          });
        } catch {
          return [];
        }
      })();

      const byId = new Map(allEntries.map((entry) => [entry.id, entry]));
      const storedIndex = new Map(config.order.map((id, index) => [id, index]));
      // The two shipped panels lead on a fresh install; every other launcher
      // follows registration order until the user drags it somewhere else.
      const defaultIds = [
        ...['schedules', 'plugins'].filter((id) => byId.has(id)),
        ...allEntries.map((entry) => entry.id).filter((id) => id !== 'schedules' && id !== 'plugins'),
      ];
      const defaultIndex = new Map(defaultIds.map((id, index) => [id, index]));
      const orderedEntries = [...allEntries].sort((left, right) => {
        const leftIndex = storedIndex.get(left.id);
        const rightIndex = storedIndex.get(right.id);
        if (leftIndex !== undefined || rightIndex !== undefined) {
          if (leftIndex === undefined) return 1;
          if (rightIndex === undefined) return -1;
          if (leftIndex !== rightIndex) return leftIndex - rightIndex;
        }
        return (defaultIndex.get(left.id) ?? 0) - (defaultIndex.get(right.id) ?? 0);
      });
      const visible = orderedEntries.filter((entry) => !config.hidden.includes(entry.id));

      // A plugin can register a panel after the shell is already mounted.
      React.useEffect(() => {
        try {
          const unsubscribe = slotsService?.subscribe?.('sidebar.panellist', () => refreshEntries((value) => value + 1));
          return typeof unsubscribe === 'function' ? unsubscribe : undefined;
        } catch {
          return undefined;
        }
      }, []);

      React.useEffect(() => {
        if (menu === null) return;
        const onDown = (event) => {
          if (railRef.current?.contains(event.target) === true) return;
          if (menuRef.current?.contains(event.target) === true) return;
          setMenu(null);
        };
        const onKey = (event) => {
          if (event.key === 'Escape') setMenu(null);
        };
        document.addEventListener('mousedown', onDown, true);
        document.addEventListener('keydown', onKey, true);
        return () => {
          document.removeEventListener('mousedown', onDown, true);
          document.removeEventListener('keydown', onKey, true);
        };
      }, [menu]);

      React.useEffect(
        () => () => {
          dragRef.current?.detach?.();
          dragRef.current = null;
        },
        [],
      );

      const iconFor = (id, size) => {
        const entry = byId.get(id);
        if (entry?.component !== undefined) {
          // The registration contract hands a plugin's `inject` face to its
          // component; the shell renders it through the slot renderer, so this
          // rail resolves the same face itself. A factory that refuses the
          // owner props still renders without them, exactly as before.
          let injected;
          try {
            injected = typeof entry.options?.inject === 'function'
              ? entry.options.inject({ size, active: active === id })
              : undefined;
          } catch {
            injected = undefined;
          }
          try {
            return h(entry.component, { size, active: active === id, ...(injected ?? {}) });
          } catch {
            /* fall back to the generic glyph */
          }
        }
        if (id === 'schedules') return h(ClockGlyph);
        if (id === 'plugins') return h(PluginsGlyph);
        return h(PlugGlyph);
      };

      // A registration only knows the fiber that made it. The bundled client
      // registers under its internal name (`WC`, older bundles `wc`), and
      // third-party plugins that register from that same fiber land there too —
      // so the code identifies neither the owner nor "built in". Show an owner
      // only when the registration names a real plugin, and show nothing when
      // the owner cannot be confirmed (a built-in panel included).
      const ownerFor = (registrant) => {
        if (typeof registrant !== 'string') return undefined;
        const code = registrant.trim();
        if (code === '') return undefined;
        return code.toLowerCase() === 'wc' ? undefined : code;
      };

      const labelFor = (id) => {
        const entry = byId.get(id);
        const label = entry?.label ?? id;
        const owner = ownerFor(entry?.registrant);
        return owner === undefined ? label : `${label} · ${owner}`;
      };

      const openMenuAt = (x, y, contextId) => {
        tip.hide();
        const width = 248;
        const height = Math.min(window.innerHeight - 16, 76 + orderedEntries.length * 36);
        const left = Math.max(8, Math.min(x, window.innerWidth - width - 8));
        const top = y + height + 8 <= window.innerHeight ? y : Math.max(8, y - height);
        setMenu({ left, top, contextId });
      };

      const toggleHidden = (id) => {
        const current = configRef.current;
        const hidden = current.hidden.includes(id)
          ? current.hidden.filter((value) => value !== id)
          : [...current.hidden, id];
        const next = { order: current.order, hidden };
        configRef.current = next;
        setConfig(next);
        writeRailConfig(next);
      };

      const addRipple = (event) => {
        const button = event.currentTarget;
        if (button === null) return;
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 2.4;
        // Keyboard activation (Enter/Space) reports detail 0 and no pointer
        // position; centre the ripple on the tile instead.
        const centered = event.detail === 0 || (event.clientX === 0 && event.clientY === 0);
        const x = centered ? rect.width / 2 : event.clientX - rect.left;
        const y = centered ? rect.height / 2 : event.clientY - rect.top;
        const key = `ripple-${rippleSeq.current++}`;
        setRipples((values) => [...values, { key, x, y, size }]);
      };

      const removeRipple = (key) => {
        setRipples((values) => values.filter((value) => value.key !== key));
      };

      const select = (id) => {
        setMenu(null);
        // The home button is the workspace drawer's opener in the narrow
        // layout; on desktop it returns to the conversation as before.
        if (id === null) {
          const frame = document.querySelector(FRAME);
          if (frame !== null && frame.hasAttribute('data-sidebar-drawer')) {
            layoutService?.toggleSidebar();
            return;
          }
        }
        // The rail is the navigation while the workspace is hidden: selecting
        // a destination opens the workspace on it, matching the host's rail.
        if (document.body.hasAttribute(WORKSPACE_ATTR)) toggleWorkspace();
        layoutService?.selectPanel(id);
        // Panels that take over the center column without owning a `main` key
        // (task board, SSH, image studio …) cannot be closed by selecting the
        // conversation alone: they hear it through the activation event the
        // same surfaces already announce themselves with.
        if (id === null) {
          document.dispatchEvent(new CustomEvent('dsh-panel-activate', { detail: null }));
        }
      };

      const autoScroll = (clientY) => {
        const rail = railRef.current;
        if (rail === null) return;
        const rect = rail.getBoundingClientRect();
        if (clientY < rect.top + 32) rail.scrollTop -= 12;
        else if (clientY > rect.bottom - 32) rail.scrollTop += 12;
      };

      const beforeIdAt = (clientY, id) => {
        for (const entry of visible) {
          if (entry.id === id) continue;
          const node = itemRefs.current.get(entry.id);
          if (node === undefined) continue;
          const rect = node.getBoundingClientRect();
          if (clientY < rect.top + rect.height / 2) return entry.id;
        }
        return null;
      };

      const moveEntryBefore = (id, beforeId) => {
        const current = configRef.current;
        const baseOrder = orderedEntries.map((entry) => entry.id);
        const currentOrder = uniqueRailIds([...current.order, ...baseOrder]);
        const without = currentOrder.filter((value) => value !== id);
        let index = beforeId === null ? without.length : without.indexOf(beforeId);
        if (index === -1) index = without.length;
        without.splice(index, 0, id);
        if (without.length === currentOrder.length && without.every((value, at) => value === currentOrder[at])) return;
        const next = { order: without, hidden: current.hidden };
        configRef.current = next;
        setConfig(next);
      };

      const beginDrag = (event, id) => {
        if (event.button !== 0 || dragRef.current !== null) return;
        tip.hide();
        const pointerId = event.pointerId;
        const startX = event.clientX;
        const startY = event.clientY;
        const source = event.currentTarget;
        const origin = source.getBoundingClientRect();
        const state = {
          id,
          active: false,
          detach: null,
          ghost: null,
          offsetX: startX - origin.left,
          offsetY: startY - origin.top,
        };
        const positionGhost = (x, y) => {
          if (state.ghost === null) return;
          state.ghost.style.transform = `translate3d(${x - state.offsetX}px, ${y - state.offsetY}px, 0)`;
        };
        const detach = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp, true);
          window.removeEventListener('pointercancel', onUp, true);
          if (state.ghost !== null) {
            state.ghost.remove();
            state.ghost = null;
          }
        };
        const onMove = (moveEvent) => {
          if (moveEvent.pointerId !== pointerId) return;
          if (!state.active) {
            if (Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) < 4) return;
            state.active = true;
            suppressClickRef.current = true;
            setDragId(id);
            setMenu(null);
            // Clone the rendered icon so the ghost keeps the exact glyph and
            // size of the row, then park it under the pointer at the grab
            // offset. It must never intercept pointer events.
            const ghost = source.cloneNode(true);
            ghost.className = 'isl-railGhost';
            ghost.removeAttribute('data-rail-id');
            ghost.removeAttribute('data-draggable');
            ghost.removeAttribute('title');
            ghost.removeAttribute('aria-label');
            ghost.removeAttribute('aria-pressed');
            ghost.setAttribute('aria-hidden', 'true');
            ghost.tabIndex = -1;
            state.ghost = ghost;
            positionGhost(moveEvent.clientX, moveEvent.clientY);
            document.body.appendChild(ghost);
          }
          moveEvent.preventDefault();
          positionGhost(moveEvent.clientX, moveEvent.clientY);
          autoScroll(moveEvent.clientY);
          moveEntryBefore(id, beforeIdAt(moveEvent.clientY, id));
        };
        const onUp = (upEvent) => {
          if (upEvent.pointerId !== pointerId) return;
          detach();
          dragRef.current = null;
          if (!state.active) return;
          upEvent.preventDefault();
          setDragId(null);
          writeRailConfig(configRef.current);
          // The click that follows a drag must not select the icon; clear the
          // guard after the browser has dispatched it.
          window.setTimeout(() => {
            suppressClickRef.current = false;
          }, 0);
        };
        state.detach = detach;
        dragRef.current = state;
        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onUp, true);
        window.addEventListener('pointercancel', onUp, true);
      };

      const button = (id, label, glyph, extraClass, draggable = false) => {
        // The house is a navigation trigger (conversation / workspace drawer),
        // not a destination in the panel model. It therefore never carries the
        // persistent selected fill; hover and focus still show that it is live.
        const selected = id !== null && active === id;
        // `dragId` is null while idle, so the house (id null) must not match it.
        const dragging = id !== null && dragId === id;
        // The pill names the destination only; the owner suffix stays in the
        // aria-label and the right-click menu.
        const tipLabel = id === null ? copy.workspace : byId.get(id)?.label ?? id;
        return h(
          'button',
          {
            type: 'button',
            key: id ?? 'workspace',
            ref: draggable
              ? (node) => {
                  if (node === null) itemRefs.current.delete(id);
                  else itemRefs.current.set(id, node);
                }
              : undefined,
            className:
              'isl-railBtn' +
              (selected ? ' is-active' : '') +
              (dragging ? ' is-dragging' : '') +
              (extraClass ? ` ${extraClass}` : ''),
            'aria-label': label,
            'aria-pressed': id === null ? undefined : selected,
            'data-rail-id': id ?? 'workspace',
            'data-draggable': draggable ? '' : undefined,
            onClick: (event) => {
              if (suppressClickRef.current) {
                suppressClickRef.current = false;
                return;
              }
              if (id === null) addRipple(event);
              tip.hide();
              select(id);
            },
            onPointerEnter: (event) => {
              if (event.pointerType === 'touch' || dragRef.current !== null) return;
              tip.show(event.currentTarget, tipLabel);
            },
            onPointerLeave: tip.hide,
            onPointerCancel: tip.hide,
            // Keyboard focus gets the label at once; a mouse click focuses the
            // tile without `:focus-visible`, so it does not pop the pill back.
            onFocus: (event) => {
              if (event.currentTarget.matches(':focus-visible')) {
                tip.show(event.currentTarget, tipLabel, true);
              }
            },
            onBlur: tip.hide,
            onPointerDown: draggable ? (event) => beginDrag(event, id) : undefined,
          },
          glyph,
          id === null
            ? ripples.map((ripple) =>
                h('span', {
                  key: ripple.key,
                  className: 'isl-railRipple',
                  'aria-hidden': true,
                  style: {
                    left: `${ripple.x}px`,
                    top: `${ripple.y}px`,
                    width: `${ripple.size}px`,
                    height: `${ripple.size}px`,
                  },
                  onAnimationEnd: () => removeRipple(ripple.key),
                }),
              )
            : null,
        );
      };

      const menuNode = menu !== null
        ? ReactDOM.createPortal(
            h(
              'div',
              {
                ref: menuRef,
                className: 'isl-railMenu',
                role: 'menu',
                style: { left: menu.left, top: menu.top },
                onContextMenu: (event) => event.preventDefault(),
              },
              h('div', { className: 'isl-railMenuTitle' }, copy.railTitle),
              orderedEntries.length === 0
                ? h('div', { className: 'isl-railMenuEmpty' }, copy.noExtras)
                : orderedEntries.map((entry) => {
                    const shown = !config.hidden.includes(entry.id);
                    const owner = ownerFor(entry.registrant);
                    return h(
                      'button',
                      {
                        type: 'button',
                        key: entry.id,
                        className:
                          'isl-railMenuRow' +
                          (menu.contextId === entry.id ? ' is-current' : '') +
                          (shown ? '' : ' is-hidden'),
                        role: 'menuitemcheckbox',
                        'aria-checked': shown,
                        title: shown ? copy.railHide : copy.railShow,
                        onClick: () => toggleHidden(entry.id),
                      },
                      h('span', { className: 'isl-railMenuIcon' }, iconFor(entry.id, 16)),
                      h(
                        'span',
                        { className: 'isl-railMenuText' },
                        h('span', { className: 'isl-railMenuLabel' }, entry.label ?? entry.id),
                        owner === undefined
                          ? null
                          : h('span', { className: 'isl-railMenuSub' }, owner),
                      ),
                      h(
                        'span',
                        { className: 'isl-railMenuCheck' + (shown ? ' is-on' : ''), 'aria-hidden': true },
                        shown ? h(CheckGlyph) : null,
                      ),
                    );
                  }),
              h('div', { className: 'isl-railMenuHint' }, copy.railHint),
            ),
            document.body,
          )
        : null;

      return h(
        'nav',
        {
          ref: railRef,
          className: 'isl-rail' + (dragId === null ? '' : ' is-dragging'),
          'data-islands-rail': '',
          'aria-label': copy.workspace,
          // Safety net: a tile removed mid-hover never fires `pointerleave`.
          onPointerLeave: tip.hide,
          onContextMenu: (event) => {
            event.preventDefault();
            const target = event.target instanceof Element ? event.target.closest('[data-rail-id]') : null;
            const id = target?.getAttribute('data-rail-id') ?? null;
            const anchor = target?.getBoundingClientRect() ?? railRef.current?.getBoundingClientRect();
            // Shift+F10 and the context-menu key dispatch a contextmenu event
            // without a pointer position; anchor that menu on the focused row.
            const point = event.clientX === 0 && event.clientY === 0
              ? { x: (anchor?.right ?? 48) + 8, y: anchor?.top ?? 8 }
              : { x: event.clientX, y: event.clientY };
            openMenuAt(point.x, point.y, id === 'workspace' ? null : id);
          },
        },
        button(null, copy.workspace, h(HouseGlyph)),
        h('div', { className: 'isl-railDivider', 'aria-hidden': true }),
        visible.map((entry) => button(entry.id, labelFor(entry.id), iconFor(entry.id, 18), null, true)),
        visible.length === 0
          ? h(
              'button',
              {
                type: 'button',
                className: 'isl-railBtn isl-railAdd',
                'aria-label': copy.railTitle,
                'aria-haspopup': 'menu',
                'aria-expanded': menu !== null,
                onClick: (event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  openMenuAt(rect.right + 8, rect.top, null);
                },
                onPointerEnter: (event) => {
                  if (event.pointerType === 'touch') return;
                  tip.show(event.currentTarget, copy.railTitle);
                },
                onPointerLeave: tip.hide,
                onPointerCancel: tip.hide,
                onFocus: (event) => {
                  if (event.currentTarget.matches(':focus-visible')) {
                    tip.show(event.currentTarget, copy.railTitle, true);
                  }
                },
                onBlur: tip.hide,
              },
              h(PlusGlyph),
            )
          : null,
        menuNode,
        tip.node,
      );
    }

    function IslandsRailSettings() {
      const lang = useLocale() ?? 'en';
      const copy = String(lang).toLowerCase().startsWith('zh') ? COPY.zh : COPY.en;
      const tip = useRailTip();
      const label = withShortcut(copy.settings, 'settings.open');
      // The host's modal restores focus to its own account trigger, not to the
      // rail gear that opened it. Hand focus back to the gear once the dialog
      // is gone; if the dialog never appears, do nothing.
      const openFromGear = (event) => {
        const gear = event.currentTarget;
        openSettings?.();
        let seen = false;
        let tries = 0;
        const tick = () => {
          if (!(gear instanceof HTMLElement) || !gear.isConnected) return;
          if (document.querySelector(HOST.SETTINGS_OVERLAY) !== null) {
            seen = true;
          } else if (seen) {
            gear.focus({ preventScroll: true });
            return;
          }
          if (tries++ >= 300) return;
          window.setTimeout(tick, 100);
        };
        window.setTimeout(tick, 100);
      };
      return h(
        'button',
        {
          type: 'button',
          className: 'isl-railBtn isl-railSettings',
          'aria-label': label,
          onClick: openFromGear,
          onPointerEnter: (event) => {
            if (event.pointerType === 'touch') return;
            tip.show(event.currentTarget, label);
          },
          onPointerLeave: tip.hide,
          onPointerCancel: tip.hide,
          onFocus: (event) => {
            if (event.currentTarget.matches(':focus-visible')) {
              tip.show(event.currentTarget, label, true);
            }
          },
          onBlur: tip.hide,
        },
        h(GearGlyph),
        tip.node,
      );
    }

    /**
     * The desktop preload exposes update state only to the product page. Keep
     * the lookup optional so the same bundle stays inert in a plain browser.
     */
    function desktopUpdateBridge() {
      try {
        const bridge = globalThis.dshDesktop;
        return bridge?.protocolVersion === 1 ? bridge.updates : undefined;
      } catch {
        return undefined;
      }
    }

    function formatCopy(template, values) {
      return String(template).replace(/\{(\w+)\}/g, (match, key) =>
        values[key] === undefined ? match : String(values[key]),
      );
    }

    const UPDATE_FAILURE_KEYS = {
      check: 'updateFailedCheck',
      'check-network': 'updateFailedCheckNetwork',
      download: 'updateFailedDownload',
      'download-network': 'updateFailedDownloadNetwork',
      install: 'updateFailedInstall',
      'install-network': 'updateFailedInstallNetwork',
      'stop-failed': 'updateFailedStop',
      'tasks-changed': 'updateFailedTasksChanged',
      'tasks-unavailable': 'updateFailedTasksUnavailable',
      'fullscreen-timeout': 'updateFailedFullscreen',
    };

    function updateFailureCopy(state, copy) {
      const key = UPDATE_FAILURE_KEYS[state?.failure] ?? 'updateFailedGeneric';
      return copy[key] ?? copy.updateFailedGeneric;
    }

    const UPDATE_CONFIGURATION_KEYS = {
      read: 'updateConfigRead',
      format: 'updateConfigFormat',
      channel: 'updateConfigChannel',
      cleanup: 'updateConfigCleanup',
    };

    /** DSH 0.2.2-rc.2 added channel configuration failures to the presentation. */
    function updateConfigurationCopy(state, copy) {
      const key = UPDATE_CONFIGURATION_KEYS[state?.configurationError] ?? 'updateConfigGeneric';
      return {
        label: copy.updateConfigUnavailable,
        detail: copy[key] ?? copy.updateConfigGeneric,
      };
    }

    function updatePresentationCopy(state, failed, copy) {
      if (failed) return { label: copy.updateRetry, detail: copy.updateRetry };
      if (typeof state?.configurationError === 'string') return updateConfigurationCopy(state, copy);
      const version = typeof state?.version === 'string' ? state.version : undefined;
      switch (state?.phase) {
        case 'available': {
          const label = version === undefined
            ? copy.updateAvailablePlain
            : formatCopy(copy.updateAvailable, { version });
          return { label, detail: label };
        }
        case 'downloading': {
          const percent = updatePercent(state);
          const label = percent === null
            ? copy.updateDownloadingPlain
            : formatCopy(copy.updateDownloading, { percent });
          return {
            label,
            detail: percent === null || version === undefined
              ? label
              : formatCopy(copy.updateDownloadingDetail, { percent, version }),
          };
        }
        case 'verifying':
          return { label: copy.updateVerifying, detail: copy.updateVerifying };
        case 'installing':
          return { label: copy.updateInstalling, detail: copy.updateInstalling };
        case 'ready':
          return {
            label: copy.updateReady,
            detail: version === undefined
              ? copy.updateReady
              : formatCopy(copy.updateReadyDetail, { version }),
          };
        case 'error':
          return { label: copy.updateRetry, detail: updateFailureCopy(state, copy) };
        default:
          return { label: '', detail: '' };
      }
    }

    /** One subscription shared by the rail button; null until the bridge answers. */
    function useDesktopUpdate() {
      const updates = React.useMemo(() => desktopUpdateBridge(), []);
      const [view, setView] = React.useState({ state: undefined, failed: false });

      React.useEffect(() => {
        if (updates === undefined) return undefined;
        let live = true;
        let received = false;
        const apply = (state) => {
          if (!live) return;
          received = true;
          setView({ state, failed: false });
        };
        let unsubscribe;
        try {
          unsubscribe = updates.subscribe?.(apply);
        } catch {
          /* a bridge without a subscriber still gets the status probe */
        }
        Promise.resolve()
          .then(() => updates.status())
          .then(
            (state) => {
              if (live && !received) apply(state);
            },
            () => {
              if (live && !received) setView({ state: undefined, failed: true });
            },
          );
        return () => {
          live = false;
          try {
            unsubscribe?.();
          } catch {
            /* already detached by the shell */
          }
        };
      }, [updates]);

      return { updates, ...view };
    }

    /**
     * Desktop update entry above the settings gear. Available and ready are
     * actionable; busy phases are a 3x3 dot-matrix animation; failures keep
     * the same footprint with a danger tint and a retry glyph.
     */
    function IslandsUpdateButton() {
      const { updates, state, failed } = useDesktopUpdate();
      const [pending, setPending] = React.useState(false);
      const enabled = useEnabled();
      const lang = useLocale() ?? 'en';
      const copy = String(lang).toLowerCase().startsWith('zh') ? COPY.zh : COPY.en;
      const configurationError = typeof state?.configurationError === 'string';
      const phase = failed || configurationError ? 'error' : state?.phase;
      if (!enabled || updates === undefined || phase === undefined || phase === 'idle') return null;
      if (!['available', 'downloading', 'verifying', 'installing', 'ready', 'error'].includes(phase)) return null;

      const clickable = phase === 'available' || phase === 'ready' || phase === 'error';
      const ringed = phase === 'downloading' || phase === 'verifying' || phase === 'installing';
      const busy = pending || ringed;
      const percent = updatePercent(state);
      const { label, detail } = updatePresentationCopy(state, failed, copy);
      const open = () => {
        if (!clickable || pending) return;
        setPending(true);
        Promise.resolve()
          .then(() => updates.open())
          .catch(() => {})
          .finally(() => setPending(false));
      };

      return h(
        'button',
        {
          type: 'button',
          className: `isl-updateButton is-${phase}${clickable ? ' is-clickable' : ''}${pending ? ' is-pending' : ''}`,
          // Not `data-phase`: that is a host contract, and the conversation
          // sheet's `[data-phase] { background: transparent }` rule has the same
          // specificity as this button's own surface — it landed later in the
          // sheet and erased the entry's fill.
          'data-update-phase': phase,
          'data-clickable': clickable ? 'true' : 'false',
          title: detail,
          'aria-label': label,
          'aria-disabled': clickable ? undefined : 'true',
          'aria-busy': busy ? 'true' : undefined,
          onClick: open,
        },
        ringed ? h(UpdateRing, { phase, percent }) : null,
        h(UpdateGlyph, { phase, size: ringed ? 14 : 16 }),
        phase === 'error' ? h('span', { className: 'isl-updateErrorDot', 'aria-hidden': true }) : null,
      );
    }

    const EMPTY_MENU_STATE = Object.freeze({ current: null, groups: [], status: 'idle', retainedEffort: undefined, error: null });

    function modelIn(groups, selection) {
      for (const group of groups) {
        if (group.id !== selection.provider) continue;
        const model = group.models.find((entry) => entry.id === selection.model);
        if (model !== undefined) return model;
      }
      return undefined;
    }

    /**
     * Composer model + reasoning picker. Replaces the shipped two-level menu:
     * the trigger is a chip, the menu opens straight onto the model list, and
     * reasoning effort lives on a stepped slider.
     */
    function ModelPicker({ sessionId, locked }) {
      const active = useLocale() ?? 'en';
      const copy = String(active).toLowerCase().startsWith('zh') ? COPY.zh : COPY.en;
      const directory = React.useMemo(() => {
        try {
          return modelDirectories !== undefined && sessionId !== undefined
            ? modelDirectories.directoryFor(sessionId)
            : null;
        } catch {
          return null;
        }
      }, [sessionId]);
      const subscribe = React.useCallback(
        (listener) => (directory === null ? () => {} : directory.store.subscribe(listener)),
        [directory],
      );
      const getSnapshot = React.useCallback(
        () => (directory === null ? EMPTY_MENU_STATE : directory.store.getSnapshot()),
        [directory],
      );
      const state = React.useSyncExternalStore(subscribe, getSnapshot);
      const [open, setOpen] = React.useState(false);
      const [position, setPosition] = React.useState(null);
      const [pane, setPane] = React.useState('effort');
      const [draft, setDraft] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [error, setError] = React.useState('');
      const rootRef = React.useRef(null);
      const triggerRef = React.useRef(null);
      const panelRef = React.useRef(null);

      React.useEffect(() => {
        if (directory !== null) directory.load().catch(() => {});
      }, [directory]);

      const current = state.current ?? null;
      const groups = Array.isArray(state.groups) ? state.groups : [];
      const reasoning = current !== null && directory !== null ? directory.catalog.reasoningFor(current) : undefined;
      const efforts = Array.isArray(reasoning?.efforts) ? reasoning.efforts : [];
      const effective = current?.reasoningEffort ?? reasoning?.defaultEffort;
      const effortName = efforts.find((level) => level.id === effective)?.name ?? state.retainedEffort;
      const modelName = current === null
        ? state.status === 'loading' ? copy.loading : copy.pick
        : modelIn(groups, current)?.name ?? current.model;

      const close = () => {
        setOpen(false);
        setError('');
        setDraft(null);
      };

      const openMenu = () => {
        if (locked || directory === null) return;
        const rect = triggerRef.current?.getBoundingClientRect();
        if (rect === undefined) return;
        setPosition({
          bottom: Math.max(8, window.innerHeight - rect.top + 8),
          right: Math.max(8, window.innerWidth - rect.right),
          width: Math.min(300, window.innerWidth - 24),
        });
        setPane('effort');
        setDraft(null);
        setError('');
        setOpen(true);
        directory.load().catch(() => {});
      };

      React.useEffect(() => {
        const onOpen = () => openMenu();
        window.addEventListener('islands:model-open', onOpen);
        return () => window.removeEventListener('islands:model-open', onOpen);
      }, [openMenu]);

      React.useEffect(() => {
        if (!open) return;
        const onDown = (event) => {
          if (rootRef.current?.contains(event.target) === true) return;
          if (panelRef.current?.contains(event.target) === true) return;
          close();
        };
        const onKey = (event) => {
          if (event.key !== 'Escape') return;
          event.stopPropagation();
          close();
        };
        document.addEventListener('mousedown', onDown, true);
        document.addEventListener('keydown', onKey, true);
        return () => {
          document.removeEventListener('mousedown', onDown, true);
          document.removeEventListener('keydown', onKey, true);
        };
      }, [open]);

      const choose = (selection, stayOpen = false) => {
        if (directory === null || busy) return;
        setBusy(true);
        setError('');
        directory
          .select(selection)
          .then((result) => {
            setBusy(false);
            if (result.ok) {
              if (stayOpen) {
                setPane('effort');
                setDraft(null);
              } else {
                close();
              }
            } else {
              setError(result.error?.message ?? copy.failed);
            }
          })
          .catch((problem) => {
            setBusy(false);
            setError(String(problem?.message ?? problem));
          });
      };

      const chooseEffort = (effortId) => {
        if (directory === null || current === null || busy) return;
        setDraft(effortId);
        setBusy(true);
        setError('');
        directory
          .select({ provider: current.provider, model: current.model, reasoningEffort: effortId })
          .then((result) => {
            setBusy(false);
            if (!result.ok) setError(result.error?.message ?? copy.failed);
          })
          .catch((problem) => {
            setBusy(false);
            setError(String(problem?.message ?? problem));
          });
      };

      const sliderId = draft ?? effective;
      const sliderIndex = Math.max(0, efforts.findIndex((level) => level.id === sliderId));
      const percent = efforts.length > 1 ? Math.round((sliderIndex / (efforts.length - 1)) * 100) : 0;

      const trigger = h(
        'button',
        {
          ref: triggerRef,
          type: 'button',
          className: 'isl-modelTrigger',
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          'aria-label': modelName,
          title: withShortcut(
            effortName === undefined ? modelName : `${modelName} · ${effortName}`,
            'islands.model.open',
            /Mac/i.test(navigator.platform ?? '') ? '⌘⇧M' : 'Ctrl+Shift+M',
          ),
          disabled: locked || directory === null,
          onClick: () => (open ? close() : openMenu()),
        },
        h('span', { className: 'isl-modelIcon' }, h(ModelGlyph)),
        h('span', { className: 'isl-modelName' }, modelName),
        effortName === undefined ? null : h('span', { className: 'isl-modelEffort' }, effortName),
        h('span', { className: 'isl-modelChevron' + (open ? ' is-open' : '') }, h(ChevronGlyph)),
      );

      const modelPane = h(
        React.Fragment,
        null,
        h(
          'div',
          { className: 'isl-modelPaneHead' },
          h(
            'button',
            {
              type: 'button',
              className: 'isl-modelBack',
              title: copy.back,
              'aria-label': copy.back,
              onClick: () => setPane('effort'),
            },
            h('span', { className: 'isl-modelBackIcon' }, h(ChevronGlyph)),
          ),
          h('span', { className: 'isl-modelMenuTitle' }, copy.models),
        ),
        h(
          'div',
          { className: 'isl-modelGroups' },
          groups.length === 0
            ? h('div', { className: 'isl-modelEmpty' }, state.status === 'loading' ? copy.loading : copy.empty)
            : groups.map((group) =>
                h(
                  'div',
                  { className: 'isl-modelGroup', key: group.id },
                  h('div', { className: 'isl-modelGroupName' }, group.name),
                  group.models.map((model) => {
                    const selected = current !== null && current.provider === group.id && current.model === model.id;
                    return h(
                      'button',
                      {
                        type: 'button',
                        role: 'menuitemradio',
                        'aria-checked': selected,
                        className: 'isl-modelOption' + (selected ? ' is-selected' : ''),
                        key: model.id,
                        onClick: () => choose({ provider: group.id, model: model.id }, true),
                      },
                      h('span', { className: 'isl-modelOptionName' }, model.name),
                      selected ? h('span', { className: 'isl-modelCheck' }, h(CheckGlyph)) : null,
                    );
                  }),
                ),
              ),
        ),
      );

      const ratio = efforts.length > 1 ? sliderIndex / (efforts.length - 1) : 0;

      const effortPane = h(
        React.Fragment,
        null,
        h(
          'div',
          { className: 'isl-effortPopup' },
          h(
            'button',
            {
              type: 'button',
              className: 'isl-effortReset',
              title: copy.reset,
              'aria-label': copy.reset,
              disabled: reasoning?.defaultEffort === undefined,
              onClick: () => chooseEffort(reasoning?.defaultEffort),
            },
            h(ResetGlyph),
          ),
          h('div', { className: 'isl-effortName' }, effortName ?? ''),
          h(
            'button',
            { type: 'button', className: 'isl-effortModel', onClick: () => setPane('model'), title: copy.models },
            h('span', { className: 'isl-effortModelName' }, modelName),
            h('span', { className: 'isl-effortModelChevron' }, h(ChevronGlyph)),
          ),
          efforts.length > 1
            ? h(
                'div',
                { className: 'isl-effortSliderWrap' },
                h('input', {
                  type: 'range',
                  className: 'isl-effortSlider',
                  min: 0,
                  max: Math.max(0, efforts.length - 1),
                  step: 1,
                  value: sliderIndex,
                  'aria-label': copy.effort,
                  style: { '--isl-ratio': String(ratio) },
                  onChange: (event) => setDraft(efforts[Number(event.target.value)]?.id),
                  onPointerUp: () => {
                    if (draft !== null && draft !== effective) chooseEffort(draft);
                  },
                  onKeyUp: () => {
                    if (draft !== null && draft !== effective) chooseEffort(draft);
                  },
                }),
                h(
                  'div',
                  { className: 'isl-effortDots', 'aria-hidden': true },
                  efforts.map((level, index) =>
                    h('span', {
                      key: level.id,
                      className: 'isl-effortDot' + (index <= sliderIndex ? ' is-filled' : ''),
                    }),
                  ),
                ),
              )
            : h('div', { className: 'isl-modelEmpty' }, copy.noEffort),
        ),
      );

      const panel = open && position !== null
        ? ReactDOM.createPortal(
            h(
              'div',
              {
                ref: panelRef,
                className: 'isl-modelMenu',
                role: 'menu',
                style: { right: position.right, bottom: position.bottom, width: position.width },
              },
              pane === 'model' ? modelPane : effortPane,
              error === '' ? null : h('div', { className: 'isl-modelError' }, error),
            ),
            document.body,
          )
        : null;

      return h('div', { className: 'isl-model', ref: rootRef }, trigger, panel);
    }

    /** Live open/closed state of the native right sidebar, read from its attribute. */
    function useRightPanelOpen() {
      const [open, setOpen] = React.useState(false);
      React.useEffect(() => {
        const read = () => setOpen(document.querySelector(HOST.RIGHT_PANEL_OPEN) !== null);
        read();
        const observer = new MutationObserver(read);
        // The pane can mount already open (restored layout), in which case no
        // attribute mutation for its open state is ever observed. Watch for
        // insertion too, not only later attribute flips.
        observer.observe(document.getElementById('root') ?? document.body, {
          subtree: true,
          childList: true,
          attributes: true,
          attributeFilter: ['data-sidebar-right-open'],
        });
        return () => observer.disconnect();
      }, []);
      return open;
    }

    function rightPanelOpenNow() {
      return document.querySelector(HOST.RIGHT_PANEL_OPEN) !== null;
    }

    /**
     * The shipped control is a button that the skin hides and DSH can disable
     * (it is `disabled` whenever the layout already counts the pane as open),
     * so clicking it is not a dependable contract. Ask the layout service
     * first and only fall back to the control when the service ignored us.
     */
    function toggleRightPanel() {
      const wantOpen = !rightPanelOpenNow();
      try {
        if (wantOpen) layoutService?.openRightbar?.(true, false);
        else layoutService?.closeRightbar?.();
      } catch {
        /* fall through to the shipped control */
      }
      window.setTimeout(() => {
        if (rightPanelOpenNow() === wantOpen) {
          // The pane can be mounted with its width preference already set;
          // republish so a collapsed workspace gets the right grid track.
          if (wantOpen) publishRightbarWidth?.();
          return;
        }
        const selector = wantOpen ? '[data-sidebar-right-expand]' : '[data-sidebar-right-toggle]';
        const target = document.querySelector(selector);
        if (target instanceof HTMLElement) target.click();
      }, 120);
    }

    /**
     * Always-visible right sidebar toggle; drives the native open/collapse actions.
     *
     * Rendered into `document.body`, not into the top bar: the frame's overlay
     * layer is z-index 20, while the workbench panel host (dsh-better-sidebar)
     * is a full-viewport fixed layer at z-index 25 and re-enables pointer
     * events on its dock strip — the same top-right band the native expand
     * button used to occupy. Anything painted inside the frame therefore sits
     * UNDER that strip: the toggle still renders (the strip is transparent
     * there) but never sees hover or clicks. A body-level portal escapes both
     * stacking contexts; the stylesheet keeps it above the workbench
     * (25/40/60/90) and below the app's menus and dialogs (1000+).
     */
    function RightPanelToggle() {
      const open = useRightPanelOpen();
      const active = useLocale() ?? 'en';
      const copy = String(active).toLowerCase().startsWith('zh') ? COPY.zh : COPY.en;
      const label = open ? copy.closeRight : copy.openRight;
      return ReactDOM.createPortal(
        h(
          'button',
          {
            type: 'button',
            className: 'isl-rightToggle',
            'aria-label': withShortcut(label, 'sidebar.right.toggle'),
            title: withShortcut(label, 'sidebar.right.toggle'),
            'aria-pressed': open,
            onClick: toggleRightPanel,
          },
          h(RightPanelGlyph),
        ),
        document.body,
      );
    }

    /** Animation length shared with the host's own sidebar transition. */
    const WORKSPACE_ANIMATION_MS = 360;

    /** The focus target used when the hidden workspace owned the focus. */
    function workspaceFocusTarget() {
      const toggle = document.querySelector('[data-islands-topbar-toggle]');
      if (toggle instanceof HTMLElement && toggle.getClientRects().length > 0) return toggle;
      const home = document.querySelector('[data-rail-id="workspace"]');
      return home instanceof HTMLElement ? home : null;
    }

    /**
     * Publish the skin's collapse state. This is the single write point: the
     * host's `data-sidebar-collapsed` is only a transient mirror (the
     * conversion restores it), and the top bar listens to this event so the
     * toggle carries `aria-expanded` and an accurate label.
     */
    function setWorkspaceCollapsed(collapsed) {
      const next = collapsed === true;
      const root = document.querySelector(partSelector('sidebar-root'));
      const seat = document.querySelector('[data-islands-part~="settings-area"]');
      const active = document.activeElement;
      const wasCollapsed = document.body.hasAttribute(WORKSPACE_ATTR);
      if (next) document.body.setAttribute(WORKSPACE_ATTR, '');
      else document.body.removeAttribute(WORKSPACE_ATTR);
      window.dispatchEvent(new CustomEvent('islands:workspace-collapsed', { detail: next }));
      if (!next || wasCollapsed) return;
      // Hiding the workspace removes the focused row from the layout; the host
      // only restores focus for its own collapse, so the skin does it here.
      if (!(active instanceof HTMLElement)) return;
      if (!(root instanceof HTMLElement) || !root.contains(active)) return;
      if (active.closest('[data-islands-rail], [data-islands-topbar]') !== null) return;
      if (seat instanceof HTMLElement && seat.contains(active)) return;
      window.requestAnimationFrame(() => workspaceFocusTarget()?.focus({ preventScroll: true }));
    }

    /**
     * Collapse the workspace island without asking DSH to swap the sidebar for
     * its rail-only render tree. The expanded rail stays mounted, the workspace
     * column is hidden, and the frame track shrinks to the rail width.
     */
    function toggleWorkspace() {
      const frame = document.querySelector(FRAME);
      if (frame !== null && frame.hasAttribute('data-sidebar-drawer')) {
        // Narrow layout: the workspace is a drawer, owned by DSH's native
        // narrow expansion state. The rail's home button and the shortcut both
        // open/close it here.
        layoutService?.toggleSidebar();
        return;
      }
      if (frame !== null && frame.hasAttribute('data-sidebar-collapsed')) {
        // A host collapse is in flight (the conversion will mirror it into the
        // skin state); expand the host and show the workspace.
        layoutService?.toggleSidebar();
        setWorkspaceCollapsed(false);
        return;
      }
      setWorkspaceCollapsed(!document.body.hasAttribute(WORKSPACE_ATTR));
      if (frame !== null) {
        frame.setAttribute('data-islands-animating', '');
        window.clearTimeout(animateTimer);
        animateTimer = window.setTimeout(() => {
          frame.removeAttribute('data-islands-animating');
        }, WORKSPACE_ANIMATION_MS);
      }
    }

    /** Window chrome strip above the islands; owns the workspace toggle. */
    function IslandsTopBar() {
      const active = useLocale() ?? 'en';
      const copy = String(active).toLowerCase().startsWith('zh') ? COPY.zh : COPY.en;
      const [collapsed, setCollapsed] = React.useState(
        () => document.body.hasAttribute(WORKSPACE_ATTR),
      );
      React.useEffect(() => {
        const onState = (event) => setCollapsed(Boolean(event.detail));
        window.addEventListener('islands:workspace-collapsed', onState);
        return () => window.removeEventListener('islands:workspace-collapsed', onState);
      }, []);
      const label = collapsed ? copy.topbarExpand : copy.topbarCollapse;
      return h(
        'header',
        { className: 'isl-topbar', 'data-islands-topbar': '' },
        h('div', { className: 'isl-topbarLead', 'aria-hidden': true }),
        h(
          'button',
          {
            type: 'button',
            className: 'isl-topbarToggle',
            'data-islands-topbar-toggle': '',
            'aria-label': withShortcut(label, 'sidebar.left.toggle'),
            'aria-expanded': !collapsed,
            title: withShortcut(label, 'sidebar.left.toggle'),
            onClick: () => toggleWorkspace(),
          },
          h(PanelGlyph),
        ),
        h('div', { className: 'isl-topbarDrag', 'aria-hidden': true }),
        h(RightPanelToggle),
      );
    }

    function IslandsLogo({ size = 30 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 64 64', fill: 'none', 'aria-hidden': true },
        h('rect', { width: 64, height: 64, rx: 16, fill: '#0f1115' }),
        h('rect', { x: 10, y: 10, width: 44, height: 44, rx: 11, fill: '#22252b' }),
        h('rect', { x: 16, y: 16, width: 14, height: 32, rx: 6, fill: '#4176e6' }),
        h('rect', { x: 34, y: 16, width: 14, height: 14, rx: 6, fill: '#f5f7fa' }),
        h('rect', { x: 34, y: 34, width: 14, height: 14, rx: 6, fill: '#7aaaff' }),
      );
    }

    /** One pinned row: hover reveals unpin + locate, and a clipped title marquees. */
    function PinnedRow({ session, workspaceId, copy, pinIcon }) {
      const titleRef = React.useRef(null);
      const frameRef = React.useRef(0);
      const revealingRef = React.useRef(false);
      const id = session.id ?? session.sessionId;
      const title = String(session.title ?? '').trim() || copy.untitled;

      React.useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

      const place = (left, range) => {
        const element = titleRef.current;
        if (element === null) return;
        if (typeof element.scrollTo === 'function') element.scrollTo({ left, behavior: 'instant' });
        else element.scrollLeft = left;
        if (left > 0) element.dataset.scrolled = '';
        else delete element.dataset.scrolled;
        if (left < range) element.dataset.clipped = '';
        else delete element.dataset.clipped;
      };

      const enter = (event) => {
        if (event?.pointerType === 'touch') return;
        if (titleRef.current === null || revealingRef.current) return;
        revealingRef.current = true;
        cancelAnimationFrame(frameRef.current);
        // Measure after hover has laid out the two action buttons; otherwise
        // the title still has its resting width and the marquee never starts.
        frameRef.current = requestAnimationFrame(() => {
          const element = titleRef.current;
          if (element === null) return;
          const range = element.scrollWidth - element.clientWidth;
          if (range <= 8) return;
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            place(range, range);
            return;
          }
          let previous;
          let position = 0;
          const step = (now) => {
            position += previous === undefined ? 0 : (now - previous) * 0.03;
            previous = now;
            place(Math.min(position, range), range);
            if (position < range) frameRef.current = requestAnimationFrame(step);
          };
          frameRef.current = requestAnimationFrame(step);
        });
      };

      const leave = () => {
        revealingRef.current = false;
        cancelAnimationFrame(frameRef.current);
        place(0, 0);
      };

      return h(
        'div',
        { className: 'isl-pinnedItem' },
        h(
          'div',
          {
            className: 'isl-pinnedRow',
            role: 'button',
            tabIndex: 0,
            title,
            onClick: () => uiWorkspaceService?.openSession(id),
            onKeyDown: (event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return;
              event.preventDefault();
              uiWorkspaceService?.openSession(id);
            },
            onPointerEnter: enter,
            onPointerLeave: leave,
          },
          // The shipped row's leading slot: a fixed 16px that the title's 6px
          // margin follows, so the label lands on the session list's offset.
          h('span', { className: 'isl-pinnedSlot', 'aria-hidden': true }),
          h('span', { className: 'isl-pinnedName', ref: titleRef }, title),
          h(
            'div',
            { className: 'isl-pinnedActions' },
            h(
              'button',
              {
                type: 'button',
                className: 'isl-pinnedPinBtn',
                title: copy.unpin,
                'aria-label': copy.unpin,
                onClick: (event) => {
                  event.stopPropagation();
                  workspacesService?.unpinSession?.(id).catch?.(() => {});
                },
              },
              pinIcon,
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'isl-pinnedLocate',
                title: copy.locate,
                'aria-label': copy.locate,
                onClick: (event) => {
                  event.stopPropagation();
                  // Locating also makes the session current. Open first so the
                  // switch still happens when the list cannot show the row.
                  uiWorkspaceService?.openSession(id);
                  revealPinnedSession(id, workspaceId);
                },
              },
              h(LocateGlyph),
            ),
          ),
        ),
      );
    }

    /**
     * One Lucide glyph from the skin's palette. The SVG body is static,
     * build-time path data, so `dangerouslySetInnerHTML` carries no user input.
     */
    function LucideGlyph({ name, size = 16 }) {
      const icon = LUCIDE_BY_NAME.get(name);
      if (icon === undefined) return null;
      // Lucide's icon nodes carry only geometry: the stroke lives on the
      // wrapper, so the glyph follows the row color like the product set does.
      return h('svg', {
        width: size,
        height: size,
        viewBox: icon.viewBox,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: 'false',
        'data-icon': `lucide-${name}`,
        dangerouslySetInnerHTML: { __html: icon.body },
      });
    }

    /** The shared context menu's row glyph for "Change icon". */
    function WorkspaceIconMenuGlyph({ size = 14 }) {
      return h(LucideGlyph, { name: 'palette', size });
    }

    /**
     * Pick a workspace icon. The dialog owns a draft selection; Save writes it
     * (empty means "restore the native folder") and Cancel discards it.
     */
    function WorkspaceIconDialog({ state, copy }) {
      const [query, setQuery] = React.useState('');
      // "Restore default" always means the native folder: a Workspace without
      // a stored choice shows the host's own glyph.
      const defaultIcon = '';
      const [selected, setSelected] = React.useState(
        () => storedWorkspaceIcon(state.workspaceId) ?? defaultIcon,
      );
      const inputRef = React.useRef(null);
      const dialogRef = React.useRef(null);

      React.useEffect(() => {
        inputRef.current?.focus();
      }, []);

      React.useEffect(() => {
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopImmediatePropagation();
          closeWorkspaceIconDialog();
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
      }, []);

      const needle = query.trim().toLowerCase();
      const icons = needle === ''
        ? LUCIDE_ICONS
        : LUCIDE_ICONS.filter((icon) => icon.name.includes(needle));
      const dismiss = () => closeWorkspaceIconDialog();
      // Keep Tab inside the dialog: search, the grid and the footer buttons.
      const cycleFocus = (event) => {
        if (event.key !== 'Tab' || dialogRef.current === null) return;
        const targets = [...dialogRef.current.querySelectorAll('button:not(:disabled), input')];
        if (targets.length === 0) return;
        const first = targets[0];
        const last = targets[targets.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      };
      const save = () => {
        applyWorkspaceIcon(state.workspaceId, selected === '' ? null : selected);
        closeWorkspaceIconDialog();
      };

      return ReactDOM.createPortal(
        h(
          'div',
          {
            className: 'isl-wsIconMask',
            role: 'presentation',
            onMouseDown: (event) => {
              if (event.target === event.currentTarget) dismiss();
            },
          },
          h(
            'div',
            {
              ref: dialogRef,
              className: 'isl-wsIconDialog',
              role: 'dialog',
              'aria-modal': 'true',
              'aria-labelledby': 'isl-wsIconTitle',
              onKeyDown: cycleFocus,
            },
            h(
              'div',
              { className: 'isl-wsIconHead' },
              h(
                'span',
                { className: 'isl-wsIconPreview', 'aria-hidden': true },
                selected === ''
                  ? h('span', { className: 'isl-wsIconPreviewDefault' }, copy.iconDefault)
                  : h(LucideGlyph, { name: selected, size: 22 }),
              ),
              h(
                'div',
                { className: 'isl-wsIconHeading' },
                h(
                  'div',
                  { className: 'isl-wsIconTitleRow' },
                  h('div', { className: 'isl-wsIconTitle', id: 'isl-wsIconTitle' }, copy.iconDialogTitle),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'isl-wsIconBrand',
                      'aria-label': copy.iconBrandAria,
                      onClick: () => {
                        closeWorkspaceIconDialog();
                        openSettings({ section: 'Islands UI' });
                      },
                    },
                    'dsh-islands-ui',
                  ),
                ),
                h('div', { className: 'isl-wsIconHint' }, copy.iconDialogHint),
              ),
            ),
            h('input', {
              ref: inputRef,
              className: 'isl-wsIconSearch',
              type: 'search',
              value: query,
              placeholder: copy.iconSearch,
              'aria-label': copy.iconSearch,
              autoComplete: 'off',
              spellCheck: false,
              onChange: (event) => setQuery(event.target.value),
            }),
            icons.length === 0
              ? h('div', { className: 'isl-wsIconEmpty' }, copy.iconNoResults)
              : h(
                  'div',
                  { className: 'isl-wsIconGrid', role: 'group', 'aria-label': copy.iconDialogTitle },
                  icons.map((icon) =>
                    h(
                      'button',
                      {
                        key: icon.name,
                        type: 'button',
                        className: 'isl-wsIconCell' + (selected === icon.name ? ' is-selected' : ''),
                        title: icon.name,
                        'aria-label': icon.name,
                        'aria-pressed': selected === icon.name,
                        onClick: () => setSelected(icon.name),
                      },
                      h(LucideGlyph, { name: icon.name, size: 18 }),
                    ),
                  ),
                ),
            h(
              'div',
              { className: 'isl-wsIconFoot' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'isl-wsIconBtn',
                  disabled: selected === defaultIcon,
                  onClick: () => setSelected(defaultIcon),
                },
                copy.iconReset,
              ),
              h(
                'div',
                { className: 'isl-wsIconActions' },
                h('button', { type: 'button', className: 'isl-wsIconBtn', onClick: dismiss }, copy.iconCancel),
                h('button', { type: 'button', className: 'isl-wsIconBtn is-primary', onClick: save }, copy.iconSave),
              ),
            ),
          ),
        ),
        document.body,
      );
    }

    /**
     * Overlay entry for the picker. Mounted with the skin chrome; it renders
     * nothing until a workspace-menu action opens it, and follows the locale.
     */
    function IslandsWorkspaceIconDialog() {
      const state = React.useSyncExternalStore(
        subscribeWorkspaceIconDialog,
        getWorkspaceIconDialogSnapshot,
      );
      const lang = useLocale() ?? 'en';
      const enabled = useEnabled();
      if (!enabled || state === null) return null;
      const copy = String(lang).toLowerCase().startsWith('zh') ? COPY.zh : COPY.en;
      return h(WorkspaceIconDialog, { key: state.seq, state, copy });
    }

    /**
     * Aggregate pinned sessions above the workspace groups. The block lives
     * in a host div inserted before the DSH workspace list, so it participates
     * in the sidebar flow while rendering as React through a portal.
     */
    function IslandsPinnedSection({ useWorkspaces, useSessions }) {
      const pinnedIds = useWorkspaces((state) => state.pinnedSessionIds ?? []);
      const sessions = useSessions((state) => state.byId ?? {});
      const workspaceItems = useWorkspaces((state) => state.items ?? []);
      const [host, setHost] = React.useState(null);
      const [collapsed, setCollapsed] = React.useState(() => {
        try {
          return window.localStorage.getItem('dsh-islands-ui:pinned-collapsed') === '1';
        } catch {
          return false;
        }
      });
      const lang = useLocale() ?? 'en';
      const copy = String(lang).toLowerCase().startsWith('zh') ? COPY.zh : COPY.en;

      React.useEffect(() => {
        let current = null;
        const attach = () => {
          const header = document.querySelector(partSelector('section-header'));
          const tree = document.querySelector(partSelector('tree-body')) ?? document.querySelector(partSelector('list'));
          const target = header?.parentElement ?? tree?.parentElement;
          if (target === null || target === undefined) return;
          let anchor = target.querySelector(':scope > .isl-pinnedHost');
          if (anchor === null || !anchor.isConnected) {
            anchor = document.createElement('div');
            anchor.className = 'isl-pinnedHost';
          }
          // Sit between the New Session row and the Workspace section header.
          if (header !== null && header !== undefined) {
            if (anchor.nextElementSibling !== header) target.insertBefore(anchor, header);
          } else if (tree !== null && tree !== undefined) {
            if (anchor.nextElementSibling !== tree) target.insertBefore(anchor, tree);
          } else {
            target.appendChild(anchor);
          }
          if (current !== anchor) {
            current = anchor;
            setHost(anchor);
          }
        };
        attach();
        const timer = window.setInterval(attach, 800);
        return () => {
          window.clearInterval(timer);
          current?.remove();
        };
      }, []);

      const rows = pinnedIds.map((id) => sessions[id]).filter((session) => session !== undefined);
      const pinIcon = defaultPinIcon();
      if (host === null || rows.length === 0) return null;

      const toggle = () => {
        const next = !collapsed;
        setCollapsed(next);
        try {
          window.localStorage.setItem('dsh-islands-ui:pinned-collapsed', next ? '1' : '0');
        } catch {
          /* ignore */
        }
      };

      return ReactDOM.createPortal(
        h(
          'div',
          { className: 'isl-pinned', 'data-open': collapsed ? undefined : '' },
          h(
            'button',
            {
              type: 'button',
              className: 'isl-pinnedHead',
              'aria-expanded': !collapsed,
              title: copy.pinned,
              onClick: toggle,
            },
            h('span', { className: 'isl-pinnedTitle' }, copy.pinned),
            h('span', { className: 'isl-pinnedChevron' }, h(ChevronGlyph)),
            h('span', { className: 'isl-pinnedCount' }, String(rows.length)),
          ),
          collapsed
            ? null
            : h(
                'div',
                { className: 'isl-pinnedList' },
                rows.map((session) => {
                  const id = session.id ?? session.sessionId;
                  const owner = workspaceItems.find(
                    (item) => Array.isArray(item?.sessionIds) && item.sessionIds.includes(id),
                  );
                  return h(PinnedRow, {
                    key: id,
                    session,
                    workspaceId: owner?.workspaceId,
                    copy,
                    pinIcon,
                  });
                }),
              ),
        ),
        host,
      );
    }

    function WarningGlyph() {
      return h(IconWarningTriangleOutlineRegular, { size: 16 });
    }

    /** Amber bar at the top of the Islands page explaining the auto-disable. */
    function CompatibilityBanner({ copy, compat, onForce }) {
      if (compat.status !== 'missing') return null;
      return h(
        'div',
        { className: 'isl-compatBanner', role: 'alert' },
        h('span', { className: 'isl-compatBannerIcon' }, h(WarningGlyph)),
        h(
          'div',
          { className: 'isl-compatBannerText' },
          h('div', { className: 'isl-compatBannerTitle' }, copy.compatBannerTitle),
          h('div', { className: 'isl-compatBannerBody' }, copy.compatBannerBody),
          h(
            'div',
            { className: 'isl-compatBannerList' },
            h('span', null, `${copy.compatMissing}:`),
            compat.missing.map((selector) => h('code', { key: selector, className: 'isl-compatAnchor' }, selector)),
          ),
          h('div', { className: 'isl-compatBannerHint' }, copy.compatFix),
        ),
        h('button', { type: 'button', className: 'isl-compatBannerAction', onClick: onForce }, copy.compatForce),
      );
    }

    function activate() {
      if (activated || skinRegistrar === null) return;
      activated = true;
      syncAttribute();
      applyAccent(readAccent());
      try {
        skinRegistrar();
      } catch (error) {
        console.warn('[islands-ui] failed to mount the skin', error);
        document.body?.removeAttribute(ATTRIBUTE);
      }
    }

    function forceEnable() {
      try {
        window.sessionStorage.setItem(FORCE_KEY, '1');
      } catch {
        /* private mode: the choice still applies for this page. */
      }
      shellStructure = detectStructure();
      setCompat({ status: 'ok', missing: [], forced: true, version: shellVersion, structure: shellStructure });
      activate();
    }

    /**
     * Plain-DOM toast: it must work while the shell is in an unknown state, so
     * it is appended to `body`, styled by the always-injected stylesheet and
     * removed without React.
     */
    function showCompatibilityToast() {
      if (document.body === null) return;
      const copy = currentCopy();
      const host = document.createElement('div');
      host.className = 'isl-compatToast';
      host.setAttribute('role', 'status');
      host.setAttribute('aria-live', 'polite');
      host.tabIndex = 0;
      host.title = copy.compatView;

      const body = document.createElement('div');
      body.className = 'isl-compatToastBody';
      const title = document.createElement('div');
      title.className = 'isl-compatToastTitle';
      title.textContent = copy.compatTitle;
      const text = document.createElement('div');
      text.className = 'isl-compatToastText';
      text.textContent = copy.compatBody;
      const action = document.createElement('div');
      action.className = 'isl-compatToastAction';
      action.textContent = copy.compatView;
      body.append(title, text, action);

      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'isl-compatToastClose';
      close.setAttribute('aria-label', copy.compatDismiss);
      close.textContent = '\u00d7';

      let timer = null;
      let closed = false;
      const dismiss = () => {
        if (closed) return;
        closed = true;
        if (timer !== null) window.clearTimeout(timer);
        document.removeEventListener('visibilitychange', onVisibility);
        if (compatToastDismiss === dismiss) compatToastDismiss = null;
        host.classList.remove('is-visible');
        window.setTimeout(() => host.remove(), 200);
      };
      // The five-second life runs on visible time: a hidden window throttles
      // timers, and the notice used to expire before anyone could see it.
      const armDismiss = () => {
        if (closed) return;
        if (timer !== null) window.clearTimeout(timer);
        timer = window.setTimeout(dismiss, 5000);
      };
      function onVisibility() {
        if (document.visibilityState === 'visible') armDismiss();
      }
      compatToastDismiss = dismiss;

      const openSection = () => {
        dismiss();
        openSettings({ section: 'Islands UI' });
      };

      document.addEventListener('visibilitychange', onVisibility);
      if (document.visibilityState === 'visible') armDismiss();
      close.addEventListener('click', (event) => {
        event.stopPropagation();
        dismiss();
      });
      host.addEventListener('click', openSection);
      host.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        openSection();
      });

      host.append(body, close);
      document.body.append(host);
      // Force the first layout so the entrance transition runs without waiting
      // for an animation frame: a hidden window never delivers one, and the
      // toast used to be created, never shown, then removed five seconds later.
      void host.offsetWidth;
      host.classList.add('is-visible');
    }

    /**
     * The yield prompt: three failed attempts mean the other side is not going
     * to give way on its own, so the user picks a side. Plain DOM like the
     * compatibility toast — the skin is off while this shows, so none of its
     * React chrome is mounted.
     */
    function showYieldToast() {
      if (document.body === null || yieldToastDismiss !== null) return;
      const copy = currentCopy();
      const host = document.createElement('div');
      host.className = 'isl-yieldToast';
      host.setAttribute('role', 'alertdialog');
      host.setAttribute('aria-live', 'assertive');

      const body = document.createElement('div');
      body.className = 'isl-yieldToastBody';
      const title = document.createElement('div');
      title.className = 'isl-yieldToastTitle';
      title.textContent = copy.yieldToastTitle;
      const text = document.createElement('div');
      text.className = 'isl-yieldToastText';
      text.textContent = copy.yieldToastBody;

      const actions = document.createElement('div');
      actions.className = 'isl-yieldToastActions';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'isl-yieldToastPrimary';
      retry.textContent = copy.yieldRetry;
      const disable = document.createElement('button');
      disable.type = 'button';
      disable.className = 'isl-yieldToastAction';
      disable.textContent = copy.yieldDisable;

      // Session-only: the flag lives in memory, so closing or reloading DSH
      // brings the prompt back. Ticking it takes effect immediately.
      const mute = document.createElement('label');
      mute.className = 'isl-yieldToastMute';
      const muteBox = document.createElement('input');
      muteBox.type = 'checkbox';
      muteBox.checked = yieldPromptMuted;
      muteBox.addEventListener('change', () => { yieldPromptMuted = muteBox.checked; });
      const muteText = document.createElement('span');
      muteText.textContent = copy.yieldMute;
      mute.append(muteBox, muteText);

      actions.append(retry, disable, mute);

      body.append(title, text, actions);

      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'isl-compatToastClose';
      close.setAttribute('aria-label', copy.yieldDismiss);
      close.textContent = '\u00d7';

      // Auto-close after eight seconds, drawn as a bar draining along the top
      // edge of the prompt — no number, and nothing round competing with the
      // buttons for attention. Closing this way is the same as cancelling:
      // nothing was chosen, so nothing changes.
      const COUNTDOWN_MS = 8000;
      const timebar = document.createElement('span');
      timebar.className = 'isl-yieldToastTimebar';
      timebar.setAttribute('aria-hidden', 'true');

      // The bar is drained by a CSS animation, not by JavaScript: a transform
      // animation runs on the compositor at display refresh rate, while a timer
      // loop can only manage a handful of visible steps per second and stalls
      // whenever the main thread is busy. JavaScript keeps only the deadline, so
      // the prompt still closes on time if the animation is throttled.
      let deadline = performance.now() + COUNTDOWN_MS;
      let expiry = null;
      let hiddenAt = null;

      function clearExpiry() {
        if (expiry !== null) window.clearTimeout(expiry);
        expiry = null;
      }

      function armExpiry() {
        clearExpiry();
        expiry = window.setTimeout(() => dismiss(), Math.max(0, deadline - performance.now()));
      }

      function startCountdown() {
        // A hidden window pauses compositing and throttles timers; freeze both
        // clocks and shift the deadline by the time spent away, so the bar
        // resumes exactly where it stopped.
        if (document.visibilityState === 'hidden') {
          if (hiddenAt === null) hiddenAt = performance.now();
          return;
        }
        if (hiddenAt !== null) {
          deadline += performance.now() - hiddenAt;
          hiddenAt = null;
        }
        host.classList.add('is-counting');
        host.classList.remove('is-paused');
        armExpiry();
      }

      function onVisibility() {
        if (document.visibilityState === 'hidden') {
          clearExpiry();
          if (hiddenAt === null) hiddenAt = performance.now();
          host.classList.add('is-paused');
          return;
        }
        startCountdown();
      }

      const dismiss = () => {
        if (yieldToastDismiss !== dismiss) return;
        yieldToastDismiss = null;
        clearExpiry();
        document.removeEventListener('visibilitychange', onVisibility);
        host.classList.remove('is-visible');
        window.setTimeout(() => host.remove(), 200);
      };
      yieldToastDismiss = dismiss;
      document.addEventListener('visibilitychange', onVisibility);

      // A retry that the guard refuses (the sidebar is still collapsed) keeps
      // the prompt: silently swallowing the click would look like a dead button.
      retry.addEventListener('click', () => {
        if (yieldRetry?.()) dismiss();
      });
      disable.addEventListener('click', () => {
        setEnabled(false);
        dismiss();
      });
      close.addEventListener('click', dismiss);

      host.append(timebar, body, close);
      document.body.append(host);
      void host.offsetWidth;
      host.classList.add('is-visible');
      startCountdown();
    }

    /**
     * Every registered Workspace as `{ workspaceId, path }`, preferring the
     * service snapshot. The DOM fallback (id only) keeps the bulk action
     * usable while the workspace service is still settling.
     */
    function allWorkspaces() {
      const byId = new Map();
      try {
        const snapshot = workspacesService?.list?.getSnapshot?.();
        for (const item of snapshot?.items ?? []) {
          if (typeof item?.workspaceId === 'string' && item.workspaceId !== '') {
            byId.set(item.workspaceId, { workspaceId: item.workspaceId, path: item.path });
          }
        }
      } catch {
        /* fall through to the mounted rows */
      }
      if (typeof document !== 'undefined') {
        // Merge the mounted rows as well: a partial or still-loading service
        // snapshot must not leave a visible workspace out of "all".
        for (const row of document.querySelectorAll('[data-row-key^="workspace:"]')) {
          const workspaceId = workspaceIdOfRowKey(row.getAttribute('data-row-key'));
          if (workspaceId !== null && !byId.has(workspaceId)) {
            byId.set(workspaceId, { workspaceId, path: null });
          }
        }
      }
      return [...byId.values()];
    }

    /**
     * Reset every current Workspace to the one default glyph (`folder`).
     * @returns {number} how many rows were written.
     */
    function applyDefaultIconsToAllWorkspaces() {
      let count = 0;
      for (const item of allWorkspaces()) {
        if (applyWorkspaceIcon(item.workspaceId, DEFAULT_WORKSPACE_ICON)) count += 1;
      }
      return count;
    }

    /**
     * "All workspace icons → folder" action. The confirmation is a small
     * anchored popover rather than a native dialog, so the settings page keeps
     * its context. The popover lives inside the settings panel DOM (fixed, so
     * the panel's overflow does not clip it), which also keeps the host's
     * outside-click handling from treating it as a dismissal.
     */
    function BulkWorkspaceIconsAction({ copy, onDone }) {
      const [open, setOpen] = React.useState(false);
      const [position, setPosition] = React.useState(null);
      const buttonRef = React.useRef(null);
      const popoverRef = React.useRef(null);
      const cancelRef = React.useRef(null);

      React.useEffect(() => {
        // The safe action holds the primary corner and the initial focus, so a
        // quick Enter after opening the popover cancels instead of confirming.
        if (open) cancelRef.current?.focus();
      }, [open]);

      React.useEffect(() => {
        if (!open) return;
        const close = () => setOpen(false);
        const onPointerDown = (event) => {
          if (popoverRef.current?.contains(event.target)) return;
          if (buttonRef.current?.contains(event.target)) return;
          close();
        };
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopImmediatePropagation();
          close();
          buttonRef.current?.focus();
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        window.addEventListener('keydown', onKeyDown, true);
        window.addEventListener('resize', close);
        document.addEventListener('scroll', close, true);
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true);
          window.removeEventListener('keydown', onKeyDown, true);
          window.removeEventListener('resize', close);
          document.removeEventListener('scroll', close, true);
        };
      }, [open]);

      const show = () => {
        const rect = buttonRef.current?.getBoundingClientRect();
        if (!rect) return;
        const width = 300;
        const height = 150;
        const left = Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12));
        const top = rect.bottom + 8 + height > window.innerHeight - 12
          ? Math.max(12, rect.top - height - 8)
          : rect.bottom + 8;
        setPosition({ left: Math.round(left), top: Math.round(top) });
        setOpen(true);
      };
      const dismiss = () => {
        setOpen(false);
        buttonRef.current?.focus();
      };
      const confirm = () => {
        const count = applyDefaultIconsToAllWorkspaces();
        setOpen(false);
        buttonRef.current?.focus();
        onDone?.(count);
      };
      const trapFocus = (event) => {
        if (event.key !== 'Tab' || popoverRef.current === null) return;
        const buttons = [...popoverRef.current.querySelectorAll('button')];
        if (buttons.length === 0) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      };

      return [
        h(
          'button',
          {
            key: 'trigger',
            ref: buttonRef,
            type: 'button',
            className: 'isl-bulkIconsBtn',
            'aria-haspopup': 'dialog',
            'aria-expanded': open,
            onClick: () => (open ? setOpen(false) : show()),
          },
          copy.workspaceIconsBulkButton,
        ),
        open && position !== null
          ? h(
              'div',
              {
                key: 'popover',
                ref: popoverRef,
                className: 'isl-bulkIconsPop',
                role: 'dialog',
                'aria-modal': 'false',
                'aria-labelledby': 'isl-bulkIconsTitle',
                'aria-describedby': 'isl-bulkIconsDesc',
                style: { left: position.left, top: position.top },
                onKeyDown: trapFocus,
              },
              h('div', { className: 'isl-bulkIconsPopTitle', id: 'isl-bulkIconsTitle' }, copy.workspaceIconsBulkConfirmTitle),
              h('div', { className: 'isl-bulkIconsPopDesc', id: 'isl-bulkIconsDesc' }, copy.workspaceIconsBulkConfirmDesc),
              h(
                'div',
                { className: 'isl-bulkIconsPopActions' },
                h(
                  'button',
                  { type: 'button', className: 'isl-bulkIconsPopConfirm', onClick: confirm },
                  copy.workspaceIconsBulkConfirm,
                ),
                h(
                  'button',
                  { ref: cancelRef, type: 'button', className: 'isl-bulkIconsPopCancel', onClick: dismiss },
                  copy.workspaceIconsBulkCancel,
                ),
              ),
            )
          : null,
      ];
    }

    /** Islands settings page: skin switch + accent color. */
    function IslandsSettingsPage() {
      const on = useEnabled();
      const compat = useCompat();
      const yielded = useYield();
      const caretCompat = useCaretCompat();
      const lang = useLocale() ?? 'en';
      const copy = String(lang).toLowerCase().startsWith('zh') ? COPY.zh : COPY.en;
      const blocked = compat.status === 'missing';
      const caretYielded = caretCompat.status === 'yielded';
      const caretBlocked = caretCompat.status === 'missing' || caretYielded;
      const [accent, setAccent] = React.useState(readAccent);
      const modelOverrideOn = useModelOverride();
      const workspaceShortcutOn = useWorkspaceShortcut();
      const [smooth, setSmooth] = React.useState(readSmoothCaretSetting);
      const [bulkStatus, setBulkStatus] = React.useState('');
      const smoothActive = smooth && !caretBlocked;
      // Opening the page re-probes: the composer may have mounted since the
      // controller's last look, and the row must not keep a stale verdict.
      React.useEffect(() => {
        probeCaretCompatibility();
      }, []);
      const chooseAccent = (color) => {
        setAccent(color);
        applyAccent(color);
        storeAccent(color);
      };
      const chooseSmoothCaret = (next) => {
        setSmooth(next);
        setSmoothCaret(next);
      };
      const bulkDone = (count) => {
        setBulkStatus(
          count > 0
            ? formatCopy(copy.workspaceIconsBulkDone, { count })
            : copy.workspaceIconsBulkEmpty,
        );
      };
      return h(
        'div',
        { className: 'isl-settingsPage' },
        h(
          'div',
          { className: 'isl-settingsPageHead' },
          h('span', { className: 'isl-settingsPageLogo' }, h(IslandsLogo, { size: 30 })),
          h(
            'div',
            { className: 'isl-settingsPageHeadText' },
            h('div', { className: 'isl-settingsPageTitle' }, copy.title),
            h('div', { className: 'isl-settingsPageDesc' }, copy.description),
          ),
        ),
        h(
          'div',
          { className: 'isl-settingsMeta' },
          h('span', null, copy.compatDetected),
          h('code', { className: 'isl-settingsMetaValue' }, shellVersion ?? 'unknown'),
          h('span', { className: 'isl-settingsMetaSeparator', 'aria-hidden': true }, '·'),
          h('span', null, copy.compatStructure),
          h(
            'code',
            { className: 'isl-settingsMetaValue' },
            shellStructure === 'scroll' ? copy.compatStructureScroll : copy.compatStructureFlat,
          ),
          h('span', { className: 'isl-settingsMetaSeparator', 'aria-hidden': true }, '·'),
          h('span', null, copy.pluginVersion),
          h('code', { className: 'isl-settingsMetaValue' }, PLUGIN_VERSION),
        ),
        h(CompatibilityBanner, { copy, compat, onForce: forceEnable }),
        compat.forced ? h('div', { className: 'isl-compatForced' }, copy.compatForced) : null,
        h(
          'div',
          { className: 'isl-settingsMaster' },
          h(
            'div',
            { className: 'isl-prefText' },
            h('div', { className: 'isl-settingsMasterTitle' }, copy.enable),
            h('div', { className: 'isl-settingsMasterDesc' }, copy.enableDesc),
          ),
          h(
            'button',
            {
              type: 'button',
              role: 'switch',
              className: 'isl-switch',
              'aria-checked': on,
              'aria-label': copy.enable,
              title: blocked ? copy.compatBannerTitle : copy.enable,
              disabled: blocked,
              onClick: () => setEnabled(!on),
            },
            h('span', { className: 'isl-switchThumb' }),
          ),
        ),
        // Only worth explaining while the skin is still wanted: a user who
        // turned it off themselves should not be told it stepped aside.
        on && yielded.status === 'yielded'
          ? h(
              'div',
              { className: 'isl-prefRow isl-yieldRow' },
              h(
                'div',
                { className: 'isl-prefText' },
                h('div', { className: 'isl-prefTitle' }, copy.yieldTitle),
                h('div', { className: 'isl-prefDesc' }, copy.yieldBody),
                h(
                  'div',
                  { className: 'isl-prefWarn' },
                  copy.yieldHint,
                  typeof yielded.since === 'number'
                    ? ` · ${copy.yieldSince} ${new Date(yielded.since).toLocaleTimeString()}`
                    : '',
                ),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'isl-yieldAction',
                  onClick: () => yieldRetry?.(),
                },
                copy.yieldRetry,
              ),
            )
          : null,
        h(
          'h3',
          { className: 'isl-settingsGroupHead' },
          h('div', { className: 'isl-settingsGroupTitle' }, copy.settingsGroupBasic),
        ),
        h(
          'div',
          { className: 'isl-prefRow' },
          h(
            'div',
            { className: 'isl-prefText' },
            h('div', { className: 'isl-prefTitle' }, copy.accent),
            h('div', { className: 'isl-prefDesc' }, copy.accentDesc),
          ),
          h(
            'div',
            { className: 'isl-accentPicker' },
            h('button', {
              type: 'button',
              className: 'isl-accentSwatch is-default' + (accent === null ? ' is-selected' : ''),
              title: copy.accentDefault,
              'aria-label': copy.accentDefault,
              'aria-pressed': accent === null,
              onClick: () => chooseAccent(null),
            }),
            ACCENT_PRESETS.map((color) =>
              h('button', {
                type: 'button',
                key: color,
                className:
                  'isl-accentSwatch' + (accent !== null && accent.toLowerCase() === color.toLowerCase() ? ' is-selected' : ''),
                style: { background: color },
                title: color,
                'aria-label': color,
                'aria-pressed': accent !== null && accent.toLowerCase() === color.toLowerCase(),
                onClick: () => chooseAccent(color),
              }),
            ),
            h(
              'label',
              { className: 'isl-accentCustom', title: copy.accentCustom },
              h('input', {
                type: 'color',
                value: accent ?? DEFAULT_ACCENT,
                'aria-label': copy.accentCustom,
                onChange: (event) => chooseAccent(event.target.value),
              }),
            ),
          ),
        ),
        h(
          'div',
          { className: 'isl-prefRow' },
          h(
            'div',
            { className: 'isl-prefText' },
            h('div', { className: 'isl-prefTitle' }, copy.modelOverride),
            h('div', { className: 'isl-prefDesc' }, copy.modelOverrideDesc),
          ),
          h(
            'button',
            {
              type: 'button',
              role: 'switch',
              className: 'isl-switch',
              'aria-checked': modelOverrideOn,
              'aria-label': copy.modelOverride,
              title: copy.modelOverride,
              onClick: () => setModelOverride(!modelOverrideOn),
            },
            h('span', { className: 'isl-switchThumb' }),
          ),
        ),
        h(
          'div',
          { className: 'isl-prefRow' },
          h(
            'div',
            { className: 'isl-prefText' },
            h('div', { className: 'isl-prefTitle' }, copy.workspaceShortcut),
            h('div', { className: 'isl-prefDesc' }, copy.workspaceShortcutDesc),
          ),
          h(
            'button',
            {
              type: 'button',
              role: 'switch',
              className: 'isl-switch',
              'aria-checked': workspaceShortcutOn,
              'aria-label': copy.workspaceShortcut,
              title: copy.workspaceShortcut,
              onClick: () => setWorkspaceShortcut(!workspaceShortcutOn),
            },
            h('span', { className: 'isl-switchThumb' }),
          ),
        ),
        h(
          'h3',
          { className: 'isl-settingsGroupHead' },
          h('div', { className: 'isl-settingsGroupTitle' }, copy.settingsGroupInput),
        ),
        h(
          'div',
          { className: 'isl-prefRow' },
          h(
            'div',
            { className: 'isl-prefText' },
            h('div', { className: 'isl-prefTitle' }, copy.smoothCaret),
            h('div', { className: 'isl-prefDesc' }, copy.smoothCaretDesc),
            caretBlocked
              ? h(
                  'div',
                  {
                    className: 'isl-prefWarn',
                    title: caretCompat.missing.length > 0 ? caretCompat.missing.join(' · ') : undefined,
                  },
                  caretYielded ? copy.smoothCaretYielded : copy.smoothCaretCompat,
                )
              : null,
          ),
          h(
            'button',
            {
              type: 'button',
              role: 'switch',
              className: 'isl-switch',
              'aria-checked': smoothActive,
              'aria-label': copy.smoothCaret,
              title: caretBlocked
                ? caretYielded
                  ? copy.smoothCaretYielded
                  : copy.smoothCaretCompat
                : copy.smoothCaret,
              disabled: caretBlocked,
              onClick: () => chooseSmoothCaret(!smooth),
            },
            h('span', { className: 'isl-switchThumb' }),
          ),
        ),
        h(
          'h3',
          { className: 'isl-settingsGroupHead' },
          h('div', { className: 'isl-settingsGroupTitle' }, copy.settingsGroupIcons),
        ),
        h(
          'div',
          { className: 'isl-prefRow' },
          h(
            'div',
            { className: 'isl-prefText' },
            h('div', { className: 'isl-prefTitle' }, copy.workspaceIconsBulkTitle),
            h('div', { className: 'isl-prefDesc' }, copy.workspaceIconsBulkDesc),
            bulkStatus === '' ? null : h('div', { className: 'isl-bulkStatus' }, bulkStatus),
          ),
          h(BulkWorkspaceIconsAction, { copy, onDone: bulkDone }),
        ),
      );
    }

    /**
     * Settings navigation glyph for the Islands section. The host's own rows
     * draw the medium weight at 16px (`navIcon()` in ui-settings-general); the
     * stacked `layers` glyph reads as the floating islands the section styles.
     */
    function IslandsSectionIcon({ size = 16 }) {
      return h(IconLayersOutlineMedium, { size });
    }

    return {
      inject: ['slots', 'locale', 'layout'],
      apply(ctx) {
        ctx.inject(['uiWorkspace', 'workspaces'], (scope) => {
          uiWorkspaceService = scope.uiWorkspace;
          workspacesService = scope.workspaces;
        });

        pluginCtx = ctx;
        localeService = ctx.locale;
        layoutService = ctx.layout;
        slotsService = ctx.slots;
        applyAccent(readAccent());

        // The stylesheet is one sheet for every build. Structure differences
        // are expressed by the parts the walker writes, not by a release map.
        shellVersion = readDshVersion();

        ctx.effect(() => {
          const tag = document.createElement('style');
          tag.dataset.plugin = 'dsh-islands-ui';
          tag.dataset.pluginCss = 'dsh-islands-ui/islands.css';
          tag.textContent = CSS;
          styleTag = tag;
          document.head.appendChild(tag);
          return () => {
            styleTag = null;
            tag.remove();
            document.body?.removeAttribute(ATTRIBUTE);
          };
        }, 'dsh-islands-ui: stylesheet');

        // Mark host nodes before the gate reads them. The walker is the only
        // place that turns a host local class name into a skin part.
        ctx.effect(() => installParts(), 'dsh-islands-ui: host parts');

        // Everything below turns the chrome on, so it runs only after the gate
        // has confirmed this build still matches the stylesheet.
        const registerSkinChrome = (ctx) => {
          // The rail's fixed anchors read the measured foot stack. Install
          // before the chrome that uses it so the first paint already has the
          // value; the stylesheet's 36px fallback covers a missing seat.
          ctx.effect(() => installFootMeasure(), 'dsh-islands-ui: rail foot measure');

          // The workspace footer panel owns collapse, the remembered height
          // and the drag handle. It only runs while the chrome is on, because
          // it writes the skin's body attributes.
          ctx.effect(() => installFooterPanel(), 'dsh-islands-ui: workspace footer panel');

          // Automatic icon defaults: every Workspace (the first-use one
          // included) starts as `folder`; an explicit choice always wins and
          // "restore default" is never re-seeded.
          ctx.inject(['workspaces'], (scope) => {
            scope.effect(
              () => installWorkspaceIconDefaults(scope.workspaces.list),
              'dsh-islands-ui: workspace icon defaults',
            );
          });

          // Per-workspace Lucide icons: the row has no icon slot, so a
          // reconciler appends one glyph to the host folder cell and marks the
          // row for the stylesheet that hides the native folder.
          ctx.effect(() => installWorkspaceIconMarks(), 'dsh-islands-ui: workspace icons');

          // The caret controller only runs with the chrome on: it paints into
          // the composer and reads the skin's body attribute on every frame.
          ctx.effect(() => {
            installCaretController();
            return () => uninstallCaretController();
          }, 'dsh-islands-ui: smooth composer caret');

          ctx.effect(() => {
            const root = document.documentElement;
            let panel = null;
            let styleObserver = null;
            let mountObserver = null;
            let locateFrame = null;
            let retryTimer = null;

            // Publish the right pane's PREFERRED width, not the width the column
            // currently has. The column is 0 while the pane is closed (and while
            // the independent workspace collapse pins the right track), so a
            // measurement-based value can never recover after the pane opens:
            // the track would stay 0 and the panel clamp would keep it hidden.
            // The panel itself always carries its resolved width in
            // `--dsh-sidebar-width` (and its inline width), even while closed.
            const publish = () => {
              if (panel === null) return;
              const value = (panel.style.getPropertyValue('--dsh-sidebar-width') || panel.style.width || '').trim();
              if (value !== '') root.style.setProperty('--isl-rightbar-w', value);
            };

            const watch = (next) => {
              if (next === panel) return;
              styleObserver?.disconnect();
              styleObserver = null;
              panel = next;
              if (panel === null) return;
              styleObserver = new MutationObserver(publish);
              styleObserver.observe(panel, { attributes: true, attributeFilter: ['style'] });
              publish();
            };

            const locate = () => {
              locateFrame = null;
              const next = document.querySelector(HOST.RIGHT_PANEL);
              watch(next);
              if (next === null) return;
              mountObserver?.disconnect();
              mountObserver = null;
              if (retryTimer !== null) {
                clearTimeout(retryTimer);
                retryTimer = null;
              }
            };

            const scheduleLocate = () => {
              if (locateFrame !== null) return;
              locateFrame = requestAnimationFrame(locate);
            };

            locate();
            publishRightbarWidth = locate;
            // The client applies before the shell mounts, so the first query can
            // miss the right pane. Watch until it appears (bounded: a profile
            // without the right pane must not keep a document-wide observer).
            if (panel === null && document.body !== null) {
              mountObserver = new MutationObserver(scheduleLocate);
              mountObserver.observe(document.body, { childList: true, subtree: true });
              retryTimer = setTimeout(() => {
                mountObserver?.disconnect();
                mountObserver = null;
                retryTimer = null;
              }, 10_000);
            }

            return () => {
              if (locateFrame !== null) cancelAnimationFrame(locateFrame);
              if (retryTimer !== null) clearTimeout(retryTimer);
              mountObserver?.disconnect();
              styleObserver?.disconnect();
              if (publishRightbarWidth === locate) publishRightbarWidth = null;
              root.style.removeProperty('--isl-rightbar-w');
            };
          }, 'dsh-islands-ui: rightbar width');

          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register({ name: 'shell.overlay', id: 'islands-topbar', order: -100 }, IslandsTopBar),
          );

          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register({ name: 'shell.overlay', id: 'islands-rail', order: -90 }, IslandsRail),
          );

          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register({ name: 'shell.overlay', id: 'islands-rail-settings', order: -89 }, IslandsRailSettings),
          );

          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register({ name: 'shell.overlay', id: 'islands-update', order: -87 }, IslandsUpdateButton),
          );

          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register({ name: 'shell.overlay', id: 'islands-pinned', order: -88 }, IslandsPinnedSection),
          );

          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register(
              { name: 'shell.overlay', id: 'islands-workspace-icon', order: -86 },
              IslandsWorkspaceIconDialog,
            ),
          );

          // The workspace row's context menu is a structured contribution, so
          // the action sits beside the host's rename / reveal / delete entries
          // instead of being injected into the menu DOM. The glyph is a
          // keyed occupant of the shared contextMenu.icon seat.
          ctx.slots.inject('contextMenu.icon', () =>
            ctx.slots.register(
              { name: 'contextMenu.icon', id: 'islands-workspace-icon', key: 'islands.workspaceIcon' },
              WorkspaceIconMenuGlyph,
            ),
          );

          ctx.inject(['contextMenus'], (scope) => {
            scope.effect(
              () =>
                scope.contextMenus.register({
                  id: 'islands.workspaceIcon',
                  target: 'workspace',
                  order: 150,
                  resolve: ({ workspaceId, displayTitle }) => {
                    if (!enabled || skinSuspended) return [];
                    if (document.body?.hasAttribute(ATTRIBUTE) !== true) return [];
                    const copy = currentCopy();
                    return [
                      {
                        id: 'changeIcon',
                        label: copy.changeWorkspaceIcon,
                        icon: { key: 'islands.workspaceIcon' },
                        run: () => openWorkspaceIconDialog(workspaceId, displayTitle),
                      },
                    ];
                  },
                }),
              'dsh-islands-ui: workspace icon menu action',
            );
          });

          // The model picker override is opt-in. The shipped selector renders
          // the native `.options` rows (agent team collaboration, session
          // options) that this menu does not replace, so shadowing it by default
          // would hide those controls. Registering the occupant only while the
          // switch is on keeps the native selector reachable; handing the slot
          // back when the skin steps aside means the composer never loses its
          // selector either.
          ctx.inject(['slots', 'modelDirectories', 'shortcuts'], (scope) => {
            modelDirectories = scope.modelDirectories;
            shortcutsService = scope.shortcuts;

            let slotOff = null;
            let shortcutOff = null;

            const sync = () => {
              const active = modelOverride && document.body?.hasAttribute(ATTRIBUTE) === true;
              if (active) {
                if (slotOff === null) {
                  // Single slots render the lowest priority; a negative priority
                  // shadows the shipped selector without colliding with it.
                  try {
                    slotOff = scope.slots.inject('conversation.input.model', () =>
                      scope.slots.register({ name: 'conversation.input.model', priority: -1 }, ModelPicker),
                    );
                  } catch (error) {
                    console.warn('[islands-ui] model picker override unavailable', error);
                    slotOff = null;
                  }
                }
                if (shortcutOff === null) {
                  try {
                    shortcutOff = scope.shortcuts.register({
                      id: 'islands.model.open',
                      label: () => 'Model picker',
                      aliases: [],
                      defaults: {
                        'desktop:macos': { code: 'KeyM', modifiers: ['primary', 'shift'] },
                        'desktop:windows': { code: 'KeyM', modifiers: ['primary', 'shift'] },
                        'desktop:linux': { code: 'KeyM', modifiers: ['primary', 'shift'] },
                      },
                      regions: ['page', 'editable'],
                      modals: [],
                      resolve: () => ({
                        status: 'handled',
                        run: () => window.dispatchEvent(new CustomEvent('islands:model-open')),
                      }),
                    });
                  } catch (error) {
                    console.warn('[islands-ui] model picker shortcut unavailable', error);
                    shortcutOff = null;
                  }
                }
              } else {
                if (slotOff !== null) {
                  const off = slotOff;
                  slotOff = null;
                  off();
                }
                if (shortcutOff !== null) {
                  const off = shortcutOff;
                  shortcutOff = null;
                  off();
                }
              }
            };

            ctx.effect(() => {
              sync();
              syncModelPickerOverride = sync;
              const offSetting = subscribeModelOverride(sync);
              const offEnabled = subscribe(sync);
              return () => {
                if (syncModelPickerOverride === sync) syncModelPickerOverride = null;
                offSetting();
                offEnabled();
                if (slotOff !== null) {
                  const off = slotOff;
                  slotOff = null;
                  off();
                }
                if (shortcutOff !== null) {
                  const off = shortcutOff;
                  shortcutOff = null;
                  off();
                }
              };
            }, 'dsh-islands-ui: model picker override');
          });

          // Take the workspace shortcut over at the shortcut service layer: fixed
          // input listeners run before the catalog dispatch, so the DSH
          // sidebar.left.toggle never swaps in its rail-only render tree.
          ctx.inject(['shortcuts'], (scope) => {
            shortcutsService = scope.shortcuts;

            if (typeof scope.shortcuts.observeFixedInput !== 'function') return;
            const off = scope.shortcuts.observeFixedInput((input) => {
              if (input.type !== 'keydown') return;
              if (!document.body.hasAttribute(ATTRIBUTE)) return;
              if (!workspaceShortcut) return;
              const gesture = input.gesture;
              if (gesture.code !== 'KeyB' || gesture.repeat || gesture.composing) return;
              if (!(gesture.meta || gesture.control) || gesture.alt || gesture.shift) return;
              const modal = input.context?.modal;
              if (modal !== null && modal !== undefined && modal !== 'sidebar') return;
              // Desktop delivers the platform's primary chord through the native
              // keyboard bridge, bypassing fixed input. Let that path collapse the
              // DSH and let the frame observer below convert it; intercepting both
              // would toggle twice. The secondary chord is handled here.
              const runtime = scope.shortcuts.runtime;
              const platform = scope.shortcuts.platform;
              const nativeOwned =
                runtime === 'desktop' &&
                ((platform === 'macos' && gesture.meta && !gesture.control) ||
                  (platform !== 'macos' && gesture.control && !gesture.meta));
              if (nativeOwned) return;
              input.consume();
              toggleWorkspace();
            });
            scope.effect(() => off, 'dsh-islands-ui: workspace collapse shortcut');
          });

          // The native primary chord reaches DSH's own sidebar collapse before
          // any fixed listener. Convert that collapse into the skin's workspace
          // state and restore the expanded sidebar render tree so the host rail
          // never stays on screen. Not every host collapse is a user gesture:
          // below 1024px, across a breakpoint resize, or when a narrow right
          // panel opens, the host collapses on its own. Those automatic
          // collapses always HIDE the workspace (never toggle it), so a user
          // who collapsed the workspace does not get it flipped back open by a
          // resize. `hostCollapseAction` owns that decision and is unit tested.
          //
          // Another participant can own the shell as well: a plugin that wants
          // the sidebar collapsed asks the host for it and answers every restore
          // with another collapse. Converting those turns two plugins into one
          // loop — measured at about one round a second against ds-bot's Bot
          // mode on 0.2.2-rc.5 — so the counter that decides when to stand down
          // sits on this same synchronous path. A timer would never run if the
          // loop closed inside a single task. `createYieldGuard` owns that call.
          ctx.effect(() => {
            let observer;
            let timer;
            let resizedAt = 0;

            const guard = createYieldGuard({
              schedule: (run, ms) => window.setTimeout(run, ms),
              cancel: (id) => window.clearTimeout(id),
              apply: (active) => {
                // Standing down hands the host back untouched; returning
                // re-applies the attribute the components and styles read.
                skinSuspended = !active;
                if (!active) closeWorkspaceIconDialog();
                syncAttribute();
              },
              read: () => document.querySelector(FRAME)?.hasAttribute('data-sidebar-collapsed') === true,
              isHidden: () => document.visibilityState === 'hidden',
              onChange: (state) => setYieldState(state),
              onPrompt: () => {
                if (!yieldPromptMuted) showYieldToast();
              },
            });
            yieldRetry = () => guard.retry(Date.now());

            const onResize = () => { resizedAt = Date.now(); };
            const onVisibility = () => {
              resizedAt = Date.now();
              guard.wake(Date.now());
            };
            window.addEventListener('resize', onResize);
            document.addEventListener('visibilitychange', onVisibility);

            const fix = () => {
              const frame = document.querySelector(FRAME);
              if (frame === null) return;
              const collapsed = frame.hasAttribute('data-sidebar-collapsed');
              // The guard sees every observation, including the ones it answers
              // with `skip`: while stood down it is the only thing watching for
              // the moment the sidebar stays expanded again.
              if (guard.observe(collapsed, Date.now()) !== 'convert') return;
              const action = hostCollapseAction({
                skinEnabled: document.body.hasAttribute(ATTRIBUTE),
                drawer: frame.hasAttribute('data-sidebar-drawer'),
                width: window.innerWidth,
                recentResize: resizedAt !== 0 && Date.now() - resizedAt < RESIZE_GRACE_MS,
                skinCollapsed: document.body.hasAttribute(WORKSPACE_ATTR),
              });
              if (action === 'ignore') return;
              if (action === 'clear') {
                // Drawer mode owns the workspace; the independent skin
                // collapse must never hide the drawer's workspace.
                setWorkspaceCollapsed(false);
                return;
              }
              setWorkspaceCollapsed(action === 'collapse');
              layoutService?.toggleSidebar();
            };
            const attach = () => {
              const frame = document.querySelector(FRAME);
              if (frame === null) {
                timer = window.setTimeout(attach, 200);
                return;
              }
              fix();
              observer = new MutationObserver(fix);
              observer.observe(frame, {
                attributes: true,
                attributeFilter: ['data-sidebar-collapsed', 'data-sidebar-drawer'],
              });
            };
            attach();
            return () => {
              window.clearTimeout(timer);
              guard.stop();
              yieldRetry = null;
              observer?.disconnect();
              window.removeEventListener('resize', onResize);
              document.removeEventListener('visibilitychange', onVisibility);
            };
          }, 'dsh-islands-ui: native collapse conversion');

          // Windows keeps DSH's native toggle in the caption row. The native
          // layout action closes the sidebar by setting its width to 0 and
          // reopens it at the contract default, forgetting the user's drag
          // width. Run the skin's width-preserving workspace collapse from
          // that same control instead; the native button stays where it is.
          ctx.effect(() => {
            const onClick = (event) => {
              if (!(event.target instanceof Element)) return;
              if (!document.body.hasAttribute(ATTRIBUTE)) return;
              if (!document.documentElement.hasAttribute('data-windows-titlebar')) return;
              if (!(event.target.closest(HOST.SIDEBAR_TOGGLE) instanceof HTMLElement)) return;
              // React delegates its onClick at the root; stop the click before
              // it reaches that listener so DSH's toggleSidebar never runs.
              event.preventDefault();
              event.stopImmediatePropagation();
              toggleWorkspace();
            };
            document.addEventListener('click', onClick, true);
            return () => document.removeEventListener('click', onClick, true);
          }, 'dsh-islands-ui: windows workspace toggle');
        };
        skinRegistrar = () => registerSkinChrome(ctx);

        ctx.slots.inject('settings.section', () =>
          ctx.slots.register(
            { name: 'settings.section', id: 'islands-ui', order: 30, label: 'Islands UI' },
            IslandsSettingsPage,
          ),
        );

        ctx.slots.inject('settings.section.icon', () =>
          ctx.slots.register({ name: 'settings.section.icon', id: 'islands-ui' }, IslandsSectionIcon),
        );

        if (isForced()) {
          shellStructure = detectStructure();
          setCompat({ status: 'ok', missing: [], forced: true, version: shellVersion, structure: shellStructure });
          activate();
          return;
        }
        ctx.effect(() => {
          const gate = createCompatGate({
            doc: document,
            win: window,
            missingAnchors,
            rootSlot: HOST.ROOT_SLOT,
            publish: ({ status, missing }) => {
              shellStructure = detectStructure();
              setCompat({ status, missing, forced: isForced(), version: shellVersion, structure: shellStructure });
            },
            readStored,
            showToast: showCompatibilityToast,
            dismissToast: () => {
              if (compatToastDismiss !== null) compatToastDismiss();
            },
            activate,
            warn: (message, detail) =>
              console.warn(message, { version: shellVersion, structure: shellStructure, ...detail }),
            info: (message) => console.info(message),
          });
          gate.start();
          return () => gate.stop();
        }, 'dsh-islands-ui: compatibility gate');      },
    };
  },
});
