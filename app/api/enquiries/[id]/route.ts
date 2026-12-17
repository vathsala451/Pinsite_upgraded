import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth/guards";
import {
  deleteOwnedEnquiry,
  getOwnedEnquiry,
  setOwnedEnquiryRead,
} from "@/lib/enquiries/store";

export const dynamic = "force-dynamic";

function enquiryNotFound() {
  return NextResponse.json(
    { ok: false, error: "Enquiry not found." },
    { status: 404 }
  );
}

const PatchEnquirySchema = z.object({
  isRead: z.boolean(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const { id } = await context.params;
  const item = await getOwnedEnquiry(id, auth.user.id);
  if (!item) return enquiryNotFound();

  return NextResponse.json({ ok: true, enquiry: item });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = PatchEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid update payload." },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const updated = await setOwnedEnquiryRead(id, auth.user.id, parsed.data.isRead);
  if (!updated) return enquiryNotFound();

  return NextResponse.json({ ok: true, isRead: parsed.data.isRead });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const { id } = await context.params;
  const deleted = await deleteOwnedEnquiry(id, auth.user.id);
  if (!deleted) return enquiryNotFound();

  return NextResponse.json({ ok: true });
}
