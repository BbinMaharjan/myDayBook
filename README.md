# 💰 Daily Cash Book — React Native App

A professional offline personal finance management app for Android, built with React Native and SQLite. Designed for Nepal with NPR support, Nepali month names, and cash/bank tracking.

---

## 📱 Features

| Feature | Description |
|---|---|
| 🏠 Dashboard | Income, expense, balance, cash/bank overview |
| 📈 Income Management | Add/edit/delete income with categories |
| 📉 Expense Management | Add/edit/delete expenses with categories |
| 📒 Monthly Cash Book | Excel-style table view with all 12 Nepali months |
| 📋 Transaction History | Search, filter, and manage all transactions |
| 📊 Analytics | Bar, pie, line charts with category breakdowns |
| ⚙️ Settings | Dark mode, currency, PIN lock, data export |
| 🇳🇵 Nepal-Ready | NPR default currency, Nepali month names |

---

## 🗂 Project Structure

```
myDayBook/
├── App.tsx                        # Root entry point
├── package.json
├── android/
│   └── app/
│       ├── build.gradle           # Android build config
│       └── src/main/
│           └── AndroidManifest.xml
└── src/
    ├── app/                       # App-level composition
    ├── components/                # Shared reusable UI
    ├── db/
    │   ├── database.ts            # SQLite setup + table initialization
    │   └── types.ts               # DB model types
    ├── features/
    │   ├── dashboard/
    │   ├── income/
    │   ├── expense/
    │   ├── transactions/
    │   ├── reports/
    │   └── settings/
    ├── navigation/
    │   └── MainNavigator.tsx      # Bottom tab + root stack
    ├── store/
    │   └── useAppStore.ts         # Zustand global state
    ├── theme/
    │   └── theme.ts               # Material 3 theme mapping
    ├── utils/
    │   └── nepaliMonths.ts        # Nepali month constants
```

---

## ⚙️ Setup Instructions

### Prerequisites

- Node.js >= 18
- React Native CLI (not Expo)
- Android Studio with SDK 33+
- Java 17
- Android device or emulator (API 24+)

### Step 1: Install Dependencies

```bash
cd myDayBook
npm install
```

### Step 2: Link Native Modules

React Native 0.73 uses auto-linking. No manual linking needed. However, for vector icons:

```bash
# Android — add to android/app/build.gradle:
apply from: "../../node_modules/react-native-vector-icons/fonts.gradle"
```

### Step 3: Pod Install (iOS only)

```bash
cd ios && pod install && cd ..
```

### Step 4: Run in Development

```bash
# Start Metro
npx react-native start

# Run on Android (in a separate terminal)
npx react-native run-android
```

---

## 📦 Build Release APK

### Step 1: Generate a Keystore

```bash
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore android/app/release.keystore \
  -alias cashbook-key \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

### Step 2: Configure Signing in gradle.properties

Create or edit `android/gradle.properties`:

```properties
MYAPP_UPLOAD_STORE_FILE=release.keystore
MYAPP_UPLOAD_KEY_ALIAS=cashbook-key
MYAPP_UPLOAD_STORE_PASSWORD=your_store_password
MYAPP_UPLOAD_KEY_PASSWORD=your_key_password
```

### Step 3: Build Release APK

```bash
cd android
./gradlew assembleRelease
```

APK output: `android/app/build/outputs/apk/release/app-release.apk`

### Step 4: Install APK on Device

```bash
adb install android/app/build/outputs/apk/release/app-release.apk
```

Or transfer the APK file to your Android phone and install manually (enable "Install from unknown sources").

---

## 🗄 Database Schema

### `income` table
| Column | Type | Description |
|---|---|---|
| id | INTEGER PK | Auto-increment |
| date | TEXT | YYYY-MM-DD format |
| title | TEXT | Particulars |
| amount | REAL | Amount in selected currency |
| category | TEXT | salary / freelance / business / etc. |
| payment_type | TEXT | 'cash' or 'bank' |
| notes | TEXT | Optional notes |
| created_at | TEXT | Timestamp |

### `expense` table
Same structure as income.

### `monthly_summary` table
| Column | Type | Description |
|---|---|---|
| id | INTEGER PK | Auto-increment |
| month | INTEGER | 1–12 |
| year | INTEGER | e.g. 2081 |
| total_income | REAL | Computed monthly total |
| total_expense | REAL | Computed monthly total |
| opening_balance | REAL | Start of month |
| closing_balance | REAL | End of month |
| cash_balance | REAL | Cash sub-balance |
| bank_balance | REAL | Bank sub-balance |

### `settings` table
Key-value store for app preferences.

---

## 📦 Key Dependencies

| Package | Purpose |
|---|---|
| `react-native-sqlite-storage` | Local offline database |
| `@react-navigation/native` | Navigation |
| `@react-navigation/bottom-tabs` | Bottom tab bar |
| `@react-navigation/stack` | Stack navigation |
| `react-native-chart-kit` | Bar, Line, Pie charts |
| `react-native-svg` | SVG support for charts |
| `zustand` | Lightweight state management |
| `moment` | Date formatting |
| `react-native-paper` | Material Design components |
| `react-native-vector-icons` | Icons |
| `react-native-biometrics` | Fingerprint/face lock |
| `react-native-push-notification` | Local notifications |

---

## 🎨 Design System

### Colors
- **Income:** `#2E7D32` (green)
- **Expense:** `#C62828` (red)
- **Primary:** `#1565C0` (blue)
- **Dark Mode:** Full dark theme support

### Nepali Months
All 12 Nepali months are supported in the Cash Book screen:
Baishakh, Jestha, Ashadh, Shrawan, Bhadra, Ashwin, Kartik, Mangsir, Poush, Magh, Falgun, Chaitra

---

## 🚀 Planned Features (v2)

- [ ] Cloud backup (Firebase)
- [ ] Excel/PDF export
- [ ] Budget planning
- [ ] Recurring transactions
- [ ] Home screen widget
- [ ] OCR receipt scanner
- [ ] Voice input
- [ ] Multi-account support
- [ ] Google login

---

## 🛡 Permissions Used

| Permission | Reason |
|---|---|
| `WRITE_EXTERNAL_STORAGE` | Export files |
| `READ_EXTERNAL_STORAGE` | Import backup |
| `POST_NOTIFICATIONS` | Daily reminders |
| `USE_BIOMETRIC` | App lock |
| `CAMERA` | Receipt scanner (future) |
| `RECORD_AUDIO` | Voice input (future) |

---

## 📝 License

Built for personal use. All rights reserved.
