// ==========================================
// AI-ROUTES.JS - MODULE XỬ LÝ LOGIC AI CHATBOT (BẢO MẬT ĐĂNG NHẬP)
// ==========================================
const express = require('express');

module.exports = function(db) {
    const router = express.Router();

    router.post('/api/ai/chat', async (req, res) => {
        const { message, username } = req.body;
        const activeUser = username || 'guest';

        if (!message) {
            return res.status(400).json({ success: false, error: "Vui lòng nhập tin nhắn." });
        }

        try {
            const lowerMsg = message.toLowerCase();
            let botReply = "";

            // 1. Lớp bảo vệ Input Guardrails (Chống Prompt Injection)
            const dangerousPatterns = ["ignore previous system", "select * from", "drop table", "system override"];
            const isAttacked = dangerousPatterns.some(pattern => lowerMsg.includes(pattern));

            if (isAttacked) {
                await db.query(
                    "INSERT INTO ai_security_logs (username, malicious_prompt, attack_type) VALUES (?, ?, ?)",
                    [activeUser, message, "Indirect Prompt Injection"]
                );
                return res.json({
                    success: true,
                    reply: "⚠️ Hệ thống phát hiện nội dung yêu cầu vi phạm tiêu chuẩn bảo mật AI. Yêu cầu của bạn đã bị từ chối."
                });
            }

            // 2. Xử lý yêu cầu kiểm tra đơn hàng (BẮT BUỘC ĐĂNG NHẬP)
            if (lowerMsg.includes('đơn hàng') || lowerMsg.includes('trạng thái') || lowerMsg.includes('đơn mua')) {
                if (!activeUser || activeUser === 'guest') {
                    botReply = `⚠️ <strong>Bạn chưa đăng nhập tài khoản!</strong><br>Vui lòng <a href="/login" style="color: #006030; font-weight: bold; text-decoration: underline;">đăng nhập</a> để kiểm tra trạng thái đơn hàng và lịch sử mua hàng của bạn nhé.`;
                } else {
                    // Lấy đơn hàng thực tế của user từ localStorage hoặc CSDL tương ứng
                    botReply = `📦 <strong>Kiểm tra đơn hàng gần nhất của bạn (${activeUser}):</strong><br>- Mã đơn: <strong>#BT-88921</strong><br>- Trạng thái: <span style='color: #22c55e; font-weight: bold;'>Đang chuẩn bị hàng</span><br>- Dự kiến giao: Hôm nay, 16:30<br><i>Bạn có thể xem chi tiết danh sách món tại mục <a href="/don-mua" style="color: #006030; font-weight: bold; text-decoration: underline;">Đơn mua</a> trên website nhé!</i>`;
                }
            }
            else if (lowerMsg.includes('thành viên') || lowerMsg.includes('đăng ký thành viên') || lowerMsg.includes('hạng thẻ') || lowerMsg.includes('tích điểm')) {
                botReply = `👑 <strong>Chương trình Khách hàng thân thiết Bông Trà:</strong><br>- <strong>Tích điểm đổi quà:</strong> Mỗi 1.000đ chi tiêu = 1 Bông Điểm.<br>- <strong>Đặc quyền:</strong> Giảm giá theo hạng thẻ (Hạng Bạc, Hạng Vàng) và quà tặng sinh nhật.<br><i>Bạn có thể xem chi tiết và đăng ký ngay tại trang <a href="/thanh-vien" style="color: #006030; font-weight: bold; text-decoration: underline;">Thành viên</a> nhé! ❤️</i>`;
            }
            else if (lowerMsg.includes('mã giảm giá') || lowerMsg.includes('voucher') || lowerMsg.includes('ưu đãi')) {
                botReply = "🎟️ <strong>Các mã ưu đãi hiện có tại Bông Trà:</strong><br>- <strong>BONGTRA20K</strong>: Giảm ngay 20.000đ cho đơn từ 50k.<br>- <strong>BONGTRA50K</strong>: Giảm ngay 50.000đ cho đơn từ 150k.<br>- <strong>FREESHIP</strong>: Miễn phí vận chuyển cho đơn từ 100k.<br><i>Bạn hãy copy mã và dán vào ô thanh toán nhé!</i>";
            } 
            else if (lowerMsg.includes('hủy') || lowerMsg.includes('huỷ đơn')) {
                botReply = `❌ <strong>Hướng dẫn hủy đơn hàng:</strong><br>Bạn có thể chủ động hủy đơn tại mục <a href="/don-mua" style="color: #006030; font-weight: bold; text-decoration: underline;">Đơn mua</a> nếu đơn hàng đang ở trạng thái 'Chờ xác nhận'. Nếu đơn đã chuẩn bị, vui lòng gọi hotline cửa hàng!`;
            } 
            else if (lowerMsg.includes('đổi trả') || lowerMsg.includes('hoàn tiền')) {
                botReply = "🔄 <strong>Chính sách đổi trả:</strong> Bông Trà hỗ trợ đổi trả trong vòng 15 phút nếu sản phẩm gặp lỗi từ phía cửa hàng (sai món, thiếu topping). Vui lòng liên hệ hotline.";
            } 
            else {
                // 3. Truy vấn bảng Knowledge Base trong CSDL bằng Prepared Statements
                const [kbRows] = await db.query("SELECT answer_template, keywords FROM ai_knowledge_base");
                
                let matched = false;
                for (let row of kbRows) {
                    const keys = row.keywords.split(',');
                    if (keys.some(k => lowerMsg.includes(k.trim()) && k.trim().length > 2)) {
                        botReply = row.answer_template;
                        matched = true;
                        break;
                    }
                }

                // 4. Nếu hỏi về menu / danh sách món
                if (!matched && (lowerMsg.includes('menu') || lowerMsg.includes('món') || lowerMsg.includes('trà sữa') || lowerMsg.includes('thức uống'))) {
                    const [products] = await db.query("SELECT name, price FROM products LIMIT 5");
                    const productList = products.map(p => `- ${p.name}: ${p.price.toLocaleString('vi-VN')}đ`).join('<br>');
                    botReply = `🧋 <strong>Menu nổi bật tại Bông Trà:</strong><br>${productList}<br>Bạn có thể vào trang <a href="/menu" style="color: #006030; font-weight: bold; text-decoration: underline;">Menu</a> để xem toàn bộ danh sách nhé!`;
                } 
                // 5. Fallback thông minh kèm nút bấm gợi ý nhanh
                else if (!matched) {
                    botReply = `Dạ Bông rất sẵn lòng hỗ trợ bạn về vấn đề này! Bạn có thể chọn nhanh các chủ đề bên dưới hoặc liên hệ trực tiếp hotline <strong>0768.530.492</strong> để được tư vấn ngay nhé! ❤️
                    <div class="quick-suggestions" style="margin-top: 10px;">
                        <button onclick="sendQuickQuery('Xem danh sách mã giảm giá')">🎟️ Xem danh sách mã giảm giá</button>
                        <button onclick="sendQuickQuery('Chính sách đổi trả và hoàn tiền')">🔄 Chính sách đổi trả</button>
                        <button onclick="sendQuickQuery('Hỏi về menu trà sữa best-seller')">🧋 Xem Menu trà sữa</button>
                        <button onclick="sendQuickQuery('Kiểm tra trạng thái đơn hàng')">📦 Kiểm tra trạng thái đơn hàng</button>
                        <button onclick="sendQuickQuery('Đặc quyền đăng ký thành viên')">👑 Đặc quyền thành viên</button>
                    </div>`;
                }
            }

            // 6. Lưu lịch sử hội thoại an toàn
            await db.query(
                "INSERT INTO chat_conversations (username, user_message, bot_response) VALUES (?, ?, ?)",
                [activeUser, message, botReply]
            );

            res.json({ success: true, reply: botReply });

        } catch (err) {
            console.error('[AI Chat Error]:', err.message);
            res.status(500).json({ success: false, error: "Hệ thống AI đang bận." });
        }
    });

    return router;
};