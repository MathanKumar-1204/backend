import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const body = await request.json()
    const { title, message } = body

    if (!title || !message) {
      return NextResponse.json(
        { error: 'Title and message are required' },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Get the current user (optional - you can remove auth check if webhook should be public)
    const {
      data: { user },
    } = await supabase.auth.getUser()

    // Insert notification
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        title: title.trim(),
        message: message.trim(),
        created_by: user?.id || null,
      })
      .select()

    if (error) {
      console.error('Error creating notification via webhook:', error)
      return NextResponse.json(
        { error: 'Failed to create notification' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: data[0],
      message: 'Notification created successfully'
    })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    { message: 'Webhook endpoint is active' },
    { status: 200 }
  )
}
