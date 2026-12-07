# ✈️ FarePool – Group Travel Coordination Platform

**FarePool** is a responsive group travel coordination prototype developed for **NovaStarK Hacks 2026**. It aims to simplify group travel planning by bringing flight route inputs, group coordination, fare estimates, quote drafts, and traveler information into a unified workspace.

The project focuses on making group travel coordination easier through an organized interface where users can manage travel-related information and collaborate around group travel plans.

> **⚠️ Prototype Notice:** FarePool is currently a prototype. It does not connect to airline inventory, send actual quote requests, reserve seats, issue tickets or PNRs, arrange cabs, or collect or transfer money.

---

## 🌟 Project Highlights

- ✈️ Flight route inputs with airport swap functionality.
- 👥 Group travel coordination and group desk dashboard.
- 💰 Group unlock estimates.
- 📝 Saved quote drafts.
- 🤖 FarePool assistant.
- 📊 Dynamic workspace sidebar.
- 🔐 Supabase email/password authentication.
- 👤 Flyer profile details saved to Supabase Auth metadata.
- 🔔 In-app notification center.
- 📱 Responsive user interface.
- 🔗 Instagram and WhatsApp social media integration in the footer.

---

## 🛠️ Tech Stack

The repository structure indicates the following technologies and tools:

| Technology | Purpose |
|---|---|
| Next.js | React-based application framework |
| React | Building user interfaces |
| TypeScript | Type-safe development |
| Supabase | Authentication and user profile metadata |
| CSS / PostCSS | Styling and CSS processing |
| npm | Package management |
| Git & GitHub | Version control and collaboration |

---

## 📂 Project Structure

```text
FarePool/
│
├── public/
│   └── Static assets and public resources
│
├── src/
│   └── Application source code
│
├── supabase/
│   └── migrations/
│       └── Database migration files
│
├── .env.example
├── .gitignore
├── AGENTS.md
├── README.md
├── next-env.d.ts
├── next.config.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
└── tsconfig.json
```

---

## ⚙️ Core Functionalities

### 1. Flight Route Management
- Enter flight route information.
- Manage departure and destination airports.
- Swap airport selections using the route swap control.

### 2. Group Travel Coordination
- Group travel workspace.
- Group desk quote request dashboard.
- Group unlock estimates.
- Saved quote drafts.

### 3. FarePool Assistant
- Assistant integrated into the FarePool workspace.
- Dynamic workspace sidebar for easier navigation.

### 4. Authentication & User Profiles
- Supabase email/password sign-up.
- Supabase email/password login.
- Save flyer profile details to Supabase Auth metadata.
- Access profile information for signed-in users.

### 5. Notifications & Social Integration
- In-app notification center.
- Instagram and WhatsApp brand icons in the footer.

---

## 🔄 Project Workflow – Flowchart

The following flowchart represents the high-level user journey and major modules of FarePool.

```mermaid
flowchart TD
    A([User Visits FarePool]) --> B[Open FarePool Application]

    B --> C{Authentication}

    C -->|Sign Up| D[Supabase Sign Up]
    C -->|Login| E[Supabase Login]

    D --> F[User Profile]
    E --> F

    F --> G[FarePool Workspace]

    G --> H[Flight Route Management]
    G --> I[Group Travel Coordination]
    G --> J[FarePool Assistant]
    G --> K[Notifications]

    H --> L[Enter Flight Route]
    L --> M[Select Departure and Destination]
    M --> N[Swap Airports if Required]

    I --> O[Group Desk Dashboard]
    O --> P[Group Unlock Estimates]
    O --> Q[Save Quote Drafts]

    J --> R[Assistant and Dynamic Sidebar]

    K --> S[In-App Notification Center]

    N --> T[Travel Planning Workspace]
    P --> T
    Q --> T
    R --> T
    S --> T

    T --> U([User Continues Group Travel Planning])

    style A fill:#d1fae5,stroke:#059669,color:#065f46
    style G fill:#dbeafe,stroke:#2563eb,color:#1e40af
    style U fill:#d1fae5,stroke:#059669,color:#065f46
```

---

## 🔑 Environment Setup

FarePool uses Supabase for authentication.

To configure the project locally:

**1. Clone the repository**

```bash
git clone <your-repository-url>
```

**2. Navigate to the project directory**

```bash
cd FarePool
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create a `.env.local` file in the root directory using `.env.example` as a reference.

Add the Supabase configuration values required by the application.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**5. Start the development server**

```bash
npm run dev
```

**6. Open the application**

Visit:

```text
http://localhost:3000
```

---

## ⚠️ Prototype Limitations

FarePool is designed as a group travel coordination prototype, not a live travel booking platform.

Currently, it does not:

- Connect to real airline inventory.
- Send actual airline quote requests.
- Reserve flight seats.
- Generate tickets or PNRs.
- Arrange transportation or cabs.
- Process payments or transfer money.

Flight options, fares, travelers, pool counts, and other travel-related information should be treated as prototype data.

---

## 🎯 Project Goals

The main goal of FarePool is to explore how group travel planning can become more organized through a centralized digital workspace.

The project focuses on:

- Simplifying group travel coordination.
- Providing a structured travel planning interface.
- Organizing flight route information.
- Exploring group fare estimation workflows.
- Making traveler information easier to manage.
- Creating a responsive and user-friendly experience.

---

## 🚀 Future Improvements

Some potential improvements for future versions include:

- Integration with real flight data APIs.
- Live airline fare comparison.
- Actual group booking workflows.
- Real-time group collaboration.
- Advanced traveler management.
- Secure payment gateway integration.
- Automated notifications and updates.

---

## 👨‍💻 Development

**Project:** FarePool  
**Event:** NovaStarK Hacks 2026  
**Category:** Group Travel Coordination  
**Status:** Prototype

---

## ❤️ Acknowledgement

FarePool represents an exploration of how technology can make group travel planning more organized, accessible, and convenient.

Built with the aim of turning a travel coordination challenge into a practical digital solution.

**Thanks for checking out FarePool!** ✈️
