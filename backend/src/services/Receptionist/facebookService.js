const axios = require('axios');

// Fetch the Facebook page details
const getFacebookPageDetails = async (accessToken) => {
    const url = `https://graph.facebook.com/v19.0/me/accounts?access_token=${accessToken}`;
    const response = await axios.get(url);
    return response.data;
};

// Fetch active lead forms for a page
const getActiveLeadForms = async (pageId, pageAccessToken) => {
    const url = `https://graph.facebook.com/v19.0/${pageId}/leadgen_forms?access_token=${pageAccessToken}`;
    const response = await axios.get(url);
    return response.data.data.filter(form => form.status === 'ACTIVE'); // Only active forms
};

// Fetch leads from a form
const getLeadsFromForm = async (formId, pageAccessToken) => {
    const url = `https://graph.facebook.com/v19.0/${formId}/leads?access_token=${pageAccessToken}`;
    const response = await axios.get(url);
    const leads = response.data.data;

    // Get current timestamp and subtract 30 minutes
    const now = new Date();
    const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60000); // 30 minutes in milliseconds

    // Filter leads created within the last 30 minutes
    const filteredLeads = leads.filter(lead => {
        const leadTime = new Date(lead.created_time);
        return leadTime >= thirtyMinutesAgo;
    });

    return filteredLeads;
};

module.exports = {
    getFacebookPageDetails,
    getActiveLeadForms,
    getLeadsFromForm,
};
