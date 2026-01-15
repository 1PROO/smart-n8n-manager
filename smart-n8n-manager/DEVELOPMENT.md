# 🛠️ دليل التطوير

هذا الدليل موجه للمطورين الذين يريدون المساهمة في تطوير Smart n8n Manager أو تعديل الكود.

## 📋 المتطلبات

- **Node.js** 16+ أو أحدث
- **npm** 8+ أو **yarn**
- **Git**
- **Visual Studio Code** (موصى به)
- معرفة بـ:
  - TypeScript
  - React
  - Electron

## 🚀 إعداد بيئة التطوير

### 1. استنساخ المستودع

```bash
git clone https://github.com/yourusername/smart-n8n-manager.git
cd smart-n8n-manager
```

### 2. تثبيت المتطلبات

```bash
npm install
```

### 3. تثبيت المتطلبات النظام

#### Windows
```powershell
# في PowerShell (as Administrator)
npm install -g windows-build-tools
choco install cloudflared n8n
```

#### macOS
```bash
brew install cloudflared n8n
```

#### Linux
```bash
sudo apt-get install cloudflared n8n
```

### 4. تشغيل في وضع التطوير

```bash
npm run dev
```

سيفتح تطبيقين:
- React dev server على `http://localhost:3000`
- Electron window متصل به

## 📁 هيكل المشروع المفصل

```
smart-n8n-manager/
├── src/
│   ├── main/                      # Electron Main Process
│   │   ├── index.ts              # Electron entry point
│   │   ├── preload.ts            # Context Bridge
│   │   └── IpcHandlers.ts        # IPC Event Handlers
│   │
│   ├── renderer/                  # React Frontend
│   │   ├── index.tsx             # React entry
│   │   ├── index.css             # Global styles
│   │   ├── App.tsx               # Root component
│   │   └── components/
│   │       ├── Sidebar.tsx       # Navigation
│   │       ├── Dashboard.tsx     # Home page
│   │       ├── TunnelsPage.tsx   # Tunnels management
│   │       ├── SettingsPage.tsx  # Settings
│   │       └── LogsPage.tsx      # Logs viewer
│   │
│   ├── services/                  # Business Logic
│   │   ├── CloudflareService.ts  # Cloudflare operations
│   │   ├── N8nService.ts         # n8n operations
│   │   └── ConfigService.ts      # Configuration
│   │
│   ├── database/
│   │   └── Database.ts           # SQLite wrapper
│   │
│   ├── utils/
│   │   ├── helpers.ts            # Utility functions
│   │   └── window.d.ts           # Type definitions
│   │
│   └── types/
│       └── index.ts              # TypeScript interfaces
│
├── public/
│   ├── index.html                # HTML template
│   └── icon.png                  # App icon
│
├── build/                         # Build output
├── dist/                          # Compiled code
│
├── package.json
├── tsconfig.json
├── tsconfig.electron.json
├── tailwind.config.js
├── postcss.config.js
├── electron-builder.yml
└── README.md
```

## 🔍 شرح الملفات الرئيسية

### src/main/index.ts
- نقطة الدخول الرئيسية لـ Electron
- ينشئ النوافذ الرئيسية
- يسجل معالجات IPC
- يدير دورة حياة التطبيق

### src/renderer/App.tsx
- المكون الجذر لـ React
- إدارة الحالة الرئيسية
- توجيه بين الصفحات المختلفة

### src/services/CloudflareService.ts
- تنفيذ جميع عمليات Cloudflare
- إنشاء/حذف Tunnels
- إدارة DNS Records
- مراقبة حالة الاتصال

### src/services/N8nService.ts
- تشغيل/إيقاف n8n
- إدارة المتغيرات البيئية
- مراقبة السجلات
- التعامل مع الأخطاء

### src/database/Database.ts
- طبقة التجريد لـ SQLite
- العمليات CRUD
- إدارة السجلات
- الإعدادات

## 💻 أوامر التطوير

```bash
# تشغيل في وضع التطوير
npm run dev

# بناء React فقط
npm run build:react

# بناء Electron فقط
npm run build:electron

# بناء كامل
npm run build

# إنشاء installer
npm run package

# إنشاء لـ Windows
npm run package:win

# إنشاء لـ macOS
npm run package:mac

# إنشاء لـ Linux
npm run package:linux

# تشغيل الاختبارات
npm test

# فحص الأخطاء
npm run lint
```

## 🏗️ معمارية التطبيق

### التدفق الأساسي

