import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD || process.env.EMAIL_PASS,
  },
});

const BRAND = 'Mitho Garden';
const BRAND_COLOR = '#2f5233';   // garden green
const ACCENT_COLOR = '#d9a441';  // warm gold

export const sendEmail = async ({ to, subject, html }) => {
  await transporter.sendMail({
    from: `"${BRAND}" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
};

export const sendOtpEmail = async (email, otp, name) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background-color: ${BRAND_COLOR}; padding: 24px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0;">🌿 ${BRAND}</h1>
        <p style="color: #eaf2ea; margin: 4px 0 0;">Email Verification</p>
      </div>
      <div style="background-color: #f9f9f5; padding: 30px; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #333;">Hello ${name},</p>
        <p style="font-size: 16px; color: #333;">Thanks for signing up with ${BRAND}! Use the OTP below to verify your email address:</p>
        <div style="background-color: ${BRAND_COLOR}; color: white; font-size: 32px; font-weight: bold; text-align: center; padding: 20px; border-radius: 10px; letter-spacing: 8px; margin: 20px 0;">
          ${otp}
        </div>
        <p style="font-size: 14px; color: #666;">This OTP will expire in <strong>10 minutes</strong>.</p>
        <p style="font-size: 14px; color: #666;">If you didn't request this, you can safely ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
        <p style="font-size: 12px; color: #999; text-align: center;">This is an automated message from ${BRAND}. Please do not reply.</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"${BRAND}" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Verify Your Email - ${BRAND}`,
    html,
  });
};

export const sendOrderStatusEmail = async (email, name, order) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background-color: ${BRAND_COLOR}; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0;">🌿 ${BRAND}</h1>
      </div>
      <div style="background-color: #f9f9f5; padding: 30px; border-radius: 0 0 10px 10px;">
        <p style="font-size: 16px; color: #333;">Hi ${name},</p>
        <p style="font-size: 16px; color: #333;">Your order <strong>#${order._id.toString().slice(-6).toUpperCase()}</strong> is now:</p>
        <div style="background-color: ${ACCENT_COLOR}; color: #3a2a00; font-size: 22px; font-weight: bold; text-align: center; padding: 14px; border-radius: 10px; text-transform: uppercase; margin: 16px 0;">
          ${order.status}
        </div>
        <p style="font-size: 14px; color: #666;">Order total: Rs. ${order.totalAmount}</p>
        <p style="font-size: 14px; color: #666;">Thank you for ordering from ${BRAND}!</p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"${BRAND}" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Order Update - ${BRAND}`,
      html,
    });
  } catch (err) {
    console.warn('Order status email failed:', err.message);
  }
};
