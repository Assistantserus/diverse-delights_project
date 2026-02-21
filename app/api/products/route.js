import dbConnect from '@/utils/dbConnect';
import Product from '@/models/Product';

export async function GET(req) {
    try {
        await dbConnect();
        const products = await Product.find();
        return new Response(JSON.stringify(products), { status: 200 });
    } catch (error) {
        console.error("Error fetching products:", error);
        return new Response(JSON.stringify({ message: 'Failed to fetch products' }), { status: 500 });
    }
}

export async function POST(req) {
    try {
        await dbConnect();
        const { name, description, category, imageUrl, price, stock, discount, isFeatured } = await req.json();

        // Validate the incoming data
        if (!name || !description || !category || !imageUrl || !price) {
            return new Response(JSON.stringify({ message: 'Missing required fields' }), { status: 400 });
        }

        // Check if a product with the same name already exists
        const existingProduct = await Product.findOne({ name });
        if (existingProduct) {
            return new Response(JSON.stringify({ message: 'Product already exists' }), { status: 409 });
        }

        const newProduct = new Product({
            name,
            description,
            category,
            imageUrl,
            price,
            stock,
            discount,
            isFeatured
        });

        await newProduct.save();
        return new Response(JSON.stringify(newProduct), { status: 201 });
    } catch (error) {
        console.error("Error creating product:", error);
        return new Response(JSON.stringify({ message: 'Failed to create product' }), { status: 500 });
    }
}
