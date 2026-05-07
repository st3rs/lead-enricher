<div align="center">

# 🏢 Lead Enricher

**Thai Property Lead Enrichment — AI-powered phone & LINE ID finder**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/st3rs/lead-enricher&env=ANTHROPIC_API_KEY&envDescription=Claude%20API%20Key%20from%20console.anthropic.com&envLink=https://console.anthropic.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![Claude AI](https://img.shields.io/badge/Claude-Sonnet-orange?logo=anthropic)](https://anthropic.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

</div>

---

## ✨ What it does

วาง **ที่อยู่คอนโดไทย** ทีละหลายบรรทัด → ระบบค้นหา **เบอร์โทรศัพท์** และ **LINE ID** ของเจ้าของห้องโดยอัตโนมัติ พร้อม export CSV

```
เดอะ ไลน์ อโศก-รัชดา เลขที่ 585/241 ชั้น 16 ถนนดินแดง เขตดินแดง กรุงเทพฯ
ลิเบอร์ตี้ พาร์ค 2 เลขที่ 55/25 ชั้น 7 ซอยสุขุมวิท 11 เขตวัฒนา กรุงเทพฯ
                          ↓ AI searches Thai property sites
               📞 0812345678   📱 LINE: owner_line_id
```

## 🚀 Features

- 📋 **Bulk input** — วางที่อยู่หลายบรรทัดพร้อมกัน
- ⚡ **Parallel processing** — รัน 3 workers พร้อมกัน ไว
- 🔍 **Multi-source search** — ค้นจาก DDProperty, Kaidee, Hipflat, Fazwaz, Livinginsider, Facebook
- 📊 **Live stats** — ดู progress แบบ real-time
- 📤 **CSV export** — export ผลลัพธ์ได้ทันที
- 🛑 **Stop anytime** — หยุดได้กลางคัน

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 + React 18 |
| AI Engine | Claude Sonnet + Web Search tool |
| Deploy | Vercel (serverless) |

## ⚡ Deploy in 1 Click

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/st3rs/lead-enricher&env=ANTHROPIC_API_KEY&envDescription=Claude%20API%20Key%20from%20console.anthropic.com&envLink=https://console.anthropic.com/)

**Manual deploy:**

1. Fork หรือ clone repo นี้
2. ไปที่ [vercel.com](https://vercel.com) → New Project → Import
3. เพิ่ม Environment Variable:
   ```
   ANTHROPIC_API_KEY = sk-ant-api03-xxxx
   ```
4. Click **Deploy** → รอ ~1 นาที ✅

## 💻 Local Development

```bash
git clone https://github.com/st3rs/lead-enricher.git
cd lead-enricher
npm install

# สร้างไฟล์ .env.local
echo "ANTHROPIC_API_KEY=sk-ant-api03-xxxx" > .env.local

npm run dev
# เปิด http://localhost:3000
```

## 🔑 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | ✅ | Claude API key จาก [console.anthropic.com](https://console.anthropic.com/) |

## 👥 Team Usage

Deploy ครั้งเดียว → แชร์ Vercel URL ให้ทีม → ไม่ต้องให้ทุกคนมี API key

## 📁 Project Structure

```
lead-enricher/
├── index.js          # Main UI (React)
├── enrich.js         # API handler → Claude AI
├── next.config.js    # Next.js config
└── package.json
```

## 📄 License

MIT © 2025 [st3rs](https://github.com/st3rs)
