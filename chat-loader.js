// ==========================================
// CHAT-LOADER.JS - TRỢ LÝ BÔNG AI (CHUẨN HÓA HIỂN THỊ & RESET PHIÊN)
// ==========================================

(function() {
    // 1. Tiêm CSS cho khung chat
    const style = document.createElement('style');
    style.innerHTML = `
        #bongtra-chat-wrapper { position: fixed; bottom: 25px; right: 25px; z-index: 99999; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
        .chat-welcome-bubble { position: absolute; bottom: 75px; right: 0; background: #ffffff; padding: 12px 16px; border-radius: 12px; box-shadow: 0 5px 20px rgba(0,0,0,0.12); border: 1px solid #eaeaea; width: 250px; animation: floatBubble 2s ease-in-out infinite alternate; }
        @keyframes floatBubble { 0% { transform: translateY(0); } 100% { transform: translateY(-4px); } }
        #chat-toggle-btn { width: 60px; height: 60px; background: #006030; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 6px 20px rgba(0, 96, 48, 0.35); transition: transform 0.2s; }
        #chat-toggle-btn:hover { transform: scale(1.08); }
        #chat-toggle-btn img { width: 32px; height: 32px; object-fit: contain; }
        #chat-main-box { position: absolute; bottom: 75px; right: 0; width: 380px; height: 520px; background: #f4f5f7; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 35px rgba(0,0,0,0.18); display: none; flex-direction: column; border: 1px solid #e0e0e0; }
        .chat-box-header { background: #006030; color: #fff; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; }
        .btn-close-chat { background: none; border: none; color: #fff; font-size: 18px; cursor: pointer; }
        #chat-messages-container { flex: 1; padding: 15px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; background: #fbfbfb; }
        .bot-message-wrapper, .user-message-wrapper { display: flex; flex-direction: column; max-width: 85%; }
        .bot-message-wrapper { align-self: flex-start; }
        .user-message-wrapper { align-self: flex-end; }
        .bot-msg-content { background: #ffffff; padding: 12px 15px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); font-size: 13.5px; color: #333; border: 1px solid #eee; }
        .user-msg-content { background: #006030; color: #ffffff; padding: 10px 14px; border-radius: 12px; font-size: 13.5px; }
        .quick-suggestions { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
        .quick-suggestions button { background: #ffffff; border: 1.5px solid #006030; color: #006030; padding: 8px 12px; text-align: left; border-radius: 8px; font-size: 12.5px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
        .quick-suggestions button:hover { background: #006030; color: #ffffff; }
        .chat-input-footer { padding: 12px; background: #ffffff; border-top: 1px solid #eaeaea; display: flex; align-items: center; gap: 10px; }
        .chat-input-footer input { flex: 1; border: 1px solid #ddd; border-radius: 20px; padding: 8px 15px; font-size: 13px; outline: none; }
        .chat-input-footer input:focus { border-color: #006030; }
        .chat-input-footer button { background: #006030; color: #fff; border: none; width: 38px; height: 38px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; }
    `;
    document.head.appendChild(style);

    // 2. Tạo khung HTML cho Chatbot
    const chatWrapper = document.createElement('div');
    chatWrapper.id = 'bongtra-chat-wrapper';
    chatWrapper.innerHTML = `
        <div id="chat-welcome-bubble" class="chat-welcome-bubble">
            <div style="color: #006030; font-size: 13.5px; font-weight: bold; margin-bottom: 2px;">Trợ Lý Bông</div>
            <div style="font-size: 12.5px; color: #444;">Xin chào bạn, Bông rất sẵn lòng hỗ trợ cho bạn!</div>
        </div>
        <div id="chat-toggle-btn" onclick="toggleChatBox()">
            <img src="/image/logo1.png" onerror="this.src='https://cdn-icons-png.flaticon.com/512/4712/4712035.png'" alt="Chat Icon">
        </div>
        <div id="chat-main-box">
            <div class="chat-box-header">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div style="position: relative;">
                        <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100" style="width: 36px; height: 36px; object-fit: cover; border-radius: 50%; border: 2px solid #fff;">
                        <span style="position: absolute; bottom: 0; right: 0; width: 10px; height: 10px; background: #22c55e; border-radius: 50%; border: 2px solid #fff;"></span>
                    </div>
                    <div>
                        <div style="font-size: 14px; font-weight: bold; color: #fff;">Chăm sóc khách hàng Bông Trà</div>
                        <div style="font-size: 11px; color: #e2f0d9;">⚡ Phản hồi tự động bởi AI</div>
                    </div>
                </div>
                <button onclick="closeAndResetChat()" class="btn-close-chat" title="Đóng chat">✕</button>
            </div>
            <div id="chat-messages-container">
                <div class="bot-message-wrapper">
                    <div class="bot-msg-content">
                        <div style="font-weight: bold; margin-bottom: 4px; color: #006030;">Chào bạn, Bông rất sẵn lòng hỗ trợ! 🌸</div>
                        <p style="margin-bottom: 8px; font-size: 13px;">Bạn cần hỗ trợ vấn đề gì về đơn hàng hoặc sản phẩm trà sữa tại Bông Trà hôm nay?</p>
                        <div class="quick-suggestions">
                            <button onclick="sendQuickQuery('Kiểm tra trạng thái đơn hàng gần nhất')">📦 Kiểm tra trạng thái đơn hàng</button>
                            <button onclick="sendQuickQuery('Xem danh sách mã giảm giá')">🎟️ Xem danh sách mã giảm giá</button>
                            <button onclick="sendQuickQuery('Chính sách đổi trả và hoàn tiền')">🔄 Chính sách đổi trả sản phẩm</button>
                            <button onclick="sendQuickQuery('Hỏi về menu trà sữa best-seller')">🧋 Menu trà sữa nào ngon nhất?</button>
                            <button onclick="sendQuickQuery('Đặc quyền đăng ký thành viên')">👑 Đặc quyền đăng ký thành viên</button>
                        </div>
                    </div>
                </div>
            </div>
            <div class="chat-input-footer">
                <input type="text" id="chatInputMessage" placeholder="Nhập yêu cầu của bạn tại đây nhé..." onkeypress="handleChatKeyPress(event)">
                <button onclick="sendUserMessage()">➤</button>
            </div>
        </div>
    `;
    
    // Đảm bảo chèn vào body an toàn khi trang đã load xong
    if (document.body) {
        document.body.appendChild(chatWrapper);
    } else {
        window.addEventListener('DOMContentLoaded', () => {
            document.body.appendChild(chatWrapper);
        });
    }

    // Kiểm tra và reset phiên đăng nhập ngay khi tải script
    checkUserSessionChange();
})();

