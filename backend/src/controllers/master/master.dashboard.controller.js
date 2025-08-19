const dashboardServices = require('../../services/master/master.dashboard.services');

exports.dashboardCounts =  async (req, res) => {
    try {
        const {date, startDate, endDate,fileCreate} = req.body;
        const result = await dashboardServices.dashboardCounts(date, startDate, endDate);
        return res.status(result.status).json(result);
    }catch(error){
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}