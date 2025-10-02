# SalonID Design - Multi-Step Form Application

## Overview
This Next.js 14 application for SalonID Design provides a multi-step form for creating custom salon product designs. It targets the beauty industry with features like style and color selection, client detail collection with OTP verification, and an admin dashboard. The project aims to streamline the design process for salon products, offering a tailored user experience.

## User Preferences
- Full TypeScript type checking enabled for production-quality code
- Images are unoptimized for development speed
- ESLint checking enabled for code quality

## System Architecture
The application is built with Next.js 14, TypeScript, and React 18 for the frontend, styled using Tailwind CSS and Radix UI components. The core functionality revolves around a multi-step questionnaire form with dynamic context management. Key UI/UX decisions include responsive design for mobile, specific redesigns for icon selection, and consistent navigation behavior across choice slides. A significant architectural decision is the ongoing migration to consolidate numerous duplicate form slides into a smaller set of reusable, configuration-driven components, managed by an XState v5 state machine for robust wizard flow. Data storage is streamlined by refactoring to use a single source of truth (`design_responses` table).

## External Dependencies
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **SMS/OTP**: Twilio
- **Email**: Nodemailer
- **External APIs**:
    - Shopify (for customer data synchronization)
    - Dutch Chamber of Commerce (KVK) API (for business information lookup and auto-fill)