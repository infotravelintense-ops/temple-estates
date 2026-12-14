export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const { name, email, telephone, message, propertySlug, propertyName, agentId } = data ?? {}

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Name, email and message are required' }, { status: 400 })
    }

    // Resolve the chosen agent server-side so we never trust an arbitrary email from the client
    let agentName: string | null = null
    let agentEmail: string | null = null
    if (agentId) {
      const agent = await prisma.teamMember.findUnique({ where: { id: String(agentId) } })
      if (agent?.email) { agentName = agent.name; agentEmail = agent.email }
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        name: String(name),
        email: String(email),
        telephone: telephone ? String(telephone) : null,
        message: String(message),
        propertySlug: propertySlug ? String(propertySlug) : null,
        propertyName: propertyName ? String(propertyName) : null,
        agentName,
        agentEmail,
      },
    })

    // Send email notification
    try {
      const appUrl = process.env.NEXTAUTH_URL ?? ''
      const appName = 'Temple Estates'
      const propertyLabel = propertyName || propertySlug
      const propertyInfo = propertyLabel ? `<p style="margin: 8px 0;"><strong>Property:</strong> ${propertyLabel}</p>` : ''
      const agentInfo = agentName ? `<p style="margin: 8px 0;"><strong>Enquiry to:</strong> ${agentName}</p>` : ''

      const htmlBody = `
        <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #182631;">
          <div style="border-bottom: 1px solid #B5B7B3; padding-bottom: 16px; margin-bottom: 24px;">
            <h2 style="font-size: 16px; letter-spacing: 0.15em; text-transform: uppercase; font-weight: 400;">New Enquiry</h2>
          </div>
          <div style="background: #F3F1EB; padding: 24px; margin-bottom: 24px;">
            <p style="margin: 8px 0;"><strong>Name:</strong> ${name}</p>
            <p style="margin: 8px 0;"><strong>Email:</strong> <a href="mailto:${email}" style="color: #182631;">${email}</a></p>
            ${telephone ? `<p style="margin: 8px 0;"><strong>Telephone:</strong> ${telephone}</p>` : ''}
            ${agentInfo}
            ${propertyInfo}
            <p style="margin: 16px 0 4px;"><strong>Message:</strong></p>
            <p style="margin: 4px 0; white-space: pre-wrap;">${message}</p>
          </div>
          <p style="color: #756B60; font-size: 12px;">Temple Estates Enquiry System</p>
        </div>
      `

      await fetch('https://apps.abacus.ai/api/sendNotificationEmail', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.ABACUSAI_API_KEY}`,
        },
        body: JSON.stringify({
          app_id: process.env.WEB_APP_ID,
          notification_id: process.env.NOTIF_ID_ENQUIRY_FORM_SUBMISSION,
          subject: `New Enquiry from ${name}${agentName ? ' → ' + agentName : ''}`,
          body: htmlBody,
          is_html: true,
          recipient_email: agentEmail || 'cesar@temple-estates.com',
          reply_to: email,
          sender_email: appUrl ? `noreply@${new URL(appUrl).hostname}` : 'noreply@temple-estates.com',
          sender_alias: appName,
        }),
      })
    } catch (emailErr: any) {
      console.error('Email notification failed:', emailErr)
      // Don't fail the enquiry save if email fails
    }

    return NextResponse.json({ success: true, id: enquiry?.id })
  } catch (error: any) {
    console.error('Enquiry error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
}
