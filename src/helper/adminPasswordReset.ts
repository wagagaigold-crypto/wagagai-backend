import User from "../schemas/user.schema";
import { hashPassword } from "../utils/crypto-password";

// One-off admin password reset for hosts without a shell (Render free plan).
// Set ADMIN_RESET_PASSWORD in the host's environment, let the service
// restart, log in, then DELETE the variable. While it is set, every restart
// resets the admin password back to it.
export const resetAdminPasswordFromEnv = async () => {
  const newPassword = process.env.ADMIN_RESET_PASSWORD;
  if (!newPassword) return;

  const email = process.env.ADMIN_EMAIL || "admin@wagagai.com";

  if (newPassword.length < 12) {
    console.error(
      "ADMIN_RESET_PASSWORD is shorter than 12 characters; admin password not changed."
    );
    return;
  }

  const result = await User.updateOne(
    { email },
    { $set: { password: hashPassword(newPassword), isActive: true } }
  );

  if (result.matchedCount === 0) {
    console.error(`ADMIN_RESET_PASSWORD: no user found for ${email}.`);
    return;
  }

  console.log(
    `Admin password for ${email} reset from ADMIN_RESET_PASSWORD. Remove this variable now.`
  );
};