// Hàm lấy tên tài khoản từ localStorage
function getCurrentUsername() {
    return localStorage.getItem('username') || localStorage.getItem('user') || localStorage.getItem('currentUser') || 'guest';
}

// Kiểm tra nếu đổi tài khoản hoặc đăng xuất thì tự động xóa lịch sử chat cũ
function checkUserSessionChange() {
    const lastUser = localStorage.getItem('bongtra_active_user') || 'guest';
    const currentUser = getCurrentUsername();

    if (lastUser !== currentUser) {
        localStorage.removeItem('bongtra_chat_history');
        localStorage.setItem('bongtra_active_user', currentUser);
    }
}

function toggleChatBox() {
    checkUserSessionChange();
    const box = document.getElementById('chat-main-box');
    const bubble = document.getElementById('chat-welcome-bubble');
    if (box) {
        if (box.style.display === 'none' || box.style.display === '') {
            box.style.display = 'flex';
            if (bubble) bubble.style.display = 'none';
            loadChatHistory();
        } else {
            box.style.display = 'none';
            if (bubble) bubble.style.display = 'block';
        }
    }
}

function closeAndResetChat() {
    const box = document.getElementById('chat-main-box');
    const bubble = document.getElementById('chat-welcome-bubble');
    
    if (box) box.style.display = 'none';
    if (bubble) bubble.style.display = 'block';

    localStorage.removeItem('bongtra_chat_history');

    const container = document.getElementById('chat-messages-container');
    if (container) {
        container.innerHTML = `
            <div class="bot-message-wrapper">
                <div class="bot-msg-content">
                    <div style="font-weight: bold; margin-bottom: 4px; color: #006030;">Chào bạn, Bông rất sẵn lòng hỗ trợ! 🌸</div>
                    <p style="margin-bottom: 8px; font-size: 13px;">Bạn cần hỗ trợ vấn đề gì về đơn hàng hoặc sản phẩm trà sữa tại Bông Trà hôm nay?</p>
                    <div class="quick-suggestions">
                        <button onclick="sendQuickQuery('Kiểm tra trạng thái đơn hàng gần nhất')">📦 Kiểm tra trạng thái đơn hàng</button>
                        <button onclick="sendQuickQuery('Xem danh sách mã giảm giá')">🎟️ Xem danh sách mã giảm giá</button>
                        <button onclick="sendQuickQuery('Chính sách đổi trả và hoàn tiền')">🔄 Chính sách đổi trả sản phẩm</button>
                        <button onclick="sendQuickQuery('Hỏi về menu trà sữa best-seller')">🧋 Menu trà sữa nào ngon nhất?</button>
                        <button onclick="sendQuickQuery('Đặc quyền đăng ký thành viên')">👑 Đặc quyền đăng ký thành viên</button>
                    </div>
                </div>
            </div>
        `;
    }
}

