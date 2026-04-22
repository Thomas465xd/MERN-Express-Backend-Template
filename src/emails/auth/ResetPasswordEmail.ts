import resend from "../../config/resend";
import { InternalServerError } from "../../errors/server-error";
import { UserInterface } from "../../models/User";

export class ResetPasswordEmail {
    static sendResetPasswordEmail = async (user: UserInterface, token: string) => {
        try {
            const resetUrl = `${process.env.FRONTEND_URL}/auth/reset-password?token=${token}`;
            const logoUrl = process.env.LOGO_URL;
            const appName = process.env.APP_NAME || "My App";
            
            const emailHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset your password</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f5f5f5;">
        <tr>
            <td style="padding: 40px 20px;">
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">

                    <tr>
                        <td style="background-color: #000000; padding: 40px 20px; text-align: center; border-radius: 16px 16px 0 0;">
                            <img src="${logoUrl}" alt="${appName}" style="width: 70px; height: auto; display: block; margin: 0 auto 15px;" />
                            <h1 style="margin: 0; font-size: 26px; font-weight: 600; color: #ffffff;">
                                Reset your password
                            </h1>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 40px 35px; background-color: #ffffff;">
                            <p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #333333;">
                                Hi <strong style="color: #000000;">${user.name}</strong>,
                            </p>

                            <p style="margin: 0 0 25px 0; font-size: 15px; line-height: 1.7; color: #555555;">
                                We received a request to reset the password for your ${appName} account. Click the button below to choose a new password.
                            </p>

                            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                                <tr>
                                    <td style="text-align: center; padding: 10px 0 25px;">
                                        <a href="${resetUrl}" style="display: inline-block; padding: 15px 45px; background-color: #000000; color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600; border-radius: 10px;">
                                            Reset Password
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin: 25px 0;">
                                <tr>
                                    <td style="background-color: #f9f9f9; border-left: 4px solid #000000; padding: 15px 20px; border-radius: 6px;">
                                        <p style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600; color: #000000;">
                                            Important:
                                        </p>
                                        <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #666666;">
                                            If you did not request a password reset, you can ignore this email. Your current password will remain unchanged.
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin: 25px 0 10px 0; font-size: 13px; line-height: 1.6; color: #888888;">
                                If the button does not work, copy and paste this link into your browser:
                            </p>

                            <p style="margin: 0; font-size: 12px; word-break: break-all; color: #999999; background-color: #f5f5f5; padding: 12px; border-radius: 6px;">
                                <a href="${resetUrl}" style="color: #666666; text-decoration: none;">
                                    ${resetUrl}
                                </a>
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="background-color: #000000; padding: 30px 35px; text-align: center; border-radius: 0 0 16px 16px;">
                            <p style="margin: 0 0 8px 0; font-size: 15px; font-weight: 600; color: #ffffff;">
                                ${appName}
                            </p>
                            <p style="margin: 0 0 15px 0; font-size: 13px; color: #cccccc; line-height: 1.6;">
                                This is an automated message from ${appName}.<br/>
                                Update the copy to match your product when you reuse this template.
                            </p>
                            <p style="margin: 0; font-size: 11px; color: #888888; line-height: 1.5;">
                                This email was sent to ${user.email}<br/>
                                © ${new Date().getFullYear()} ${appName}. All rights reserved.
                            </p>
                        </td>
                    </tr>

                </table>

                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 20px auto 0;">
                    <tr>
                        <td style="text-align: center; padding: 0 20px;">
                            <p style="margin: 0; font-size: 11px; color: #999999; line-height: 1.5;">
                                Thanks for using ${appName}.
                            </p>
                        </td>
                    </tr>
                </table>

            </td>
        </tr>
    </table>
</body>
</html>
            `;

            const mailOptions = {
                from: `"${appName}" <${process.env.NOREPLY_EMAIL}>`,
                to: [user.email],
                subject: `Reset your password - ${appName}`,
                html: emailHTML
            };

            const response = await resend.emails.send(mailOptions);
            console.log("✅ Email sent successfully", user.email);
            console.log(response);
        } catch (error) {
            console.error("❌ Error sending email:", error);
            throw new InternalServerError();
        }
    };
}