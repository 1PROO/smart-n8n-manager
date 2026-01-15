# 🚀 Smart n8n Manager

تطبيق سطح المكتب المتقدم والذكي لإدارة **n8n** مع **Cloudflare Tunnels** بشكل تلقائي وآمن.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-green.svg)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-blueviolet.svg)

## ✨ الميزات الرئيسية

### 🔐 إدارة المصادقة الذكية
- ✅ فحص تلقائي للشهادات
- ✅ حذف الشهادات المنتهية تلقائياً
- ✅ تسجيل دخول مؤتمت
- ✅ إعادة مصادقة تلقائية عند الحاجة
- ✅ رسائل عربية واضحة

### 🌐 إدارة Cloudflare Tunnels المتقدمة
- ✅ إنشاء Tunnels جديدة بضغطة زر
- ✅ إدارة كاملة للـ Tunnels
- ✅ مراقبة حالة الاتصال في الوقت الفعلي
- ✅ إنشاء DNS records تلقائي
- ✅ تشغيل/إيقاف آمن

### ⚙️ إعدادات n8n الشاملة
- ✅ تخصيص جميع المتغيرات البيئية
- ✅ دعم SQLite و MySQL و PostgreSQL
- ✅ خيارات أمان متقدمة
- ✅ تكوين Webhook URL

### 📊 واجهة حديثة وقابلة للاستخدام
- ✅ تصميم Dark Mode عصري
- ✅ Glassmorphism Effects
- ✅ دعم العربية كاملاً (RTL)
- ✅ أيقونات جذابة
- ✅ Responsive Design

### 📈 إدارة متقدمة
- ✅ لوحة تحكم شاملة
- ✅ سجل السجلات مع الفلاتر
- ✅ توليد ملفات .bat/.sh
- ✅ تحميل مباشر للـ Scripts
- ✅ قاعدة بيانات محلية SQLite

## 🛠️ المتطلبات

### المتطلبات الأساسية
- **Node.js** 16+ أو أحدث
- **npm** أو **yarn**
- **Cloudflare Account**
- **Cloudflared** مثبت على النظام
- **n8n** مثبت على النظام

### التثبيت على أنظمة مختلفة

#### Windows
```bash
# تثبيت Cloudflared
# Download من: https://github.com/cloudflare/cloudflared/releases

# تثبيت n8n
npm install -g n8n
```

#### macOS
```bash
# تثبيت Cloudflared
brew install cloudflare/cloudflare/cloudflared

# تثبيت n8n
npm install -g n8n
```

#### Linux
```bash
# تثبيت Cloudflared
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o /usr/local/bin/cloudflared
chmod +x /usr/local/bin/cloudflared

# تثبيت n8n
npm install -g n8n
```

## 📦 التثبيت

### 1. استنساخ المستودع
```bash
git clone https://github.com/yourusername/smart-n8n-manager.git
cd smart-n8n-manager
```

### 2. تثبيت المتطلبات
```bash
npm install
```

### 3. نسخ ملف البيئة
```bash
cp .env.example .env
```

### 4. تشغيل التطبيق في وضع التطوير
```bash
npm run dev
```

## 🚀 الاستخدام

### البدء السريع
1. افتح التطبيق
2. انقر على **تسجيل الدخول** لمصادقة Cloudflare
3. انقر على **⚡ تشغيل سريع** لتشغيل كل شيء

### إنشاء Tunnel جديد
1. اذهب إلى قسم **Tunnels**
2. انقر على **إضافة Tunnel**
3. أدخل:
   - اسم Tunnel (مثال: `my-workflow`)
   - الدومين (مثال: `workflow.example.com`)
   - البوابة (افتراضي: `5678`)
4. انقر **إضافة**

### تشغيل n8n
1. اذهب إلى **لوحة التحكم**
2. انقر على زر **تشغيل** في بطاقة n8n
3. الانتظار قليلاً لحتى يبدأ n8n
4. يمكنك الآن الوصول إلى n8n عبر Tunnel

### تحميل Script
1. في قسم **Tunnels**
2. اختر Tunnel من القائمة
3. انقر على زر **تحميل** (Download)
4. ستحصل على ملف `.bat` أو `.sh` يحتوي على جميع الأوامر اللازمة

## ⚙️ الإعدادات

### إعدادات n8n

في صفحة **الإعدادات**، يمكنك تخصيص:

#### الإعدادات الأساسية
- **N8N Host**: عنوان الاستماع (افتراضي: `0.0.0.0`)
- **N8N Port**: البوابة (افتراضي: `5678`)
- **N8N Protocol**: HTTP أو HTTPS (افتراضي: `http`)
- **نوع قاعدة البيانات**: SQLite / MySQL / PostgreSQL

#### الإعدادات المتقدمة
- تحسين قاعدة البيانات عند البدء
- تفعيل N8N Runners
- حظر الوصول إلى متغيرات البيئة
- استخدام ملفات تعريف آمنة