```
┌─────────────────┐
│  React UI       │  ← واجهة المستخدم
└────────┬────────┘
         │ IPC Messages
         ↓
┌─────────────────┐
│  Preload Layer  │  ← Context Bridge (آمن)
└────────┬────────┘
         │ 
         ↓
┌─────────────────┐
│  Main Process   │  ← معالجات IPC
└────────┬────────┘
         │
         ↓
┌─────────────────────────────┐
│  Services Layer             │
│ ├─ CloudflareService        │
│ ├─ N8nService               │
│ └─ ConfigService            │
└────────┬────────────────────┘
         │
         ↓
┌─────────────────────────────┐
│  Data Layer                 │
│ ├─ Database                 │
│ ├─ FileManager              │
│ └─ ProcessManager           │
└──────────────────────────────┘
```

## 📝 إضافة ميزة جديدة

### مثال: إضافة زر جديد في لوحة التحكم

#### 1. إضافة Type جديد (إن لزم الأمر)
```typescript
// src/types/index.ts
export interface NewFeature {
  id: number;
  data: string;
}
```

#### 2. إضافة Database Methods
```typescript
// src/database/Database.ts
async addNewFeature(feature: NewFeature): Promise<void> {
  await this.db.run(
    'INSERT INTO new_features (data) VALUES (?)',
    feature.data
  );
}
```

#### 3. إضافة Service Method
```typescript
// src/services/MyNewService.ts
export class MyNewService {
  async doSomething(): Promise<void> {
    // logic here
  }
}
```

#### 4. إضافة IPC Handler
```typescript
// src/main/IpcHandlers.ts
ipcMain.handle('my-feature:do-something', async () => {
  return myNewService.doSomething();
});
```

#### 5. تحديث Preload
```typescript
// src/main/preload.ts
myFeature: {
  doSomething: () => ipcRenderer.invoke('my-feature:do-something'),
}
```

#### 6. إضافة React Component
```typescript
// src/renderer/components/MyFeature.tsx
import React from 'react';

export const MyFeature: React.FC = () => {
  const handleClick = async () => {
    await window.electronAPI.myFeature.doSomething();
  };

  return <button onClick={handleClick}>Do Something</button>;
};
```

#### 7. استخدام في App
```typescript
// src/renderer/App.tsx
import { MyFeature } from './components/MyFeature';

// في الـ JSX:
<MyFeature />
```

## 🧪 الاختبار

### كتابة اختبارات Unit

```typescript
// src/services/__tests__/CloudflareService.test.ts
import { CloudflareService } from '../CloudflareService';

describe('CloudflareService', () => {
  let service: CloudflareService;

  beforeEach(() => {
    service = new CloudflareService(mockDb);
  });

  test('should authenticate successfully', async () => {
    const result = await service.authenticate();
    expect(result).toBeTruthy();
  });
});
```

### تشغيل الاختبارات

```bash
npm test
```

## 🐛 Debugging

### تفعيل وضع Debug

```bash
DEBUG=true npm run dev
```

### استخدام DevTools

1. التطبيق مفتوح في وضع التطوير
2. اضغط `Ctrl+Shift+I` (Windows/Linux) أو `Cmd+Option+I` (Mac)
3. استخدم أدوات المتصفح العادية

### التحقق من Logs

```bash
# في console
console.log('Debug message');
```

## 🔒 Best Practices

### الأمان
- ✅ لا تخزن معلومات حساسة في الكود
- ✅ استخدم Context Isolation في Electron
- ✅ تحقق من جميع المدخلات
- ✅ استخدم HTTPS في الإنتاج

### الأداء
- ✅ استخدم الـ memoization للمكونات الكبيرة
- ✅ تجنب الحلقات المتداخلة
- ✅ استخدم قاعدة البيانات بكفاءة
- ✅ أغلق الـ processes بشكل صحيح

### الكود
- ✅ استخدم TypeScript بشكل كامل
- ✅ اتبع قواعد الترميز الموحدة
- ✅ أضف تعليقات لـ logic المعقد
- ✅ استخدم meaningful names للمتغيرات

## 📦 نشر إصدار جديد

### تحديث الإصدار

```bash
# تحديث version في package.json
npm version patch  # 1.0.0 → 1.0.1
npm version minor  # 1.0.0 → 1.1.0
npm version major  # 1.0.0 → 2.0.0
```

### بناء الإصدار

```bash
npm run build
npm run package
```

### نشر على GitHub

```bash
git add .
git commit -m "Release v1.0.1"
git tag v1.0.1
git push origin main --tags
```

## 🤝 قواعد المساهمة

1. اعمل على فرع جديد: `feature/feature-name`
2. التزم بقواعس الترميز
3. أضف اختبارات للميزات الجديدة
4. وثّق التغييرات
5. افتح Pull Request

## 📚 مراجع مفيدة

- [Electron Documentation](https://www.electronjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Cloudflare API](https://developers.cloudflare.com)
- [n8n Documentation](https://docs.n8n.io)

## 🆘 طلب المساعدة

إذا واجهت مشكلة أثناء التطوير:

1. تحقق من الـ console logs
2. استخدم DevTools للـ debugging
3. اطلع على GitHub Issues
4. تواصل مع الفريق

---

**Happy Coding! 🚀**
