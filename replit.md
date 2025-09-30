# SalonID Design - Multi-Step Form Application

## Overview
This Next.js 14 application for SalonID Design provides a multi-step form for creating custom salon product designs. It leverages TypeScript, Tailwind CSS, and Radix UI for the frontend, with Supabase for backend services, and Twilio for SMS/OTP functionality. The project aims to offer a seamless, luxurious user experience for product customization.

## User Preferences
- Full TypeScript type checking enabled for production-quality code
- Images are unoptimized for development speed
- ESLint checking enabled for code quality

## System Architecture
The application is built with Next.js 14, TypeScript, and React 18 for the frontend, styled using Tailwind CSS and Radix UI components. The backend uses Supabase (PostgreSQL) for database management and authentication. Twilio handles SMS/OTP for client verification, and Nodemailer is used for email functionality.

**Key Features:**
- Multi-step questionnaire form for salon product customization, with real-time data context management.
- Style selection (elegant/modern variants) and color scheme/palette selection.
- Client details collection with OTP verification.
- Admin dashboard for managing submissions.
- Unified animation system for all slide transitions, ensuring a consistent and luxurious feel.
- Enhanced Shopify integration for client data synchronization, including auto-population of existing customer data.
- Database refactoring to use `design_responses` as the single source of truth, eliminating data duplication.
- Restructured slide flow for registration, with Slide56 acting as the final checkpoint before email.
- Enhanced registration flow with global navigation integration, mandatory fields, and country-conditional validation (e.g., KVK-nummer for Netherlands).
- KVK API integration for auto-filling company and address details for Dutch companies.
- Icon component migration to reusable components (e.g., IconYesNoStep, IconGridStep) for improved maintainability and scalability.
- Persistent selection state across form slides.
- Mobile-first design with responsive carousels for icon and selection choices, and mobile navigation scroll behavior (fade-out/fade-in sticky headers/footers).
- Comprehensive TypeScript refactoring, resolving numerous errors and implementing XState v5 for a type-safe wizard flow.
- Centralized database configuration and field mappings for streamlined data management.

**Deployment & Development:**
- Development server runs on port 5000.
- Autoscale deployment with `npm run build` and `npm start -p $PORT -H 0.0.0.0`.

**Project Structure:**
- `/app`: Next.js app router and API routes.
- `/components`: React UI and step components.
- `/lib`: Utility functions, types, and service integrations.
- `/contexts`: React context providers.
- `/public`: Static assets.
- `/scripts`: Database initialization and migration scripts.
- `/styles`: Global CSS.

## External Dependencies
- **Supabase**: PostgreSQL database, authentication, and backend services.
- **Twilio**: SMS and OTP verification.
- **Nodemailer**: Email sending.
- **KVK API**: Integration for Dutch Chamber of Commerce data lookup.
- **Shopify Customer API**: For syncing client data.