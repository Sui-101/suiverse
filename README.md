# SuiVerse

A comprehensive learning platform built on the Sui blockchain, featuring educational content, project showcases, and NFT-based certifications.

## 📚 Documentation

All project documentation is available in the [`/docs`](./docs) directory:

- **[Getting Started](./docs/guides/getting-started.md)** - Quick start guide
- **[Architecture Overview](./docs/architecture/frontend-architecture.md)** - System design and architecture
- **[API Documentation](./docs/api/integration-guide.md)** - Backend integration guide
- **[Development Guide](./docs/development/code-style.md)** - Coding standards and conventions

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/suiverse.git
cd suiverse

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`.

## 🛠 Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Blockchain**: Sui Network, Slush Wallet SDK
- **Authentication**: NextAuth.js with JWT
- **State Management**: React Context + Clean Architecture

## 🏗 Project Structure

```
SuiVerse/
├── app/              # Next.js app directory
├── components/       # React components
├── lib/              # Core library (clean architecture)
├── hooks/            # Custom React hooks
├── types/            # TypeScript definitions
├── docs/             # Project documentation
└── public/           # Static assets
```

## 🐳 Docker Support

```bash
# Build Docker image
docker build -t suiverse .

# Run with Docker
docker run -p 3000:3000 suiverse
```

See [Docker Setup Guide](./docs/guides/docker-setup.md) for detailed instructions.

## 📖 Key Features

- **Educational Articles**: Share and discover blockchain knowledge
- **Project Showcase**: Present and explore Sui projects
- **NFT Certificates**: Blockchain-based course completion certificates
- **Wallet Integration**: Seamless Slush wallet connectivity
- **User Profiles**: Track progress and achievements
- **Leaderboard**: Gamification through points and rankings

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run linting
npm run lint
```

## 🤝 Contributing

Please read our [Contributing Guidelines](./docs/development/contributing.md) before submitting PRs.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- [Documentation](./docs)
- [API Reference](./docs/api/reference.md)
- [Architecture Guide](./docs/architecture/clean-architecture.md)
- [Changelog](./docs/CHANGELOG.md)

---

Built with ❤️ by the SuiVerse team