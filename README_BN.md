# Smart Mess Manager — সেটআপ গাইড

এটি একটি মোবাইল-ফ্রেন্ডলি ওয়েব অ্যাপ/PWA। Android ফোন ও কম্পিউটারের ব্রাউজারে চলবে। একই অনলাইন ডাটাবেজে একাধিক অনুমোদিত অ্যাডমিন কাজ করতে পারবেন।

## ফিচার
- সদস্য যোগ/নিষ্ক্রিয়, সদস্যভিত্তিক জমার হিসাব
- তারিখ অনুযায়ী মিল এন্ট্রি (০.৫ মিলসহ)
- বাজারের প্রয়োজনীয় পণ্যের তালিকা, পরিমাণ ও আনুমানিক বাজেট
- বাজার/অন্যান্য/বিল/পরিবহন খরচ
- মোট জমা, মোট খরচ, ক্যাশ ব্যালেন্স ও স্বয়ংক্রিয় মিল রেট
- সদস্যভিত্তিক বিল, পাওনা/ফেরত
- মাস নির্বাচন এবং PDF হিসেবে রিপোর্ট প্রিন্ট/Save as PDF
- বাংলা/ইংরেজি UI
- একাধিক অ্যাডমিনের জন্য Supabase Authentication + database security

## ১. ফ্রি অনলাইন ডাটাবেজ তৈরি
1. https://supabase.com এ ফ্রি অ্যাকাউন্ট খুলে New project তৈরি করুন।
2. Project Settings → API থেকে Project URL এবং anon/public key কপি করুন।
3. Supabase → SQL Editor খুলে `schema.sql` ফাইলের সব SQL রান করুন।
4. Authentication → Users থেকে প্রথম অ্যাডমিনের ইমেইল/পাসওয়ার্ড দিয়ে user তৈরি করুন।
5. SQL Editor-এ এই কমান্ড চালান (নিজের ইমেইল বসিয়ে):
   ```sql
   insert into public.profiles(id,email,role)
   select id,email,'admin' from auth.users
   where email='YOUR_ADMIN_EMAIL';
   ```
6. `app.js`-এর শুরুতে `SUPABASE_URL` এবং `SUPABASE_ANON_KEY`-এ নিজের Project URL ও anon key বসান। `service_role` key কখনো frontend-এ দেবেন না।
7. `index.html`, `style.css`, `app.js`, `manifest.json` এবং `sw.js` একই ফোল্ডারে রাখুন।

## ২. একাধিক অ্যাডমিন
1. Supabase → Authentication → Users থেকে প্রত্যেক অ্যাডমিনের আলাদা user তৈরি করুন।
2. SQL Editor-এ প্রত্যেকের জন্য চালান:
   ```sql
   insert into public.profiles(id,email,role)
   select id,email,'admin' from auth.users
   where email='SECOND_ADMIN_EMAIL';
   ```
3. এরপর সবাই একই ওয়েবসাইটে নিজের ইমেইল/পাসওয়ার্ড দিয়ে লগইন করতে পারবেন। সবার ডাটা একই থাকবে।

## ৩. বিনামূল্যে ওয়েবসাইট অনলাইন করা
- GitHub-এ একটি repository তৈরি করে এই ফাইলগুলো upload করুন।
- Repository Settings → Pages → Deploy from branch → `main` / root নির্বাচন করুন।
- GitHub Pages-এর পাওয়া URL ফোন ও কম্পিউটারে খুলুন।
- Android Chrome menu → Add to Home screen চাপলে অ্যাপের মতো ব্যবহার করতে পারবেন।

## ৪. PDF রিপোর্ট
Reports ট্যাবে গিয়ে `PDF` চাপুন। Print dialog এলে Destination হিসেবে **Save as PDF** নির্বাচন করুন। মাসিক রিপোর্টটি PDF ফাইলে সংরক্ষণ হবে।

## হিসাবের নিয়ম
- মোট জমা = নির্বাচিত মাসে সব সদস্যের জমার যোগফল
- মোট খরচ = নির্বাচিত মাসের সব expense
- মিল রেট = মোট খরচ ÷ মোট মিল
- সদস্যের বিল = সদস্যের মোট মিল × মিল রেট
- জমা − বিল ধনাত্মক হলে ফেরত/পাওনা; ঋণাত্মক হলে বকেয়া
- হাতে আছে = মোট জমা − মোট খরচ

## গুরুত্বপূর্ণ
- এটি প্রথম কার্যকর সংস্করণ (starter release)। অ্যাপটি চালুর আগে Supabase project ও keys সেট করতে হবে।
- প্রথমে HTTPS-এ deploy করুন; Supabase URL/key ছাড়া লগইন ও cloud sync কাজ করবে না।
- Supabase Free plan-এর সীমা/নিষ্ক্রিয়তার নিয়ম সময়ের সঙ্গে বদলাতে পারে; নিয়মিত database backup রাখুন।
- PDF export ব্রাউজারের print-to-PDF ব্যবহার করে।
- বাজার তালিকার আনুমানিক বাজেটকে expense হিসেবে ধরা হয় না; প্রকৃত খরচ Expenses-এ এন্ট্রি দিতে হবে।
