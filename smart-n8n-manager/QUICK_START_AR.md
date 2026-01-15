# ⚡ دليل البدء السريع

## 🎯 أقل من 5 دقائق للبدء

### الخطوة 1: المتطلبات الأساسية (1 دقيقة)

تأكد من تثبيت:
- ✅ Node.js 16+
- ✅ cloudflared
- ✅ n8n

```bash
# تحقق من التثبيت
node --version      # يجب أن يكون 16 أو أكثر
cloudflared --version
n8n --version
```

### الخطوة 2: تشغيل التطبيق (2 دقيقة)

```bash
cd smart-n8n-manager
npm install
npm run dev
```

### الخطوة 3: الاستخدام (2 دقيقة)

1. **في لوحة التحكم** ← اضغط **تسجيل الدخول**
2. **في نافذة المتصفح** ← سجّل دخولك لـ Cloudflare
3. **عد للتطبيق** ← اضغط **⚡ تشغيل سريع**
4. **استمتع!** ← n8n سيكون متاح على الفور

---

## 🎮 الإجراءات السريعة

### إنشاء Tunnel جديد (30 ثانية)

1. اذهب إلى **Tunnels**
2. اضغط **إضافة Tunnel**
3. ملء البيانات:
   - الاسم: `my-workflow`
   - الدومين: `workflow.example.com`
   - البوابة: `5678`
4. اضغط **إضافة** ✨

### تشغيل n8n (10 ثواني)

1. من **لوحة التحكم**
2. اضغط **تشغيل**
3. انتظر... وجاهز! 🚀

### الوصول إلى n8n

- **محلياً**: http://localhost:5678
- **عبر الإنترنت**: https://workflow.example.com

---

## 🔧 الأوامر المهمة

```bash
# تطوير
npm run dev          # تشغيل مع hot reload

# البناء
npm run build        # بناء كامل

# التعبئة
npm run package:win  # Windows installer
npm run package:mac  # macOS DMG
npm run package:linux # Linux AppImage

# الفحص
npm test             # تشغيل الاختبارات
npm run lint         # فحص الكود
```

---

## ⚠️ حل المشاكل الشائعة

### cloudflared غير مثبت
```bash
# Windows
winget install cloudflare.cloudflared

# macOS
brew install cloudflare/cloudflare/cloudflared

# Linux
sudo apt-get install cloudflared
```

### n8n غير مثبت
```bash
npm install -g n8n
```

### البوابة 5678 مشغولة
- غيّر البوابة في **الإعدادات** إلى `6000` مثلاً
- أو أغلق البرنامج الذي يستخدم البوابة

### Cloudflare Login لا يعمل
1. تأكد من تثبيت `cloudflared`
2. أضفه للـ PATH
3. جرّب مرة أخرى

---

## 📞 نصائح مهمة

💡 **استخدم الدومين الفعلي** - اشترِ دومين رخيص من Namecheap أو Cloudflare نفسه

💡 **احفظ Scripts** - بعد إنشاء Tunnel، حمّل الـ Script قد تحتاجه لاحقاً

💡 **راقب السجلات** - تحقق من **السجلات** إذا حدثت مشكلة

💡 **نسخ احتياطي** - احفظ إعدادات n8n المهمة

---

## 🎯 الخطوة التالية

بعد البدء السريع:
- 📖 اقرأ [USAGE_AR.md](USAGE_AR.md) للتفاصيل
- 🛠️ اطلع على [DEVELOPMENT.md](DEVELOPMENT.md) للتطوير
- 🆘 تحقق من [README.md](README.md) للمزيد

---

**جاهز للانطلاق! ⚡**

أي سؤال؟ افتح Issue على GitHub 🤝
