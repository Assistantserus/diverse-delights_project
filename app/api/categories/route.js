import dbConnect from '@/utils/dbConnect';
import Category from '@/models/Category';
import mongoose from 'mongoose';

async function connectToDatabase() {
    if (mongoose.connection.readyState !== 1) { // 1 means connected
        await dbConnect();
    }
}

// GET method for fetching all categories
export async function GET() {
    await connectToDatabase();
    try {
        const categories = await Category.find();
        return new Response(JSON.stringify(categories), { status: 200 });
    } catch (error) {
        console.error('Error fetching categories:', error);
        return new Response(JSON.stringify({ error: 'Failed to fetch categories' }), { status: 500 });
    }
}

// POST method for creating a new category
export async function POST(request) {
    await connectToDatabase();
    try {
        const { category } = await request.json();

        if (!category || category.trim() === '') {
            return new Response(JSON.stringify({ error: 'Category name is required' }), { status: 400 });
        }

        // Check if the category already exists
        const existingCategory = await Category.findOne({ category });
        if (existingCategory) {
            return new Response(JSON.stringify({ error: 'Category already exists' }), { status: 409 });
        }

        const newCategory = new Category({ category });
        await newCategory.save();
        console.log('Created New Category:', newCategory);
        return new Response(JSON.stringify(newCategory), { status: 201 });
    } catch (error) {
        console.error('Error creating category:', error);
        return new Response(JSON.stringify({ error: 'Failed to create category', details: error.message }), { status: 500 });
    }
}

// DELETE method for deleting a category
export async function DELETE(request, { params }) {
    await connectToDatabase();
    const { id } = params;

    try {
        const deletedCategory = await Category.findByIdAndDelete(id);

        if (!deletedCategory) {
            return new Response(JSON.stringify({ error: 'Category not found' }), { status: 404 });
        }

        console.log('Deleted Category:', id);
        return new Response(JSON.stringify({ message: 'Category deleted' }), { status: 200 });
    } catch (error) {
        console.error('Error deleting category:', error);
        return new Response(JSON.stringify({ error: 'Failed to delete category', details: error.message }), { status: 500 });
    }
}

// PUT method for renaming a category
export async function PUT(request, { params }) {
    await connectToDatabase();
    const { id } = params;

    try {
        const { category } = await request.json();

        if (!category || category.trim() === '') {
            return new Response(JSON.stringify({ error: 'New category name is required' }), { status: 400 });
        }

        // Check if the new category name already exists
        const existingCategory = await Category.findOne({ category, _id: { $ne: id } });
        if (existingCategory) {
            return new Response(JSON.stringify({ error: 'Category name already exists' }), { status: 409 });
        }

        const updatedCategory = await Category.findByIdAndUpdate(id, { category }, { new: true, runValidators: true });

        if (!updatedCategory) {
            return new Response(JSON.stringify({ error: 'Category not found' }), { status: 404 });
        }

        return new Response(JSON.stringify(updatedCategory), { status: 200 });
    } catch (error) {
        console.error('Failed to rename category:', error);
        return new Response(JSON.stringify({ error: 'Failed to rename category', details: error.message }), { status: 500 });
    }
}
