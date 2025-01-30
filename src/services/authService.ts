import { prisma } from "../lib/prisma";

export const loginWithWallet = async (data: {
  name: string;
  email: string;
  idToken: string;
  profileImage: string;
  verifierId: string;
  walletAddress: string;
}) => {
  try {
    const { name, idToken, email, profileImage, verifierId, walletAddress } =
      data;

    console.log("Email:", email);
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ idToken }, { walletAddress }, { email }],
      },
    });

    const existingWalletUser = await prisma.user.findUnique({
      where: { walletAddress },
    });

    if (existingUser || existingWalletUser)
      return {
        message: "User already exists",
        userId: existingUser?.id,
        isExistingUser: true,
      };

    const newUser = await prisma.user.create({
      data: {
        idToken: idToken,
        username: name || "",
        email: email || "",
        walletAddress: walletAddress,
        profileImage: profileImage,
        verifierId: verifierId,
      },
    });

    return {
      message: "User registered successfully",
      user: newUser,
      userId: newUser.id,
      isLoggedIn: true,
    };
  } catch (error) {
    console.error("Error during login/register:", error);
    throw new Error("Failed to log in or register user");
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

    return updatedUser;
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

