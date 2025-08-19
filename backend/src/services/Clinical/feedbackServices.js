const feedbackModel = require('../../models/Clinical/feedbackModel');
const authModel = require('../../models/auth/authModel');

//========= Add feedback ===============
const addFeedback = async (patientId, feedback, feedbackeAddedBy) => {
    try {

        const newFeedback = new feedbackModel({
            patientId,
            feedback,
            feedbackeAddedBy
        });

        await newFeedback.save();
        return {
            success: true,
            message: "Feedback added successfully",
            feedback: newFeedback,
            status: 201,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
};

//========= View feedback ===============
const viewFeedback = async (feedbackId) => {
    try {
        const feedback = await feedbackModel.findById(feedbackId);

        if (!feedback) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }
        return {
            success: true,
            message: "FEEDBACK GET SUCCESSFULLY",
            FeedbackData: feedback,
            status: 201,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

//========= View All feedback ===============
const viewAllFeedback = async (patientId, page, limit) => {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const total = await feedbackModel.countDocuments({ patientId });


        const feedback = await feedbackModel.find({ patientId }).skip(skip)
            .limit(limit).sort({ createdAt: -1 });
        if (!feedback) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }
        const results = [];
        for (const fb of feedback) {
            const auth = await authModel.findById(fb.feedbackeAddedBy);
            results.push({
                user: auth.name || null,
                ...fb.toObject()
            })
        }
        return {
            success: true,
            message: "FEEDBACK GET SUCCESSFULLY",
            FeedbackData: results,
            totalCount: total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            status: 201,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

//========= Delete feedback ===============
const deleteFeedback = async (patientId) => {
    try {
        const feedback = await feedbackModel.findByIdAndDelete(patientId);
        if (!feedback || feedback.length == 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }
        return {
            success: true,
            message: "FEEDBACK DELETED SUCCESSFULLY",
            FeedbackData: feedback,
            status: 201,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Update Service ==========
async function updateFeedback(feedbackId, feedback, feedbackeAddedBy) {
    try {
        const feedbackdata = await feedbackModel.findByIdAndUpdate(
            feedbackId,
            { $set: { feedback, feedbackeAddedBy } },
            { new: true }
        );

        if (!feedbackdata) {
            return {
                success: false,
                message: "FEEDBACK NOT REGISTERED!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "FEEDBACK UPDATED SUCCESSFULLY",
            status: 200,
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

module.exports = { addFeedback, viewFeedback, deleteFeedback, updateFeedback, viewAllFeedback };


