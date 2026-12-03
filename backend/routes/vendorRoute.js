const express = require('express');
const { getVendorStats, getVendorOrders, getVendorTransactions, getVendorShop, getShopSettings, saveShopSettings, uploadShopImage } = require('../controllers/vendorController');
const { isAuthenticatedUser, authorizeRoles } = require('../middlewares/auth');

const router = express.Router();

// Public — no auth
router.route('/shop/:vendorId').get(getVendorShop);

// Vendor-only
router.route('/vendor/stats').get(isAuthenticatedUser, authorizeRoles("vendor"), getVendorStats);
router.route('/vendor/orders').get(isAuthenticatedUser, authorizeRoles("vendor"), getVendorOrders);
router.route('/vendor/transactions').get(isAuthenticatedUser, authorizeRoles("vendor"), getVendorTransactions);
router.route('/vendor/shop-settings')
    .get(isAuthenticatedUser, authorizeRoles("vendor"), getShopSettings)
    .put(isAuthenticatedUser, authorizeRoles("vendor"), saveShopSettings);
router.route('/vendor/shop-images')
    .put(isAuthenticatedUser, authorizeRoles("vendor"), uploadShopImage);

module.exports = router;
