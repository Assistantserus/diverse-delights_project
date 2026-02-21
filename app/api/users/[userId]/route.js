import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';

// Handle GET requests
export async function GET(req, { params }) {
  const { userId } = params;

  try {
    await dbConnect();

    const user = await User.findById(userId); // Find the user by ID
    if (!user) {
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        { status: 404 }
      );
    }
    return new Response(JSON.stringify(user), { status: 200 });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: 'Failed to fetch user', details: error.message }),
      { status: 500 }
    );
  }
}