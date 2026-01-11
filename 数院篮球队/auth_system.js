// 用户认证系统
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.usersKey = 'basketball_users';
        this.currentUserKey = 'current_user';
        this.init();
    }
    
    init() {
        // 检查是否有已登录用户
        this.checkLoginStatus();
        
        // 初始化用户数据存储
        if (!localStorage.getItem(this.usersKey)) {
            localStorage.setItem(this.usersKey, JSON.stringify([]));
        }
    }
    
    checkLoginStatus() {
        const savedUser = localStorage.getItem(this.currentUserKey);
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showAuthenticatedUI();
        } else {
            this.showLoginUI();
        }
    }
    
    showLoginUI() {
        // 隐藏受保护内容
        this.hideProtectedContent();
        
        // 显示登录注册界面
        this.createAuthModal();
    }
    
    showAuthenticatedUI() {
        // 显示受保护内容
        this.showProtectedContent();
        
        // 显示用户信息
        this.createUserInfoBar();
        
        // 启用聊天机器人
        this.enableChatBot();
    }
    
    createAuthModal() {
        // 创建登录注册模态框
        const modalHTML = `
            <div id="auth-modal" class="auth-modal">
                <div class="auth-container">
                    <div class="auth-header">
                        <h2>欢迎访问数院篮球队</h2>
                        <p>请注册或登录以查看详细内容</p>
                    </div>
                    
                    <div class="auth-tabs">
                        <button class="tab-btn active" data-tab="login">登录</button>
                        <button class="tab-btn" data-tab="register">注册</button>
                    </div>
                    
                    <!-- 登录表单 -->
                    <form id="login-form" class="auth-form active">
                        <div class="form-group">
                            <label for="login-username">用户名：</label>
                            <input type="text" id="login-username" required>
                        </div>
                        <div class="form-group">
                            <label for="login-password">密码：</label>
                            <input type="password" id="login-password" required>
                        </div>
                        <button type="submit" class="auth-btn">登录</button>
                    </form>
                    
                    <!-- 注册表单 -->
                    <form id="register-form" class="auth-form">
                        <div class="form-group">
                            <label for="register-username">用户名：</label>
                            <input type="text" id="register-username" required minlength="3">
                        </div>
                        <div class="form-group">
                            <label for="register-password">密码：</label>
                            <input type="password" id="register-password" required minlength="6">
                        </div>
                        <div class="form-group">
                            <label for="confirm-password">确认密码：</label>
                            <input type="password" id="confirm-password" required>
                        </div>
                        <button type="submit" class="auth-btn">注册</button>
                    </form>
                    
                    <div class="auth-footer">
                        <p>注册后即可查看比赛数据、球员信息和与聊天机器人互动</p>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.bindAuthEvents();
    }
    
    createUserInfoBar() {
        // 创建用户信息栏
        const userBarHTML = `
            <div id="user-info-bar" class="user-info-bar">
                <div class="user-info">
                    <span class="welcome-text">欢迎，${this.currentUser.username}！</span>
                    <button id="logout-btn" class="logout-btn">退出登录</button>
                </div>
            </div>
        `;
        
        // 插入到header之后
        const header = document.querySelector('.header');
        header.insertAdjacentHTML('afterend', userBarHTML);
        
        // 绑定退出登录事件
        document.getElementById('logout-btn').addEventListener('click', () => {
            this.logout();
        });
    }
    
    bindAuthEvents() {
        // 标签切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
                
                e.target.classList.add('active');
                document.getElementById(e.target.dataset.tab + '-form').classList.add('active');
            });
        });
        
        // 登录表单提交
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.login();
        });
        
        // 注册表单提交
        document.getElementById('register-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.register();
        });
    }
    
    register() {
        const username = document.getElementById('register-username').value.trim();
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        
        // 验证输入
        if (password !== confirmPassword) {
            this.showMessage('两次输入的密码不一致', 'error');
            return;
        }
        
        if (password.length < 6) {
            this.showMessage('密码长度至少6位', 'error');
            return;
        }
        
        // 检查用户名是否已存在
        const users = this.getUsers();
        if (users.find(user => user.username === username)) {
            this.showMessage('用户名已存在', 'error');
            return;
        }
        
        // 注册新用户
        const newUser = {
            username: username,
            password: password, // 注意：实际项目中应该加密存储
            registerTime: new Date().toISOString()
        };
        
        users.push(newUser);
        localStorage.setItem(this.usersKey, JSON.stringify(users));
        
        this.showMessage('注册成功！请登录', 'success');
        
        // 切换到登录标签
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
        
        document.querySelector('[data-tab="login"]').classList.add('active');
        document.getElementById('login-form').classList.add('active');
        
        // 填充登录表单
        document.getElementById('login-username').value = username;
        document.getElementById('login-password').value = '';
    }
    
    login() {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;
        
        // 验证用户
        const users = this.getUsers();
        const user = users.find(u => u.username === username && u.password === password);
        
        if (!user) {
            this.showMessage('用户名或密码错误', 'error');
            return;
        }
        
        // 登录成功
        this.currentUser = user;
        localStorage.setItem(this.currentUserKey, JSON.stringify(user));
        
        // 移除模态框
        document.getElementById('auth-modal').remove();
        
        // 显示认证后的界面
        this.showAuthenticatedUI();
        
        this.showMessage(`欢迎回来，${username}！`, 'success');
    }
    
    logout() {
        this.currentUser = null;
        localStorage.removeItem(this.currentUserKey);
        
        // 移除用户信息栏
        const userBar = document.getElementById('user-info-bar');
        if (userBar) userBar.remove();
        
        // 显示登录界面
        this.showLoginUI();
        
        this.showMessage('已退出登录', 'info');
    }
    
    getUsers() {
        return JSON.parse(localStorage.getItem(this.usersKey)) || [];
    }
    
    hideProtectedContent() {
        // 隐藏需要登录才能查看的内容
        const protectedElements = [
            '#records-content',
            '#players-content', 
            '#stats-content',
            '#awards-content'
        ];
        
        protectedElements.forEach(selector => {
            const element = document.querySelector(selector);
            if (element) {
                element.style.display = 'none';
            }
        });
        
        // 禁用聊天机器人
        this.disableChatBot();
    }
    
    showProtectedContent() {
        // 显示受保护的内容
        const protectedElements = [
            '#records-content',
            '#players-content',
            '#stats-content', 
            '#awards-content'
        ];
        
        protectedElements.forEach(selector => {
            const element = document.querySelector(selector);
            if (element) {
                element.style.display = 'block';
            }
        });
    }
    
    enableChatBot() {
        // 启用聊天机器人（这里需要根据实际聊天机器人实现调整）
        const chatBotScript = document.querySelector('script[src*="coze.cn"]');
        if (chatBotScript) {
            // 重新初始化聊天机器人
            setTimeout(() => {
                if (typeof CozeWebSDK !== 'undefined') {
                    new CozeWebSDK.WebChatClient({
                        config: {
                            bot_id: '7589593940895563811',
                            islframe: false
                        },
                        componentProps: {
                            title: 'Coze',
                        },
                        auth: {
                            type: 'token',
                            token: 'pat_vSSo91aocgz6JLXDo5O8dGgwiVaechqlGj2qx60vUaHbBconpcKxucguCEfJIcvi',
                            onRefreshToken: function () {
                                return 'pat_vSSo91aocgz6JLXDo5O8dGgwiVaechqlGj2qx60vUaHbBconpcKxucguCEfJIcvi'
                            }
                        }
                    });
                }
            }, 1000);
        }
    }
    
    disableChatBot() {
        // 禁用聊天机器人（移除或隐藏聊天机器人界面）
        const chatBotElements = document.querySelectorAll('[id*="coze"], [class*="coze"], [id*="chat"], [class*="chat"]');
        chatBotElements.forEach(element => {
            if (element.id && element.id.includes('coze') || element.className && element.className.includes('coze')) {
                element.style.display = 'none';
            }
        });
    }
    
    showMessage(message, type = 'info') {
        // 显示消息提示
        const messageDiv = document.createElement('div');
        messageDiv.className = `auth-message auth-message-${type}`;
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 10px 20px;
            border-radius: 5px;
            color: white;
            z-index: 10000;
            animation: slideInRight 0.3s ease;
        `;
        
        if (type === 'error') {
            messageDiv.style.background = '#e53935';
        } else if (type === 'success') {
            messageDiv.style.background = '#4caf50';
        } else {
            messageDiv.style.background = '#2196f3';
        }
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (messageDiv.parentNode) {
                    messageDiv.parentNode.removeChild(messageDiv);
                }
            }, 300);
        }, 3000);
    }
}

