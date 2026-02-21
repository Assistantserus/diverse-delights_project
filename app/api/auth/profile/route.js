import dbConnect from "@/utils/dbConnect";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { NextResponse } from "next/server";

// GET request to fetch user profile
export async function GET(req) {
  await dbConnect();

  const session = await getServerSession({ req, res: NextResponse, authOptions });

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const user = await User.findOne({ email: session.user.email }).select(
      "firstName lastName email contactNumber"
    );

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user, { status: 200 });
  } catch (error) {
    console.error("Error fetching profile:", error.message, { stack: error.stack });
    return NextResponse.json({ message: "Error fetching profile" }, { status: 500 });
  }
}

// PATCH request to update user profile
export async function PATCH(req) {
  await dbConnect();

  const session = await getServerSession({ req, res: NextResponse, authOptions });

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { email, firstName, lastName, contactNumber } = await req.json();

  try {
    const user = await User.findOneAndUpdate(
      { email: session.user.email },
      { firstName, lastName, email, contactNumber },
      { new: true, runValidators: true }
    );

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: "Profile updated successfully!",
      user: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        contactNumber: user.contactNumber,
      },
    });
  } catch (error) {
    console.error("Error updating profile:", error.message, { stack: error.stack });
    return NextResponse.json({ message: "Error updating profile!" }, { status: 500 });
  }
}
