# Notification Management System - Setup Guide

## Overview
This application tracks user logins with IP addresses and manages device-specific notifications using Supabase.

## Features
- **IP Address Tracking**: Automatically logs user IP addresses and device fingerprints on login
- **Device-Specific Notifications**: Notifications are marked as read per device, not per user
- **Real-time Updates**: Uses Supabase real-time subscriptions for instant notifications
- **Webhook Integration**: Admin can create notifications via webhook API
- **Admin Panel**: Full notification management interface

## Setup Instructions

### 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Wait for the database to be provisioned

### 2. Set Up Database Schema
1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase/schema.sql`
3. Run the SQL script to create the necessary tables and functions

### 3. Enable Real-time (Optional but Recommended)
1. Go to **Database** → **Replication**
2. Enable real-time for the `notifications` table

### 4. Configure Authentication
1. Go to **Authentication** → **Providers**
2. Enable **Email** provider
3. Configure email templates if needed

### 5. Get Your Supabase Credentials
1. Go to **Settings** → **API**
2. Copy your **Project URL** and **anon public key**

### 6. Configure Environment Variables
1. Open `.env.local` in the project root
2. Replace the placeholder values:
```env
NEXT_PUBLIC_SUPABASE_URL=your_actual_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_actual_supabase_anon_key
```

### 7. Install Dependencies
```bash
npm install
```

### 8. Run the Development Server
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Usage

### For Users
1. **Register**: Create an account at `/register`
2. **Login**: Sign in at `/login`
3. **Dashboard**: View your IP address, login history, and notifications
4. **Notifications**: Click the bell icon to view and read notifications

### For Admins
1. **Admin Panel**: Navigate to `/admin`
2. **Create Notifications**: Fill out the form to create a new notification
3. **Manage Notifications**: Activate, deactivate, or delete notifications
4. **Webhook**: Use the provided webhook URL to create notifications programmatically

### Webhook Usage
```bash
curl -X POST http://localhost:3000/api/webhooks/notifications \
  -H "Content-Type: application/json" \
  -d '{
    "title": "System Update",
    "message": "Maintenance scheduled for tonight at 10 PM"
  }'
```

## How It Works

### IP Tracking
- When a user logs in, their IP address is fetched from `api.ipify.org`
- A device fingerprint is generated based on browser and screen properties
- This information is stored in the `user_logins` table
- Each unique combination of user + IP + device is tracked

### Device-Specific Notifications
- Notifications are stored in the `notifications` table
- When a user reads a notification, the `notification_reads` table records:
  - Notification ID
  - User ID
  - IP address
  - Device fingerprint
- The `get_unread_notifications_for_device` function returns only unread notifications for that specific device
- If the same user logs in from a different device, they will see all notifications as unread on that device

### Real-time Updates
- The app subscribes to changes in the `notifications` table
- When an admin creates a new notification, all logged-in users receive it instantly
- No page refresh needed

## Project Structure
```
src/
├── app/
│   ├── page.js              # Landing page
│   ├── login/page.js        # Login page
│   ├── register/page.js     # Registration page
│   ├── dashboard/page.js    # User dashboard
│   ├── admin/page.js        # Admin panel
│   └── api/webhooks/notifications/route.js  # Webhook endpoint
├── context/
│   ├── AuthContext.js       # Authentication context
│   └── NotificationContext.js  # Notification context
├── components/
│   └── NotificationBell.js  # Notification bell component
├── lib/
│   ├── supabase/
│   │   ├── client.js        # Browser Supabase client
│   │   └── server.js        # Server Supabase client
│   └── utils.js             # Utility functions (IP, device fingerprint)
└── middleware.js            # Next.js middleware for Supabase
```

## Database Schema

### Tables
- **user_logins**: Tracks user login IP addresses and devices
- **notifications**: Stores notification messages
- **notification_reads**: Tracks which devices have read which notifications

### Functions
- **get_unread_notifications_for_device**: Returns unread notifications for a specific device

## Security Considerations
- Never commit `.env.local` to version control
- Use Row Level Security (RLS) policies in Supabase for production
- Consider adding webhook authentication for production use
- Enable email confirmation for user registration in production

## Troubleshooting

### Notifications Not Appearing
1. Check if real-time is enabled for the notifications table
2. Verify the Supabase credentials in `.env.local`
3. Check browser console for errors

### IP Address Not Tracking
1. Ensure the user is authenticated
2. Check if the `user_logins` table exists
3. Verify database permissions

### Webhook Not Working
1. Test the endpoint with a GET request first
2. Check the request payload format
3. Review server logs for errors

## Production Deployment

### Environment Variables
Set these in your hosting platform (Vercel, Railway, etc.):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Supabase Setup
1. Configure production URL in Supabase allowed domains
2. Set up proper RLS policies
3. Enable email confirmation
4. Configure production email templates

## Support
For issues or questions, please check the Supabase documentation or Next.js documentation.
