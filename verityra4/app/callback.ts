"use server"
import { headers } from "next/headers"
import { enquiry } from "@/lib/enquiry"
import { sendEmail, isResendConfigured } from "@/lib/email"
import { checkRateLimit } from "@/lib/rate-limit"
import { BRAND_CONFIG } from "@/lib/brand"

export async function requestCallback(data: FormData) {
  const parsed = enquiry.safeParse(Object.fromEntries(data))
  if (!parsed.success)
    return "Check your name, mobile number, class and target examination."
  const ip =
    (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local"
  if (!checkRateLimit("callback:" + ip, 4, 600000).allowed)
    return "Too many requests. Please try again in ten minutes."
  const { name, mobile, standard, exam, email, message } = parsed.data
  const text = [
    "Student: " + name,
    "Mobile: +91 " + mobile,
    "Class: " + standard,
    "Exam: " + exam,
    "Email: " + (email || "—"),
    message,
  ].join("\n")
  const unavailable =
    "We couldn’t send your request. Please call iZONE or try again later."
  if (!isResendConfigured()) return unavailable
  try {
    const result = await sendEmail({
      to: BRAND_CONFIG.supportEmail,
      subject: "iZONE admissions callback request",
      text,
      html:
        "<pre>" +
        text
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;") +
        "</pre>",
    })
    return result.success && !result.simulated ? "" : unavailable
  } catch {
    return unavailable
  }
}
