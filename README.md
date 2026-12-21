<h1 align="center">🏆 Learn2Play - Sport Learning Platform</h1>

<p align="center">
  <strong>An innovative online platform empowering athletes to learn sports through high-quality, continuous online coaching and independent practice tracking.</strong>
</p>

## 📖 Introduction
**Learn2Play** is a cutting-edge sport learning platform that bridges the gap between passionate athletes and professional coaches. By seamlessly blending an interactive frontend with a robust backend architecture, Learn2Play provides athletes with tailored coaching, real-time communication, and customized practice plans so they can hone their skills on their own ground. 

## ✨ Key Features
- **💬 Real-Time Coach-Athlete Communication:** Integrated chat and live interaction features powered by Socket.io to keep athletes and coaches deeply connected, ensuring rapid feedback.
- **🔐 Secure Authentication:** Enterprise-grade user authentication and data privacy utilizing best practices with JWT and bcrypt.
- **💳 Payment Gateway:** Streamlined, secure, and flexible payment workflows for coaching subscriptions seamlessly processed via Stripe.
- **🔔 Instant Notifications:** Real-time email and SMS integrations with Nodemailer and Twilio/Vonage, keeping athletes updated with practice schedules, live session links, and OTP alerts.
- **📂 Dynamic Practice Plans & Tracking:** Scalable data storage utilizing MongoDB to seamlessly track athlete profiles, continuous coaching contents, and individualized skill progression.
- **🎨 Responsive & Athlete-Centric UI:** A premium, fully responsive, and fast interface meticulously crafted using React.js, Redux, SASS, and Vite, keeping the focus on learning.

## 🛠️ Technology Stack

### Frontend Architecture
- **Core Frameworks:** React.js (v18), JavaScript (ES6+), HTML5, SASS/CSS3.
- **State Management:** Redux Toolkit & React-Redux.
- **Routing:** React Router DOM.
- **Build Server:** Vite for blazingly fast development and optimized production builds.
- **Key Libraries:** 
  - `axios` for optimized API interactions.
  - `react-quill` for rich-text content and coaching notes generation.
  - `swiper` for slick and dynamic media carousels displaying drills and tutorials.
  - `socket.io-client` for persistent WebSocket connections.

### Backend Architecture
- **Core Engine:** Node.js, Express.js.
- **Database Ecosystem:** MongoDB coupled with Mongoose ODM.
- **Security Mechanisms:** JsonWebToken (JWT), bcrypt, CORS, Express-Session, Express-Validator.
- **Integrations & Utilities:**
  - `stripe` for robust financial transactions and subscriptions.
  - `twilio` & `@vonage/server-sdk` for reliable SMS communications.
  - `nodemailer` for automated email dispatches.
  - `multer` for seamless multimedia analysis uploads (e.g., practice videos).

## 🚀 Installation & Local Setup

### Prerequisites
- [Node.js](https://nodejs.org/en/) installed on your machine.
- A running instance of MongoDB (Local or [Atlas](https://www.mongodb.com/cloud/atlas)).

### 1. Clone the repository
```bash
git clone https://github.com/MohdHassaan12/learn2play.git
cd learn2play
```

### 2. Backend Setup
```bash
cd Learn2Play-backend
npm install
cp .env.example .env      # then edit MONGO_URL and JWT_SECRET
npm run seed              # loads sports, courses, demo accounts and sample progress
npm start
```
The API runs on `http://localhost:8000`. Without SMTP settings, emails (including
password-reset codes) are printed to the server console.

Demo accounts created by the seed (password `password123` for all):

| Role | Email |
|------|-------|
| Athlete | student@learn2play.com |
| Mentor | coach.alex@learn2play.com |
| Mentor | coach.rahul@learn2play.com |
| Admin | admin@learn2play.com |

### 3. Frontend Setup
```bash
cd Learn2Play-frontend
npm install
cp .env.sample .env       # VITE_API_URL_REMOTE defaults to http://localhost:8000
npm run dev
```
Open `http://localhost:5173`.

## 🤖 AI features (Learn2Play-ai)
| Feature | How it works |
|--------|-----------|
| **AI video analysis** | An athlete uploads a practice clip. Computer vision (MediaPipe BlazePose, 33 body landmarks) finds the kick phases and measures joint angles. The athlete gets a technique score, metric-by-metric tips with drills, annotated key frames and joint-angle charts. Mentors can review the analysis and comment. Football shots and passes are supported now; cricket and tennis are next. |
| **AI coach** | A chat coach powered by Claude. It is grounded in the athlete's own courses, progress, practice log and video analyses, and in course content found by retrieval. It answers technique questions and writes training plans. |
| **Smart recommendations** | A hybrid recommender (content similarity + co-enrolment + ratings) that gives a reason for each suggestion, plus drills chosen from the athlete's weakest metrics. |

How to run the service, the tests and the research write-up: [Learn2Play-ai/README.md](Learn2Play-ai/README.md) and [research notes](Learn2Play-ai/research/README.md).

**Quick start with Docker:** `docker compose up --build`, then `docker compose exec backend node seedData.js` once, then run the frontend with `npm run dev`.

## 🧩 Modules (as in the project report)
| Module | What works |
|--------|-----------|
| Authentication | Register and log in as player or mentor, hashed passwords, JWT, forgot password with an emailed 6-digit code |
| Admin | Live platform analytics, approve or suspend players and mentors, course list |
| Mentor | Create courses, see each athlete's progress, send feedback with a rating, review athletes' AI-analysed videos |
| Player | Enroll, wishlist, reviews, forum Q&A, mark lessons complete, log practice sessions with a weekly chart, AI video analysis, AI coach |
| Sports | Sports stored in the database (indoor or outdoor) with rules, key skills, a professional roadmap, courses and mentors |

## 🎯 Project Achievements
- Architected an immersive sports tracking platform providing personalized learning paths for athletes via online coaching.
- Bridged communication gaps with robust real-time chatting functions allowing expert coaches to monitor progress asynchronously.
- Designed a scalable, future-proof codebase structured to effortlessly accommodate new sports and expansive growth.

## 📄 License & Credits
Licensed under the ISC License. 
Designed and Developed by **Md Hassan** & Contributors.
