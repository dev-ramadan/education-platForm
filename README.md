# 🎓 EDUPLATFORM — منصة تعليمية كاملة

منصة تعليمية فيها ثلاثة أدوار (طالب / معلم / إدارة)، اشتراكات بمراجعة، دروس فيديو، امتحانات بتصحيح تلقائي، متابعة تقدم، ولوحة تحكم كاملة.

**Demo:** https://edu-plat-form.vercel.app/

---

## المميزات

**للطالب**
- تصفح الكورسات ومشاهدة عناوين الدروس قبل الاشتراك
- طلب اشتراك برقم الهاتف، وبعد القبول بتتفتح الفيديوهات والامتحانات
- مشغل فيديو مع تتبع تلقائي لنسبة المشاهدة وتسجيل الدرس كمكتمل بعد 50%
- امتحانات بتايمر، التصحيح على السيرفر، والنتيجة بتتحفظ في ملفه
- شهادة إتمام لما يوصل 100% من دروس الكورس

**للمعلم**
- إضافة كورسات ودروس (رفع فيديو على Cloudinary) وامتحانات وأسئلة واختيارات
- إحصائيات: عدد الطلاب، الكورسات، الإيرادات، الطلبات المعلقة
- نتائج الطلاب مع فلترة بالكورس وبحث بالاسم

**للإدارة**
- مراجعة طلبات الاشتراك وقبولها أو رفضها (مع إشعار واتساب للطالب)
- قائمة الطلاب وكل النتائج

---

## التقنيات

| الواجهة | الخلفية | قاعدة البيانات |
| --- | --- | --- |
| React 19 + Vite | Node.js + Express 5 | PostgreSQL |
| React Router 7 | Sequelize ORM | Sequelize migrations/sync |
| Tailwind CSS 4 | JWT + bcrypt | |
| Recharts | Twilio WhatsApp API (اختياري) | |

---

## التشغيل محلياً

### 1. قاعدة البيانات
محتاج PostgreSQL شغال (محلي، أو Neon / Supabase مجاناً).

### 2. الباك اند
```bash
cd BackEnd
npm install
cp .env.example .env      # واملأ DATABASE_URL و JWT_SECRET
npm run seed              # بيانات تجريبية (اختياري بس مفيد)
npm run dev               # http://localhost:3000
```

### 3. الفرونت اند
```bash
cd FrontEnd/EducationPlatform
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:3000
npm run dev               # http://localhost:5173
```

### بيانات الدخول التجريبية (بعد `npm run seed`)
| الدور | الإيميل | الباسورد |
| --- | --- | --- |
| مدير | admin@demo.com | Demo@12345 |
| معلم | instructor@demo.com | Demo@12345 |
| طالب | student@demo.com | Demo@12345 |

> الباسورد بيتغير من `SEED_PASSWORD`، والسكريبت آمن تشغله أكتر من مرة.

---

## متغيرات البيئة (الباك اند)

| المتغير | إلزامي | الوصف |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | رابط PostgreSQL، مثال `postgres://user:pass@host:5432/db` |
| `JWT_SECRET` | ✅ | نص طويل عشوائي. السيرفر مش هيشتغل من غيره |
| `CORS_ORIGINS` | ➖ | الأصول المسموحة مفصولة بفاصلة |
| `DB_SSL` | ➖ | `true` / `false` (بيتفعل تلقائي في production) |
| `TWILIO_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_NUMBER`, `ADMIN_PHONE` | ➖ | إشعارات واتساب. من غيرهم الرسائل بتتجاهل بهدوء |

---

## الـ API

| الميثود | المسار | مين يقدر |
| --- | --- | --- |
| POST | `/auth/create` | عام (بينشئ طالب دايماً) |
| POST | `/auth/login` | عام |
| GET | `/auth/users` | أدمن |
| GET | `/auth/instructor/:id` | عام (id + name + role بس) |
| GET | `/api/course` | عام |
| GET | `/api/course/:id` | عام — ملخص: عناوين الدروس وبيانات الامتحانات، **بدون فيديوهات أو إجابات** |
| GET | `/api/course/:id/content` | مشترك نشط / صاحب الكورس / أدمن |
| POST | `/api/course` | معلم أو أدمن |
| DELETE | `/api/course/:courseId` | صاحب الكورس أو أدمن |
| GET | `/api/lessons/:courseId` | عام (عناوين) |
| POST / PUT / DELETE | `/api/lesson` | معلم أو أدمن (وصاحب الكورس) |
| GET | `/api/quiz/course/:courseId`, `/api/quiz/:id` | عام |
| POST | `/api/quiz`, `/api/question`, `/api/option` | معلم أو أدمن (وصاحب الكورس) |
| POST | `/api/result` | طالب — يبعت اختياراته والسيرفر بيصحح |
| GET | `/api/result/my-results` | طالب |
| GET | `/api/result/all` | أدمن أو معلم |
| POST | `/api/enrollment` | طالب |
| GET | `/api/enrollment/pending`, PUT `approve` / `reject` | أدمن |
| GET | `/api/enrollment/status`, `/my-courses/:courseId` | طالب |
| PUT | `/api/enrollment/progress` | طالب مشترك |
| GET | `/api/dashboard/stats` | أدمن أو معلم |

كل ردود الـ API بنفس الشكل: `{ success, message, data }`.

---

## ملاحظات أمنية (اتعملت في هذا الإصدار)

- كلمات المرور متخزنة بـ bcrypt ومش بتخرج في أي رد API.
- الدور بيتحدد من السيرفر: التسجيل بينشئ طالب دايماً، ومفيش طريقة تعمل نفسك أدمن من الـ API.
- صلاحيات كل راوت معلنة في الراوتر (`auth` + `authorize`)، وكل عملية على كورس بتتأكد إن اللي بيعملها هو صاحبه أو أدمن.
- الفيديوهات والإجابات الصحيحة مش بتخرج للعميل غير للمشتركين، والإجابة الصح بتتستخدم في التصحيح على السيرفر بس.
- كل المدخلات بتتمرر على `validate` (required / type / min / max)، والأخطاء بترجع بكود الحالة الصح.
- `JWT_SECRET` إلزامي، وفيه rate limit على تسجيل الدخول وإنشاء الحساب.

---

## خطوات جاية (أفكار)

- Migrations بـ Sequelize CLI بدل `sync({ alter: true })` في التطوير.
- Pagination لقوايم الكورسات والطلاب.
- اختبارات (Vitest / Supertest) لمسارات الـ API.
- رفع الفيديو عن طريق السيرفر (signed upload) بدل unsigned preset في Cloudinary.

---

### المطور
**Ramadan Mohamed** — [GitHub](https://github.com/dev-ramadan) · [LinkedIn](https://www.linkedin.com/in/ramadan-mohamed-dev/)
