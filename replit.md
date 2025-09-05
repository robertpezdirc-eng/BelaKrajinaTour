# Overview

This is an interactive tourism web application for Bela Krajina, Slovenia. The application showcases regional attractions, activities, cuisine, and accommodations through an interactive map interface with comprehensive filtering and multilingual support. Built as a full-stack solution with a React frontend and Express backend, it provides tourists with a comprehensive guide to exploring the Bela Krajina region.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes

## Interactive Map Fix (September 2025)
- **Issue**: Map was displaying as blank white container due to missing Mapbox API key
- **Solution**: Replaced Mapbox tiles with free OpenStreetMap tiles in InteractiveMap component
- **Implementation**: Changed TileLayer URL from Mapbox to `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`
- **Result**: Map now loads properly without requiring paid API keys
- **Note**: Always use OpenStreetMap tiles for reliable map display without external dependencies

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component library for accessible, customizable components
- **Styling**: Tailwind CSS with custom CSS variables for theming, featuring a nature-inspired Slovenian color palette
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for full-stack type safety
- **API Design**: RESTful API structure with dedicated routes for attractions, activities, cuisine, accommodation, and events
- **Storage**: In-memory storage implementation with interface-based design for easy database migration
- **Development**: Hot module replacement and development middleware for rapid iteration

## Data Storage Solutions
- **ORM**: Drizzle ORM configured for PostgreSQL with type-safe schema definitions
- **Database**: PostgreSQL (configured via Neon Database) with UUID primary keys
- **Schema**: Multilingual content support (Slovenian/English) across all entities
- **Migration**: Drizzle Kit for database schema management and migrations

## Authentication and Authorization
- Currently implemented with basic session handling foundation
- Express session configuration with PostgreSQL session storage ready for implementation

## External Service Integrations
- **Mapping**: Leaflet.js for interactive map functionality with custom markers and popups
- **Social Sharing**: Integration points for Facebook, Instagram, and Twitter sharing
- **Fonts**: Google Fonts integration (Inter, Playfair Display) for typography
- **Development**: Replit-specific tooling and error overlay for cloud development environment

## Key Features
- **Multilingual Support**: Complete Slovenian/English localization with context-aware translation hooks
- **Interactive Filtering**: Category-based filtering system for content discovery
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints
- **Interactive Map**: Leaflet-based mapping using OpenStreetMap tiles, with geolocation and custom markers
- **Event Calendar**: Dynamic event display with categorization and date formatting
- **Search Functionality**: Client-side search with toast notifications for user feedback

# External Dependencies

## Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL connection for cloud deployment
- **drizzle-orm** & **drizzle-zod**: Type-safe database operations and validation
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React routing solution

## UI and Styling
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **clsx**: Conditional className utility

## Development and Build Tools
- **vite**: Frontend build tool and development server
- **typescript**: Static type checking
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **esbuild**: Server-side bundling for production

## External APIs and Services
- **Leaflet**: Open-source mapping library for interactive maps (using OpenStreetMap tiles)
- **Google Fonts**: Web font delivery service
- **Social Media APIs**: Facebook, Twitter, Instagram sharing capabilities (frontend integration points)

## Session and Storage
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **express-session**: Session management middleware