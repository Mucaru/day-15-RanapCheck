import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

interface RoomAvailableEmailParams {
  to: string;
  userName: string;
  hospitalName: string;
  hospitalId: string;
  availableBeds: number;
  category?: string;
}

export async function sendRoomAvailableEmail({
  to,
  userName,
  hospitalName,
  hospitalId,
  availableBeds,
  category,
}: RoomAvailableEmailParams) {
  const appUrl = process.env.AUTH_URL ?? "http://localhost:3000";

  try {
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? "RanapCheck <onboarding@resend.dev>",
      to,
      subject: `Kamar tersedia di ${hospitalName}!`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
          <h2 style="color: #0F4C4C;">Kabar baik, ${userName}!</h2>
          <p>RS yang kamu pantau sekarang punya kamar tersedia:</p>
          <div style="background: #f5f5f4; border-radius: 12px; padding: 16px; margin: 16px 0;">
            <p style="margin: 0; font-weight: 600; font-size: 16px;">${hospitalName}</p>
            ${category ? `<p style="margin: 4px 0 0; color: #666;">Kategori: ${category}</p>` : ""}
            <p style="margin: 8px 0 0; font-family: monospace; font-size: 20px; font-weight: 700;">
              ${availableBeds} kamar tersedia
            </p>
          </div>
          <a href="${appUrl}/rs/${hospitalId}" style="display: inline-block; background: #0F4C4C; color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none;">
            Lihat Detail & Hubungi RS
          </a>
          <p style="margin-top: 24px; font-size: 12px; color: #999;">
            Info ini diambil dari data terbaru RS. Sebaiknya konfirmasi ulang via telepon sebelum berangkat.
          </p>
        </div>
      `,
    });

    if (error) {
      console.error("❌ Resend API error:", error);
      return { success: false };
    }

    console.log("✅ Email terkirim:", data?.id);
    return { success: true };
  } catch (err) {
    console.error("❌ Gagal menjalankan Resend SDK:", err);
    return { success: false };
  }
}