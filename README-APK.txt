בניית APK לטלפון (Android), בלי Android Studio, בעזרת GitHub (חינם)
====================================================================
1. צור חשבון ב-github.com ו-repository חדש (Private מספיק).
2. העלה אליו את כל התיקייה הזו (Add file > Upload files), כולל התיקייה הנסתרת .github.
   אם היא לא עלתה, צור ב-GitHub קובץ בשם .github/workflows/apk.yml והעתק אליו את תוכן הקובץ המקביל.
3. לשונית Actions > Build APK > Run workflow. אחרי כמה דקות נכנסים להרצה ומורידים מ-Artifacts
   את sleep-minyan-apk (zip עם app-debug.apk).
4. מעבירים לטלפון, פותחים ומאשרים "התקנה ממקור לא ידוע".
בטלפון התוכנה שומרת את הזמנים בזיכרון האפליקציה ומנסה לשאוב מהאתר בכל פתיחה.
