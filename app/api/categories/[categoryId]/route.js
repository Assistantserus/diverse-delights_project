import dbConnect from '@/utils/dbConnect';
import Category from '@/models/Category';

async function connectToDatabase() {
    if (!global.isDbConnected) {
        await dbConnect();
        global.isDbConnected = true;
    }
}

// GET category by Id
export async function GET(req, { params }) {
    await connectToDatabase();
    const { categoryId } = params;

    try {
        const category = await Category.findById(categoryId);
        if (!category) {
            return new Response(JSON.stringify({ message: 'Category not found' }), { status: 404 });
        }
        return new Response(JSON.stringify(category), { status: 200 });
    } catch (error) {
        console.error('Error fetching category:', error);
        return new Response(JSON.stringify({ error: 'Server error', details: error.message }), { status: 500 });
    }
}

// PATCH update category
export async function PATCH(req, { params }) {
    await connectToDatabase();
    const { categoryId } = params;

    try {
        const data = await req.json();

        // Validate input
        if (!data.category || data.category.trim() === '') {
            return new Response(JSON.stringify({ message: 'Category name is required' }), { status: 400 });
        }

        // Check if the new category name already exists
        const existingCategory = await Category.findOne({ category: data.category });
        if (existingCategory && existingCategory._id.toString() !== categoryId) {
            return new Response(JSON.stringify({ message: 'Category name already exists' }), { status: 409 });
        }

        const updatedCategory = await Category.findByIdAndUpdate(
            categoryId,
            { category: data.category },
            { new: true, runValidators: true }
        );

        if (!updatedCategory) {
            return new Response(JSON.stringify({ message: 'Category not found' }), { status: 404 });
        }
        return new Response(JSON.stringify(updatedCategory), { status: 200 });
    } catch (error) {
        console.error('Error updating category:', error);
        return new Response(JSON.stringify({ error: 'Server error', details: error.message }), { status: 500 });
    }
}

// DELETE category by Id
export async function DELETE(req, { params }) {
    await connectToDatabase();
    const { categoryId } = params;

    try {
        const deletedCategory = await Category.findByIdAndDelete(categoryId);
        if (!deletedCategory) {
            return new Response(JSON.stringify({ message: 'Category not found' }), { status: 404 });
        }
        return new Response(JSON.stringify({ message: 'Category deleted successfully' }), { status: 200 });
    } catch (error) {
        console.error('Error deleting category:', error);
        return new Response(JSON.stringify({ error: 'Server error', details: error.message }), { status: 500 });
    }
}

// PUT category (rename category)
export async function PUT(req, { params }) {
    await connectToDatabase();
    const { categoryId } = params;

    try {
        const body = await req.json();

        // Validate the category input
        if (!body.category || body.category.trim() === '') {
            return new Response(JSON.stringify({ message: 'Category name is required' }), { status: 400 });
        }

        // Check if the category exists
        const category = await Category.findById(categoryId);
        if (!category) {
            return new Response(JSON.stringify({ message: 'Category not found' }), { status: 404 });
        }

        // Check if the new category name already exists in another category
        const exists = await Category.findOne({ category: body.category });
        if (exists && exists._id.toString() !== categoryId) {
            return new Response(JSON.stringify({ message: 'Category name must be unique' }), { status: 409 });
        }

        // Update the category name
        category.category = body.category;
        await category.save();

        return new Response(JSON.stringify(category), { status: 200 });
    } catch (error) {
        console.error('Error renaming category:', error);
        return new Response(JSON.stringify({ error: 'Server error', details: error.message }), { status: 500 });
    }
}
