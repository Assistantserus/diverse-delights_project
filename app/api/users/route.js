import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';

export async function GET(req) {
    try {
        await dbConnect();
        const users = await User.find({}, 'email contactNumber firstName lastName isAdmin');
        return new Response(JSON.stringify(users), { status: 200 });
    } catch (error) {
        console.error("Error fetching users:", error);
        return new Response(JSON.stringify({ message: 'Failed to fetch users' }), { status: 500 });
    }
}