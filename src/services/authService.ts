import { prisma } from "../lib/prisma";
const jwt = require("jsonwebtoken");

export const loginWithWallet = async (data: {
  name: string;
  email: string;
  idToken: string;
  profileImage: string;
  verifierId: string;
  walletAddress: string;
}) => {
  try {
    const { name, idToken, email, profileImage, verifierId, walletAddress } = data;
    
    console.log("Login/Register Attempt:", { 
      walletAddress, 
      email, 
      idToken 
    });

    // Check for existing user by email
    if (email) {
      const existingEmailUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingEmailUser) {
        console.log("User with this email already exists:", existingEmailUser.id);
        return {
          message: "Email already in use",
          userId: existingEmailUser.id,
          isExistingUser: true,
        };
      }
    }

    // Check for existing user by idToken
    if (idToken) {
      const existingIdTokenUser = await prisma.user.findUnique({
        where: { idToken },
      });
      
      if (existingIdTokenUser) {
        console.log("User with this ID Token already exists:", existingIdTokenUser.id);
        return {
          message: "User already exists",
          userId: existingIdTokenUser.id,
          isExistingUser: true,
        };
      }
    }

    // Check for existing user by wallet address
    if (walletAddress) {
      const token = jwt.sign({ walletAddress }, process.env.JWT_SECRET, {
        expiresIn: "1h",
      });
      const existingWalletUser = await prisma.user.findUnique({
        where: { walletAddress },
      });

      if (existingWalletUser) {
        console.log("User with this wallet address already exists:", existingWalletUser.id);
        return {
          message: "Wallet address already in use",
          userId: existingWalletUser.id,
          token: token,
          isExistingUser: true,
        };
      }
    }

    // Create new user with optional fields
    const newUser = await prisma.user.create({
      data: {
        idToken: idToken || undefined,
        username: name || undefined,
        email: email || undefined,
        walletAddress: walletAddress || undefined,
        profileImage: profileImage || undefined,
        verifierId: verifierId || undefined,
        isRegistered: true
      }
    });
    const token = jwt.sign({ walletAddress }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    console.log("New user created:", newUser);

    return {
      message: "User registered successfully",
      user: newUser,
      userId: newUser.id,
      isLoggedIn: true,
      isNewUser: true,
      token: token
    };

  } catch (error) {
    console.error("Error during login/register:", error);
    
    // Handle specific Prisma unique constraint errors
    if (error.code === 'P2002') {
      return {
        message: "A user with these credentials already exists",
        isError: true,
        errorDetails: error.meta
      };
    }

    throw new Error(`Failed to log in or register user: ${error.message}`);
  }
};

export const registerUserInfo = async (data: any) => {
  try {
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email },
          { walletAddress: data.walletAddress || undefined },
        ],
      },
    });

    if (!existingUser) {
      throw new Error("User does not exist.");
    }

    const updatedUser = await prisma.user.update({
      where: { id: existingUser.id },
      data: {
        firstName: data.formData.firstName,
        middleName: data.formData.middleName || null,
        lastName: data.formData.lastName,
        phone: data.formData.phone,
        role: data.formData.role,
        address: {
          create: {
            street: data.formData.address.street,
            street2: data.formData.address.street2 || null,
            city: data.formData.address.city,
            state: data.formData.address.state,
            zip: data.formData.address.zip,
            country: data.formData.address.country,
          },
        },
      },
    });

    return updatedUser;
  } catch (error: any) {
    console.error("Error updating user information:", error.message);
    throw new Error(error.message || "Failed to update user information.");
  }
};

export const baseSignup = async (data: any) => {
  try {
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email },
          { walletAddress: data.walletAddress || undefined },
        ],
      },
    });

    if (!existingUser) {
      console.log("User does not exist.");
      return;
    }

    // Update user information
    const updatedUser = await prisma.user.update({
      where: { id: existingUser.id },
      data: {
        firstName: data.formData.firstName,
        middleName: data.formData.middleName || null,
        lastName: data.formData.lastName,
        phone: data.formData.phone,
        address: {
          create: {
            street: data.formData.address.street,
            street2: data.formData.address.street2 || null,
            city: data.formData.address.city,
            state: data.formData.address.state,
            zip: data.formData.address.zip,
            country: data.formData.address.country,
          },
        },
        isRegistered: true,
      },
    });

    const creator_name = updatedUser.firstName + " " + updatedUser.lastName;

    return { isRegistered: true, creator_name };
  } catch (error: any) {
    console.error("Error updating user information:", error.message);
    throw new Error(error.message || "Failed to update user information.");
  }
};

export const getUserByWalletAddress = async (walletAddress: string) => {
  try {
    const user = await prisma.user.findUnique({
      where: { walletAddress },
    });

    return user;
  } catch (error) {
    console.log("Error Fetching user by wallet address:", error);
    throw new Error("Failed to fetch user");
  }
};
