import express from "express";
import {
    createPromotion,
    getMyPromotions,
    getAllPromotions,
    deletePromotion,
} from "../controllers/promotionController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorize("instructor", "admin"));

router.route("/").get(getAllPromotions).post(createPromotion);
router.route("/my").get(getMyPromotions);
router.route("/:id").delete(deletePromotion);

export default router;
