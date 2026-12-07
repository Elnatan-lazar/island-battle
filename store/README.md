# העלאה ל-Google Play – מדריך צעד אחר צעד

מזהה האפליקציה (package name): `io.github.elnatanlazar.captureflag`. אחרי ההעלאה הראשונה אי אפשר לשנות אותו.
מדיניות פרטיות: https://elnatan-lazar.github.io/island-battle/privacy.html
טקסטים ותמונות לחנות: [`listing.md`](listing.md) ותיקיית [`graphics`](graphics).

---

## שלב 1 – מפתח העלאה (פעם אחת, במחשב)

גוגל מזהה את העדכונים שלך לפי מפתח חתימה. יוצרים אותו פעם אחת, במחשב שלך, ושומרים אותו כסוד ב-GitHub.
**אל תשלח אותו לאף אחד, גם לא ל-Claude, ושמור עותק בגיבוי (למשל בכונן USB או בענן פרטי).** אם תאבד אותו, אפשר לבקש מגוגל לאפס, אבל זה לוקח כמה ימים.

1. אם אין לך Java במחשב: מורידים ומתקינים את **Temurin JDK 21** מ-https://adoptium.net (בהתקנה מסמנים "Set JAVA_HOME" ו-"Add to PATH").
2. פותחים חלון פקודות בתיקייה שבה רוצים לשמור את המפתח:
   - Windows: לוחצים על שורת הכתובת בסייר הקבצים, כותבים `powershell` ולוחצים Enter.
   - Mac: פותחים Terminal.
3. מריצים (שורה אחת):
   ```
   keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000 -storetype PKCS12
   ```
   הפקודה שואלת סיסמה (בוחרים סיסמה חזקה ושומרים אותה), ואחר כך שם, ארגון ועיר. אפשר לכתוב שם ולהשאיר את השאר ריק עם Enter. בסוף עונים `yes`.
4. הופכים את הקובץ לטקסט ומעתיקים אותו:
   - Windows (PowerShell):
     ```
     [Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\upload.jks")) | Set-Clipboard
     ```
   - Mac:
     ```
     base64 -i upload.jks | pbcopy
     ```
5. ב-GitHub: **island-battle → Settings → Secrets and variables → Actions → New repository secret**, ויוצרים שלושה סודות:
   | Name | Secret |
   |---|---|
   | `ANDROID_KEYSTORE_BASE64` | מדביקים את הטקסט שהועתק (Ctrl+V) |
   | `ANDROID_KEYSTORE_PASSWORD` | הסיסמה שבחרת |
   | `ANDROID_KEY_ALIAS` | `upload` |
6. **Actions → Android APK → Run workflow**. אחרי כ-5 דקות, בעמוד https://github.com/Elnatan-lazar/island-battle/releases/tag/android-latest יופיע `capture-the-flag.aab` חתום. זה הקובץ שמעלים לגוגל.

> מעכשיו כל שינוי במשחק בונה לבד קובץ חתום חדש, עם מספר גרסה גבוה יותר.
> הקובץ `capture-the-flag.apk` נועד להתקנה ישירה לבדיקה. הוא מותקן כאפליקציה נפרדת ("…captureflag.test"), כך שהוא לא מתנגש בגרסה מהחנות. את האפליקציה הישנה ("קרב האיים") אפשר למחוק.

---

## שלב 2 – יצירת האפליקציה ב-Play Console

**Home → Create app**
- App name: `תפוס את הדגל`
- Default language: `Hebrew – iw-IL`
- App or game: **Game** · Free or paid: **Free**
- מסמנים את ההצהרות ולוחצים Create app

---

## שלב 3 – "Set up your app" (בלוח הבקרה של האפליקציה)

