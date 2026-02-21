import dbConnect from "@/utils/dbConnect";
import Review from "@/models/Review";

export async function GET(req) {
    await dbConnect();
    
    try {
        const { searchParams } = new URL(req.url);
        const productId = searchParams.get('product');

        if (!productId) {
            return new Response(JSON.stringify({ message: 'Product Id is required' }), { status: 400 });
        }

        // Find reviews related to the product Id
        const reviews = await Review.find({ product: productId }).populate('user');
        return new Response(JSON.stringify(reviews), { 
            status: 200, 
            headers: { "Content-Type": "application/json" } 
        });
    } catch (error) {
        console.error("Error fetching reviews:", error);
        return new Response("Failed to fetch reviews", { status: 500 });
    }
}


export async function POST(req) {
    try {
        await dbConnect();
        
        const body = await req.json();
                
        // Check for required fields in the request body
        const { productId, userId, comment, rating } = body;
        if (!productId || !userId || !comment) {
            return new Response(JSON.stringify({ message: 'Product, User, Comment, and Rating are required fields' }), { status: 400 });
        }

        const newReview = new Review({
            product:productId,
            user:userId,
            comment,
            rating
        });
        await newReview.save();
        return new Response(JSON.stringify(newReview), { status: 201 });
    } catch (error) {
        console.error("Error creating review:", error);
        return new Response("Failed to create review", { status: 500 });
    }
}