# 🚀 AI Code Generator - Enterprise SaaS Platform

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![React](https://img.shields.io/badge/React-18-61dafb.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6.svg)

**AI Code Generator** is a production-ready, enterprise-grade SaaS platform that enables developers to generate complete applications using natural language prompts. Built with modern web technologies and following industry best practices.

---

## ✨ Features

### 🔐 Enterprise Authentication System
- **User Registration** with profile picture upload
- **Secure Login** with remember me functionality
- **Admin Portal** with separate login
- Password strength meter
- Real-time form validation
- Session management
- Failed login tracking
- Account suspension support

### 🎨 Modern UI/UX
- GitHub-inspired developer workspace
- VS Code-inspired interface
- Glassmorphism effects
- Dark/Light theme switching
- Smooth animations with Framer Motion
- Responsive design for all devices
- Professional loading skeletons
- Toast notifications

### 🤖 AI Code Generation
- Natural language to code conversion
- Support for multiple frameworks:
  - React, TypeScript, JavaScript
  - Node.js, Express.js
  - Python, Django, FastAPI
  - MongoDB, PostgreSQL, MySQL
- Generate complete project structures
- REST API generation
- Authentication code generation
- Documentation generation

### 📁 Project Management
- Create, view, edit, delete projects
- Search and filter projects
- Favorite/bookmark projects
- Download generated code
- Project history tracking
- View generation statistics

### 📚 Additional Features
- Template library
- Prompt library with examples
- Saved code snippets
- Generation history
- Comprehensive documentation
- User profile management
- Settings customization
- Notification center

### 🛡️ Admin Dashboard
- User management (view, edit, suspend, delete)
- Project analytics
- Generation history monitoring
- System settings
- Activity logs
- Dashboard analytics

---

## 🏗️ Project Structure

```
ai-code-generator/
├── public/                      # Static assets
├── src/
│   ├── components/              # React components
│   │   ├── ui/                  # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   └── Card.tsx
│   │   ├── layout/              # Layout components
│   │   │   ├── DashboardLayout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── TopNav.tsx
│   │   ├── auth/                # Authentication components
│   │   ├── dashboard/           # Dashboard components
│   │   ├── generator/           # Code generator components
│   │   ├── projects/            # Project components
│   │   ├── admin/               # Admin components
│   │   └── shared/              # Shared components
│   ├── pages/                   # Page components
│   │   ├── auth/                # Auth pages
│   │   │   ├── LoginPage.tsx
│   │   │   └── RegisterPage.tsx
│   │   ├── dashboard/           # Dashboard pages
│   │   │   ├── HomePage.tsx
│   │   │   ├── GeneratorPage.tsx
│   │   │   └── ProjectsPage.tsx
│   │   ├── admin/               # Admin pages
│   │   │   └── AdminLoginPage.tsx
│   │   └── errors/              # Error pages
│   │       └── NotFoundPage.tsx
│   ├── services/                # API services
│   │   ├── api.ts               # Axios instance with interceptors
│   │   └── authService.ts       # Authentication service
│   ├── store/                   # State management (Zustand)
│   │   ├── authStore.ts         # Auth state
│   │   └── themeStore.ts        # Theme state
│   ├── hooks/                   # Custom React hooks
│   ├── types/                   # TypeScript type definitions
│   │   └── index.ts
│   ├── constants/               # App constants
│   │   └── index.ts
│   ├── lib/                     # Utility libraries
│   │   └── utils.ts             # Helper functions
│   ├── assets/                  # Images, fonts, etc.
│   ├── App.tsx                  # Main App component
│   ├── main.tsx                 # Application entry point
│   └── index.css                # Global styles
├── db.json                      # JSON Server database
├── tailwind.config.js           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
├── vite.config.ts               # Vite configuration
├── package.json                 # Dependencies and scripts
└── README.md                    # This file
```

---

## 📂 Folder Documentation

### `/src/components/ui`
**Purpose**: Reusable UI components following design system
- `Button.tsx` - Customizable button with variants (default, outline, ghost, etc.)
- `Input.tsx` - Form input with label and error handling
- `Card.tsx` - Card container with header, content, footer sections

### `/src/components/layout`
**Purpose**: Application layout structure
- `DashboardLayout.tsx` - Main dashboard layout wrapper
- `Sidebar.tsx` - Collapsible navigation sidebar
- `TopNav.tsx` - Top navigation with search, notifications, theme toggle

### `/src/pages`
**Purpose**: Full page components mapped to routes
- Authentication pages for login/register
- Dashboard pages for main features
- Admin pages for management
- Error pages for 404, 500

### `/src/services`
**Purpose**: API integration and business logic
- `api.ts` - Axios configuration with interceptors
- `authService.ts` - Authentication API calls

### `/src/store`
**Purpose**: Global state management using Zustand
- `authStore.ts` - User authentication state
- `themeStore.ts` - Theme preferences

### `/src/types`
**Purpose**: TypeScript type definitions for type safety

### `/src/constants`
**Purpose**: Application-wide constants (routes, config, etc.)

### `/src/lib`
**Purpose**: Utility functions and helpers

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd ai-code-generator
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm run dev
```

This will start:
- **Frontend**: http://localhost:5173
- **Backend (JSON Server)**: http://localhost:3001

### Alternative: Start servers separately

**Terminal 1 - Frontend:**
```bash
npm run dev:client
```

**Terminal 2 - Backend:**
```bash
npm run dev:server
```

---

## 🔑 Demo Credentials

### User Account
- **Username**: `johndeveloper` or **Email**: `john@example.com`
- **Password**: Any password (simulated authentication)

### Admin Account
- **Username**: `admin`
- **Password**: `admin123`

---

## 🛠️ Technology Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 18** | UI library for building components |
| **TypeScript** | Type-safe JavaScript |
| **Vite** | Lightning-fast build tool |
| **Tailwind CSS** | Utility-first CSS framework |
| **React Router** | Client-side routing |
| **Zustand** | Lightweight state management |
| **React Query** | Server state management |
| **Axios** | HTTP client |
| **React Hook Form** | Form validation |
| **Framer Motion** | Animations |
| **Lucide Icons** | Beautiful icons |
| **React Hot Toast** | Toast notifications |
| **Monaco Editor** | Code editor component |

### Backend
| Technology | Purpose |
|------------|---------|
| **JSON Server** | Mock REST API |
| **db.json** | Database file |

### Development Tools
| Tool | Purpose |
|------|---------|
| **ESLint** | Code linting |
| **Prettier** | Code formatting |
| **Concurrently** | Run multiple commands |
| **TypeScript** | Type checking |

---

## 📝 Available Scripts

```bash
# Start both frontend and backend
npm run dev

# Start only frontend
npm run dev:client

# Start only backend (JSON Server)
npm run dev:server

# Build for production
npm run build

# Preview production build
npm run preview

# Start JSON Server independently
npm run server
```

---

## 🎯 Key Features Breakdown

### 1. Authentication System
- ✅ Email/Username validation
- ✅ Password strength indicator
- ✅ Profile picture upload
- ✅ Remember me functionality
- ✅ Session persistence
- ✅ Protected routes
- ✅ Role-based access control

### 2. User Dashboard
- ✅ Home page with statistics
- ✅ AI Code Generator
- ✅ Projects management
- ✅ Templates library
- ✅ Prompt library
- ✅ Generation history
- ✅ Profile settings

### 3. Admin Dashboard
- ✅ User management
- ✅ Project monitoring
- ✅ System analytics
- ✅ Activity logs
- ✅ Settings management

### 4. UI/UX
- ✅ Dark/Light theme
- ✅ Responsive design
- ✅ Smooth animations
- ✅ Loading states
- ✅ Error handling
- ✅ Toast notifications
- ✅ Empty states

---

## 🔐 Security Features

- Password hashing simulation
- Session token management
- Protected API routes
- XSS prevention
- CSRF protection
- Input validation
- Rate limiting (configurable)
- Failed login tracking
- Account lockout mechanism

---

## 📊 Database Structure (db.json)

```json
{
  "users": [],           // User accounts
  "admins": [],          // Admin accounts
  "projects": [],        // Generated projects
  "history": [],         // Prompt history
  "notifications": [],   // User notifications
  "templates": [],       // Project templates
  "settings": [],        // App settings
  "activityLogs": [],    // Activity tracking
  "favoriteProjects": [], // User favorites
  "userSessions": []     // Active sessions
}
```

---

## 🎨 Customization

### Change Theme Colors
Edit `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      brand: { /* your colors */ },
      purple: { /* your colors */ }
    }
  }
}
```

### Modify API Base URL
Edit `src/constants/index.ts`:
```typescript
export const API_BASE_URL = 'http://localhost:3001';
```

### Add New Routes
Edit `src/App.tsx` and `src/constants/index.ts`

---

## 📱 Responsive Design

The application is fully responsive and works on:
- 📱 Mobile devices (320px+)
- 📱 Tablets (768px+)
- 💻 Laptops (1024px+)
- 🖥️ Desktops (1280px+)
- 🖥️ Large screens (1536px+)

---

## 🚢 Deployment

### Build for Production
```bash
npm run build
```

The build output will be in the `dist/` folder.

### Deploy Options
- **Vercel**: Perfect for Vite apps
- **Netlify**: Easy deployment
- **GitHub Pages**: Free hosting
- **AWS S3 + CloudFront**: Scalable solution
- **Docker**: Containerized deployment

### Environment Variables
Create `.env` file:
```env
VITE_API_BASE_URL=http://localhost:3001
VITE_APP_NAME="AI Code Generator"
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

Built with ❤️ for demonstrating enterprise-level full-stack development skills.

---

## 🐛 Known Issues & Limitations

- JSON Server is for development only (replace with real backend in production)
- Password hashing is simulated (use bcrypt in production)
- File uploads are base64 encoded (use cloud storage in production)
- AI generation is mocked (integrate real AI API in production)

---

## 🔮 Future Enhancements

- [ ] Real AI integration (OpenAI, Anthropic)
- [ ] Real-time collaboration
- [ ] Version control for projects
- [ ] Export to GitHub
- [ ] Code playground
- [ ] Share projects publicly
- [ ] Payment integration
- [ ] Email notifications
- [ ] Two-factor authentication
- [ ] API rate limiting
- [ ] Analytics dashboard
- [ ] Mobile app

---

## 📞 Support

For issues, questions, or contributions, please open an issue on GitHub.

---

## ⭐ Show Your Support

If you find this project helpful, please give it a ⭐ on GitHub!

---

**Made for portfolio, interviews, and internship demonstrations** 🎯
