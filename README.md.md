<div align="center">

<img src="Frontend/public/logo.png" alt="CONVO logo" width="110" />

# CONVO

**A full-stack, real-time one-to-one chat application with media sharing, live presence and a customisable interface.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-5FA04E?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socketdotio&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white)
![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?logo=clerk&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-multi--stage-2496ED?logo=docker&logoColor=white)

[Features](#-features) • [Architecture](#%EF%B8%8F-architecture) • [Getting Started](#-getting-started) • [API](#-api-reference) • [Deployment](#-deployment)

</div>

---

## ✨ Features

| Area | What you get |
|---|---|
| 💬 **Messaging** | One-to-one text chat, delivered instantly over Socket.IO |
| 🖼️ **Media** | Image and video sharing (up to 25 MB), stored and optimised by ImageKit |
| 🟢 **Presence** | Live online/offline indicators |
| 🗂️ **Sidebar** | *Chats* tab sorted by latest message, *Users* tab, and name search |
| 🔐 **Authentication** | Sign-up, sign-in and sessions handled by Clerk |
| 🔄 **User sync** | Signed Clerk webhooks keep MongoDB users up to date |
| 🎨 **Personalisation** | Light/dark mode, 11 accent themes and 13 wallpapers |
| ⌨️ **Sound** | Optional keystroke sounds with a mute toggle |
| 📱 **Responsive** | Adapts between phone and desktop layouts |
| 🐳 **Deployment** | A single Docker image serves both the API and the web app |

---

## 🧰 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19 (with React Compiler), Vite 8, React Router 7, Zustand, Axios, Tailwind CSS 4, HeroUI, Lucide, React Hot Toast |
| **Backend** | Node.js 22, Express 5, Socket.IO 4, Multer, cron |
| **Database** | MongoDB with Mongoose 9 |
| **Services** | Clerk (authentication), ImageKit (media storage and delivery) |
| **DevOps** | Docker (multi-stage build) |

---

## 🏛️ Architecture

### System overview

```mermaid
flowchart LR
    subgraph Client["🖥️ Browser"]
        UI["React SPA"]
        Store["Zustand stores"]
        UI <--> Store
    end

    subgraph Server["⚙️ Node.js server"]
        Static["Static file server"]
        API["Express REST API"]
        IO["Socket.IO server"]
        Hook["Webhook handler"]
        Cron["Keep-alive cron"]
    end

    DB[("MongoDB")]
    Clerk["🔐 Clerk"]
    IK["🖼️ ImageKit"]

    Static -->|"HTML, JS, CSS"| UI
    Store -->|"HTTPS /api"| API
    Store <-->|"WebSocket"| IO
    UI -->|"Sign in / sign up"| Clerk
    API -->|"Verify session"| Clerk
    API <--> DB
    API -->|"Upload media"| IK
    API -->|"Emit newMessage"| IO
    UI -->|"Load media"| IK
    Clerk -->|"User events"| Hook
    Hook --> DB
    Cron -->|"GET /health"| Static
```

In production, one Node.js process serves the compiled React app, the REST API and the WebSocket server from the same origin.

### Sending a message

```mermaid
sequenceDiagram
    autonumber
    actor A as Sender
    participant API as Express API
    participant IK as ImageKit
    participant DB as MongoDB
    participant IO as Socket.IO
    actor B as Receiver

    A->>API: POST /api/messages/send/:id
    API->>API: Verify Clerk session and load user
    opt Image or video attached
        API->>IK: Upload file
        IK-->>API: File URL
    end
    API->>DB: Save message
    DB-->>API: Saved document
    opt Receiver is online
        API->>IO: emit "newMessage"
        IO-->>B: Deliver message
    end
    API-->>A: 201 Created
```

### Authentication and user sync

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant C as Clerk
    participant S as Express server
    participant DB as MongoDB

    U->>C: Sign up or sign in
    C-->>U: Session
    C->>S: Webhook (user.created / updated / deleted)
    S->>S: Verify signature
    S->>DB: Upsert or delete user
    U->>S: GET /api/auth/check
    S->>DB: Find user by clerkId
    DB-->>S: User profile
    S-->>U: Profile
    U->>S: Open Socket.IO connection
    S-->>U: getOnlineUsers
```

> A signed-in user receives `404 User profile is not synced yet` until the webhook has created their database record.

### Data model

```mermaid
erDiagram
    USER ||--o{ MESSAGE : sends
    USER ||--o{ MESSAGE : receives

    USER {
        ObjectId _id PK
        string clerkId UK
        string email UK
        string fullName
        string profilePic
        date createdAt
        date updatedAt
    }

    MESSAGE {
        ObjectId _id PK
        ObjectId senderId FK
        ObjectId receiverId FK
        string text
        string image
        string video
        date createdAt
        date updatedAt
    }
```

### Design decisions

- **REST for writes, WebSocket for push.** Messages are saved over HTTP first, then pushed to the receiver, so history never depends on the socket.
- **External media storage.** MongoDB stores only URLs; ImageKit resizes and compresses on delivery.
- **In-memory presence.** A `userId → socketId` map is simple and fast, and suits a single server instance.
- **Conversations are derived.** A MongoDB aggregation builds the sidebar from messages, so no separate collection is needed.

---

## 📁 Project Structure

```text
ChatApp-CONVO/
├── Backend/
│   └── src/
│       ├── controllers/     # Auth and message logic
│       ├── lib/             # Database, Socket.IO, ImageKit, cron
│       ├── middleware/      # Route protection and uploads
│       ├── models/          # User and Message schemas
│       ├── routes/          # /api/auth and /api/messages
│       ├── seeds/           # Sample users
│       ├── webhooks/        # Clerk user sync
│       └── index.js         # Server entry point
├── Frontend/
│   ├── public/              # Logo, sounds, wallpapers
│   └── src/
│       ├── components/      # auth/, chat/ and shared UI
│       ├── context/         # Theme and wallpaper providers
│       ├── data/            # Theme presets and wallpaper list
│       ├── hooks/           # Reusable React hooks
│       ├── lib/             # Axios, ImageKit URLs, utilities
│       ├── pages/           # AuthPage and ChatPage
│       ├── store/           # Zustand auth and chat stores
│       └── styles/          # Theme CSS
├── Dockerfile
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 22+ and npm
- A MongoDB database (local or Atlas)
- A [Clerk](https://clerk.com) application
- An [ImageKit](https://imagekit.io) account (only needed for media)

### 1. Clone and install

```bash
git clone https://github.com/Rohit-sharma001/ChatApp-CONVO.git
cd ChatApp-CONVO

cd Backend && npm install
cd ../Frontend && npm install --legacy-peer-deps
```

### 2. Configure environment variables

`Backend/.env`

```env
PORT=3000
FRONTEND_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string

CLERK_PUBLISHABLE_KEY=pk_test_xxx
CLERK_SECRET_KEY=sk_test_xxx
CLERK_WEBHOOK_SIGNING_SECRET=whsec_xxx

IMAGEKIT_PRIVATE_KEY=private_xxx
```

`Frontend/.env`

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxx
```

> Keep `PORT=3000` for local development: the frontend calls `http://localhost:3000` in dev mode. Never commit `.env` files.

### 3. Set up the Clerk webhook

1. Expose your local server with a tunnel such as ngrok: `ngrok http 3000`
2. In the Clerk dashboard, add an endpoint: `https://<your-tunnel-domain>/api/webhooks/clerk`
3. Subscribe to `user.created`, `user.updated` and `user.deleted`
4. Copy the signing secret into `CLERK_WEBHOOK_SIGNING_SECRET`

### 4. Run

```bash
# Terminal 1
cd Backend && npm run dev

# Terminal 2
cd Frontend && npm run dev
```

Open <http://localhost:5173>.

Optionally, add 20 sample users to chat with:

```bash
cd Backend && npm run db:seed
```

### Scripts

| Location | Command | Purpose |
|---|---|---|
| Backend | `npm run dev` | Start with auto-reload |
| Backend | `npm start` | Start the server |
| Backend | `npm run build` | Copy `src/` to `dist/` |
| Backend | `npm run db:seed` | Insert sample users |
| Frontend | `npm run dev` | Start the Vite dev server |
| Frontend | `npm run build` | Create a production build |
| Frontend | `npm run preview` | Preview the build |
| Frontend | `npm run lint` | Run ESLint |

---

## 📡 API Reference

🔒 = requires a signed-in Clerk session and a synced user record.

| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `GET` | `/health` | — | Health check, returns `{ "ok": true }` |
| `GET` | `/api/auth/check` | 🔒 | Current user's profile |
| `GET` | `/api/messages/users` | 🔒 | All other users |
| `GET` | `/api/messages/conversations` | 🔒 | Chat partners, most recent first |
| `GET` | `/api/messages/:id` | 🔒 | Message history with user `:id` |
| `POST` | `/api/messages/send/:id` | 🔒 | Send `text` (JSON) or a `media` file (multipart) |
| `POST` | `/api/webhooks/clerk` | Signature | Clerk user events |

### Socket.IO events

| Event | Direction | Payload |
|---|---|---|
| `getOnlineUsers` | Server → all clients | Array of online user IDs |
| `newMessage` | Server → receiver | The saved message document |

---

## 🐳 Deployment

The multi-stage `Dockerfile` builds the React app, prepares the backend, and produces a slim Node 22 image that runs as a non-root user.

```mermaid
flowchart LR
    F["Stage 1<br/>Build React app"] --> R["Stage 3<br/>Runtime image"]
    B["Stage 2<br/>Prepare backend"] --> R
    R --> N["node dist/index.js<br/>port 3001"]
```

```bash
docker build \
  --build-arg VITE_CLERK_PUBLISHABLE_KEY=pk_live_xxx \
  -t convo .

docker run -p 3001:3001 \
  --env-file Backend/.env \
  -e PORT=3001 \
  -e FRONTEND_URL=https://your-domain.com \
  convo
```

**Production checklist**

- [ ] Set every backend variable on your hosting platform
- [ ] Set `FRONTEND_URL` to the public URL of the app (used for CORS, Socket.IO and the keep-alive ping)
- [ ] Pass `VITE_CLERK_PUBLISHABLE_KEY` at **build** time
- [ ] Point the Clerk webhook at `https://your-domain.com/api/webhooks/clerk`

When `NODE_ENV=production`, a cron job pings `/health` every 14 minutes to reduce idle sleeping on free hosting tiers.

---

## 🗺️ Roadmap

- [ ] Typing indicators
- [ ] Delivery and read receipts
- [ ] Group chats
- [ ] Message pagination and search
- [ ] Date separators in chat history
- [ ] Multi-tab and multi-device presence
- [ ] Automated tests and CI/CD

---

## 👨‍💻 Author

**Rohit Sharma**
B.Tech Software Engineering, Delhi Technological University
[GitHub](https://github.com/Rohit-sharma001)

<div align="center">

⭐ If you like this project, consider giving it a star.

</div>
