# My Dairy – Android Starter Project

આ પ્રોજેક્ટ My Dairy એપનું શરૂઆતનું ટેસ્ટ વર્ઝન છે.

## હાલ શું ચાલે છે?
- ગુજરાતી / English UI
- Admin અને બે Employee માટે demo login
- Admin ગ્રાહક ઉમેરી શકે છે અને Employee 1 / Employee 2 ને ફાળવી શકે છે
- Employee ને માત્ર પોતાના ફાળવેલા ગ્રાહકો દેખાય છે
- ગાય અને ભેંસના દૂધની તારીખવાર એન્ટ્રી
- આજનો ડેશબોર્ડ
- દાખલ કરેલા દૂધ અને ગ્રાહકના દર પરથી મહિના પ્રમાણે અંદાજિત બિલ
- Browser local storage અને PWA cache દ્વારા basic offline support
- Capacitor Android project માં ફેરવવા માટે config

## Demo PIN
- Admin: `1234`
- Employee 1: `1111`
- Employee 2: `2222`

**સુરક્ષા ચેતવણી:** આ PIN માત્ર UI/prototype ટેસ્ટ માટે છે. આ વર્ઝનમાં સાચું server-side login, role security, Firebase sync, cloud backup, payment ledger, automated WhatsApp કે production security નથી. વાસ્તવિક ગ્રાહક ડેટા નાખશો નહીં.

## PC પર ચલાવવું
1. Node.js LTS અને Android Studio ઇન્સ્ટોલ કરો.
2. આ project folder માં terminal ખોલો.
3. `npm install`
4. `npm start`
5. Browser માં `http://localhost:8080` ખોલો.

## Android APK build માટે
1. `npm install`
2. `npx cap add android`
3. `npx cap sync android`
4. `npx cap open android`
5. Android Studio માં Gradle sync પછી Build > Build APK(s).

APK બનાવવા માટે Android SDK/Android Studio જરૂરી છે. આ ZIP પોતે installable APK નથી.

## આગળના જરૂરી development steps
1. Firebase project બનાવવું અને Authentication + Firestore configure કરવું.
2. Employee permissions server-side security rules થી enforce કરવી.
3. Offline queue અને conflict-safe automatic sync ઉમેરવું.
4. Monthly bills, payments, customer history, reports અને data export પૂર્ણ કરવું.
5. Official WhatsApp Business Platform integration માટે business account/API access configure કરવું.
6. Signed release APK બનાવી ત્રણેય ફોનમાં પરીક્ષણ કરવું.

## Important
હાલનો demo data તે જ browser/device માં રહે છે. અલગ ફોન વચ્ચે share/sync થતો નથી. Firebase જોડ્યા પછી જ shared cloud database અને multi-device sync મળશે.
