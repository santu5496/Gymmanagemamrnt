# Overview

This is a comprehensive gym management system called "GymPro" built as a full-stack web application. The system enables gym owners and staff to manage members, trainers, equipment, check-ins, payments, and generate reports. It features a modern React frontend with a Node.js/Express backend, using PostgreSQL for data persistence and a comprehensive UI component library for a professional user experience.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Build Tool**: Vite for fast development and optimized production builds
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **Forms**: React Hook Form with Zod validation for type-safe form handling

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for full-stack type safety
- **API Design**: RESTful API with structured error handling
- **Request Logging**: Custom middleware for API request/response logging
- **Development**: Hot reload with Vite middleware integration

## Data Layer
- **Database**: PostgreSQL as the primary database
- **ORM**: Drizzle ORM for type-safe database operations
- **Connection**: Neon serverless PostgreSQL with connection pooling
- **Schema**: Shared TypeScript schema definitions between frontend and backend
- **Validation**: Zod schemas for runtime type checking and validation

## Key Features & Modules
- **Dashboard**: Real-time statistics and quick actions
- **Member Management**: CRUD operations for gym members with membership plans
- **Check-in System**: Track member attendance and gym occupancy
- **Trainer Management**: Staff management and scheduling
- **Equipment Tracking**: Monitor equipment status and maintenance
- **Payment Processing**: Financial transaction management
- **Reporting**: Analytics and data visualization

## Authentication & Security
- Session-based authentication with PostgreSQL session store
- Environment-based configuration for sensitive data
- Input validation on both client and server sides

## Development Workflow
- Shared types between client and server via `/shared` directory
- Monorepo structure with separate client and server directories
- Database migrations managed through Drizzle Kit
- Development and production build processes

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL hosting
- **Connection Pooling**: @neondatabase/serverless for efficient database connections

## UI Framework
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **Date-fns**: Date manipulation and formatting

## Development Tools
- **Vite**: Build tool and development server
- **ESBuild**: Fast JavaScript bundler for production
- **TypeScript**: Type checking and compilation
- **Drizzle Kit**: Database migration and schema management tools

## State Management
- **TanStack Query**: Server state management, caching, and synchronization
- **React Hook Form**: Form state management with minimal re-renders
- **Zod**: Schema validation for TypeScript

## Charts & Analytics
- **Recharts**: Chart library for data visualization in reports

## Replit Integration
- Custom error overlay and cartographer plugins for Replit environment
- Development banner for external access detection