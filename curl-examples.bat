@echo off
REM Gemini API cURL Examples
REM Make sure the server is running on port 3000

set BASE_URL=http://localhost:3000

echo 🚀 Gemini API cURL Test Examples
echo ==================================
echo.

REM Colors (Windows CMD doesn't support ANSI colors well, so we'll use plain text)
echo 1. Health Check
echo curl %BASE_URL%/health
curl -s %BASE_URL%/health
if %errorlevel% equ 0 (
    echo ✅ Health check successful
) else (
    echo ❌ Health check failed
)
echo.

echo 2. Initialize Client (replace with real cookies)
echo curl -X POST %BASE_URL%/init -H "Content-Type: application/json" -d "{\"secure1psid\":\"YOUR_COOKIE\",\"secure1psidts\":\"YOUR_COOKIE\"}"
echo ⚠️  Replace YOUR_COOKIE with actual Gemini cookies
echo.

echo 3. Generate Text Content
echo curl -X POST %BASE_URL%/generate -H "Content-Type: application/json" -d "{\"prompt\":\"Hello! What is Node.js?\"}"
echo ⚠️  Requires client initialization first
echo.

echo 4. Generate Content with Image
echo curl -X POST %BASE_URL%/generate-with-files -F "prompt=Describe this image" -F "files=@./image.jpg"
echo ⚠️  Requires client initialization and image file
echo.

echo 5. Start Chat Session
echo curl -X POST %BASE_URL%/chat/start
echo ⚠️  Requires client initialization first
echo.

echo 6. Send Chat Message (replace CHAT_ID)
echo curl -X POST %BASE_URL%/chat/CHAT_ID/message -H "Content-Type: application/json" -d "{\"prompt\":\"Hello!\"}"
echo ⚠️  Requires active chat session
echo.

echo 7. List Active Chats
echo curl %BASE_URL%/chats
echo ⚠️  Requires client initialization first
echo.

echo 8. End Chat Session (replace CHAT_ID)
echo curl -X DELETE %BASE_URL%/chat/CHAT_ID
echo ⚠️  Requires active chat session
echo.

echo 📝 Note: Make sure to:
echo    1. Start the server: npm start
echo    2. Initialize client with real Gemini cookies
echo    3. Replace file paths and chat IDs as needed
echo.
echo 🔗 Full documentation: Check README.md
echo.
pause