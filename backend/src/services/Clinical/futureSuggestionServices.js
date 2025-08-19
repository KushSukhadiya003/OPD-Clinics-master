const futureSuggestionModel = require('../../models/Clinical/futureSuggestionModel');
const authModel = require('../../models/auth/authModel');

// ======== Create Future Suggestion =========
exports.createFutureSuggestion = async (patientId, suggestionAddedBy, suggestion) => {
    try {
        const newSuggestion = new futureSuggestionModel({ patientId, suggestionAddedBy, suggestion });
        await newSuggestion.save();
        return {
            success: true,
            message: "Future suggestion created successfully",
            status: 201,
            suggestionData: newSuggestion,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to create future suggestion",
            status: 500,
        };
    }
};

// ======== View Future Suggestion =========
exports.getFutureSuggestionById = async (suggestionId) => {
    try {
        const suggestion = await futureSuggestionModel.findById(suggestionId);
        
        if (!suggestion) {
            return {
                success: false,
                message: "Future suggestion not found",
                status: 404,
            };
        }
        const authData = await authModel.findById(suggestion.suggestionAddedBy);

        return {
            success: true,
            message: "Future suggestion retrieved successfully",
            status: 200,
            suggestionData: suggestion,
            authData: authData
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve future suggestion",
            status: 500,
        };
    }
};

// ======== Get All Future Suggestions =========
exports.getAllFutureSuggestions = async (patientId, page, limit) => {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        const suggestions = await futureSuggestionModel.find({ patientId })
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const totalCount = await futureSuggestionModel.countDocuments({ patientId });

        if (!suggestions || suggestions.length === 0) {
            return {
                success: false,
                message: "No future suggestions found",
                status: 404,
            };
        }

        const updatedSuggestions = await Promise.all(suggestions.map(async (suggestion) => {
            if (suggestion.suggestionAddedBy) {
                const addedByUser = await authModel.findById(suggestion.suggestionAddedBy);
                return {
                    ...suggestion._doc,
                    authdata: addedByUser || null,
                };
            } else {
                return {
                    ...suggestion._doc,
                    authdata: null,
                };
            }
        }));

        return {
            success: true,
            message: "Future suggestions retrieved successfully",
            status: 200,
            suggestionsData: updatedSuggestions,
            totalCount,
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to retrieve future suggestions",
            status: 500,
        };
    }
};

// ======== Update Future Suggestion =========
exports.updateFutureSuggestion = async (suggestionId, suggestion,suggestionAddedBy) => {
    try {
        const updatedSuggestion = await futureSuggestionModel.findByIdAndUpdate(suggestionId, { $set: { suggestion,suggestionAddedBy } }, { new: true });
        if (!updatedSuggestion) {
            return {
                success: false,
                message: "Future suggestion not found or update failed",
                status: 404,
            };
        }
        return {
            success: true,
            message: "Future suggestion updated successfully",
            status: 200,
            suggestionData: updatedSuggestion,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to update future suggestion",
            status: 500,
        };
    }
};

// ======== Delete Future Suggestion =========
exports.deleteFutureSuggestion = async (suggestionId) => {
    try {
        const deletedSuggestion = await futureSuggestionModel.findByIdAndDelete(suggestionId);
        if (!deletedSuggestion) {
            return {
                success: false,
                message: "Future suggestion not found or delete failed",
                status: 404,
            };
        }
        return {
            success: true,
            message: "Future suggestion deleted successfully",
            status: 200,
            suggestionData: deletedSuggestion,
        };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message: "Failed to delete future suggestion",
            status: 500,
        };
    }
};
