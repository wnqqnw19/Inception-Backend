import { prisma } from "../lib/prisma";
const bcrypt = require("bcrypt");
import jwt from 'jsonwebtoken';

// export class AuthService {
//   /**
//    * Log in or register a user with their wallet address.
//    * If the user doesn't exist, create a new user.
//    * @param walletAddress - Wallet address of the user.
//    * @returns User object.
//    */

//   static async loginOrRegisterUser(
//     name: string,
//     email: string,
//     idToken: string,
//     profileImage: string,
//     verifierId: string,
//     walletAddress: string
//   ) {
//     try {
//       // const user = await prisma.user.upsert({
//       //   where: { walletAddress },
//       //   create: {
//       //     username: name,
//       //     walletAddress: walletAddress,
//       //     idToken: idToken,
//       //   },
//       //   update: {},
//       // });
//       // return user;
//     } catch (error) {
//       console.error("Error during login/register:", error);
//       throw new Error("Failed to log in or register user");
//     }
//   }

//   static async getUserByWalletAddress(walletAddress: string) {
//     try {
//       const user = await prisma.user.findUnique({
//         where: { walletAddress },
//       });

//       return user;
//     } catch (error) {
//       console.log("Error Fetching user by wallet address:", error);
//       throw new Error("Failed to fetch user");
//     }
//   }

//   static async createUser(data: any) {
//     try {
//       const {
//         firstName,
//         middleName,
//         lastName,
//         birthDate,
//         gender,
//         address,
//         email,
//         phone,
//         role,
//         password,
//         socials,
//         walletAddress,
//       } = data;

//       const existingUser = await prisma.user.findUnique({
//         where: {
//           email: email,
//         },
//       });

//       if (existingUser) {
//         throw new Error("User already exists with this email.");
//       }

//       // Hash the password
//       const hashedPassword = await bcrypt.hash(password, 10);

//       // Create user with nested relations
//       const newUser = await prisma.user.create({
//         data: {
//           firstName,
//           middleName: middleName || null,
//           lastName,
//           gender,
//           email,
//           phone,
//           role,
//           password: hashedPassword,
//           walletAddress: walletAddress || null,
//           birthDate: {
//             create: {
//               month: birthDate.month,
//               day: birthDate.day,
//               year: birthDate.year,
//             },
//           },
//           address: {
//             create: {
//               street: address.street,
//               street2: address.street2 || null,
//               city: address.city,
//               state: address.state,
//               zip: address.zip,
//               country: address.country,
//             },
//           },
//           socials: socials
//             ? {
//                 create: {
//                   twitter: socials.twitter || "",
//                   tiktok: socials.tiktok || "",
//                   instagram: socials.instagram || "",
//                   facebook: socials.facebook || "",
//                   youtube: socials.youtube || "",
//                   linkedin: socials.linkedin || "",
//                   snapchat: socials.snapchat || "",
//                 },
//               }
//             : undefined,
//         },
//       });

//       return newUser;
//     } catch (error) {
//       console.log("Error:", error);
//     }
//   }
// }

export const signin = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) throw new Error("User not found");

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) throw new Error("Invalid Credentials");

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
    expiresIn: "1h",
  });
  return { token, user };
};
