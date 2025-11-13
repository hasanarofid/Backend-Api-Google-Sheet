#!/bin/bash

# Script untuk test semua endpoint CRUD
# Pastikan server sudah berjalan: npm start

BASE_URL="http://localhost:3000/api/sheets/Players"

echo "=========================================="
echo "Testing CRUD Endpoints"
echo "=========================================="
echo ""

echo "1. READ - Get all players:"
echo "----------------------------------------"
curl -s "$BASE_URL" | python3 -m json.tool 2>/dev/null || curl -s "$BASE_URL"
echo ""
echo ""

echo "2. CREATE - Add new player:"
echo "----------------------------------------"
curl -s -X POST "$BASE_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "player_id": "P999",
    "player_name": "Test Player",
    "level": 1,
    "guild_id": "G001",
    "rank": "Member",
    "avatar_url": "https://example.com/avatar.jpg",
    "stats_json": "{\"hp\":50,\"attack\":20}"
  }' | python3 -m json.tool 2>/dev/null || curl -s -X POST "$BASE_URL" -H "Content-Type: application/json" -d '{"player_id":"P999","player_name":"Test Player","level":1}'
echo ""
echo ""

echo "3. UPDATE - Update player level:"
echo "----------------------------------------"
curl -s -X PUT "$BASE_URL?idColumn=player_id" \
  -H "Content-Type: application/json" \
  -d '{
    "player_id": "P999",
    "level": 5,
    "rank": "Officer"
  }' | python3 -m json.tool 2>/dev/null || curl -s -X PUT "$BASE_URL?idColumn=player_id" -H "Content-Type: application/json" -d '{"player_id":"P999","level":5}'
echo ""
echo ""

echo "4. DELETE - Delete player:"
echo "----------------------------------------"
curl -s -X DELETE "$BASE_URL?idValue=P999" | python3 -m json.tool 2>/dev/null || curl -s -X DELETE "$BASE_URL?idValue=P999"
echo ""
echo ""

echo "5. READ - Verify deletion:"
echo "----------------------------------------"
curl -s "$BASE_URL" | python3 -m json.tool 2>/dev/null || curl -s "$BASE_URL"
echo ""
echo ""

echo "=========================================="
echo "Testing selesai!"
echo "=========================================="

