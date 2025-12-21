# crashlytics.in - Share Knowledge & Connect with Experts

A minimalist platform that combines Medium-style article publishing with Topmate-style expert booking functionality. Built with React, Supabase, and Tailwind CSS.

> **🚀 NEW USER?** Start here: **[START_HERE.md](START_HERE.md)** or jump to the complete guide: **[COMPLETE_RUN_GUIDE.md](COMPLETE_RUN_GUIDE.md)**

## Features

### 📝 Article Publishing (Medium-style)
- Rich text editor with TipTap
- Draft and publish functionality
- Cover images and tags
- Like and share articles
- Threaded comments with replies
- Similar articles recommendations
- Author profiles

### 📅 Expert Booking (Topmate-style)
- **Flexible booking options**: Platform calendar OR Cal.com integration
- Calendar-based session booking (built-in)
- Cal.com integration (free Calendly alternative)
- Customizable availability
- Booking management for experts and clients
- Status tracking (pending, confirmed, cancelled)
- Choose your preferred booking method

### 👤 User Authentication
- Email/password authentication via Supabase
- User profiles with bios and expertise tags
- Profile photos
- Hourly rate settings

## Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Rich Text**: TipTap
- **Routing**: React Router
- **Calendar**: react-calendar
- **Hosting**: Vercel (recommended)

## Getting Started

**Choose your path:**

### 🚀 Complete Guide (Recommended for first-time setup)
See **[COMPLETE_RUN_GUIDE.md](COMPLETE_RUN_GUIDE.md)** - Everything from zero to production in one place.

### ⚡ Quick Start (5 minutes)
See [QUICK_START.md](QUICK_START.md) - For experienced developers.

### 📚 Detailed Setup
See [SETUP_GUIDE.md](SETUP_GUIDE.md) - Step-by-step with screenshots.

### Prerequisites

- Node.js 18+ (recommended, but works on 16+)
- npm or yarn
- Firebase account (free tier available)

### 1. Clone and Install

```bash
cd crashlytics-in
npm install
```

### 2. Set Up Firebase

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create new project
3. Enable Authentication (Email/Password)
4. Create Firestore Database
5. Enable Storage
6. Deploy security rules from `firestore.rules` and `storage.rules`

**See [FIREBASE_SETUP.md](FIREBASE_SETUP.md) for detailed step-by-step instructions.**

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and add your Firebase credentials:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

You can find these in Firebase project settings.

### 4. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 5. Build for Production

```bash
npm run build
npm run preview
```

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Add environment variables in Vercel project settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy!

## Project Structure

```
crashlytics-in/
├── src/
│   ├── components/          # React components
│   │   ├── AuthProvider.jsx    # Authentication context
│   │   ├── Navbar.jsx          # Navigation bar
│   │   ├── ArticleCard.jsx     # Article preview card
│   │   ├── RichTextEditor.jsx  # TipTap editor
│   │   ├── ArticleEngagement.jsx   # Like/Share buttons
│   │   ├── CommentSection.jsx  # Comments and replies
│   │   ├── SimilarArticles.jsx # Article recommendations
│   │   ├── BookingCalendar.jsx # Calendar picker
│   │   └── BookingForm.jsx     # Booking form
│   ├── pages/               # Page components
│   │   ├── Home.jsx            # Article feed
│   │   ├── ArticleDetail.jsx   # Single article view
│   │   ├── WriteArticle.jsx    # Create/edit articles
│   │   ├── ExpertProfile.jsx   # Expert profile with booking
│   │   ├── MyBookings.jsx      # Booking management
│   │   ├── Login.jsx           # Login page
│   │   ├── Signup.jsx          # Signup page
│   │   └── Profile.jsx         # User settings
│   ├── lib/
│   │   └── supabase.js         # Supabase client and helpers
│   ├── App.jsx              # Main app component
│   ├── main.jsx             # App entry point
│   └── index.css            # Global styles
├── public/                  # Static assets
├── supabase-schema.sql      # Database schema
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## Database Structure (Firestore)

### Collections

- **users**: User profiles with expertise and availability
- **articles**: Published articles with content and metadata
- **comments**: Threaded comments on articles
- **likes**: Article likes
- **bookings**: Expert session bookings

See `firestore.rules` for security rules and `FIREBASE_SETUP.md` for data structure details.

## Features Roadmap

- [x] Article publishing with rich text editor
- [x] Like and share functionality
- [x] Comments with nested replies
- [x] Similar articles recommendations
- [x] Expert booking calendar
- [x] Booking management
- [ ] Email notifications (Supabase triggers)
- [ ] Search and filtering
- [ ] Bookmark articles
- [ ] Follow experts
- [ ] Video call integration
- [ ] Payment processing

## Contributing

This is an MVP project. Feel free to fork and customize for your needs!

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using free and scalable tools
