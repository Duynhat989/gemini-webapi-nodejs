#!/bin/bash

# Gemini API cURL Examples
# Make sure the server is running on port 3000

BASE_URL="http://localhost:3000"

echo "🚀 Gemini API cURL Test Examples"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
    else
        echo -e "${RED}❌ $2${NC}"
    fi
}

echo ""
echo "1. Health Check"
echo "curl $BASE_URL/health"
curl -s $BASE_URL/health | jq . 2>/dev/null || curl -s $BASE_URL/health
print_status $? "Health check"

echo ""
echo "2. Initialize Client (replace with real cookies)"
echo "curl -X POST $BASE_URL/init -H 'Content-Type: application/json' -d '{\"secure1psid\":\"YOUR_COOKIE\",\"secure1psidts\":\"YOUR_COOKIE\"}'"
echo -e "${YELLOW}⚠️  Replace YOUR_COOKIE with actual Gemini cookies${NC}"

echo ""
echo "3. Generate Text Content"
echo "curl -X POST $BASE_URL/generate -H 'Content-Type: application/json' -d '{\"prompt\":\"Hello! What is Node.js?\"}'"
echo -e "${YELLOW}⚠️  Requires client initialization first${NC}"

echo ""
echo "4. Generate Content with Image"
echo "curl -X POST $BASE_URL/generate-with-files -F 'prompt=Describe this image' -F 'files=@./image.jpg'"
echo -e "${YELLOW}⚠️  Requires client initialization and image file${NC}"

echo ""
echo "5. Start Chat Session"
echo "curl -X POST $BASE_URL/chat/start"
echo -e "${YELLOW}⚠️  Requires client initialization first${NC}"

echo ""
echo "6. Send Chat Message (replace CHAT_ID)"
echo "curl -X POST $BASE_URL/chat/CHAT_ID/message -H 'Content-Type: application/json' -d '{\"prompt\":\"Hello!\"}'"
echo -e "${YELLOW}⚠️  Requires active chat session${NC}"

echo ""
echo "7. List Active Chats"
echo "curl $BASE_URL/chats"
echo -e "${YELLOW}⚠️  Requires client initialization first${NC}"

echo ""
echo "8. End Chat Session (replace CHAT_ID)"
echo "curl -X DELETE $BASE_URL/chat/CHAT_ID"
echo -e "${YELLOW}⚠️  Requires active chat session${NC}"

echo ""
echo "📝 Note: Make sure to:"
echo "   1. Start the server: npm start"
echo "   2. Initialize client with real Gemini cookies"
echo "   3. Replace file paths and chat IDs as needed"
echo ""
echo "🔗 Full documentation: https://github.com/your-repo/README.md"