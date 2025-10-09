# SalonID Design - Multi-Step Form Application

## Overview
This Next.js 14 application for SalonID Design provides a multi-step form interface for creating custom salon product designs. It guides users through style, color, and client detail collection, including OTP verification. The application aims to streamline the design customization process for salon products, offering a robust platform for client engagement and design submission management.

## User Preferences
- Full TypeScript type checking enabled for production-quality code
- Images are unoptimized for development speed
- ESLint checking enabled for code quality

## System Architecture
The application is built with Next.js 14, TypeScript, and React 18 for the frontend, utilizing Tailwind CSS and Radix UI for styling. Core features include a multi-step questionnaire, style and color selection, client detail collection with OTP verification via Twilio, and an admin dashboard for managing submissions. Supabase serves as the backend for database services (PostgreSQL) and authentication. Email functionalities are handled by Nodemailer.

The system uses a centralized database configuration with field mappings and type-safe transformation functions. A robust XState v5 state machine manages the multi-step form's wizard flow. Session management is exclusively cookie-based for enhanced security.

A significant architectural focus is on consolidating duplicate form slides into reusable components, aiming to reduce 56 unique slides to 8-10 core components. UI/UX decisions include responsive design, mobile-first considerations with responsive carousels for icon and choice selections, and consistent navigation behavior. KVK (Chamber of Commerce) API integration is used for automated business data lookup and form pre-filling in the Netherlands.

## Recent Fixes (October 2025)
- **Step ID Validation Fix**: Corrected critical mismatch between step IDs in steps.ts (hyphenated format like 'color-palette') and stepSchemas in schema.ts (was camelCase). All schema keys now use exact hyphenated step IDs for proper validation lookup.
- **Cascade Clearing System**: Implemented comprehensive field dependency configuration to properly clear dependent fields when users change choices during navigation.
- **Session Cookie Security**: Updated session cookies to expire on browser close (removed 7-day maxAge).
- **Privacy Enhancement**: Removed email auto-fill from URL parameters.

## External Dependencies
- **Supabase**: PostgreSQL database, Authentication
- **Twilio**: SMS/OTP verification
- **Nodemailer**: Email services
- **KVK API (Dutch Chamber of Commerce)**: Business data lookup and auto-fill