## 📁 هيكل المشروع

```
smart-n8n-manager/
├── src/
│   ├── main/                  # Electron Main Process
│   │   ├── index.ts          # Entry Point
│   │   └── preload.ts        # Preload Script
│   ├── renderer/              # React Frontend
│   │   ├── App.tsx           # Main App
│   │   ├── index.tsx         # ReactDOM
│   │   ├── index.css         # Global Styles
│   │   └── components/       # React Components
│   │       ├── Sidebar.tsx
│   │       ├── Dashboard.tsx
│   │       ├── TunnelsPage.tsx
│   │       ├── SettingsPage.tsx
│   │       └── LogsPage.tsx
│   ├── services/              # Business Logic
│   │   ├── CloudflareService.ts
│   │   ├── N8nService.ts
│   │   └── ConfigService.ts
│   ├── database/              # Database
│   │   └── Database.ts
│   ├── utils/                 # Utilities
│   │   └── helpers.ts
│   └── types/                 # TypeScript Types
│       └── index.ts
├── public/                    # Static Assets
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── electron-builder.yml
└── README.md
```

## 🔧 البناء والتوزيع

### بناء للتطوير
```bash
npm run build
```

### إنشاء Installer

#### Windows
```bash
npm run package:win
```

#### macOS
```bash
npm run package:mac
```

#### Linux
```bash
npm run package:linux
```

#### جميع المنصات
```bash
npm run package
```

## 📝 قاعدة البيانات

يتم حفظ كل البيانات محلياً في قاعدة بيانات SQLite في:
```
~/.smart-n8n-manager/database.db
```

### الجداول
- **tunnels**: معلومات Tunnels
- **domains**: الدومينات المسجلة
- **n8n_configs**: إعدادات n8n
- **logs**: السجلات
- **settings**: الإعدادات

## 🛡️ الأمان

✅ جميع البيانات الحساسة مخزنة محلياً
✅ لا يتم إرسال أي بيانات للخادم
✅ Context isolation في Electron
✅ التعامل الآمن مع المفاتيح والشهادات

## 🐛 استكشاف الأخطاء

### المشكلة: لا يعمل Cloudflare Login
**الحل**: تأكد من تثبيت `cloudflared` وإضافته للـ PATH

### المشكلة: n8n لا ينطلق
**الحل**: تأكد من:
- تثبيت n8n عالمياً: `npm install -g n8n`
- أن البوابة المختارة مجانية (لا تستخدمها برامج أخرى)
- أنك لم تقم بتشغيل n8n مسبقاً

### المشكلة: DNS Record لم ينشأ
**الحل**:
- تأكد من تسجيل الدخول إلى Cloudflare
- تحقق من صحة اسم الدومين
- جرّب حذف Tunnel وإنشاء واحد جديد

## 📚 التوثيق الإضافية

### IPC Handlers
جميع الاتصالات بين Electron و React تتم عبر IPC API المعرفة في:
- `src/main/preload.ts` - API Definition
- `src/main/index.ts` - Handlers

### Services
- **CloudflareService**: إدارة كاملة لـ Cloudflare Tunnels
- **N8nService**: تشغيل وإيقاف n8n مع المراقبة
- **ConfigService**: توليد الإعدادات والـ Scripts

### Database API
```typescript
// Add Tunnel
await db.addTunnel({ name, domain, tunnelId, status, port, config });

// Get All Tunnels
const tunnels = await db.getAllTunnels();

// Add Log
await db.addLog({ type, message, source, timestamp });

// Get Logs
const logs = await db.getLogs(limit, offset);
```

## 🤝 المساهمة

نرحب بالمساهمات! يرجى:

1. Fork المستودع
2. إنشاء فرع للميزة: `git checkout -b feature/AmazingFeature`
3. Commit التغييرات: `git commit -m 'Add some AmazingFeature'`
4. Push للفرع: `git push origin feature/AmazingFeature`
5. فتح Pull Request

## 📄 الترخيص

هذا المشروع مرخص تحت **MIT License** - انظر إلى ملف [LICENSE](LICENSE) للمزيد.

## 👨‍💻 المؤلف

تم تطويره بواسطة **Smart Dev Team**

## 🙏 شكر خاص

- Cloudflare لـ Tunnels
- n8n للـ Workflow Engine
- Electron للـ Desktop Framework
- React للـ UI Framework
- Tailwind CSS للتصميم

## 📧 التواصل والدعم

للأسئلة والدعم:
- 📧 البريد الإلكتروني: support@smartdevteam.com
- 🐦 تويتر: [@SmartDevTeam](https://twitter.com/smartdevteam)
- 💬 Discord: [Smart Dev Community](https://discord.gg/smartdev)

---

**تم تطويره بـ ❤️ لجعل إدارة n8n أسهل وأذكى**

اختر لغتك المفضلة:
- [العربية](README_AR.md) 🇸🇦
- [English](README.md) 🇺🇸
