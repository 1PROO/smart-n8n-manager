# 🤝 دليل المساهمة

شكراً لاهتمامك بالمساهمة في **Smart n8n Manager**! هذا الدليل سيساعدك على الإضافة بطريقة احترافية.

## 📋 قواعد السلوك

نحن نلتزم بـ [Contributor Covenant](https://www.contributor-covenant.org/) لضمان بيئة ترحيبية.

### السلوك المتوقع
- ✅ استخدم اللغة الاحترافية
- ✅ احترم آراء الآخرين
- ✅ ركز على بناء المشروع
- ✅ كن مفيداً وداعماً

### السلوك غير المقبول
- ❌ التنمر أو الإساءة
- ❌ التحرش بأي شكل
- ❌ الهجمات الشخصية
- ❌ نشر معلومات خاصة

---

## 🎯 أنواع المساهمات

### 🐛 الإبلاغ عن الأخطاء

1. تفقد [Issues](https://github.com/yourusername/smart-n8n-manager/issues) أولاً
2. لم تجد الخطأ؟ انقر **New Issue**
3. امل البيانات:
   - **العنوان**: وصف مختصر
   - **الوصف**: تفاصيل الخطأ
   - **الخطوات**: كيف تكرر الخطأ
   - **النتيجة المتوقعة**: ما يجب أن يحدث
   - **النتيجة الفعلية**: ما حدث فعلاً
   - **البيئة**: نظام التشغيل، الإصدار، إلخ

### 💡 اقتراح ميزات جديدة

1. افتح **Discussion** أو **Issue** جديد
2. اشرح:
   - **المشكلة**: ما المشكلة؟
   - **الحل المقترح**: كيف تحلها؟
   - **البدائل**: حلول أخرى؟
   - **السياق**: معلومات إضافية

### 📚 تحسين التوثيقات

1. انقر أيقونة التحرير على GitHub
2. أضف أو حسّن المحتوى
3. أرسل Pull Request

### 💻 المساهمة بالكود

اتبع القسم التالي...

---

## 💻 المساهمة بالكود

### 1. إعداد البيئة

```bash
# استنساخ المستودع الشخصي
git clone https://github.com/YOUR-USERNAME/smart-n8n-manager.git
cd smart-n8n-manager

# إضافة مستودع أصلي
git remote add upstream https://github.com/yourusername/smart-n8n-manager.git

# تثبيت المتطلبات
npm install
```

### 2. إنشاء فرع

```bash
# تحديث النسخة المحلية
git checkout main
git pull upstream main

# إنشاء فرع جديد
git checkout -b feature/amazing-feature
# أو
git checkout -b fix/bug-fix
# أو
git checkout -b docs/improve-readme
```

### 3. العمل على الميزة

```bash
# التطوير
npm run dev

# الاختبار
npm test

# فحص الكود
npm run lint
```

### 4. الالتزام

```bash
# اختيار الملفات
git add src/

# الالتزام برسالة واضحة
git commit -m "feat: add amazing feature"
# أو
git commit -m "fix: resolve critical bug"
# أو
git commit -m "docs: update README"
```

#### قواعس رسائل الالتزام

استخدم البادئات:
- `feat:` - ميزة جديدة
- `fix:` - إصلاح خطأ
- `docs:` - تحسين التوثيقات
- `style:` - تغييرات تنسيق
- `refactor:` - إعادة هيكلة
- `perf:` - تحسين الأداء
- `test:` - إضافة اختبارات
- `chore:` - تحديثات الـ dependencies

أمثلة:
```
feat: add dark theme support
fix: resolve tunnel creation error
docs: improve usage guide
style: format code with prettier
test: add unit tests for CloudflareService
```

### 5. الدفع والـ Pull Request

```bash
# دفع الفرع
git push origin feature/amazing-feature
```

ثم:
1. اذهب إلى GitHub
2. ستجد زر **Compare & pull request**
3. امل البيانات:
   - **العنوان**: وصف الميزة
   - **الوصف**: تفاصيل التغييرات
   - **يغلق**: #123 (رقم Issue إن وجد)
4. انقر **Create Pull Request**

### 6. المراجعة والدمج

- الانتظار للمراجعة من الفريق
- الرد على التعليقات
- تحديث الكود حسب الطلبات
- بعد الموافقة، سيتم دمج PR

---

## 📝 قواعس الترميز

### TypeScript
- ✅ استخدم types قوية
- ✅ لا تستخدم `any` إلا عند الضرورة
- ✅ استخدم interfaces للـ types المعقدة

```typescript
// ❌ سيء
const handleClick = (data: any) => {
  // ...
};

// ✅ جيد
interface ButtonData {
  id: string;
  label: string;
}

const handleClick = (data: ButtonData) => {
  // ...
};
```

### React
- ✅ استخدم Functional Components
- ✅ استخدم hooks
- ✅ أسماء معبرة للمكونات

```typescript
// ❌ سيء
const MyComp = () => <div>test</div>;

// ✅ جيد
const DashboardCard: React.FC<Props> = ({ title, content }) => (
  <div className="dashboard-card">
    <h3>{title}</h3>
    <p>{content}</p>
  </div>
);
```

### CSS/Tailwind
- ✅ استخدم Tailwind utilities
- ✅ لا تستخدم inline styles
- ✅ استخدم dark mode classes

```jsx
// ❌ سيء
<div style={{ backgroundColor: 'blue', padding: '10px' }}>

// ✅ جيد
<div className="bg-blue-500 p-2 dark:bg-blue-900">
```

---

## 🧪 الاختبارات

### كتابة اختبارات

```typescript
describe('CloudflareService', () => {
  test('should authenticate user', async () => {
    const result = await cloudflareService.authenticate();
    expect(result).toBeTruthy();
  });
});
```

### تشغيل الاختبارات

```bash
npm test
```

---

## 📋 Checklist قبل الإرسال

قبل فتح Pull Request:

- [ ] الكود يتبع قواعس الترميز
- [ ] جميع الاختبارات تمر
- [ ] لا توجد أخطاء في الـ linter
- [ ] التوثيقات محدثة
- [ ] الرسالة واضحة ومختصرة
- [ ] لا توجد معلومات حساسة في الكود
- [ ] الكود مختبر محلياً

---

## 🔄 عملية Review

### ما يتوقعه المراجع

1. **الوضوح**: الكود سهل الفهم
2. **الأداء**: لا توجد مشاكل أداء
3. **الأمان**: لا توجد ثغرات أمنية
4. **الاختبارات**: الاختبارات شاملة
5. **التوثيقات**: التوثيقات محدثة

### الرد على التعليقات

- ✅ اشرح وجهة نظرك بصراحة
- ✅ طبّق التغييرات المطلوبة
- ✅ شكّر المراجع على النصائح
- ✅ حاول الوصول لتوافق

---

## 🚀 عملية الإصدار

### من يمكنه الإصدار

فقط أعضاء الفريق الأساسيين يصدرون نسخ جديدة.

### خطوات الإصدار

```bash
# تحديث الإصدار
npm version patch   # 1.0.0 → 1.0.1
npm version minor   # 1.0.0 → 1.1.0
npm version major   # 1.0.0 → 2.0.0

# بناء
npm run build

# تعبئة
npm run package

# دفع
git push origin main --tags
```

---

## 📞 طلب المساعدة

### الأسئلة العامة
- 💬 [Discussions](https://github.com/yourusername/smart-n8n-manager/discussions)

### الأخطاء والمشاكل
- 🐛 [Issues](https://github.com/yourusername/smart-n8n-manager/issues)

### التواصل المباشر
- 📧 البريد الإلكتروني
- 🐦 تويتر
- 💬 Discord

---

## 📚 مراجع مفيدة

- [Git Handbook](https://git-scm.com/docs)
- [GitHub Docs](https://docs.github.com)
- [TypeScript Best Practices](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [React Best Practices](https://react.dev/learn)

---

## 🎁 الشكر والتقدير

شكراً لك على المساهمة! كل إضافة مهمة وتساعد على جعل المشروع أفضل. 

سيتم إدراج جميع المساهمين في:
- ملف [CONTRIBUTORS.md](CONTRIBUTORS.md)
- صفحة GitHub الرسمية

---

**لا تتردد - ساهم الآن! 🚀**

*آخر تحديث: يناير 2026*
