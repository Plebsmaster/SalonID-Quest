# SalonID Design - Multi-Step Form Application

## Overview
This Next.js 14 application for SalonID Design provides a multi-step form interface for creating custom salon product designs. It aims to streamline the design selection and client onboarding process, offering a modern, intuitive experience for users to customize products, select styles and colors, and submit their design preferences. The project focuses on efficient data collection, robust backend integration, and a scalable architecture to support SalonID's business growth in custom product offerings.

## User Preferences
- Full TypeScript type checking enabled for production-quality code
- Images are unoptimized for development speed
- ESLint checking enabled for code quality

## System Architecture
The application is built on Next.js 14 with TypeScript and React 18 for the frontend. Styling is managed with Tailwind CSS and Radix UI components, ensuring a modern and responsive user experience. The core functionality revolves around a multi-step questionnaire form that guides users through style selection (elegant/modern variants), color scheme and palette choices, and client detail collection with OTP verification via Twilio.

Backend services are powered by Supabase, handling database management (PostgreSQL), authentication, and API interactions. Nodemailer is used for email functionalities. The form data context is managed in real-time to ensure a smooth user flow. An admin dashboard is available for managing submissions.

Key architectural decisions include:
- **State Management**: XState v5 state machine for robust and type-safe wizard flow.
- **Data Storage**: Consolidated database strategy using a single `design_responses` table for all form data, eliminating redundancy and simplifying data management.
- **API Integration**: Enhanced Shopify integration for client creation, updates, and data synchronization, ensuring consistency between the application and Shopify customer records.
- **External API Integration**: Integration with the Dutch Chamber of Commerce (KVK) API for business verification and auto-filling company details.
- **Modularity**: Migration strategy to consolidate duplicate form slides into reusable components using a configuration-driven architecture, starting with icon components.
- **Responsive Design**: Implementation of responsive carousels and adaptive layouts for optimal mobile experience across various choice slides.
- **Deployment**: Configured for autoscale deployment with cloud-compatible build and start commands.

## External Dependencies
- **Supabase**: Backend services, PostgreSQL database, and authentication.
- **Twilio**: SMS and OTP verification for client details.
- **Nodemailer**: Email sending functionality.
- **KVK (Dutch Chamber of Commerce) API**: Business registration data lookup and verification.
- **Shopify API**: Customer data synchronization and management.