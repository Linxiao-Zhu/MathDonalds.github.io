class TrainingCheckin {
    constructor() {
        this.checkinsKey = 'training_checkins';
        this.playersKey = 'basketball_players';
        this.currentUser = null;
        this.adminUsers = ['admin', 'manager', '教练', '管理员'];
        this.init();
    }

    init() {
        // 检查是否有已登录用户
        const savedUser = localStorage.getItem('current_user');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
        }

        // 初始化打卡记录存储
        if (!localStorage.getItem(this.checkinsKey)) {
            localStorage.setItem(this.checkinsKey, JSON.stringify([]));
        }

        // 初始化球员数据
        this.initializePlayers();

        this.setupEventListeners();
        this.loadPlayerSelect();
        this.loadCheckins();
        this.loadPlayerRecords();
    }

    initializePlayers() {
        // 从球员数据页面获取球员名单（确保与player_stats.html一致）
        const players = [
            '吴怡淳', '鄢子屹', '朱霖霄', '李鸿涛', '杨松坛', '唐梓昊', '尹千江', '胡芯豪',
            '蒋恩泽', '黄泯胜', '王天煜', '谈仰宁', '皮鹏飞', '史夏檑汗', '方礼墨', '刘家祺',
            '张策然'
        ];

        // 确保球员名单始终与硬编码列表一致
        localStorage.setItem(this.playersKey, JSON.stringify(players));
    }

    setupEventListeners() {
        // 文件上传预览
        const fileInput = document.getElementById('training-media');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        }

        // 拖拽上传功能
        this.setupDragDrop();

        // 提交打卡
        const submitBtn = document.getElementById('submit-checkin');
        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.submitCheckin());
        }

        // 标签选择
        const tagButtons = document.querySelectorAll('.tag-btn');
        tagButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.selectTag(e.target));
        });

        // 训练强度滑块
        const intensitySlider = document.getElementById('training-intensity');
        if (intensitySlider) {
            intensitySlider.addEventListener('input', (e) => this.updateIntensityValue(e.target.value));
        }

        // 训练日期选择
        const dateInput = document.getElementById('training-date');
        if (dateInput) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }

        // 新增球员功能
        const addPlayerBtn = document.getElementById('add-player-btn');
        if (addPlayerBtn) {
            addPlayerBtn.addEventListener('click', () => this.showAddPlayerForm());
        }

        const confirmAddBtn = document.getElementById('confirm-add-player');
        if (confirmAddBtn) {
            confirmAddBtn.addEventListener('click', () => this.addPlayer());
        }

        const cancelAddBtn = document.getElementById('cancel-add-player');
        if (cancelAddBtn) {
            cancelAddBtn.addEventListener('click', () => this.hideAddPlayerForm());
        }

        const newPlayerInput = document.getElementById('new-player-name');
        if (newPlayerInput) {
            newPlayerInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addPlayer();
                }
            });
        }
    }

    // 设置拖拽上传功能
    setupDragDrop() {
        const dragDropArea = document.getElementById('drag-drop-area');
        const fileInput = document.getElementById('training-media');

        if (!dragDropArea || !fileInput) return;

        // 阻止默认拖拽行为
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dragDropArea.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
            });
        });

        // 拖拽进入区域
        ['dragenter', 'dragover'].forEach(eventName => {
            dragDropArea.addEventListener(eventName, () => {
                dragDropArea.classList.add('dragover');
            });
        });

        // 拖拽离开区域
        ['dragleave', 'drop'].forEach(eventName => {
            dragDropArea.addEventListener(eventName, () => {
                dragDropArea.classList.remove('dragover');
            });
        });

        // 文件放置
        dragDropArea.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                // 只处理第一个文件
                const file = files[0];

                // 检查文件类型
                if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
                    this.showNotification('请选择图片或视频文件', 'error');
                    return;
                }

                // 创建新的FileList对象
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(file);
                fileInput.files = dataTransfer.files;

                // 触发change事件
                const event = new Event('change', { bubbles: true });
                fileInput.dispatchEvent(event);
            }
        });
    }

    loadPlayerSelect() {
        const playerSelect = document.getElementById('player-select');
        if (!playerSelect) return;

        const players = JSON.parse(localStorage.getItem(this.playersKey) || '[]');

        playerSelect.innerHTML = '<option value="">请选择球员</option>';
        players.forEach(player => {
            const option = document.createElement('option');
            option.value = player;
            option.textContent = player;
            playerSelect.appendChild(option);
        });
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        const previewContainer = document.getElementById('media-preview');
        previewContainer.innerHTML = '';

        // 检查文件大小限制（100MB）
        const maxSize = 100 * 1024 * 1024; // 100MB
        if (file.size > maxSize) {
            this.showNotification('文件大小不能超过100MB', 'error');
            event.target.value = '';
            return;
        }

        // 显示文件信息和上传进度
        const fileInfo = document.createElement('div');
        fileInfo.className = 'file-info';
        fileInfo.innerHTML = `
            <div class="file-name">${file.name}</div>
            <div class="file-size">${this.formatFileSize(file.size)}</div>
            <button class="delete-file-btn" onclick="trainingCheckin.removeSelectedFile()">🗑️</button>
        `;
        previewContainer.appendChild(fileInfo);

        // 添加上传进度条
        const progressContainer = document.createElement('div');
        progressContainer.className = 'upload-progress-container';
        progressContainer.innerHTML = `
            <div class="upload-progress-bar">
                <div class="upload-progress-fill" style="width: 0%"></div>
            </div>
            <div class="upload-progress-text">准备上传...</div>
        `;
        fileInfo.appendChild(progressContainer);

        const reader = new FileReader();
        const progressFill = progressContainer.querySelector('.upload-progress-fill');
        const progressText = progressContainer.querySelector('.upload-progress-text');

        reader.onloadstart = () => {
            progressText.textContent = '正在加载文件...';
        };

        reader.onprogress = (e) => {
            if (e.lengthComputable) {
                const percent = Math.round((e.loaded / e.total) * 100);
                progressFill.style.width = percent + '%';
                progressText.textContent = `上传进度: ${percent}%`;
            }
        };

        reader.onload = (e) => {
            progressFill.style.width = '100%';
            progressText.textContent = '文件加载完成';

            if (file.type.startsWith('image/')) {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.className = 'media-preview-item';
                previewContainer.appendChild(img);
            } else if (file.type.startsWith('video/')) {
                const video = document.createElement('video');
                video.src = e.target.result;
                video.controls = true;
                video.className = 'media-preview-item';
                previewContainer.appendChild(video);
            }
        };

        reader.onerror = () => {
            progressFill.style.width = '100%';
            progressFill.style.backgroundColor = '#dc3545';
            progressText.textContent = '上传失败';
            this.showNotification('文件读取失败，请重试', 'error');
            previewContainer.innerHTML = '';
            event.target.value = '';
        };

        reader.readAsDataURL(file);
    }

    // 格式化文件大小
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // 删除已选择的文件
    removeSelectedFile() {
        const fileInput = document.getElementById('training-media');
        const previewContainer = document.getElementById('media-preview');

        fileInput.value = '';
        previewContainer.innerHTML = '';

        this.showNotification('文件已删除', 'success');
    }

    selectTag(tagButton) {
        const tagButtons = document.querySelectorAll('.tag-btn');
        tagButtons.forEach(btn => btn.classList.remove('active'));
        tagButton.classList.add('active');
    }

    updateIntensityValue(value) {
        const intensityValue = document.getElementById('intensity-value');
        if (intensityValue) {
            intensityValue.textContent = value;
        }
    }

    submitCheckin() {
        const playerSelect = document.getElementById('player-select');
        const selectedPlayer = playerSelect.value;
        const trainingDate = document.getElementById('training-date').value;
        const description = document.getElementById('training-description').value.trim();
        const selectedTag = document.querySelector('.tag-btn.active');
        const intensity = document.getElementById('training-intensity').value;
        const fileInput = document.getElementById('training-media');
        const file = fileInput.files[0];

        if (!selectedPlayer) {
            this.showNotification('请选择球员', 'error');
            return;
        }

        if (!trainingDate) {
            this.showNotification('请选择训练日期', 'error');
            return;
        }

        if (!description) {
            this.showNotification('请填写训练内容描述', 'error');
            return;
        }

        if (!selectedTag) {
            this.showNotification('请选择训练类型', 'error');
            return;
        }

        const checkin = {
            id: Date.now(),
            playerName: selectedPlayer,
            userId: 'anonymous',
            username: '匿名用户',
            description: description,
            tag: selectedTag.textContent,
            intensity: parseInt(intensity),
            date: trainingDate,
            displayDate: new Date(trainingDate).toLocaleDateString('zh-CN'),
            timestamp: Date.now()
        };

        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                checkin.media = {
                    type: file.type.startsWith('image/') ? 'image' : 'video',
                    data: e.target.result
                };
                this.saveCheckin(checkin);
            };
            reader.readAsDataURL(file);
        } else {
            this.saveCheckin(checkin);
        }
    }

    saveCheckin(checkin) {
        const checkins = JSON.parse(localStorage.getItem(this.checkinsKey) || '[]');
        checkins.unshift(checkin);
        localStorage.setItem(this.checkinsKey, JSON.stringify(checkins));

        this.showNotification('打卡成功！', 'success');
        this.resetForm();
        this.loadCheckins();
        this.loadPlayerRecords();
    }

    resetForm() {
        document.getElementById('training-description').value = '';
        document.getElementById('training-media').value = '';
        document.getElementById('media-preview').innerHTML = '';
        document.getElementById('training-intensity').value = '5';
        document.getElementById('intensity-value').textContent = '5';
        document.getElementById('training-date').value = new Date().toISOString().split('T')[0];

        const tagButtons = document.querySelectorAll('.tag-btn');
        tagButtons.forEach(btn => btn.classList.remove('active'));
    }

    loadCheckins() {
        const checkinsContainer = document.getElementById('checkins-container');
        if (!checkinsContainer) return;

        const checkins = JSON.parse(localStorage.getItem(this.checkinsKey) || '[]');

        if (checkins.length === 0) {
            checkinsContainer.innerHTML = `
                <div class="no-checkins">
                    <div class="no-checkins-icon">🏀</div>
                    <h3>暂无打卡记录</h3>
                    <p>快来记录你的第一次训练吧！</p>
                </div>
            `;
            return;
        }

        checkinsContainer.innerHTML = checkins.map(checkin => this.createCheckinCard(checkin)).join('');
    }

    createCheckinCard(checkin) {
        const intensityStars = '⭐'.repeat(checkin.intensity) + '☆'.repeat(10 - checkin.intensity);

        let mediaHtml = '';
        if (checkin.media) {
            if (checkin.media.type === 'image') {
                mediaHtml = `
                    <div class="media-container">
                        <img src="${checkin.media.data}" alt="训练照片" class="checkin-media" onclick="trainingCheckin.openMediaModal('${checkin.media.data}', 'image')">
                        <div class="media-overlay">
                            <button class="media-play-btn" onclick="trainingCheckin.openMediaModal('${checkin.media.data}', 'image')">
                                🔍 查看大图
                            </button>
                        </div>
                    </div>
                `;
            } else {
                mediaHtml = `
                    <div class="media-container">
                        <video src="${checkin.media.data}" controls class="checkin-media"></video>
                        <div class="media-overlay">
                            <button class="media-play-btn" onclick="this.parentElement.previousElementSibling.requestFullscreen()">
                                📺 全屏播放
                            </button>
                        </div>
                    </div>
                `;
            }
        }

        return `
            <div class="checkin-card">
                    <div class="checkin-header">
                        <div class="user-info">
                            <span class="user-avatar">${checkin.playerName.charAt(0)}</span>
                            <div>
                                <div class="username">${checkin.playerName}</div>
                                <div class="checkin-date">${checkin.displayDate}</div>
                            </div>
                        </div>
                        <span class="tag ${checkin.tag === '🏀 投篮训练' ? 'tag-shooting' : checkin.tag === '💪 体能训练' ? 'tag-fitness' : 'tag-game'}">${checkin.tag}</span>
                    </div>
                
                <div class="checkin-content">
                    <p class="description">${checkin.description}</p>
                    ${mediaHtml}
                </div>
                
                <div class="checkin-footer">
                    <div class="intensity">
                        <span>训练强度：</span>
                        <span class="intensity-stars">${intensityStars}</span>
                        <span class="intensity-value">(${checkin.intensity}/10)</span>
                    </div>
                </div>
            </div>
        `;
    }

    loadPlayerRecords() {
        const playerRecordsContainer = document.getElementById('player-records-container');
        if (!playerRecordsContainer) return;

        const checkins = JSON.parse(localStorage.getItem(this.checkinsKey) || '[]');
        const players = JSON.parse(localStorage.getItem(this.playersKey) || '[]');

        // 初始化选中状态
        this.selectedPlayers = new Set();

        // 按球员分组统计
        const playerStats = {};
        players.forEach(player => {
            playerStats[player] = {
                totalCheckins: 0,
                recentCheckins: [],
                avgIntensity: 0,
                allCheckins: []
            };
        });

        checkins.forEach(checkin => {
            if (playerStats[checkin.playerName]) {
                playerStats[checkin.playerName].totalCheckins++;
                playerStats[checkin.playerName].recentCheckins.push(checkin);
                playerStats[checkin.playerName].allCheckins.push(checkin);
                playerStats[checkin.playerName].avgIntensity += checkin.intensity;
            }
        });

        // 计算平均强度
        Object.keys(playerStats).forEach(player => {
            if (playerStats[player].totalCheckins > 0) {
                playerStats[player].avgIntensity = Math.round(playerStats[player].avgIntensity / playerStats[player].totalCheckins);
            }
            // 按日期排序打卡记录
            playerStats[player].recentCheckins.sort((a, b) => new Date(b.date) - new Date(a.date));
            playerStats[player].allCheckins.sort((a, b) => new Date(b.date) - new Date(a.date));
        });

        // 生成球员记录HTML
        let html = '';

        // 管理界面开关按钮
        html += `
            <div class="admin-toggle-section">
                <button id="admin-toggle-btn" class="admin-toggle-btn">
                    <span class="toggle-icon">⚙️</span>
                    <span class="toggle-text">管理功能</span>
                    <span class="toggle-arrow">▶</span>
                </button>
            </div>
            <div class="admin-toolbar" style="display: none;">
                <div class="admin-toolbar-left">
                    <button id="select-all-btn" class="admin-btn select-btn">
                        <span class="btn-icon">☑️</span>
                        全选
                    </button>
                    <button id="deselect-all-btn" class="admin-btn select-btn">
                        <span class="btn-icon">⬜</span>
                        取消全选
                    </button>
                </div>
                <div class="admin-toolbar-right">
                    <span class="selected-count">已选中: <span id="selected-count">0</span> 个球员</span>
                    <button id="delete-selected-btn" class="admin-btn delete-btn" disabled>
                        <span class="btn-icon">🗑️</span>
                        删除选中
                    </button>
                </div>
            </div>
        `;

        html += `
            <div class="player-records-summary">
                <h4>球员打卡统计</h4>
                <div class="summary-grid">
                    <div class="summary-item">
                        <span class="summary-number">${players.length}</span>
                        <span class="summary-label">总球员数</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-number">${checkins.length}</span>
                        <span class="summary-label">总打卡数</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-number">${Math.round(checkins.reduce((sum, c) => sum + c.intensity, 0) / Math.max(checkins.length, 1))}</span>
                        <span class="summary-label">平均强度</span>
                    </div>
                </div>
            </div>
        `;

        html += '<div class="player-records-grid">';

        players.forEach(player => {
            const stats = playerStats[player];
            const recentCheckin = stats.recentCheckins[0];

            const playerAdminControls = `
                <div class="player-admin-controls">
                    <button class="delete-player-btn" onclick="trainingCheckin.deletePlayerAllCheckins('${player}')" title="删除${player}的所有训练记录">
                        删除记录
                    </button>
                </div>
            `;

            html += `
                <div class="player-record-card" data-player="${player}">
                    <div class="player-selector">
                        <input type="checkbox" class="player-checkbox" data-player="${player}" id="player-${player}">
                        <label for="player-${player}" class="checkbox-label"></label>
                    </div>
                    <div class="player-header">
                        <span class="player-avatar">${player.charAt(0)}</span>
                        <div class="player-info">
                            <div class="player-name">${player}</div>
                            <div class="player-stats">
                                <span class="checkin-count">${stats.totalCheckins} 次打卡</span>
                                <span class="avg-intensity">平均强度: ${stats.avgIntensity}/10</span>
                            </div>
                        </div>
                        <div class="player-header-right">
                            <div class="expand-icon">▶</div>
                            ${playerAdminControls}
                        </div>
                    </div>
                    
                    <div class="recent-checkins">
                        ${recentCheckin ? `
                            <div class="recent-checkin">
                                <span class="checkin-date">${recentCheckin.displayDate}</span>
                                <span class="checkin-tag ${recentCheckin.tag === '🏀 投篮训练' ? 'tag-shooting' : recentCheckin.tag === '💪 体能训练' ? 'tag-fitness' : 'tag-game'}">${recentCheckin.tag}</span>
                                <div class="checkin-desc">${recentCheckin.description.substring(0, 50)}${recentCheckin.description.length > 50 ? '...' : ''}</div>
                            </div>
                        ` : '<div class="no-recent">暂无打卡记录</div>'}
                    </div>
                    
                    <div class="player-details" style="display: none;">
                        <div class="details-header">
                            <h4>${player}的详细训练记录</h4>
                            <div class="details-stats">
                                <span>总打卡次数: ${stats.totalCheckins}</span>
                                <span>平均强度: ${stats.avgIntensity}/10</span>
                            </div>
                        </div>
                        <div class="all-checkins">
                            ${stats.allCheckins.map(checkin => this.createPlayerCheckinDetail(checkin)).join('')}
                        </div>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        playerRecordsContainer.innerHTML = html;

        // 添加点击事件监听器
        this.setupPlayerCardInteractions();

        // 设置管理员功能（对所有用户开放）
        this.setupAdminFunctionality();
    }

    toggleAdminInterface() {
        const adminToolbar = document.querySelector('.admin-toolbar');
        const adminToggleBtn = document.getElementById('admin-toggle-btn');
        const toggleIcon = adminToggleBtn.querySelector('.toggle-icon');
        const playerSelectors = document.querySelectorAll('.player-selector');
        const adminControls = document.querySelectorAll('.player-admin-controls, .detail-admin-controls');

        if (adminToolbar.style.display === 'none') {
            // 展开管理界面
            adminToolbar.style.display = 'flex';
            toggleIcon.textContent = '▼';
            adminToggleBtn.classList.add('active');

            // 显示选择器和控制按钮
            playerSelectors.forEach(selector => {
                selector.style.display = 'block';
            });
            adminControls.forEach(control => {
                control.style.display = 'block';
            });
        } else {
            // 收起管理界面
            adminToolbar.style.display = 'none';
            toggleIcon.textContent = '⚙️';
            adminToggleBtn.classList.remove('active');

            // 隐藏选择器和控制按钮
            playerSelectors.forEach(selector => {
                selector.style.display = 'none';
            });
            adminControls.forEach(control => {
                control.style.display = 'none';
            });

            // 清空选中状态
            this.deselectAllPlayers();
        }
    }

    setupAdminFunctionality() {
        // 管理界面开关按钮
        const adminToggleBtn = document.getElementById('admin-toggle-btn');
        if (adminToggleBtn) {
            adminToggleBtn.addEventListener('click', () => this.toggleAdminInterface());
        }

        // 全选按钮
        const selectAllBtn = document.getElementById('select-all-btn');
        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', () => this.selectAllPlayers());
        }

        // 取消全选按钮
        const deselectAllBtn = document.getElementById('deselect-all-btn');
        if (deselectAllBtn) {
            deselectAllBtn.addEventListener('click', () => this.deselectAllPlayers());
        }

        // 删除选中按钮
        const deleteSelectedBtn = document.getElementById('delete-selected-btn');
        if (deleteSelectedBtn) {
            deleteSelectedBtn.addEventListener('click', () => this.deleteSelectedPlayers());
        }

        // 复选框事件
        const checkboxes = document.querySelectorAll('.player-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.handlePlayerSelection(e.target));
        });
    }

    selectAllPlayers() {
        const checkboxes = document.querySelectorAll('.player-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = true;
            this.selectedPlayers.add(checkbox.dataset.player);
        });
        this.updateSelectedCount();
        this.updateDeleteButton();
    }

    deselectAllPlayers() {
        const checkboxes = document.querySelectorAll('.player-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
            this.selectedPlayers.clear();
        });
        this.updateSelectedCount();
        this.updateDeleteButton();
    }

    handlePlayerSelection(checkbox) {
        const player = checkbox.dataset.player;
        if (checkbox.checked) {
            this.selectedPlayers.add(player);
        } else {
            this.selectedPlayers.delete(player);
        }
        this.updateSelectedCount();
        this.updateDeleteButton();
    }

    updateSelectedCount() {
        const selectedCountElement = document.getElementById('selected-count');
        if (selectedCountElement) {
            selectedCountElement.textContent = this.selectedPlayers.size;
        }
    }

    updateDeleteButton() {
        const deleteBtn = document.getElementById('delete-selected-btn');
        if (deleteBtn) {
            deleteBtn.disabled = this.selectedPlayers.size === 0;
        }
    }

    deleteSelectedPlayers() {
        if (this.selectedPlayers.size === 0) return;

        const playerList = Array.from(this.selectedPlayers).join(', ');
        if (!confirm(`确定要删除以下球员的所有训练记录吗？\n\n${playerList}\n\n此操作不可撤销！`)) {
            return;
        }

        const checkins = JSON.parse(localStorage.getItem(this.checkinsKey) || '[]');
        const updatedCheckins = checkins.filter(checkin => !this.selectedPlayers.has(checkin.playerName));

        localStorage.setItem(this.checkinsKey, JSON.stringify(updatedCheckins));

        this.showNotification(`成功删除 ${this.selectedPlayers.size} 个球员的训练记录`, 'success');

        // 清空选中状态
        this.selectedPlayers.clear();
        this.deselectAllPlayers();

        // 重新加载数据
        setTimeout(() => {
            this.loadCheckins();
            this.loadPlayerRecords();
        }, 500);
    }

    createPlayerCheckinDetail(checkin) {
        const intensityStars = '⭐'.repeat(checkin.intensity) + '☆'.repeat(10 - checkin.intensity);

        let mediaHtml = '';
        if (checkin.media) {
            if (checkin.media.type === 'image') {
                mediaHtml = `
                    <div class="media-section">
                        <h5>训练照片</h5>
                        <div class="media-container">
                            <img src="${checkin.media.data}" alt="训练照片" class="detail-media" onclick="trainingCheckin.openMediaModal('${checkin.media.data}', 'image')">
                            <div class="media-overlay">
                                <button class="media-play-btn" onclick="trainingCheckin.openMediaModal('${checkin.media.data}', 'image')">
                                    🔍 查看大图
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            } else {
                mediaHtml = `
                    <div class="media-section">
                        <h5>训练视频</h5>
                        <div class="media-container">
                            <video src="${checkin.media.data}" controls class="detail-media"></video>
                            <div class="media-overlay">
                                <button class="media-play-btn" onclick="this.parentElement.previousElementSibling.requestFullscreen()">
                                    📺 全屏播放
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }
        }

        // 为每条训练记录添加管理功能
        const adminControls = `
            <div class="detail-admin-controls">
                <button class="delete-checkin-btn" onclick="trainingCheckin.deleteCheckin(${checkin.id})" title="删除这条训练记录">
                    删除
                </button>
            </div>
        `;

        return `
            <div class="detail-checkin" data-checkin-id="${checkin.id}">
                <div class="detail-header">
                    <span class="detail-date">${checkin.displayDate}</span>
                    <span class="detail-tag ${checkin.tag === '🏀 投篮训练' ? 'tag-shooting' : checkin.tag === '💪 体能训练' ? 'tag-fitness' : 'tag-game'}">${checkin.tag}</span>
                    <span class="detail-intensity">强度: ${checkin.intensity}/10</span>
                </div>
                <div class="detail-content">
                    <div class="description-section">
                        <p class="detail-description">${checkin.description}</p>
                    </div>
                    ${mediaHtml}
                    ${adminControls}
                </div>
            </div>
        `;
    }

    setupPlayerCardInteractions() {
        const playerCards = document.querySelectorAll('.player-record-card');

        playerCards.forEach(card => {
            card.addEventListener('click', (e) => {
                // 防止点击内部元素时触发
                if (e.target.closest('.player-details')) return;

                const details = card.querySelector('.player-details');
                const expandIcon = card.querySelector('.expand-icon');

                if (details.style.display === 'none') {
                    details.style.display = 'block';
                    expandIcon.textContent = '▼';
                    card.classList.add('expanded');
                } else {
                    details.style.display = 'none';
                    expandIcon.textContent = '▶';
                    card.classList.remove('expanded');
                }
            });
        });
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    isAdminUser() {
        // 开放管理功能给所有用户
        return true;
    }

    deleteCheckin(checkinId) {
        if (!confirm('确定要删除这条训练记录吗？此操作不可撤销。')) {
            return;
        }

        const checkins = JSON.parse(localStorage.getItem(this.checkinsKey) || '[]');
        const updatedCheckins = checkins.filter(checkin => checkin.id !== checkinId);

        localStorage.setItem(this.checkinsKey, JSON.stringify(updatedCheckins));
        this.showNotification('训练记录已删除', 'success');

        // 重新加载数据
        this.loadCheckins();
        this.loadPlayerRecords();
    }

    deletePlayerAllCheckins(playerName) {
        if (!confirm(`确定要删除${playerName}的所有训练记录吗？此操作不可撤销。`)) {
            return;
        }

        const checkins = JSON.parse(localStorage.getItem(this.checkinsKey) || '[]');
        const updatedCheckins = checkins.filter(checkin => checkin.playerName !== playerName);

        localStorage.setItem(this.checkinsKey, JSON.stringify(updatedCheckins));
        this.showNotification(`${playerName}的所有训练记录已删除`, 'success');

        // 重新加载数据
        this.loadCheckins();
        this.loadPlayerRecords();
    }

    // 显示新增球员表单
    showAddPlayerForm() {
        const addPlayerForm = document.getElementById('add-player-form');
        const addPlayerBtn = document.getElementById('add-player-btn');

        if (addPlayerForm && addPlayerBtn) {
            addPlayerForm.style.display = 'flex';
            addPlayerBtn.style.display = 'none';

            // 聚焦到输入框
            const newPlayerInput = document.getElementById('new-player-name');
            if (newPlayerInput) {
                newPlayerInput.focus();
                newPlayerInput.value = '';
            }
        }
    }

    // 隐藏新增球员表单
    hideAddPlayerForm() {
        const addPlayerForm = document.getElementById('add-player-form');
        const addPlayerBtn = document.getElementById('add-player-btn');

        if (addPlayerForm && addPlayerBtn) {
            addPlayerForm.style.display = 'none';
            addPlayerBtn.style.display = 'flex';
        }
    }

    // 添加新球员
    addPlayer() {
        const newPlayerInput = document.getElementById('new-player-name');
        if (!newPlayerInput) return;

        const playerName = newPlayerInput.value.trim();

        if (!playerName) {
            this.showNotification('请输入球员姓名', 'error');
            return;
        }

        // 检查球员是否已存在
        const players = JSON.parse(localStorage.getItem(this.playersKey) || '[]');
        if (players.includes(playerName)) {
            this.showNotification('该球员已存在', 'error');
            return;
        }

        // 添加新球员
        players.push(playerName);
        localStorage.setItem(this.playersKey, JSON.stringify(players));

        this.showNotification(`成功添加球员: ${playerName}`, 'success');

        // 隐藏表单并重新加载球员选择
        this.hideAddPlayerForm();
        this.loadPlayerSelect();

        // 重新加载球员记录
        setTimeout(() => {
            this.loadPlayerRecords();
        }, 500);
    }

    // 打开媒体模态框
    openMediaModal(mediaSrc, mediaType) {
        // 创建模态框HTML
        const modalHtml = `
            <div id="media-modal" class="media-modal">
                <div class="modal-overlay" onclick="trainingCheckin.closeMediaModal()"></div>
                <div class="modal-content">
                    <button class="modal-close" onclick="trainingCheckin.closeMediaModal()">×</button>
                    <div class="modal-body">
                        ${mediaType === 'image' ?
                `<img src="${mediaSrc}" alt="训练照片" class="modal-media">` :
                `<video src="${mediaSrc}" controls autoplay class="modal-media"></video>`
            }
                    </div>
                    <div class="modal-controls">
                        <button class="modal-btn" onclick="trainingCheckin.downloadMedia('${mediaSrc}', '${mediaType}')">
                            📥 下载
                        </button>
                        <button class="modal-btn" onclick="trainingCheckin.closeMediaModal()">
                            关闭
                        </button>
                    </div>
                </div>
            </div>
        `;

        // 添加到页面
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // 显示模态框
        setTimeout(() => {
            const modal = document.getElementById('media-modal');
            if (modal) {
                modal.classList.add('show');
            }
        }, 10);
    }

    // 关闭媒体模态框
    closeMediaModal() {
        const modal = document.getElementById('media-modal');
        if (modal) {
            modal.classList.remove('show');
            setTimeout(() => {
                modal.remove();
            }, 300);
        }
    }

    // 下载媒体文件
    downloadMedia(mediaSrc, mediaType) {
        const link = document.createElement('a');
        link.href = mediaSrc;
        link.download = `training_${Date.now()}.${mediaType === 'image' ? 'jpg' : 'mp4'}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// 初始化训练打卡系统
let trainingCheckin;
document.addEventListener('DOMContentLoaded', () => {
    trainingCheckin = new TrainingCheckin();
});