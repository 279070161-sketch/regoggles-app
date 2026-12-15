const prototypeBoard = (() => {
  const groups = [];
  const pages = [];
  const links = [];

  function group(id, title, cols, entries) {
    const platform = id.startsWith('a-') ? 'app' : 'web';
    groups.push({ id, title, cols, platform });
    entries.forEach(([key, title, view, state]) => {
      pages.push({ id: platform + '-' + key, group: id, platform, title, view, state });
    });
  }

  group('a-core', '登录与控制台', 5, [
    ['entry', '登录入口', 'auth', 'entry'],
    ['verify', '邮箱验证码', 'auth', 'verify'],
    ['password', '密码登录', 'auth', 'password'],
    ['set-password', '设置账号密码', 'auth', 'set-password'],
    ['console', '控制台 · 空状态', 'screen', 'console'],
    ['connected', '已连接控制台', 'screen', 'connected'],
    ['switch', '切换设备', 'action', ['connected', 'open-device-menu']],
    ['live-locked', '实时预览 · 待配网', 'live', 'locked'],
    ['live', '实时预览', 'live', 'ready'],
  ]);
  group('a-scan', '蓝牙扫描与连接', 4, [
    ['scan-prep', '扫描前准备', 'scan', 'prep'],
    ['scanning', '正在扫描', 'scan', 'scanning'],
    ['scan-found', '发现设备', 'scan', 'found'],
    ['connecting', '正在连接', 'scan', 'connecting'],
    ['scan-permission', '蓝牙权限异常', 'scan', 'permission'],
    ['scan-empty', '无扫描结果', 'scan', 'empty'],
    ['connect-failed', '连接失败', 'scan', 'failed'],
    ['connect-success', '蓝牙连接成功', 'scan', 'success'],
  ]);
  group('a-wifi', 'Wi-Fi 配网', 4, [
    ['wifi-mode', '选择 Wi-Fi 模式', 'wifi', 'mode'],
    ['ap-ready', 'AP · 热点信息', 'wifi', 'ap-ready'],
    ['ap-wait', 'AP · 等待连接热点', 'wifi', 'ap-wait'],
    ['wifi-success', 'Wi-Fi 已连接', 'wifi', 'connected'],
    ['sta-select', 'STA · 选择网络', 'wifi', 'sta-select'],
    ['sta-password', 'STA · 输入密码', 'wifi', 'sta-password'],
    ['sta-connecting', 'STA · 连接中', 'wifi', 'sta-connecting'],
    ['wifi-failed', 'Wi-Fi 连接失败', 'wifi', 'wifi-failed'],
  ]);
  group('a-settings', '设备设置与固件', 6, [
    ['settings', '设备设置', 'settings'],
    ['info', '设备信息', 'settings', 'info'],
    ['rename', '修改设备名称', 'action', ['device-settings', 'rename-device', 'info']],
    ['settings-wifi', 'Wi-Fi 设置', 'settings', 'wifi'],
    ['capture', '采集种类', 'settings', 'capture'],
    ['camera', '拍摄参数', 'settings', 'camera'],
    ['ota', '固件更新', 'screen', 'ota'],
    ['ota-progress', '固件更新进度', 'ota', 'progress'],
    ['reset', '恢复出厂设置提示', 'action', ['device-settings', 'factory-reset']],
    ['unpair', '解绑设备提示', 'action', ['device-settings', 'unpair-device']],
    ['ota-local', '本地固件包提示', 'action', ['ota', 'local-firmware']],
  ]);
  group('a-files', '文件管理', 6, [
    ['files', '文件列表', 'screen', 'files'],
    ['files-select', '批量选择文件', 'click', ['files', '#select-files']],
    ['files-wifi', '文件操作 · Wi-Fi 提示', 'action', ['files', 'export-selected']],
    ['export', '导出任务提示', 'file-action', 'export-selected'],
    ['folder', '采集文件夹', 'file', 'folder'],
    ['video', '视频预览', 'file', 'video'],
    ['image', '图片预览', 'file', 'image'],
    ['audio', '音频预览', 'file', 'audio'],
    ['folder-video', '子文件 · 视频提示', 'file-child', 'video'],
    ['folder-csv', '子文件 · 传感器数据提示', 'file-child', 'csv'],
    ['folder-json', '子文件 · 采集元信息', 'file-child', 'json'],
  ]);
  group('a-profile', '个人中心', 5, [
    ['guest', '我的 · 游客', 'profile', 'guest'],
    ['profile', '我的 · 已登录', 'profile', 'signed-in'],
    ['personal', '个人资料', 'profile', 'personal'],
    ['language', '语言', 'profile', 'language'],
    ['notifications', '消息通知', 'profile', 'notifications'],
    ['profile-password', '修改密码', 'profile', 'password'],
    ['delete-account', '注销账号', 'profile', 'delete'],
    ['help', '帮助与反馈', 'profile', 'help'],
    ['about', '关于 reGoggles', 'profile', 'about'],
  ]);
  group('w-workspace', '设备入口与工作区', 3, [
    ['locked', '设备访问入口', 'locked'],
    ['password', '设备密码', 'password'],
    ['status', '设备状态', 'tab', 'status'],
    ['add', '通过 IP 添加设备', 'add'],
    ['preview', '实时预览', 'tab', 'preview'],
    ['terminal', '调试终端', 'tab', 'terminal'],
  ]);
  group('w-settings', '设备管理', 5, [
    ['menu', '设备编辑菜单', 'menu'],
    ['info', '设备信息', 'setting', 'info'],
    ['wifi-ap', 'Wi-Fi 设置 · AP', 'setting', 'wifi'],
    ['wifi-sta', 'Wi-Fi 设置 · STA', 'wifi-sta'],
    ['camera', '拍摄参数', 'setting', 'camera'],
    ['capture', '采集种类', 'setting', 'capture'],
    ['firmware', '固件更新', 'setting', 'firmware'],
    ['firmware-release', '固件版本详情', 'firmware-release'],
    ['reset', '恢复出厂设置确认', 'setting', 'reset'],
    ['unpair', '移除设备确认', 'setting', 'unpair'],
  ]);
  group('w-files', '文件列表与媒体预览', 5, [
    ['files', '文件管理', 'tab', 'files'],
    ['select', '批量选择文件', 'select'],
    ['folder', '采集文件夹', 'file', 'folder'],
    ['video', '视频预览', 'file', 'video'],
    ['image', '图片预览', 'file', 'image'],
    ['audio', '音频预览', 'file', 'audio'],
    ['camera1', '子文件 · Camera 1', 'folder-file', 'camera1'],
    ['camera2', '子文件 · Camera 2', 'folder-file', 'camera2'],
    ['imu', '子文件 · IMU', 'folder-file', 'imu'],
    ['tof', '子文件 · TOF', 'folder-file', 'tof'],
    ['timestamps', '子文件 · 时间戳', 'folder-file', 'timestamps'],
    ['metadata', '子文件 · 元数据', 'folder-file', 'metadata'],
  ]);
  group('w-reserved', '预留页面 · 无导航入口', 3, [
    ['reserved-details', '旧设备详情', 'tab', 'details'],
    ['reserved-logs', '设备日志', 'panel', 'logs'],
    ['reserved-dashboard', '旧控制台', 'panel', 'dashboard'],
    ['reserved-preview', '旧实时预览', 'panel', 'preview'],
    ['reserved-files', '旧文件管理', 'panel', 'files'],
    ['reserved-terminal', '旧终端', 'panel', 'terminal'],
    ['reserved-forward', '实时数据转发', 'panel', 'forward'],
    ['reserved-settings', '旧设备设置', 'panel', 'settings'],
  ]);

  function connect(platform, entries) {
    entries.forEach(([from, to, label, kind = 'forward']) => {
      links.push({ from: platform + '-' + from, to: platform + '-' + to, label, kind });
    });
  }
  connect('app', [
    ['entry', 'console', '暂不登录'],
    ['entry', 'verify', '邮箱继续'],
    ['entry', 'set-password', '第三方登录'],
    ['verify', 'entry', '修改邮箱或返回', 'return'],
    ['verify', 'password', '使用密码登录'],
    ['verify', 'set-password', '验证通过 · 注册或重置', 'branch'],
    ['verify', 'console', '验证通过 · 已注册', 'branch'],
    ['password', 'verify', '使用验证码或忘记密码'],
    ['password', 'entry', '返回登录入口', 'return'],
    ['password', 'console', '登录成功'],
    ['set-password', 'console', '完成设置'],
    ['console', 'scan-prep', '添加设备或查看连接帮助'],
    ['scan-prep', 'scanning', '开始扫描'],
    ['scanning', 'scan-found', '扫描完成'],
    ['console', 'scan-empty', '扫描状态预览 · 无结果', 'branch'],
    ['console', 'scan-permission', '扫描状态预览 · 权限异常', 'branch'],
    ['scan-empty', 'scanning', '重新扫描', 'return'],
    ['scan-permission', 'scanning', '授予权限', 'return'],
    ['scan-found', 'scanning', '重新扫描', 'return'],
    ['scan-found', 'connecting', '选择设备'],
    ['connecting', 'connect-success', '连接成功'],
    ['console', 'connect-failed', '扫描状态预览 · 连接失败', 'branch'],
    ['connect-failed', 'connecting', '重试连接', 'return'],
    ['connect-failed', 'scanning', '重新扫描', 'return'],
    ['connect-success', 'connected', '前往控制台'],
    ['connect-success', 'wifi-mode', '设置 Wi-Fi'],
    ['connected', 'switch', '点击当前设备'],
    ['switch', 'connected', '关闭或切换设备', 'return'],
    ['switch', 'scan-prep', '添加设备'],
    ['connected', 'live-locked', '打开实时预览 · 未配网', 'branch'],
    ['connected', 'live', '打开实时预览 · 已配网'],
    ['live-locked', 'wifi-mode', '连接 Wi-Fi'],
    ['live-locked', 'camera', '拍摄参数'],
    ['live-locked', 'connected', '返回', 'return'],
    ['live', 'connected', '返回', 'return'],
    ['connected', 'settings', '设备设置'],
    ['settings', 'connected', '返回', 'return'],
    ['settings', 'ota', '固件更新'],
    ['settings', 'reset', '恢复出厂设置'],
    ['settings', 'unpair', '解绑设备'],
    ['info', 'rename', '修改设备名称'],
    ['rename', 'info', '保存或取消', 'return'],
    ['live', 'camera', '拍摄参数'],
    ['ota', 'settings', '返回', 'return'],
    ['ota', 'ota-local', '选择本地固件包'],
    ['ota', 'wifi-mode', '连接 Wi-Fi 并更新'],
    ['ota', 'ota-progress', '已连接 Wi-Fi · 开始更新', 'branch'],
    ['ota-progress', 'settings', '返回', 'return'],
    ['ota-local', 'ota', '关闭提示', 'return'],
    ['settings-wifi', 'wifi-mode', '管理连接'],
    ['wifi-mode', 'ap-ready', 'AP 直连'],
    ['wifi-mode', 'sta-select', 'STA 局域网'],
    ['ap-ready', 'ap-wait', '前往系统 Wi-Fi 设置'],
    ['ap-wait', 'ap-ready', '查看网络信息', 'return'],
    ['ap-ready', 'wifi-mode', '返回', 'return'],
    ['ap-wait', 'wifi-success', '我已返回 App'],
    ['sta-select', 'sta-password', '选择或输入网络'],
    ['sta-select', 'wifi-mode', '返回', 'return'],
    ['sta-password', 'sta-select', '返回', 'return'],
    ['sta-password', 'sta-connecting', '连接网络'],
    ['sta-connecting', 'wifi-success', '连接成功'],
    ['sta-connecting', 'wifi-failed', '密码错误', 'branch'],
    ['wifi-failed', 'sta-password', '检查密码并重试', 'return'],
    ['wifi-failed', 'ap-ready', '切换到 AP 直连'],
    ['wifi-success', 'connected', '完成 · 配对后进入控制台', 'return'],
    ['wifi-success', 'live', '完成 · 返回已连网预览', 'return'],
    ['wifi-success', 'files', '完成 · 返回文件列表', 'return'],
    ['wifi-success', 'ota', '完成 · 返回固件更新', 'return'],
    ['wifi-success', 'settings', '完成 · 返回设备设置', 'return'],
    ['files', 'switch', '点击当前设备'],
    ['switch', 'files', '从文件入口打开时返回文件', 'return'],
    ['files', 'files-select', '选择'],
    ['files', 'files-wifi', '浏览未导出文件 · 未配网', 'branch'],
    ['files-select', 'files-wifi', '导出所选 · 未配网', 'branch'],
    ['files-select', 'export', '导出所选 · 已配网'],
    ['files-select', 'files', '完成或取消选择', 'return'],
    ['files-wifi', 'wifi-mode', '连接 Wi-Fi'],
    ['files-wifi', 'files', '稍后', 'return'],
    ['export', 'files-select', '从批量选择导出后关闭提示', 'return'],
    ['export', 'files', '从预览导出后关闭提示', 'return'],
    ['guest', 'entry', '登录'],
    ['profile', 'entry', '退出登录', 'return'],
  ]);

  connect('app', ['scan-prep', 'scanning', 'scan-found', 'connecting', 'scan-empty', 'scan-permission', 'connect-failed'].map(key =>
    [key, 'console', '关闭 · 返回扫描前所在页面', 'return']));
  connect('app', ['info', 'settings-wifi', 'capture', 'camera'].flatMap(key => [
    ['settings', key, '打开' + pages.find(page => page.id === 'app-' + key).title],
    [key, 'settings', '返回', 'return'],
  ]));
  connect('app', ['reset', 'unpair'].map(key => [key, 'settings', '关闭提示', 'return']));
  connect('app', ['folder', 'video', 'image', 'audio'].flatMap(key => [
    ['files', key, '打开' + pages.find(page => page.id === 'app-' + key).title],
    [key, 'files', '关闭预览', 'return'],
    [key, 'files-wifi', '导出 · 未配网', 'branch'],
    [key, 'export', '导出 · 已配网'],
  ]));
  connect('app', ['folder-video', 'folder-csv', 'folder-json'].flatMap(key => [
    ['folder', key, '打开子文件'],
    [key, 'files', '关闭提示', 'return'],
  ]));
  connect('app', ['console', 'connected', 'files', 'guest', 'profile'].flatMap(from =>
    ['connected', 'files', 'guest', 'profile'].filter(to => to !== from && !(from === 'guest' && to === 'profile') && !(from === 'profile' && to === 'guest')).map(to =>
      [from, to, {
        connected: '底部导航 · 控制台',
        files: '底部导航 · 文件',
        guest: '底部导航 · 我的（游客）',
        profile: '底部导航 · 我的（已登录）',
      }[to], 'nav'])));
  connect('app', ['personal', 'language', 'notifications', 'profile-password', 'delete-account', 'help', 'about'].flatMap(key => [
    ['profile', key, '打开' + pages.find(page => page.id === 'app-' + key).title],
    [key, 'profile', '返回我的', 'return'],
    ...(['language', 'help', 'about'].includes(key) ? [['guest', key, '打开页面']] : []),
  ]));

  connect('web', [
    ['locked', 'password', '输入设备密码'],
    ['password', 'status', '密码正确 · 进入设备'],
    ['password', 'locked', '取消', 'return'],
    ['status', 'add', '设备列表 · 添加'],
    ['add', 'status', '关闭添加弹窗', 'return'],
    ['add', 'password', '连接新 IP 设备', 'branch'],
    ['status', 'menu', '点击设备旁的编辑按钮'],
    ['menu', 'status', '关闭菜单', 'return'],
    ['wifi-ap', 'wifi-sta', '切换 STA 局域网'],
    ['wifi-sta', 'wifi-ap', '切回 AP 直连', 'return'],
    ['wifi-sta', 'status', '返回设备状态', 'return'],
    ['firmware', 'firmware-release', '查看新版本'],
    ['firmware-release', 'status', '返回设备状态', 'return'],
    ['files', 'select', '选择'],
    ['select', 'files', '取消选择', 'return'],
  ]);
  connect('web', ['status', 'preview', 'files', 'terminal'].flatMap(from =>
    ['status', 'preview', 'files', 'terminal'].filter(to => to !== from).map(to =>
      [from, to, '设备标签 · ' + pages.find(page => page.id === 'web-' + to).title, 'nav'])));
  connect('web', ['info', 'wifi-ap', 'capture', 'camera', 'firmware', 'reset', 'unpair'].flatMap(key => [
    ['menu', key, '打开' + pages.find(page => page.id === 'web-' + key).title],
    [key, 'status', '返回设备状态', 'return'],
  ]));
  connect('web', ['folder', 'video', 'image', 'audio'].flatMap(key => [
    ['files', key, '打开' + pages.find(page => page.id === 'web-' + key).title],
    [key, 'files', '返回文件列表', 'return'],
  ]));
  connect('web', ['camera1', 'camera2', 'imu', 'tof', 'timestamps', 'metadata'].flatMap(key => [
    ['folder', key, '打开子文件'],
    [key, 'folder', '返回采集文件夹', 'return'],
  ]));

  return { groups, pages, links };
})();
