# Bông Trà — Web đối chứng bảo mật (2 hệ thống)

Dự án web thương mại điện tử đối chứng phục vụ nghiên cứu và đánh giá an toàn thông tin, so sánh giữa **phiên bản không an toàn (Insecure)** và **phiên bản đã gia cố bảo mật (Secure / HTTPS & TLS 1.3)** trên nền Node.js, Express.js và MySQL.

## Giới thiệu 2 hệ thống

* **Hệ thống không an toàn (Insecure):** Môi trường đối chứng lỗ hổng và kiểm thử tấn công (HTTP thuần, xác thực/truy vấn/cấu hình chưa gia cố), đi kèm `server.js`, `sql/init-insecure.sql` và `Dockerfile.insecure`.
* **Hệ thống an toàn (Secure):** Phiên bản đã gia cố bảo mật (HTTPS/TLS 1.3, băm mật khẩu bcrypt, mã hóa AES-256-GCM, Prepared Statements, RBAC, kiểm tra rủi ro IP, OAuth 2.0, mô-đun AI qua `ai-routes.js` và `chat-loader.js`), đi kèm `app.js`, `sql/init-secure.sql` và `Dockerfile.secure`.

> Lưu ý: Chỉ chạy bản **Insecure** trong môi trường cô lập/local để phục vụ kiểm thử; không đưa lên internet hoặc dùng dữ liệu thật.

---

## HTTPS local

Tạo self-signed certificate cho HTTPS local (`server.key` và `server.crt` **không** được push lên GitHub):

```bash
openssl req -nodes -new -x509 -keyout server.key -out server.crt
```

---

## Lệnh chạy code trực tiếp (không qua Docker)

* **Chạy bản không an toàn (Insecure):**

  ```bash
  node server.js
  ```

* **Chạy bản an toàn (Secure):**

  ```bash
  node app.js
  ```

* **Chạy test AES-GCM (nếu cần):**

  ```bash
  node test-aes-gcm.js
  ```

---

## Lệnh chạy Docker để test

```bash
# Build và chạy toàn bộ stack theo docker-compose.yml
docker compose up --build

# Chạy nền
docker compose up -d --build

# Xem log
docker compose logs -f

# Dừng và dọn container / network
docker compose down
```

Build riêng từng image nếu cần:

```bash
docker build -f Dockerfile.insecure -t bongtra-insecure .
docker build -f Dockerfile.secure -t bongtra-secure .
```