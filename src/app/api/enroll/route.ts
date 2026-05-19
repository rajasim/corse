import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_123');

export const dynamic = "force-dynamic"; 

/**
 * OPTIONS: Handles the browser CORS safety check
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': 'https://autointellects.com',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

/**
 * POST: Handles the Enrollment Form submission from Hostinger
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    // Destructure exactly what your Hostinger React form payload is sending
    const { name, email, phone, education, program, amount, status } = body;

    // Validate incoming required fields
    if (!name || !email || !program) {
      return NextResponse.json(
        { error: "Missing required fields" }, 
        { 
          status: 400,
          headers: { 'Access-Control-Allow-Origin': 'https://autointellects.com' }
        }
      );
    }

    // --- OPTIONAL: SAVE TO PRISMA DB ---
    // If you have a Model for registrations/leads in your schema.prisma, uncomment this:
    /*
    await db.enrollment.create({
      data: { name, email, phone, education, program, amount, status }
    });
    */

    // Send the email notification via Resend
    const emailData = await resend.emails.send({
      from: 'Enrollment <onboarding@resend.dev>',
      to: 'fortunecapitalads@gmail.com', 
      subject: `New Paid Lead: ${name} - ${program}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #2563eb;">New Student Enrollment (Paid)</h2>
          <hr />
          <p><strong>Program:</strong> ${program}</p>
          <p><strong>Amount Paid:</strong> ₹${amount}</p>
          <p><strong>Status:</strong> ${status}</p>
          <hr />
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
          <p><strong>Education:</strong> ${education || 'Not provided'}</p>
          <hr />
          <p style="font-size: 12px; color: #666;">This lead was captured live from your AutoIntellects frontend.</p>
        </div>
      `,
    });

    // Return successful response along with CORS headers
    return NextResponse.json(
      { success: true, emailData },
      {
        status: 200,
        headers: {
          'Access-Control-Allow-Origin': 'https://autointellects.com',
        },
      }
    );
  } catch (error: any) {
    console.error("Enrollment Endpoint Error:", error);
    return NextResponse.json(
      { error: error.message }, 
      { 
        status: 500,
        headers: { 'Access-Control-Allow-Origin': 'https://autointellects.com' }
      }
    );
  }
}