| סעיף | מה עונים |
|---|---|
| **Privacy policy** | `https://elnatan-lazar.github.io/island-battle/privacy.html` |
| **App access** | All functionality is available without any special access |
| **Ads** | No, my app does not contain ads |
| **Content rating** | ראו למטה |
| **Target audience** | גילאים **13–15, 16–17, 18+** (לא לסמן מתחת ל-13: אז חלים כללי "משפחות" המחמירים). "Appeal to children": No |
| **News app** | No |
| **Data safety** | ראו למטה |
| **Government apps** | No |
| **Financial features** | My app doesn't provide any financial features |
| **Health** | No |
| **App category** | Game → **Action**. Tags: Shooter, Tank, Multiplayer (מה שמוצע) |
| **Store listing contact details** | הדוא"ל שלך (מוצג בחנות). אתר: `https://elnatan-lazar.github.io/` |
| **Store listing** | מעתיקים מ-[`listing.md`](listing.md) ומעלים תמונות מ-[`graphics`](graphics) |

### Content rating (שאלון IARC)
- Category: **Game**
- Violence: **Yes**. האלימות מצוירת ולא ריאליסטית (כלים ודמויות low-poly, בלי דם), כלפי דמויות אנושיות ממוחשבות.
- Blood / gore: No · Sexual content: No · Language: No · Drugs / alcohol / tobacco: No · Gambling: No
- Users can interact / communicate: **No** (אין צ'אט. המשחק אונליין מעביר רק תנועות ויריות)
- Shares user location: No · Digital purchases: No
- סביר שהדירוג יצא 7+ עד 12+ (PEGI).

### Data safety
- Does your app collect or share any of the required user data types? **No**
- (אם נשאל) Is all of the user data collected by your app encrypted in transit? **Yes** (החיבור לשרת מוצפן, wss)
- Do you provide a way for users to request that their data is deleted? אין נתונים בשרת; כל המידע נשמר במכשיר ונמחק עם האפליקציה

---

## שלב 4 – בדיקה סגורה (חובה לחשבון פרטי חדש: 12 בודקים × 14 ימים)

1. **Test and release → Testing → Closed testing → Create track** (או Alpha הקיים) → **Create new release**
2. **App signing**: מאשרים **Use Google-generated key** (ברירת המחדל). גוגל שומרת את מפתח ההפצה, והמפתח שלך משמש רק להעלאה.
3. **App bundles → Upload** → `capture-the-flag.aab` מהעמוד android-latest
4. Release notes (לדוגמה): `גרסת בדיקה ראשונה`
5. **Testers**: יוצרים רשימת דוא"ל (Create email list) עם 12 כתובות Gmail לפחות (מומלץ 15 ליתר ביטחון), ושומרים.
6. **Countries**: Israel (ועוד מדינות אם יש בודקים בחו"ל)
7. Review → **Start rollout to Closed testing**
8. אחרי שגוגל מאשרת (עד כמה ימים), בלשונית Testers מופיע **קישור הצטרפות**. שולחים אותו לבודקים. כל אחד לוחץ "Become a tester", מתקין מהחנות ומשאיר את המשחק מותקן **14 ימים רצופים**.

> טיפ: כדאי לבקש מהבודקים לפתוח את המשחק כמה פעמים בתקופה הזאת. גוגל שואלת בסוף מה למדת מהבדיקה.

---

## שלב 5 – פרסום לכולם

אחרי 14 ימים: **Dashboard → Apply for production**. עונים על השאלון הקצר (איך גייסת בודקים ומה תוקן), ואחרי האישור:
**Production → Create new release** → בוחרים את אותו AAB (או חדש יותר) → **Start rollout to Production**.
הבדיקה של גוגל לוקחת בדרך כלל עד שבוע.

---

## עדכונים בהמשך

כל דחיפה ל-main בונה AAB חדש, עם מספר גרסה גבוה יותר. מעלים אותו ל-Closed testing או ל-Production ב-**Create new release**.
את מספר הגרסה שהמשתמשים רואים (versionName) קובע השדה `version` בקובץ `package.json`.
