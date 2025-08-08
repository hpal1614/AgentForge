# AI Game Development Studio

## Overview

This is an AI-powered game development studio that simulates the collaborative process of professional game development. Users input game ideas and watch 6 specialized AI agents with distinct personalities work together to create Voodoo-quality mobile games. The application provides real-time visualization of agent interactions, conflicts, and creative decisions while building actual playable games using Phaser.js.

The system is designed as entertainment-first development - users don't just get a game, they experience the entire creative process through animated agent conversations, personality-driven debates, and progressive game building with visual feedback.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript in SPA architecture
- **Styling**: Tailwind CSS with shadcn/ui component library for modern, accessible UI components
- **State Management**: React Query (TanStack Query) for server state and caching
- **Routing**: Wouter for lightweight client-side routing
- **Game Engine**: Phaser.js 3.x integrated for real-time game preview and playable prototypes
- **Real-time Communication**: WebSocket client for live agent conversations and build progress

### Backend Architecture
- **Server**: Express.js with TypeScript for RESTful API and WebSocket handling
- **Database Layer**: Drizzle ORM with PostgreSQL for type-safe database operations
- **AI Integration**: Groq API client for generating agent personalities and game content
- **Session Management**: Connect-pg-simple for PostgreSQL-backed session storage
- **Development**: Vite for hot module replacement and development server integration

### Data Storage Solutions
- **Primary Database**: PostgreSQL with the following schema:
  - `users` - User accounts with studio levels and game creation stats
  - `games` - Game projects with metadata, AI-generated content, and quality scores
  - `agent_conversations` - Real-time agent message history for each game project
  - `agent_relationships` - Dynamic relationship scores between AI agents
- **Session Storage**: PostgreSQL-backed sessions for user authentication
- **Asset Storage**: File system storage for generated game assets and templates

### Authentication and Authorization
- **Session-based Authentication**: Traditional server-side sessions with PostgreSQL storage
- **User Management**: Simple username/password system with studio progression levels
- **Authorization**: Route-level protection for game creation and studio access
- **Public/Private Games**: User-controlled visibility settings for created games

### External Dependencies

**Core Infrastructure:**
- **Neon Database**: Serverless PostgreSQL hosting (@neondatabase/serverless)
- **Groq AI**: Large language model API for agent personality generation and game content creation
- **WebSocket Server**: Real-time bidirectional communication for agent theater experience

**Game Development:**
- **Phaser.js**: 2D game framework for building and previewing mobile games
- **Game Templates**: Pre-built game mechanics for pipe puzzles, endless runners, and timing games
- **Asset Pipeline**: Programmatic sprite and particle effect generation

**UI/UX Libraries:**
- **Radix UI**: Headless component primitives for accessibility (@radix-ui/react-*)
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library for consistent visual elements
- **React Hook Form**: Form validation and management with Zod schema validation

**Development Tools:**
- **Vite**: Build tool and development server with HMR
- **TypeScript**: Static typing throughout the application
- **Drizzle Kit**: Database migration and schema management tools