function handleChatKeyPress(e) {
    if (e.key === 'Enter') sendUserMessage();
}

function sendQuickQuery(text) {
    const input = document.getElementById('chatInputMessage');
    if (input) {
        input.value = text;
        sendUserMessage();
    }
}

function appendMessage(sender, text, save = true) {
    const container = document.getElementById('chat-messages-container');
    if (!container) return;

    if (sender === 'user') {
        container.innerHTML += `<div class="user-message-wrapper"><div class="user-msg-content">${text}</div></div>`;
    } else {
        container.innerHTML += `<div class="bot-message-wrapper"><div class="bot-msg-content">${text}</div></div>`;
    }
    container.scrollTop = container.scrollHeight;

    if (save) {
        saveChatHistoryToStorage();
    }
}

function saveChatHistoryToStorage() {
    const container = document.getElementById('chat-messages-container');
    if (container) {
        localStorage.setItem('bongtra_chat_history', container.innerHTML);
    }
}

function loadChatHistory() {
    const container = document.getElementById('chat-messages-container');
    const savedHistory = localStorage.getItem('bongtra_chat_history');
    if (container && savedHistory) {
        container.innerHTML = savedHistory;
        container.scrollTop = container.scrollHeight;
    }
}

async function sendUserMessage() {
    const input = document.getElementById('chatInputMessage');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    appendMessage('user', text, true);
    input.value = '';

    const container = document.getElementById('chat-messages-container');
    const typingId = 'typing_' + Date.now();
    if (container) {
        container.innerHTML += `<div class="bot-message-wrapper" id="${typingId}"><div class="bot-msg-content" style="color: #666; font-size: 13px;">⏳ Bông đang tìm thông tin phù hợp...</div></div>`;
        container.scrollTop = container.scrollHeight;
    }

    const currentUsername = getCurrentUsername();

    try {
        const res = await fetch('/api/ai/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, username: currentUsername })
        });
        const data = await res.json();
        
        const typingEl = document.getElementById(typingId);
        if (typingEl) typingEl.remove();

        if (data.success) {
            appendMessage('bot', data.reply, true);
        } else {
            appendMessage('bot', 'Dạ, hiện tại hệ thống đang bận, bạn vui lòng thử lại sau nhé!', true);
        }
    } catch (err) {
        const typingEl = document.getElementById(typingId);
        if (typingEl) typingEl.remove();
        appendMessage('bot', 'Không thể kết nối đến máy chủ AI.', true);
    }
}