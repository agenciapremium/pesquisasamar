# Hospital Samar NPS & Satisfaction Survey System

## Overview

This is a comprehensive survey management system designed for Rede Hospitalar Samar to collect and analyze Net Promoter Score (NPS) and customer satisfaction data. The system features a two-stage survey process: a simple NPS collection followed by a detailed satisfaction survey. It includes a dashboard for data visualization and analysis, with role-based access control for different user types.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for type safety and modern development
- **Vite** as the build tool and development server for fast hot reload
- **Wouter** for lightweight client-side routing instead of React Router
- **TanStack Query** for server state management and caching
- **React Hook Form** with Zod validation for form handling
- **Tailwind CSS** with shadcn/ui components for consistent styling
- **Component-based architecture** with reusable UI components

### Backend Architecture
- **Express.js** server with TypeScript
- **RESTful API** design with proper HTTP status codes
- **JWT-based authentication** with bcrypt password hashing
- **Role-based access control** (Admin, Manager, Viewer)
- **Middleware pattern** for authentication and error handling
- **Storage layer abstraction** for database operations

### Database Design
- **PostgreSQL** as the primary database
- **Drizzle ORM** for type-safe database operations and migrations
- **Neon Database** serverless PostgreSQL for cloud hosting
- **Normalized schema** with proper relationships:
  - Users (authentication and roles)
  - Units, Locations, Services (organizational hierarchy)
  - Survey Responses (NPS and satisfaction data)
  - Patient Annotations (manager notes)

### Survey Flow Architecture
- **Two-stage survey process**:
  1. NPS collection (0-10 scale with optional comment)
  2. Detailed satisfaction survey (contact info + service-specific questions)
- **Dynamic question generation** based on selected service
- **Session-based data persistence** between survey stages
- **Privacy policy acceptance** required for data collection

### Dashboard & Analytics
- **Multi-view dashboard** (General, NPS, Units)
- **Real-time metrics calculation** (total responses, NPS score, promoter/neutral/detractor counts)
- **Filterable data** by date range, unit, and service
- **Patient annotation system** for manager follow-ups
- **Export functionality** for data analysis

### Authentication & Authorization
- **Three-tier role system**:
  - **Admin**: Full system access and user management
  - **Manager**: Can add patient annotations and view data
  - **Viewer**: Read-only access to dashboard and filters
- **JWT token-based sessions** with automatic expiration
- **Protected API endpoints** with role-based middleware

### Development & Build Architecture
- **TypeScript** throughout the stack for type safety
- **ESM modules** for modern JavaScript features
- **Hot reload** in development with Vite integration
- **Production build** with asset optimization
- **Environment-based configuration** for database and secrets

## External Dependencies

### Database & ORM
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe ORM for database operations
- **drizzle-kit**: Database migrations and schema management

### UI & Styling
- **@radix-ui/react-***: Accessible, unstyled UI primitives (accordion, dialog, dropdown, etc.)
- **tailwindcss**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library built on Radix UI
- **class-variance-authority**: Utility for creating variant-based component APIs
- **clsx**: Conditional CSS class name utility

### Forms & Validation
- **react-hook-form**: Performant forms with easy validation
- **@hookform/resolvers**: Validation library integrations
- **zod**: TypeScript-first schema validation
- **drizzle-zod**: Integration between Drizzle ORM and Zod validation

### State Management & API
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight routing for single-page applications

### Authentication & Security
- **bcrypt**: Password hashing and verification
- **jsonwebtoken**: JWT token generation and verification
- **@types/bcrypt**: TypeScript definitions for bcrypt
- **@types/jsonwebtoken**: TypeScript definitions for JWT

### Development Tools
- **vite**: Fast build tool and development server
- **@vitejs/plugin-react**: React plugin for Vite
- **typescript**: Type checking and compilation
- **tsx**: TypeScript execution environment
- **esbuild**: Fast JavaScript bundler for production builds

### Replit Integration
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Replit-specific development tools