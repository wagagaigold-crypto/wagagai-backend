import { Router } from "express";
import { certificateController as Certificate } from "./certificate.controller";
import { authCheck } from "../../middleware/authentication/verifyJwtToken";
import {
  adminLimiter,
  pdfLimiter,
  verifyLimiter,
} from "../../helper/rateLimiter";

const router = Router();

router.route("/dashboard").get(adminLimiter, authCheck(), Certificate.dashboard);

router.route("/add").post(authCheck(), Certificate.create);

router.route("/edit").post(authCheck(), Certificate.edit);

router.route("/remove").post(authCheck(), Certificate.remove);

router.route("/list").post(authCheck(), Certificate.find);

router.route("/:id").get(verifyLimiter, Certificate.findOne);

router.route("/:id/pdf").get(pdfLimiter, Certificate.downloadPdf);

export default router;
