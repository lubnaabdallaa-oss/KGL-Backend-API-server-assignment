const express = require("express");
const { body, validationResult } = require("express-validator");
const Sale = require("../models/Sale");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

const router = express.Router();

const cashSaleValidation = [
  body("produceName")
    .trim()
    .isLength({ min: 1 })
    .withMessage("produceName is required")
    .matches(/^[a-zA-Z0-9 ]+$/)
    .withMessage("produceName must be alpha-numeric"),
  body("tonnage")
    .isNumeric()
    .withMessage("tonnage must be numeric")
    .isFloat({ min: 1 })
    .withMessage("tonnage must be at least 1"),
  body("amountPaid")
    .isNumeric()
    .withMessage("amountPaid must be numeric")
    .isFloat({ min: 10000 })
    .withMessage("amountPaid must be at least 10000"),
  body("buyerName")
    .trim()
    .isLength({ min: 2 })
    .withMessage("buyerName must be at least 2 characters")
    .matches(/^[a-zA-Z0-9 ]+$/)
    .withMessage("buyerName must be alpha-numeric"),
  body("salesAgentName")
    .trim()
    .isLength({ min: 2 })
    .withMessage("salesAgentName must be at least 2 characters")
    .matches(/^[a-zA-Z0-9 ]+$/)
    .withMessage("salesAgentName must be alpha-numeric"),
  body("date").isISO8601().withMessage("date must be a valid date"),
  body("time")
    .trim()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("time must be in HH:mm format"),
];

const creditSaleValidation = [
  body("buyerName")
    .trim()
    .isLength({ min: 2 })
    .withMessage("buyerName must be at least 2 characters")
    .matches(/^[a-zA-Z0-9 ]+$/)
    .withMessage("buyerName must be alpha-numeric"),
  body("nationalId")
    .trim()
    .matches(/^CF\d{14}[A-Z0-9]{2}$/)
    .withMessage("nationalId must follow Uganda NIN format"),
  body("location")
    .trim()
    .isLength({ min: 2 })
    .withMessage("location must be at least 2 characters")
    .matches(/^[a-zA-Z0-9 ]+$/)
    .withMessage("location must be alpha-numeric"),
  body("contacts")
    .trim()
    .matches(/^\+?\d{10,15}$/)
    .withMessage("contacts must be a valid phone number"),
  body("amountDue")
    .isNumeric()
    .withMessage("amountDue must be numeric")
    .isFloat({ min: 10000 })
    .withMessage("amountDue must be at least 10000"),
  body("salesAgentName")
    .trim()
    .isLength({ min: 2 })
    .withMessage("salesAgentName must be at least 2 characters")
    .matches(/^[a-zA-Z0-9 ]+$/)
    .withMessage("salesAgentName must be alpha-numeric"),
  body("dueDate").isISO8601().withMessage("dueDate must be a valid date"),
  body("produceName")
    .trim()
    .isLength({ min: 1 })
    .withMessage("produceName is required")
    .matches(/^[a-zA-Z0-9 ]+$/)
    .withMessage("produceName must be alpha-numeric"),
  body("produceType")
    .trim()
    .isLength({ min: 2 })
    .withMessage("produceType must be at least 2 characters")
    .matches(/^[a-zA-Z ]+$/)
    .withMessage("produceType must contain alphabetic characters only"),
  body("tonnage")
    .isNumeric()
    .withMessage("tonnage must be numeric")
    .isFloat({ min: 1 })
    .withMessage("tonnage must be at least 1"),
  body("dispatchDate")
    .isISO8601()
    .withMessage("dispatchDate must be a valid date"),
];

/**
 * @swagger
 * tags:
 *   - name: Sales
 *     description: Sales management (cash and credit)
 */

/**
 * @swagger
 * /sales/cash:
 *   post:
 *     summary: Record cash sale
 *     tags: [Sales]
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
 *               - tonnage
 *               - amountPaid
 *               - buyerName
 *               - salesAgentName
 *               - date
 *               - time
 *             properties:
 *               produceName:
 *                 type: string
 *               tonnage:
 *                 type: number
 *               amountPaid:
 *                 type: number
 *               buyerName:
 *                 type: string
 *               salesAgentName:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *               time:
 *                 type: string
 *                 example: 13:45
 *     responses:
 *       201:
 *         description: Cash sale recorded successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Missing or invalid token
 *       403:
 *         description: Access denied (SalesAgent only)
 */
router.post("/cash", auth, role("SalesAgent"), cashSaleValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const sale = new Sale({ ...req.body, saleType: "Cash" });
    await sale.save();
    return res.status(201).json(sale);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

/**
 * @swagger
 * /sales/credit:
 *   post:
 *     summary: Record credit/deferred sale
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - buyerName
 *               - nationalId
 *               - location
 *               - contacts
 *               - amountDue
 *               - salesAgentName
 *               - dueDate
 *               - produceName
 *               - produceType
 *               - tonnage
 *               - dispatchDate
 *             properties:
 *               buyerName:
 *                 type: string
 *               nationalId:
 *                 type: string
 *                 example: CF12345678901234AB
 *               location:
 *                 type: string
 *               contacts:
 *                 type: string
 *               amountDue:
 *                 type: number
 *               salesAgentName:
 *                 type: string
 *               dueDate:
 *                 type: string
 *                 format: date
 *               produceName:
 *                 type: string
 *               produceType:
 *                 type: string
 *               tonnage:
 *                 type: number
 *               dispatchDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Credit sale recorded successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Missing or invalid token
 *       403:
 *         description: Access denied (SalesAgent only)
 */
router.post(
  "/credit",
  auth,
  role("SalesAgent"),
  creditSaleValidation,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const sale = new Sale({ ...req.body, saleType: "Credit" });
      await sale.save();
      return res.status(201).json(sale);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }
);

module.exports = router;
