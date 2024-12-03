import { prisma } from "../lib/prisma";

export class AuthService {
  /**
   * Log in or register a user with their wallet address.
   * If the user doesn't exist, create a new user.
   * @param walletAddress - Wallet address of the user.
   * @returns User object.
   */

  static async loginOrRegisterUser(
    name: string,
    email: string,
    idToken: string,
    profileImage: string,
    verifierId: string,
    walletAddress: string
  ) {
    try {
      const user = await prisma.user.upsert({
        where: { walletAddress },
        create: {
          username: name,
          walletAddress: walletAddress,
          idToken: idToken,
        },
        update: {},
      });
      return user;
    } catch (error) {
      console.error("Error during login/register:", error);
      throw new Error("Failed to log in or register user");
    }
  }

  static async getUserByWalletAddress(walletAddress: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { walletAddress },
      });

      return user;
    } catch (error) {
      console.log("Error Fetching user by wallet address:", error);
      throw new Error("Failed to fetch user");
    }
  }
}
