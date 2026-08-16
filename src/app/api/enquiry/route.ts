import { NextRequest, NextResponse } from "next/server";
import { sendEnquiryEmail, type EnquiryField } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { formName, subjectLine, fields } = body as {
      formName?: string;
      subjectLine?: string;
      fields?: EnquiryField[];
    };

    if (
      !formName ||
      !subjectLine ||
      !Array.isArray(fields) ||
      fields.length === 0
    ) {
      return NextResponse.json(
        { error: "Malformed enquiry payload." },
        { status: 400 }
      );
    }

    await sendEnquiryEmail({ formName, subjectLine, fields });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("enquiry send failed", err);
    return NextResponse.json(
      { error: "Could not send enquiry." },
      { status: 500 }
    );
  }
}
