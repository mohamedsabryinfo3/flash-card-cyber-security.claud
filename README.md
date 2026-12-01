# فلاش كارد الأمن السيبراني

موقع ثابت (`public/index.html`) + API على Vercel (`api/words.js`) + قاعدة بيانات Neon Postgres.

## النشر
1. ارفع المجلد على GitHub:
   ```
   git init && git add . && git commit -m "init"
   git branch -M main
   git remote add origin https://github.com/USERNAME/cyber-flashcards.git
   git push -u origin main
   ```
2. في Vercel: **Add New → Project** واختر الريبو ثم **Deploy**.
3. من المشروع في Vercel: **Storage → Create Database → Neon (Postgres)** واربطه بالمشروع.
   سيضيف متغير `DATABASE_URL` تلقائيًا.
4. من **Settings → Environment Variables** أضف `ADMIN_KEY` بقيمة كلمة سر تختارها.
5. اعمل **Redeploy**.

الجدول يُنشأ تلقائيًا عند أول طلب.

## الاستخدام
- أي شخص يفتح الموقع يرى الكلمات (قراءة فقط).
- لإضافة أو حذف كلمات: اكتب `ADMIN_KEY` في خانة "مفتاح الأدمن" (يُحفظ في متصفحك فقط).
- الموقع يتزامن مع قاعدة البيانات كل 30 ثانية وعند الرجوع للتبويب.
- زر "تحميل كلمات افتراضية" يضيف القائمة الأولية بدون تكرار.

## تشغيل محلي
```
npm i -g vercel
vercel link && vercel env pull .env.local
vercel dev
```
