// // // import dbConnect from "@/utils/dbConnect";
// // // import Order from "@/models/Order";

// // // export async function PUT(req, { params }) {
// // //     const { orderId } = params;

// // //     try {
// // //         const { status } = await req.json();
// // //         if (!status) {
// // //             return new Response(
// // //                 JSON.stringify({ message: "Status is required" }),
// // //                 { status: 400 }
// // //             );
// // //         }

// // //         await dbConnect();

// // //         const order = await Order.findById(orderId);
// // //         if (!order) {
// // //             return new Response(
// // //                 JSON.stringify({ message: "Order not found" }),
// // //                 { status: 404 }
// // //             );
// // //         }

// // //         order.status = status;
// // //         await order.save();

// // //         return new Response(
// // //             JSON.stringify({ message: "Order status updated successfully" }),
// // //             { status: 200 }
// // //         );
// // //     } catch (error) {
// // //         return new Response(
// // //             JSON.stringify({ message: `Error updating status: ${error.message}` }),
// // //             { status: 500 }
// // //         );
// // //     }
// // // }






// // // Import necessary modules and models
// // import dbConnect from "@/utils/dbConnect";
// // import Order from "@/models/Order";

// // export async function PUT(req, { params }) {
// //     const { orderId } = params;

// //     try {
// //         const { status } = await req.json();
// //         if (!status) {
// //             return new Response(
// //                 JSON.stringify({ message: "Status is required" }),
// //                 { status: 400 }
// //             );
// //         }

// //         await dbConnect();

// //         const order = await Order.findById(orderId);
// //         if (!order) {
// //             return new Response(
// //                 JSON.stringify({ message: "Order not found" }),
// //                 { status: 404 }
// //             );
// //         }

// //         // Update the order status
// //         order.status = status;

// //         // Generate a unique tracking number and calculate the estimated delivery date
// //         const trackingNumber = generateTrackingNumber();
// //         const estimatedDeliveryDate = calculateEstimatedDeliveryDate(status);

// //         order.trackingNumber = trackingNumber;
// //         order.estimatedDeliveryDate = estimatedDeliveryDate;

// //         await order.save();

// //         return new Response(
// //             JSON.stringify({ message: "Order status updated successfully" }),
// //             { status: 200 }
// //         );
// //     } catch (error) {
// //         return new Response(
// //             JSON.stringify({ message: `Error updating status: ${error.message}` }),
// //             { status: 500 }
// //         );
// //     }
// // }

// // // Helper function to generate a unique tracking number
// // const generateTrackingNumber = () => {
// //     return `TN-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
// // };

// // // Helper function to calculate the estimated delivery date based on order status
// // const calculateEstimatedDeliveryDate = (status) => {
// //     let deliveryDays;
// //     switch (status) {
// //         case 'Processing':
// //             deliveryDays = 7; // Estimated delivery within 7 days
// //             break;
// //         case 'Shipped':
// //             deliveryDays = 3; // Estimated delivery within 3 days
// //             break;
// //         case 'Delivered':
// //             deliveryDays = 0; // Delivered today
// //             break;
// //         default:
// //             deliveryDays = 10; // Default to 10 days for pending
// //             break;
// //     }
// //     return new Date(Date.now() + deliveryDays * 24 * 60 * 60 * 1000); // Adding days to the current date
// // };






// // Import necessary modules and models
// import dbConnect from "@/utils/dbConnect";
// import Order from "@/models/Order";

// export async function PUT(req, { params }) {
//     const { orderId } = params;

//     try {
//         const { status, trackingNumber, estimatedDeliveryDate } = await req.json();

//         // Validate the status input
//         if (!status) {
//             return new Response(
//                 JSON.stringify({ message: "Status is required" }),
//                 { status: 400 }
//             );
//         }

//         await dbConnect();

//         const order = await Order.findById(orderId);
//         if (!order) {
//             return new Response(
//                 JSON.stringify({ message: "Order not found" }),
//                 { status: 404 }
//             );
//         }

//         // Update the order status
//         order.status = status;

//         // Set tracking number and estimated delivery date only if they are not null
//         if (!order.trackingNumber && trackingNumber) {
//             order.trackingNumber = trackingNumber;
//         }
        
//         if (!order.estimatedDeliveryDate && estimatedDeliveryDate) {
//             order.estimatedDeliveryDate = estimatedDeliveryDate;
//         }

//         await order.save();

//         return new Response(
//             JSON.stringify({ message: "Order status updated successfully" }),
//             { status: 200 }
//         );
//     } catch (error) {
//         return new Response(
//             JSON.stringify({ message: `Error updating status: ${error.message}` }),
//             { status: 500 }
//         );
//     }
// }







// Import necessary modules and models
import dbConnect from "@/utils/dbConnect";
import Order from "@/models/Order";

export async function PUT(req, { params }) {
    const { orderId } = params;

    try {
        const { status, trackingNumber, estimatedDeliveryDate } = await req.json();

        // Validate the status input
        if (!status) {
            return new Response(
                JSON.stringify({ message: "Status is required" }),
                { status: 400 }
            );
        }

        await dbConnect();

        const order = await Order.findById(orderId);
        if (!order) {
            return new Response(
                JSON.stringify({ message: "Order not found" }),
                { status: 404 }
            );
        }

        // Update the order status
        order.status = status;

        // Set tracking number and estimated delivery date only if they are provided and not null
        if (trackingNumber && !order.trackingNumber) {
            order.trackingNumber = trackingNumber;
        }
        
        // if (estimatedDeliveryDate && !order.estimatedDeliveryDate) {
        //     order.estimatedDeliveryDate = estimatedDeliveryDate;
        // }

        if (estimatedDeliveryDate) {
            order.estimatedDeliveryDate = estimatedDeliveryDate;
        }
        

        await order.save();

        return new Response(
            JSON.stringify({ message: "Order status updated successfully" }),
            { status: 200 }
        );
    } catch (error) {
        return new Response(
            JSON.stringify({ message: `Error updating status: ${error.message}` }),
            { status: 500 }
        );
    }
}
