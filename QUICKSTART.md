# Quick Start Guide - Gemini API Server

## 🚀 Chạy Server

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Thiết lập cookies
```bash
# Copy file mẫu
cp .env.example .env

# Chỉnh sửa .env và thêm cookies thật từ gemini.google.com
# GEMINI_SECURE_1PSID=your_cookie_here
# GEMINI_SECURE_1PSIDTS=your_cookie_here
```

### 3. Chạy server
```bash
# Development mode (tự động restart khi có thay đổi)
npm run server:dev

# Production mode
npm run server
```

Server sẽ chạy tại: http://localhost:3000

## 🧪 Test Server

```bash
# Chạy script test
node test-server.js
```

## 📡 Sử dụng API

### Khởi tạo client
```bash
curl -X POST http://localhost:3000/init \
  -H "Content-Type: application/json" \
  -d '{"secure1psid": "your_cookie", "secure1psidts": "your_cookie"}'
```

### Tạo nội dung
```bash
curl -X POST http://localhost:3000/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Chào Gemini!"}'
```

### Upload ảnh và phân tích
```bash
curl -X POST http://localhost:3000/generate-with-files \
  -F "prompt=Phân tích bức ảnh này" \
  -F "files=@path/to/image.jpg"
```

### Chat
```bash
# Bắt đầu chat
CHAT_ID=$(curl -X POST http://localhost:3000/chat/start | jq -r '.chatId')

# Gửi tin nhắn
curl -X POST http://localhost:3000/chat/$CHAT_ID/message \
  -F "prompt=Hello!"
```

## 📋 API Endpoints

- `GET /health` - Kiểm tra trạng thái server
- `POST /init` - Khởi tạo Gemini client
- `POST /generate` - Tạo nội dung text
- `POST /generate-with-files` - Tạo nội dung với files
- `POST /chat/start` - Bắt đầu phiên chat
- `POST /chat/:id/message` - Gửi tin nhắn trong chat
- `DELETE /chat/:id` - Kết thúc chat
- `GET /chats` - Liệt kê các chat đang active

## 🔧 Troubleshooting

### Lỗi "Client not initialized"
- Đảm bảo đã gọi `POST /init` trước khi sử dụng các endpoint khác
- Kiểm tra cookies có hợp lệ không

### Lỗi upload file
- File phải < 10MB
- Chỉ hỗ trợ: jpg, png, gif, webp, pdf, txt, doc, docx

### Server không start
- Kiểm tra port 3000 có bị chiếm không
- Đặt `PORT=3001` trong .env để đổi port

## 🎯 Ví dụ sử dụng với Python

```python
import requests

BASE_URL = "http://localhost:3000"

# Khởi tạo
requests.post(f"{BASE_URL}/init", json={
    "secure1psid": "your_cookie",
    "secure1psidts": "your_cookie"
})

# Gửi text
response = requests.post(f"{BASE_URL}/generate", json={
    "prompt": "Xin chào!"
})
print(response.json())

# Gửi ảnh
with open('image.jpg', 'rb') as f:
    files = {'files': f}
    data = {'prompt': 'Mô tả bức ảnh này'}
    response = requests.post(f"{BASE_URL}/generate-with-files",
                           files=files, data=data)
    print(response.json())
```