const express = require("express");
const { body, validationResult } = require("express-validator");
const Procurement = require("../models/Procurement");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

const router = express.Router();

const procurementValidation = [
  body("produceName")
    .trim()
    .matches(/^[a-zA-Z0-9 ]+$/)
    .withMessage("produceName must be alpha-numeric"),
  body("produceType")
    .trim()
    .isLength({ min: 2 })
    .withMessage("produceType must be at least 2 characters")
    .matches(/^[a-zA-Z ]+$/)
    .withMessage("produceType must contain alphabetic characters only"),
  body("date").isISO8601().withMessage("date must be a valid date"),
  body("time")
    .trim()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("time must be in HH:mm format"),
  body("tonnage")
    .isNumeric()
    .withMessage("tonnage must be numeric")
    .isFloat({ min: 100 })
    .withMessage("tonnage must be at least 100"),
  body("cost")
    .isNumeric()
    .withMessage("cost must be numeric")
    .isFloat({ min: 10000 })
    .withMessage("cost must be at least 10000"),
  body("dealerName")
    .trim()
    .isLength({ min: 2 })
    .withMessage("dealerName must be at least 2 characters")
    .matches(/^[a-zA-Z0-9 ]+$/)
    .withMessage("dealerName must be alpha-numeric"),
  body("branch")
    .isIn(["Maganjo", "Matugga"])
    .withMessage("branch must be Maganjo or Matugga"),
  body("contact")
    .trim()
    .matches(/^\+?\d{10,15}$/)
    .withMessage("contact must be a valid phone number"),
  body("sellingPrice")
    .isNumeric()
    .withMessage("sellingPrice must be numeric")
    .isFloat({ min: 1 })
    .withMessage("sellingPrice must be greater than 0"),
];

/**
 * @swagger
 * tags:
 *   - name: Procurement
 *     description: Procurement management
 */

/**
 * @swagger
 * /procurement:
 *   post:
 *     summary: Record produce procurement
 *     description: Managers record produce bought by KGL.
 *     tags: [Procurement]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - produceName
 *               - produceType
 *               - date
 *               - time
 *               - tonnage
 *               - cost
 *               - dealerName
 *               - branch
 *               - contact
 *               - sellingPrice
 *             properties:
 *               produceName:
 *                 type: string
 *                 example: Tomatoes 1
 *               produceType:
 *                 type: string
 *                 example: Fresh
 *               date:
 *                 type: string
 *                 format: date
 *                 example: 2026-02-23
 *               time:
 *                 type: string
 *                 example: 10:30
 *               tonnage:
 *                 type: number
 *                 minimum: 100
 *                 example: 500
 *               cost:
 *                 type: number
 *                 minimum: 10000
 *                 example: 150000
 *               dealerName:
 *                 type: string
 *                 example: Dealer A1
 *               branch:
 *                 type: string
 *                 enum: [Maganjo, Matugga]
 *               contact:
 *                 type: string
 *                 example: +256700123456
 *               sellingPrice:
 *                 type: number
 *                 example: 200000
 *     responses:
 *       201:
 *         description: Procurement recorded successfully
 *       400:
 *         description: Validation error or bad request
 *       401:
 *         description: Missing or invalid token
 *       403:
 *         description: Access denied (Manager only)
 */
router.post("/", auth, role("Manager"), procurementValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const procurement = new Procurement(req.body);
    await procurement.save();
    return res.status(201).json(procurement);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

module.exports = router;
