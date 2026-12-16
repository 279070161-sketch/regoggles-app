(() => {
  const onReady = (callback) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else {
      callback();
    }
  };

  const textOf = (element) => (element?.textContent || "").replace(/\s+/g, " ").trim();

  onReady(() => {
    const thermometer = document.querySelector('.web-status-thermo');
    if (thermometer) {
      thermometer.innerHTML = '<svg viewBox="0 0 64 72" aria-hidden="true"><rect x="24" y="5" width="16" height="47" rx="8" fill="#fff" stroke="#dfe7dc" stroke-width="5"/><path d="M32 24v33" stroke="#8fc31f" stroke-width="8" stroke-linecap="round"/><circle cx="32" cy="55" r="12" fill="#8fc31f" stroke="#f7faf7" stroke-width="4"/></svg>';
      const value = thermometer.nextElementSibling?.querySelector('b');
      if (value) value.textContent = '41° · 状态正常';
    }
    const deviceMenuItems = [
      ['info', '设备信息'], ['wifi', 'Wi-Fi 设置'], ['capture', '采集种类'],
      ['camera', '拍摄参数'], ['tof', 'ToF 测距'], ['firmware', '固件更新'], ['reset', '恢复出厂设置'], ['unpair', '移除设备']
    ];
    const deviceSettings = new Map();
    const settingsFor = (device) => {
      const id = device.dataset.openDevice;
      if (!deviceSettings.has(id)) {
        let saved = {};
        try { saved = JSON.parse(localStorage.getItem(`regoggles-web-settings-${id}`) || '{}'); } catch { /* Ignore invalid prototype data. */ }
        const validRes = ['1280×720', '1920×1080', '3840×2160'];
        const pickRes = (val, fallback) => (validRes.includes(val) ? val : fallback);
        deviceSettings.set(id, {
          camera2: saved.camera2 !== false, imu: saved.imu !== false, tof: saved.tof === true,
          cameras: {
            camera1: {
              resolution: pickRes(saved.cameras?.camera1?.resolution, '1920×1080'),
              videoCodec: saved.cameras?.camera1?.videoCodec || 'H.264',
              frameRate: saved.cameras?.camera1?.frameRate || '30 fps',
            },
            camera2: {
              resolution: pickRes(saved.cameras?.camera2?.resolution, '1280×720'),
              videoCodec: saved.cameras?.camera2?.videoCodec || 'H.264',
              frameRate: saved.cameras?.camera2?.frameRate || '30 fps',
            },
          },
          wifiMode: saved.wifiMode || 'ap',
          wifiConnected: saved.wifiConnected === true,
          wifiNetwork: saved.wifiNetwork || ''
        });
      }
      return deviceSettings.get(id);
    };
    const renderEditableSettings = (page, target, device) => {
      const values = settingsFor(device);
      const form = document.createElement('form');
      form.className = 'web-device-edit-form';
      if (target === 'capture') {
        const note = document.createElement('p');
        note.textContent = 'Camera 1 为必选项，其他采集模块可按需启用。';
        form.append(note);
        const dropdown = document.createElement('details');
        dropdown.className = 'web-capture-dropdown';
        const summary = document.createElement('summary');
        dropdown.append(summary);
        [['Camera 1', 'camera1', true, true], ['Camera 2', 'camera2', values.camera2], ['IMU', 'imu', values.imu], ['TOF', 'tof', values.tof]].forEach(([label, key, checked, required]) => {
          const row = document.createElement('label');
          row.className = 'web-device-option';
          const input = document.createElement('input');
          input.type = 'checkbox'; input.name = key; input.checked = checked; input.disabled = Boolean(required);
          const copy = document.createElement('span');
          copy.textContent = label;
          if (required) {
            const hint = document.createElement('small'); hint.textContent = '必选'; copy.append(hint);
          }
          row.append(input, copy); dropdown.append(row);
        });
        const updateSummary = () => {
          const selected = ['Camera 1', ...[['Camera 2', 'camera2'], ['IMU', 'imu'], ['TOF', 'tof']].filter(([, key]) => dropdown.querySelector(`[name="${key}"]`).checked).map(([label]) => label)];
          summary.textContent = selected.join('、');
        };
        dropdown.addEventListener('change', updateSummary);
        updateSummary();
        form.append(dropdown);
      } else {
        let activeCam = 'camera1';
        const tabs = document.createElement('div');
        tabs.className = 'web-camera-tabs';
        tabs.setAttribute('role', 'tablist');
        tabs.setAttribute('aria-label', '镜头切换');
        [['camera1', 'Camera 1'], ['camera2', 'Camera 2']].forEach(([camKey, camLabel]) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('role', 'tab');
          btn.dataset.webCamTab = camKey;
          btn.textContent = camLabel;
          btn.classList.toggle('is-active', camKey === activeCam);
          btn.setAttribute('aria-selected', String(camKey === activeCam));
          btn.addEventListener('click', () => {
            if (activeCam === camKey) return;
            ['resolution', 'videoCodec', 'frameRate'].forEach((k) => { values.cameras[activeCam][k] = form.elements[k].value; });
            activeCam = camKey;
            tabs.querySelectorAll('button').forEach((b) => {
              const on = b.dataset.webCamTab === activeCam;
              b.classList.toggle('is-active', on);
              b.setAttribute('aria-selected', String(on));
            });
            ['resolution', 'videoCodec', 'frameRate'].forEach((k) => {
              form.elements[k].value = values.cameras[activeCam][k];
              form.elements[k].dispatchEvent(new Event('change', { bubbles: true }));
            });
            feedback.textContent = '';
          });
          tabs.append(btn);
        });
        form.append(tabs);
        form.dataset.activeCam = activeCam;
        const fields = [
          ['resolution', '分辨率', ['1280×720', '1920×1080', '3840×2160']],
          ['videoCodec', '视频编码', ['H.264', 'H.265']],
          ['frameRate', '视频帧率', ['30 fps', '60 fps']]
        ];
        fields.forEach(([key, label, options]) => {
          const row = document.createElement('label'); row.className = 'web-device-select-row';
          const name = document.createElement('span'); name.textContent = label;
          const select = document.createElement('select'); select.name = key;
          options.forEach((value) => { const option = document.createElement('option'); option.value = value; option.textContent = value; select.append(option); });
          select.value = values.cameras[activeCam][key];
          row.append(name, select); form.append(row);
        });
        form._getActiveCam = () => activeCam;
      }
      const save = document.createElement('button');
      save.type = 'submit'; save.className = 'web-primary'; save.textContent = '保存设置';
      const feedback = document.createElement('span');
      feedback.className = 'web-device-setting-feedback'; feedback.setAttribute('role', 'status');
      form.append(save, feedback);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (target === 'capture') {
          values.camera2 = form.elements.camera2.checked;
          values.imu = form.elements.imu.checked;
          values.tof = form.elements.tof.checked;
          feedback.textContent = '设置已保存（原型演示）';
        } else {
          const cam = form._getActiveCam ? form._getActiveCam() : 'camera1';
          ['resolution', 'videoCodec', 'frameRate'].forEach((key) => { values.cameras[cam][key] = form.elements[key].value; });
          feedback.textContent = `${cam === 'camera1' ? 'Camera 1' : 'Camera 2'} 参数已保存`;
        }
        localStorage.setItem(`regoggles-web-settings-${device.dataset.openDevice}`, JSON.stringify(values));
      });
      page.append(form);
    };
    const renderWifiSettings = (page, device) => {
      const values = settingsFor(device);
      const section = document.createElement('section');
      section.className = 'web-wifi-settings';
      section.innerHTML = '<p>选择 Wi‑Fi 模式，用于实时预览、文件导出和固件更新。</p><div class="web-wifi-modes" role="group" aria-label="Wi-Fi 模式"><button type="button" data-wifi-mode="ap"><strong>AP 直连</strong><small>直连眼镜热点，无需路由器</small></button><button type="button" data-wifi-mode="sta"><strong>STA 局域网</strong><small>电脑与眼镜加入同一 2.4 GHz 网络</small></button></div><div class="web-wifi-current"><span>当前网络</span><strong data-web-wifi-current></strong></div><div class="web-wifi-ap" data-web-wifi-ap><div><small>热点名称</small><strong data-web-wifi-ssid></strong></div><div><small>动态密码</small><strong>RG-6K8P2Q</strong></div><p>在电脑系统的 Wi‑Fi 设置中连接眼镜热点。</p></div><form class="web-wifi-sta" data-web-wifi-sta hidden><label>2.4 GHz 网络<select name="ssid"><option value="Seeed-Office-2.4G">Seeed-Office-2.4G</option><option value="Lab-IoT">Lab-IoT</option><option value="manual">手动输入</option></select></label><label data-web-wifi-manual hidden>网络名称<input name="manualSsid" autocomplete="off" placeholder="输入 2.4 GHz 网络名称"></label><label>网络密码<input name="password" type="password" autocomplete="new-password" placeholder="至少 8 位"></label></form><div class="web-wifi-actions"><button type="button" class="web-primary" data-web-wifi-connect>连接</button><button type="button" data-web-wifi-disconnect hidden>断开连接</button></div><span class="web-device-setting-feedback" data-web-wifi-feedback role="status"></span>';
      page.append(section);
      const modes = section.querySelectorAll('[data-wifi-mode]');
      const ap = section.querySelector('[data-web-wifi-ap]');
      const sta = section.querySelector('[data-web-wifi-sta]');
      const current = section.querySelector('[data-web-wifi-current]');
      const feedback = section.querySelector('[data-web-wifi-feedback]');
      const render = () => {
        modes.forEach((button) => { const active = button.dataset.wifiMode === values.wifiMode; button.classList.toggle('is-active', active); button.setAttribute('aria-pressed', String(active)); });
        ap.hidden = values.wifiMode !== 'ap';
        sta.hidden = values.wifiMode !== 'sta';
        section.querySelector('[data-web-wifi-ssid]').textContent = device.dataset.deviceName || 'reGoggles';
        current.textContent = values.wifiConnected ? `${values.wifiNetwork} · ${values.wifiMode === 'ap' ? 'AP 直连' : 'STA 局域网'}` : '未连接';
        section.querySelector('[data-web-wifi-connect]').textContent = values.wifiConnected ? '重新连接' : '连接';
        section.querySelector('[data-web-wifi-disconnect]').hidden = !values.wifiConnected;
      };
      const persist = () => localStorage.setItem(`regoggles-web-settings-${device.dataset.openDevice}`, JSON.stringify(values));
      modes.forEach((button) => button.addEventListener('click', () => {
        if (values.wifiMode === button.dataset.wifiMode) return;
        values.wifiMode = button.dataset.wifiMode;
        values.wifiConnected = false;
        values.wifiNetwork = '';
        persist(); render(); feedback.textContent = '已切换连接模式（原型演示）';
      }));
      const ssid = sta.elements.ssid;
      sta.addEventListener('submit', (event) => { event.preventDefault(); section.querySelector('[data-web-wifi-connect]').click(); });
      ssid.addEventListener('change', () => { section.querySelector('[data-web-wifi-manual]').hidden = ssid.value !== 'manual'; });
      section.querySelector('[data-web-wifi-connect]').addEventListener('click', () => {
        if (values.wifiMode === 'sta') {
          const network = ssid.value === 'manual' ? sta.elements.manualSsid.value.trim() : ssid.value;
          if (!network) { feedback.textContent = '请输入网络名称'; return; }
          if (sta.elements.password.value.length < 8) { feedback.textContent = '请输入至少 8 位网络密码'; return; }
          values.wifiNetwork = network;
          sta.elements.password.value = '';
        } else {
          values.wifiNetwork = device.dataset.deviceName || 'reGoggles';
        }
        values.wifiConnected = true;
        persist(); render(); feedback.textContent = '连接状态已更新（原型演示）';
      });
      section.querySelector('[data-web-wifi-disconnect]').addEventListener('click', () => {
        values.wifiConnected = false; values.wifiNetwork = '';
        persist(); render(); feedback.textContent = '已断开（原型演示）';
      });
      render();
    };
    document.querySelectorAll('.web-side-device').forEach((device) => {
      device.querySelector('i')?.remove();
      const container = document.createElement('div');
      container.className = 'web-device-entry';
      device.parentNode.insertBefore(container, device);
      container.appendChild(device);
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'web-device-edit';
      edit.setAttribute('aria-label', `编辑 ${device.dataset.deviceName || '设备'}`);
      edit.setAttribute('aria-expanded', 'false');
      edit.disabled = !device.querySelector('.is-found');
      if (edit.disabled) edit.title = '未发现的设备无法编辑';
      edit.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11L4 20Z"/><path d="m14.5 6.5 3 3"/></svg>';
      const menu = document.createElement('div');
      menu.className = 'web-device-menu';
      menu.hidden = true;
      deviceMenuItems.forEach(([key, label]) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.textContent = label;
        item.dataset.deviceMenuTarget = key;
        if (key === 'reset' || key === 'unpair') item.classList.add('is-danger');
        menu.appendChild(item);
      });
      container.append(edit, menu);
      edit.addEventListener('click', (event) => {
        if (!device.querySelector('.is-found')) return;
        if (authorizedWebDevice !== device.dataset.openDevice) {
          requestWebDeviceAccess(device, () => edit.click());
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        document.querySelectorAll('.web-device-menu').forEach((other) => { if (other !== menu) other.hidden = true; });
        menu.hidden = !menu.hidden;
        edit.setAttribute('aria-expanded', String(!menu.hidden));
      });
      menu.addEventListener('click', (event) => {
        const item = event.target.closest('[data-device-menu-target]');
        if (!item) return;
        if (!device.querySelector('.is-found')) return;
        event.preventDefault();
        event.stopPropagation();
        menu.hidden = true;
        edit.setAttribute('aria-expanded', 'false');
        device.click();
        const target = item.dataset.deviceMenuTarget;
        const routeTitle = document.querySelector('[data-web-settings-title]');
        if (routeTitle) routeTitle.textContent = item.textContent;
        document.querySelector('[data-drawer-tab="details"]')?.click();
        const customPage = document.querySelector('[data-web-device-setting-page]');
        if (customPage) customPage.hidden = true;
        const main = document.querySelector('[data-device-details-main]');
        if (main) main.hidden = false;
        document.querySelectorAll('[data-setting-panel]').forEach((panel) => { panel.hidden = true; });
        if (target === 'info') return;
        if (target === 'reset' || target === 'unpair') {
          document.querySelector(`[data-setting-open="${target}"]`)?.click();
          return;
        }
        if (target === 'firmware') {
          document.querySelector('[data-setting-open="firmware"]')?.click();
          return;
        }
        if (main) main.hidden = true;
        let page = document.querySelector('[data-web-device-setting-page]');
        if (!page) {
          page = document.createElement('section');
          page.className = 'web-device-setting-page';
          page.dataset.webDeviceSettingPage = '';
          document.querySelector('[data-drawer-pane="details"]')?.appendChild(page);
        }
        page.replaceChildren();
        const back = document.createElement('button');
        back.type = 'button'; back.className = 'setting-page-back'; back.textContent = '‹ 返回设备详情';
        back.addEventListener('click', () => document.querySelector('[data-web-settings-back]')?.click());
        if (target === 'wifi') {
          page.append(back);
          renderWifiSettings(page, device);
          page.hidden = false;
          return;
        }
        if (target === 'capture' || target === 'camera') {
          page.append(back);
          renderEditableSettings(page, target, device);
          page.hidden = false;
          return;
        }
        if (target === 'tof') {
          page.append(back);
          const tofRoot = document.createElement('section');
          tofRoot.className = 'studio-web-tof-view';
          tofRoot.innerHTML = `
            <p class="studio-web-tof-note">和外接相机共用一条 MIPI 通路。外接相机在预览或录像时要先停掉；内置相机可以同时开。</p>
            <div class="studio-web-tof-layout">
              <div class="studio-web-tof-main">
                <div class="studio-web-tof-stage"><canvas class="studio-web-tof-canvas" data-web-tof-canvas width="540" height="420" aria-label="ToF 深度热力图"></canvas></div>
                <div class="studio-web-tof-metrics">
                  <div><small>最近</small><strong>388 mm</strong></div>
                  <div><small>平均</small><strong>1.76 m</strong></div>
                  <div><small>有效区</small><strong>100%</strong></div>
                  <div><small>帧率</small><strong data-web-tof-fps>30.0 Hz · 484</strong></div>
                </div>
                <div class="studio-web-tof-bar">
                  <label class="studio-web-tof-rate"><span>帧率</span><select data-web-tof-rate><option value="15">15 Hz</option><option value="30" selected>30 Hz</option><option value="60">60 Hz</option></select></label>
                  <label class="studio-web-tof-check"><input type="checkbox" data-web-tof-mirror><span class="studio-web-checkbox" aria-hidden="true"><svg class="studio-icon" viewBox="0 0 256 256"><path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z"/></svg></span><span>镜像（左右）</span></label>
                  <label class="studio-web-tof-check"><input type="checkbox" data-web-tof-flip><span class="studio-web-checkbox" aria-hidden="true"><svg class="studio-icon" viewBox="0 0 256 256"><path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z"/></svg></span><span>翻转（上下）</span></label>
                  <button type="button" class="web-primary studio-web-tof-toggle" data-web-tof-toggle>停止测距</button>
                </div>
              </div>
              <aside class="studio-web-tof-channel">
                <h4>通路</h4>
                <div><span>通路</span><strong data-web-tof-status>测距中</strong></div>
                <div><span>帧周期</span><strong data-web-tof-period>33.3 ms</strong></div>
                <div><span>概要</span><strong>5 Hz</strong></div>
                <div><span>测距区</span><strong>54 × 42</strong></div>
              </aside>
            </div>`;
          const canvas = tofRoot.querySelector('[data-web-tof-canvas]');
          if (canvas) {
            const ctx = canvas.getContext('2d');
            const cols = 54, rows = 42, cw = canvas.width / cols, ch = canvas.height / rows;
            for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                const nx = c / cols, ny = r / rows;
                let h = 296 - ny * 26 - nx * 16, s = 44 + ny * 10, l = 39 + (1 - ny) * 9 - Math.abs(nx - 0.52) * 8;
                if (nx < 0.14 + (ny > 0.72 ? 0.05 : 0) && ny > 0.48) {
                  h = 355; s = 74; l = 52;
                  if (nx < 0.035 && ny > 0.93) { h = 0; s = 0; l = 99; }
                } else if (nx > 0.44 && nx < 0.56 && ny > 0.45) {
                  h = 315; s = 42; l = 47;
                }
                ctx.fillStyle = `hsl(${h.toFixed(1)}, ${s.toFixed(1)}%, ${l.toFixed(1)}%)`;
                ctx.fillRect(c * cw, r * ch, Math.ceil(cw), Math.ceil(ch));
              }
            }
          }
          const stage = tofRoot.querySelector('.studio-web-tof-stage');
          const mirrorIn = tofRoot.querySelector('[data-web-tof-mirror]');
          const flipIn = tofRoot.querySelector('[data-web-tof-flip]');
          const rateSel = tofRoot.querySelector('[data-web-tof-rate]');
          const toggleBtn = tofRoot.querySelector('[data-web-tof-toggle]');
          const statusEl = tofRoot.querySelector('[data-web-tof-status]');
          const periodEl = tofRoot.querySelector('[data-web-tof-period]');
          const fpsEl = tofRoot.querySelector('[data-web-tof-fps]');
          let running = true;
          const syncXform = () => {
            if (canvas) canvas.style.transform = `scale(${mirrorIn.checked ? -1 : 1}, ${flipIn.checked ? -1 : 1})`;
          };
          const syncRate = () => {
            const hz = Number(rateSel.value || 30);
            periodEl.textContent = `${(1000 / hz).toFixed(1)} ms`;
            fpsEl.textContent = running ? `${hz.toFixed(1)} Hz · 484` : '0.0 Hz · 0';
          };
          mirrorIn.addEventListener('change', syncXform);
          flipIn.addEventListener('change', syncXform);
          rateSel.addEventListener('change', syncRate);
          toggleBtn.addEventListener('click', () => {
            running = !running;
            toggleBtn.textContent = running ? '停止测距' : '开始测距';
            statusEl.textContent = running ? '测距中' : '已停止';
            stage.classList.toggle('is-paused', !running);
            syncRate();
          });
          page.append(tofRoot);
          page.hidden = false;
          return;
        }
        page.append(back); page.hidden = false;
      });
    });
    const sideDevices = document.querySelector('.web-sidebar-devices');
    if (sideDevices) {
      Array.from(sideDevices.children).sort((a, b) => Number(Boolean(b.querySelector('.is-found'))) - Number(Boolean(a.querySelector('.is-found')))).forEach((entry) => sideDevices.appendChild(entry));
    }
    document.querySelectorAll('[data-drawer-tab]').forEach((tab) => tab.addEventListener('click', () => {
      const page = document.querySelector('[data-web-device-setting-page]');
      if (page) page.hidden = true;
      document.querySelectorAll('[data-setting-panel]').forEach((panel) => { panel.hidden = true; });
      const main = document.querySelector('[data-device-details-main]');
      if (main) main.hidden = false;
    }));
    document.querySelector('[data-web-settings-back]')?.addEventListener('click', () => {
      document.querySelector('[data-drawer-tab="status"]')?.click();
    });
    const routeBack = document.querySelector('[data-web-settings-back]');
    if (routeBack) {
      routeBack.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5-7 7 7 7"/></svg>';
      routeBack.setAttribute('title', '返回设备状态');
    }
    const filePane = document.querySelector('[data-drawer-pane="files"]');
    const fileListView = filePane?.querySelector('[data-drawer-file-list-view]');
    const fileList = fileListView?.querySelector('.drawer-file-list');
    if (fileListView && fileList) {
      const toolbar = document.createElement('div');
      toolbar.className = 'web-file-select-toolbar';
      toolbar.innerHTML = '<div><button type="button" data-web-file-select>选择</button><button type="button" data-web-file-export hidden disabled>导出所选（0）</button><button type="button" data-web-file-cancel hidden>取消</button></div>';
      fileListView.insertBefore(toolbar, fileList);
      const select = toolbar.querySelector('[data-web-file-select]');
      const exportButton = toolbar.querySelector('[data-web-file-export]');
      const cancel = toolbar.querySelector('[data-web-file-cancel]');
      const selectAll = document.createElement('button');
      selectAll.type = 'button';
      selectAll.textContent = '全选';
      selectAll.hidden = true;
      selectAll.setAttribute('aria-pressed', 'false');
      toolbar.firstElementChild.prepend(selectAll);
      const entries = Array.from(fileList.querySelectorAll('[data-drawer-file]')).map((button) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'web-selectable-file';
        button.parentNode.insertBefore(wrapper, button);
        wrapper.appendChild(button);
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'web-file-checkbox';
        checkbox.setAttribute('aria-label', `选择 ${button.querySelector('span')?.firstChild?.textContent?.trim() || '文件'}`);
        checkbox.hidden = true;
        wrapper.prepend(checkbox);
        return { button, checkbox };
      });
      const update = () => {
        const count = entries.filter(({ checkbox }) => checkbox.checked).length;
        exportButton.textContent = `导出所选（${count}）`;
        exportButton.disabled = count === 0;
        const allChecked = entries.length > 0 && count === entries.length;
        selectAll.textContent = allChecked ? '取消全选' : '全选';
        selectAll.setAttribute('aria-pressed', String(allChecked));
      };
      selectAll.addEventListener('click', () => {
        const checked = !entries.every(({ checkbox }) => checkbox.checked);
        entries.forEach(({ checkbox }) => { checkbox.checked = checked; });
        update();
      });
      entries.forEach(({ button, checkbox }) => {
        checkbox.addEventListener('change', update);
        button.addEventListener('click', (event) => {
          if (select.hidden) {
            event.preventDefault();
            event.stopImmediatePropagation();
            checkbox.checked = !checkbox.checked;
            update();
          }
        }, true);
      });
      select.addEventListener('click', () => {
        select.hidden = true; exportButton.hidden = false; cancel.hidden = false;
        selectAll.hidden = false;
        entries.forEach(({ checkbox }) => { checkbox.hidden = false; });
        update();
      });
      cancel.addEventListener('click', () => {
        select.hidden = false; exportButton.hidden = true; cancel.hidden = true;
        selectAll.hidden = true;
        entries.forEach(({ checkbox }) => { checkbox.checked = false; checkbox.hidden = true; });
        update();
      });
      exportButton.addEventListener('click', () => {
        if (exportButton.disabled) return;
        exportButton.textContent = '已加入导出队列';
        window.setTimeout(() => { cancel.click(); }, 1200);
      });
    }
    document.addEventListener('click', (event) => {
      if (event.target.closest('.web-device-edit, .web-device-menu')) return;
      document.querySelectorAll('.web-device-menu').forEach((menu) => { menu.hidden = true; });
      document.querySelectorAll('.web-device-edit').forEach((edit) => edit.setAttribute('aria-expanded', 'false'));
    });
    const languageButtons = document.querySelectorAll('[data-web-language]');
    const setWebLanguage = (language) => {
      languageButtons.forEach((button) => button.classList.toggle('is-active', button.dataset.webLanguage === language));
      const title = document.querySelector('[data-web-list-title]');
      if (title) title.textContent = language === 'en' ? 'Devices' : '设备列表';
      const exportLabel = document.querySelector('[data-export-devices-label]');
      if (exportLabel) exportLabel.textContent = language === 'en' ? 'Export device list' : '导出设备列表';
      const labels = { status: ['设备状态', 'Device Status'], details: ['设备详情', 'Device Details'], preview: ['实时预览', 'Live Preview'], files: ['文件管理', 'Files'], terminal: ['终端', 'Terminal'] };
      Object.entries(labels).forEach(([key, values]) => {
        const tab = document.querySelector(`[data-drawer-tab="${key}"]`);
        if (tab) tab.textContent = values[language === 'en' ? 1 : 0];
      });
      const storage = document.querySelector('[data-web-file-storage]');
      if (storage) {
        storage.setAttribute('aria-label', language === 'en' ? 'Device storage' : '设备存储');
        storage.querySelector('[data-storage-label]').textContent = language === 'en' ? 'Device storage' : '设备存储';
        storage.querySelector('[data-storage-breakdown]').textContent = language === 'en'
          ? 'Video 21.4 GB · Data 13.8 GB · Other 7.6 GB'
          : '视频 21.4 GB · 数据 13.8 GB · 其他 7.6 GB';
        storage.querySelector('[role="progressbar"]').setAttribute('aria-label', language === 'en' ? 'Storage used' : '设备存储使用率');
      }
      localStorage.setItem('regoggles-web-language', language);
    };
    languageButtons.forEach((button) => button.addEventListener('click', () => setWebLanguage(button.dataset.webLanguage)));
    document.querySelector('[data-export-web-devices]')?.addEventListener('click', () => {
      const english = localStorage.getItem('regoggles-web-language') === 'en';
      const headings = english
        ? ['Device name', 'Serial number', 'Discovery status', 'Connection', 'IP address']
        : ['设备名称', '序列号', '发现状态', '连接方式', 'IP 地址'];
      const rows = Array.from(document.querySelectorAll('.web-sidebar-devices .web-side-device')).map((device) => [
        device.dataset.deviceName || '',
        device.dataset.deviceSerial || '',
        device.querySelector('.is-found') ? (english ? 'Discovered' : '已发现') : (english ? 'Not discovered' : '未发现'),
        device.dataset.deviceConnection || '',
        device.dataset.deviceIp || ''
      ]);
      const csvValue = (value) => `"${String(value).replace(/^[\s]*[=+\-@]/, (prefix) => `'${prefix}`).replace(/"/g, '""')}"`;
      const csv = '\uFEFF' + [headings, ...rows].map((row) => row.map(csvValue).join(',')).join('\r\n');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `regoggles-devices-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    const style = document.createElement("style");
    style.textContent = `
      .device-terminal-panel { padding: 22px 0 40px; }
      .device-terminal-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin: 0 0 18px; }
      .device-terminal-head p { margin: 0; color: #667067; font-size: 14px; line-height: 1.6; }
      .device-terminal-status { flex: 0 0 auto; color: #5d8e00; font-weight: 700; white-space: nowrap; }
      .device-terminal-quick { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
      .device-terminal-quick span { margin-right: 4px; color: #7b857d; font-size: 13px; }
      .device-terminal-quick button,
      .device-terminal-clear { min-height: 34px; padding: 0 13px; border: 1px solid #dfe4df; border-radius: 8px; background: #fff; color: #4d554f; font-size: 13px; }
      .device-terminal-quick button:hover,
      .device-terminal-clear:hover { border-color: #a8ca63; background: #f7faf2; color: #587f0d; }
      .device-terminal-shell { min-height: 440px; border-radius: 12px; background: #132019; color: #dce4de; overflow: hidden; box-shadow: inset 0 0 0 1px rgba(255,255,255,.04); }
      .device-terminal-bar { display: flex; align-items: center; justify-content: space-between; height: 44px; padding: 0 18px; border-bottom: 1px solid rgba(255,255,255,.1); color: #aeb9b1; font: 12px/1 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .device-terminal-output { height: 330px; padding: 18px 20px; overflow: auto; font: 14px/1.8 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .device-terminal-line { white-space: pre-wrap; word-break: break-word; }
      .device-terminal-line.command { color: #ffffff; }
      .device-terminal-line.response { color: #9acb35; }
      .device-terminal-line.error { color: #f0ae36; }
      .device-terminal-command { display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: center; gap: 10px; min-height: 64px; padding: 10px 12px 10px 20px; border-top: 1px solid rgba(255,255,255,.1); }
      .device-terminal-prompt { color: #8fc31f; font: 700 15px/1 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .device-terminal-command input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: #fff; font: 14px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; }
      .device-terminal-command input::placeholder { color: #748078; }
      .device-terminal-command button { min-height: 40px; padding: 0 20px; border: 0; border-radius: 8px; background: #82bd12; color: #fff; font-weight: 700; cursor: pointer; }
      .capture-required-note { margin: 4px 0 14px; color: #7a837c; font-size: 14px; line-height: 1.5; }
      .capture-required-note strong { color: #4d554f; }
      .capture-type-row { display: flex !important; align-items: center !important; gap: 14px !important; flex-wrap: wrap !important; }
      .capture-type-row button { min-width: 112px; }
      .capture-type-row button[data-required="true"] { cursor: default; }
      [data-drawer-tab="terminal"] { white-space: nowrap; }
      @media (max-width: 900px) {
        .device-terminal-head { align-items: center; }
        .device-terminal-output { height: 300px; }
        .capture-type-row button { min-width: 96px; }
      }
    `;
    document.head.appendChild(style);

    // 调试终端属于具体设备，因此从全局侧栏移除，并放进设备工作区。
    document.querySelectorAll('[data-web-view="logs"]').forEach((element) => {
      const candidate = element.closest("button, a, li, section") || element;
      candidate.remove();
    });

    const drawerTabs = Array.from(document.querySelectorAll("[data-drawer-tab]"));
    const drawerPanes = Array.from(document.querySelectorAll("[data-drawer-pane]"));
    if (drawerTabs.length && drawerPanes.length && !document.querySelector('[data-drawer-tab="terminal"]')) {
      const tabBar = drawerTabs[0].parentElement;
      const terminalTab = document.createElement("button");
      terminalTab.type = "button";
      terminalTab.className = drawerTabs[0].className.replace(/\bis-active\b/g, "");
      terminalTab.dataset.drawerTab = "terminal";
      terminalTab.textContent = "终端";
      terminalTab.setAttribute("aria-selected", "false");
      tabBar.appendChild(terminalTab);
      setWebLanguage(localStorage.getItem('regoggles-web-language') || 'zh');

      const viewHost = drawerPanes[0].parentElement;
      const terminalView = document.createElement("section");
      terminalView.className = drawerPanes[0].className.replace(/\bis-active\b/g, "");
      terminalView.dataset.drawerPane = "terminal";
      terminalView.innerHTML = `
        <div class="device-terminal-panel">
          <div class="device-terminal-head">
            <p>向当前设备发送 AT 指令并查看设备返回结果。</p>
            <div class="device-terminal-status">● 设备已连接</div>
          </div>
          <div class="device-terminal-quick" aria-label="快捷 AT 指令">
            <span>快捷指令</span>
            <button type="button" data-terminal-command="AT">AT</button>
            <button type="button" data-terminal-command="AT+STATUS?">AT+STATUS?</button>
            <button type="button" data-terminal-command="AT+VERSION?">AT+VERSION?</button>
            <button type="button" class="device-terminal-clear" data-terminal-clear>清屏</button>
          </div>
          <div class="device-terminal-shell">
            <div class="device-terminal-bar"><span>AT Terminal · reGoggles-A1B2</span><span>USB RNDIS · 192.168.42.1</span></div>
            <div class="device-terminal-output" data-terminal-output aria-live="polite">
              <div class="device-terminal-line response">Connected to reGoggles-A1B2</div>
              <div class="device-terminal-line response">Type an AT command or choose a quick command above.</div>
            </div>
            <form class="device-terminal-command" data-terminal-form>
              <span class="device-terminal-prompt">AT&gt;</span>
              <input data-terminal-input autocomplete="off" spellcheck="false" placeholder="输入 AT 指令，例如 AT+STATUS?" aria-label="AT 指令">
              <button type="submit">发送</button>
            </form>
          </div>
        </div>`;
      viewHost.appendChild(terminalView);

      const output = terminalView.querySelector("[data-terminal-output]");
      const input = terminalView.querySelector("[data-terminal-input]");
      const responses = {
        AT: "OK",
        "AT+STATUS?": "+STATUS: READY, USB_CONNECTED\nOK",
        "AT+VERSION?": "+VERSION: v1.0.0\nOK"
      };
      const appendTerminalLine = (value, className) => {
        const line = document.createElement("div");
        line.className = `device-terminal-line ${className}`;
        line.textContent = value;
        output.appendChild(line);
        output.scrollTop = output.scrollHeight;
      };
      const sendTerminalCommand = (rawCommand) => {
        const command = rawCommand.trim().toUpperCase();
        if (!command) return;
        appendTerminalLine(`AT> ${command}`, "command");
        const response = responses[command] || "ERROR: UNKNOWN COMMAND";
        window.setTimeout(() => appendTerminalLine(response, response.startsWith("ERROR") ? "error" : "response"), 180);
        input.value = "";
        input.focus();
      };
      terminalView.querySelector("[data-terminal-form]").addEventListener("submit", (event) => {
        event.preventDefault();
        sendTerminalCommand(input.value);
      });
      terminalView.querySelectorAll("[data-terminal-command]").forEach((button) => {
        button.addEventListener("click", () => sendTerminalCommand(button.dataset.terminalCommand));
      });
      terminalView.querySelector("[data-terminal-clear]").addEventListener("click", () => {
        output.replaceChildren();
        appendTerminalLine("Terminal cleared. Ready for AT commands.", "response");
        input.focus();
      });
    }

    // 动态增加的标签也使用同一层级的切换逻辑。
    document.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-drawer-tab]");
      if (!tab) return;
      const name = tab.dataset.drawerTab;
      document.querySelectorAll("[data-drawer-tab]").forEach((item) => {
        const selected = item === tab;
        item.classList.toggle("is-active", selected);
        item.classList.toggle("active", selected);
        item.setAttribute("aria-selected", String(selected));
      });
      document.querySelectorAll("[data-drawer-pane]").forEach((pane) => {
        pane.classList.toggle("is-active", pane.dataset.drawerPane === name);
      });
    });

    // 采集种类：Camera 1 为必选项，其他模块按需启用。
    document.querySelectorAll(".capture-config .setting-chip-row > button.is-required").forEach((camera1) => {
      camera1.parentElement.classList.add("capture-type-row");
      camera1.dataset.required = "true";
      camera1.classList.add("is-active", "active", "selected");
      camera1.setAttribute("aria-pressed", "true");
      camera1.title = "Camera 1 为必选项";
    });

    document.addEventListener("click", (event) => {
      const required = event.target.closest('.capture-type-row > button[data-required="true"]');
      if (!required) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      required.classList.add("is-active", "active", "selected");
      required.setAttribute("aria-pressed", "true");
    }, true);

  });
})();
