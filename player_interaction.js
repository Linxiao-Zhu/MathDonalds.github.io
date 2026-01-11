// 球员卡片交互功能
class PlayerInteraction {
    constructor() {
        this.playerVideos = {
            '吴怡淳': 'https://www.bilibili.com/video/BV1h44y1h73h/',
            '鄢子屹': 'https://www.youtube.com/results?search_query=鄢子屹+篮球+集锦',
            '朱霖霄': 'https://www.youtube.com/results?search_query=朱霖霄+篮球+集锦',
            '李鸿涛': 'https://www.youtube.com/results?search_query=李鸿涛+篮球+集锦',
            '杨松坛': 'https://www.youtube.com/results?search_query=杨松坛+篮球+集锦',
            '唐梓昊': 'https://www.youtube.com/results?search_query=唐梓昊+篮球+集锦',
            '尹千江': 'https://www.youtube.com/results?search_query=尹千江+篮球+集锦',
            '胡芯豪': 'https://www.youtube.com/results?search_query=胡芯豪+篮球+集锦',
            '蒋恩泽': 'https://www.youtube.com/results?search_query=蒋恩泽+篮球+集锦',
            '黄泯胜': 'https://www.youtube.com/results?search_query=黄泯胜+篮球+集锦',
            '王天煜': 'https://www.youtube.com/results?search_query=王天煜+篮球+集锦',
            '谈仰宁': 'https://www.youtube.com/results?search_query=谈仰宁+篮球+集锦',
            '皮鹏飞': 'https://www.youtube.com/results?search_query=皮鹏飞+篮球+集锦',
            '史夏檑汗': 'https://www.youtube.com/results?search_query=史夏檑汗+篮球+集锦',
            '方礼墨': 'https://www.youtube.com/results?search_query=方礼墨+篮球+集锦',
            '刘家祺': 'https://www.youtube.com/results?search_query=刘家祺+篮球+集锦',
            '张策然': 'https://www.youtube.com/results?search_query=张策然+篮球+集锦'
        };

        this.init();
    }

    init() {
        this.addClickEvents();
        this.addHoverEffects();
    }

    addClickEvents() {
        const playerCards = document.querySelectorAll('.player-card');

        playerCards.forEach(card => {
            // 添加点击事件
            card.addEventListener('click', (e) => {
                const playerName = card.querySelector('h3').textContent;
                this.openPlayerVideo(playerName);
            });

            // 添加键盘事件支持
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const playerName = card.querySelector('h3').textContent;
                    this.openPlayerVideo(playerName);
                }
            });

            // 设置可访问性属性
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', `查看${card.querySelector('h3').textContent}的视频集锦`);
        });
    }

    addHoverEffects() {
        const playerCards = document.querySelectorAll('.player-card');

        playerCards.forEach(card => {
            // 鼠标悬停效果
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-5px)';
                card.style.boxShadow = '0 10px 25px rgba(0,0,0,0.2)';
                card.style.cursor = 'pointer';
                card.style.transition = 'all 0.3s ease';
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0)';
                card.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)';
                card.style.cursor = 'default';
            });

            // 点击效果
            card.addEventListener('mousedown', () => {
                card.style.transform = 'translateY(-2px)';
                card.style.boxShadow = '0 6px 20px rgba(0,0,0,0.15)';
            });

            card.addEventListener('mouseup', () => {
                card.style.transform = 'translateY(-5px)';
                card.style.boxShadow = '0 10px 25px rgba(0,0,0,0.2)';
            });
        });
    }

    openPlayerVideo(playerName) {
        const videoUrl = this.playerVideos[playerName];

        if (videoUrl) {
            // 在新标签页打开视频链接
            window.open(videoUrl, '_blank');

            // 添加点击反馈效果
            this.showClickFeedback(playerName);
        } else {
            console.warn(`未找到球员 ${playerName} 的视频链接`);

            // 显示提示信息
            this.showNotification(`暂未找到 ${playerName} 的视频集锦`);
        }
    }

    showClickFeedback(playerName) {
        // 创建点击反馈元素
        const feedback = document.createElement('div');
        feedback.textContent = `正在打开 ${playerName} 的视频集锦...`;
        feedback.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #e53935;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 1000;
            font-size: 14px;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(feedback);

        // 3秒后移除反馈
        setTimeout(() => {
            feedback.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (feedback.parentNode) {
                    feedback.parentNode.removeChild(feedback);
                }
            }, 300);
        }, 3000);
    }

    showNotification(message) {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ff9800;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 1000;
            font-size: 14px;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        // 3秒后移除通知
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .player-card {
        transition: all 0.3s ease;
        cursor: pointer;
    }
    
    .player-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
    }
    
    .player-card:focus {
        outline: 2px solid #e53935;
        outline-offset: 2px;
    }
`;

document.head.appendChild(style);

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new PlayerInteraction();
    });
} else {
    new PlayerInteraction();
}