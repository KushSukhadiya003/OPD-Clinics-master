const medicalService = require('../../services/master/master.medical.services');

// ========== Add Medicine ==========
exports.registerMedicine = async (req, res) => {

    const { medicinename, dose, qty } = req.body;

    try {
        const result = await medicalService.registerMedicine(medicinename, dose, qty);

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get All Medicine ==========
exports.getAllMedicine = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await medicalService.getAllMedicine(page, limit);

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Get Medicine By Id ==========
exports.getMedicineById = async (req, res) => {
    try {
        const medicineId = req.params.id
        const result = await medicalService.getMedicineById(medicineId);

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Update Medicine ==========
exports.updateMedicine = async (req, res) => {

    const { medicinename, dose, qty, medicineId } = req.body;

    try {
        const result = await medicalService.updateMedicine(medicinename, dose, qty, medicineId);

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Delete Medicine ==========
exports.deleteMedicine = async (req, res) => {

    const medicineId = req.params.id

    try {
        const result = await medicalService.deleteMedicine(medicineId);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ========== Search Medicine ==========
exports.searchMedicine = async (req, res) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 10;
      const searchQuery = req.query.search || '';
  
      const result = await medicalService.searchMedicine(page, limit, searchQuery);
  
      return res.status(result.status).json(result);
  
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Internal Server Error",
        success: false,
      });
    }
  };

// ======== Search without pagination ===========
exports.searchMedicinewithoutpagination = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';

        const result = await medicalService.searchMedicinewithoutpagination(searchQuery);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};


// ========== Get All Medicine without pagination ==========
exports.getAllMedicineWithoutPagination = async (req, res) => {
    try {
        const result = await medicalService.getAllMedicineWithoutPagination();

        return res.status(result.status).json(result);

    } catch (error) {

        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};