// 添加CSS样式
const authStyles = `
    <style>
        .auth-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
        }
        
        .auth-container {
            background: white;
            padding: 40px;
            border-radius: 15px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.3);
            width: 400px;
            max-width: 90vw;
        }
        
        .auth-header {
            text-align: center;
            margin-bottom: 30px;
        }
        
        .auth-header h2 {
            color: #e53935;
            margin-bottom: 10px;
        }
        
        .auth-tabs {
            display: flex;
            margin-bottom: 20px;
            border-bottom: 2px solid #eee;
        }
        
        .tab-btn {
            flex: 1;
            padding: 15px;
            border: none;
            background: none;
            cursor: pointer;
            font-size: 16px;
            transition: all 0.3s ease;
        }
        
        .tab-btn.active {
            color: #e53935;
            border-bottom: 3px solid #e53935;
            font-weight: bold;
        }
        
        .auth-form {
            display: none;
        }
        
        .auth-form.active {
            display: block;
        }
        
        .form-group {
            margin-bottom: 20px;
        }
        
        .form-group label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
            color: #333;
        }
        
        .form-group input {
            width: 100%;
            padding: 12px;
            border: 2px solid #ddd;
            border-radius: 8px;
            font-size: 16px;
            transition: border-color 0.3s ease;
        }
        
        .form-group input:focus {
            outline: none;
            border-color: #e53935;
        }
        
        .auth-btn {
            width: 100%;
            padding: 15px;
            background: linear-gradient(135deg, #e53935, #e31937);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
            transition: transform 0.2s ease;
        }
        
        .auth-btn:hover {
            transform: translateY(-2px);
        }
        
        .auth-footer {
            margin-top: 20px;
            text-align: center;
            color: #666;
            font-size: 14px;
        }
        
        .user-info-bar {
            background: linear-gradient(135deg, #e53935, #e31937);
            color: white;
            padding: 10px 20px;
            text-align: right;
        }
        
        .user-info {
            display: flex;
            justify-content: flex-end;
            align-items: center;
            gap: 15px;
        }
        
        .welcome-text {
            font-weight: bold;
        }
        
        .logout-btn {
            background: rgba(255,255,255,0.2);
            color: white;
            border: 1px solid rgba(255,255,255,0.3);
            padding: 5px 15px;
            border-radius: 5px;
            cursor: pointer;
            transition: background 0.3s ease;
        }
        
        .logout-btn:hover {
            background: rgba(255,255,255,0.3);
        }
        
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    </style>
`;

document.head.insertAdjacentHTML('beforeend', authStyles);

// 页面加载完成后初始化认证系统
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new AuthSystem();
    });
} else {
    new AuthSystem();
}