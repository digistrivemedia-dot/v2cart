const Product = require('../models/productModel');
const Order = require('../models/orderModel');
const Transaction = require('../models/transactionModel');
const User = require('../models/userModel');
const asyncErrorHandler = require('../middlewares/asyncErrorHandler');
const ErrorHandler = require('../utils/errorHandler');
const localUpload = require('../utils/localUpload');

// Public vendor shop page — no auth required.
// Returns the vendor's public profile and their live products.
exports.getVendorShop = asyncErrorHandler(async (req, res, next) => {
    const vendor = await User.findOne({
        _id: req.params.vendorId,
        role: 'vendor',
        'vendorProfile.approvalStatus': 'approved',
    }).select('name avatar vendorProfile.businessName vendorProfile.shopSettings createdAt');

    if (!vendor) {
        return next(new ErrorHandler('Vendor shop not found', 404));
    }

    const products = await Product.find({
        user: vendor._id,
        listingStatus: 'live',
        pricingStatus: 'priced',
    })
        .select('name price cuttedPrice images stock ratings numOfReviews tags shortDescription category listingStatus hasVariants variants color size')
        .populate('category', 'name slug')
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        vendor: {
            id: vendor._id,
            name: vendor.name,
            avatar: vendor.avatar?.url || null,
            businessName: vendor.vendorProfile?.businessName || vendor.name,
            joinedAt: vendor.createdAt,
            shopSettings: vendor.vendorProfile?.shopSettings || {},
        },
        products,
        productCount: products.length,
    });
});

// Upload logo or banner for the vendor's shop page.
exports.uploadShopImage = asyncErrorHandler(async (req, res, next) => {
    const { type, image } = req.body;
    if (!['logo', 'banner'].includes(type)) return next(new ErrorHandler('type must be logo or banner', 400));
    if (!image) return next(new ErrorHandler('No image provided', 400));

    const { secure_url } = await localUpload.upload(image, { folder: 'shop' });
    await User.findByIdAndUpdate(req.user._id, {
        $set: { [`vendorProfile.shopSettings.${type}`]: secure_url },
    });
    res.status(200).json({ success: true, url: secure_url });
});

// Load this vendor's saved shop settings.
exports.getShopSettings = asyncErrorHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('vendorProfile.shopSettings');
    res.status(200).json({ success: true, shopSettings: user?.vendorProfile?.shopSettings || {} });
});

// Save this vendor's shop settings (non-image fields only).
exports.saveShopSettings = asyncErrorHandler(async (req, res) => {
    const allowed = ['themeColor', 'bgColor', 'accentColor', 'buttonStyle', 'cardStyle', 'layout', 'tagline', 'description', 'phone', 'contactEmail'];
    const update = {};
    allowed.forEach(key => {
        if (req.body[key] !== undefined) update[`vendorProfile.shopSettings.${key}`] = req.body[key];
    });
    await User.findByIdAndUpdate(req.user._id, { $set: update });
    res.status(200).json({ success: true });
});

// Overview stats for the vendor dashboard.
exports.getVendorStats = asyncErrorHandler(async (req, res, next) => {
    const vendorId = req.user._id;

    const products = await Product.find({ user: vendorId });
    const productCount = products.length;
    const liveCount = products.filter(p => p.listingStatus === 'live').length;
    const pendingApprovalCount = products.filter(p => ['draft', 'pending_approval'].includes(p.listingStatus)).length;

    const rows = await Transaction.aggregate([
        { $match: { user: vendorId, type: { $in: ['vendor_earning', 'vendor_reversal'] } } },
        { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);

    let lifetimeIncome = 0;
    let earnedCount = 0;
    let reversedCount = 0;
    for (const row of rows) {
        lifetimeIncome += row.total;
        if (row._id === 'vendor_earning') earnedCount = row.count;
        if (row._id === 'vendor_reversal') reversedCount = row.count;
    }

    // Phase 21 — sold units whose money has not been released yet.
    //
    // Without this the vendor sees a sale on their orders page and no matching
    // income, with nothing on screen explaining the gap. `vendor_earning` is
    // only written at maturation now, so "sold" and "paid" are genuinely
    // different states and the dashboard has to name the one in between.
    const productIds = products.map((p) => p._id);
    const heldOrders = productIds.length
        ? await Order.find({
              orderStatus: { $nin: ['Cancelled', 'Returned'] },
              orderItems: {
                  $elemMatch: {
                      product: { $in: productIds },
                      settledAt: null,
                      returnedAt: null,
                  },
              },
          }).select('orderItems deliveredAt orderStatus')
        : [];

    const owned = new Set(productIds.map(String));
    let pendingIncome = 0;
    let pendingUnits = 0;
    let awaitingDelivery = 0;
    let nextReleaseAt = null;

    for (const order of heldOrders) {
        for (const item of order.orderItems) {
            if (!owned.has(String(item.product))) continue;
            if (item.settledAt || item.returnedAt) continue;

            const product = products.find((p) => String(p._id) === String(item.product));
            const unitNet = product?.vendorPrice ?? 0;

            pendingIncome += unitNet * item.quantity;
            pendingUnits += item.quantity;

            // No maturesAt means the order has not been delivered yet, so the
            // return clock has not even started. Counted separately because the
            // two read very differently to a vendor waiting on money.
            if (!item.maturesAt) {
                awaitingDelivery += item.quantity;
            } else if (!nextReleaseAt || new Date(item.maturesAt) < new Date(nextReleaseAt)) {
                nextReleaseAt = item.maturesAt;
            }
        }
    }

    res.status(200).json({
        success: true,
        stats: {
            productCount,
            liveCount,
            pendingApprovalCount,
            unitsSold: earnedCount - reversedCount,
            lifetimeIncome,
            // Sold, not yet paid: held against the customer's return window.
            pendingIncome: Number(pendingIncome.toFixed(2)),
            pendingUnits,
            awaitingDelivery,
            nextReleaseAt,
        }
    });
});

// Orders containing at least one of this vendor's products. Each order's
// items are filtered down to just this vendor's own line items, so a
// mixed-cart order never leaks another vendor's items.
exports.getVendorOrders = asyncErrorHandler(async (req, res, next) => {
    const vendorId = req.user._id;

    const vendorProducts = await Product.find({ user: vendorId }).select('_id');
    const productIds = vendorProducts.map(p => p._id);

    const orders = await Order.find({ 'orderItems.product': { $in: productIds } })
        .populate('user', 'name email')
        .sort({ createdAt: -1 });

    const vendorOrders = orders.map(order => ({
        _id: order._id,
        user: order.user,
        orderStatus: order.orderStatus,
        createdAt: order.createdAt,
        shippingInfo: order.shippingInfo,
        items: order.orderItems.filter(item =>
            productIds.some(id => id.equals(item.product))
        ),
    }));

    res.status(200).json({
        success: true,
        orders: vendorOrders,
    });
});

// This vendor's earning/reversal ledger rows.
exports.getVendorTransactions = asyncErrorHandler(async (req, res, next) => {
    const transactions = await Transaction.find({
        user: req.user._id,
        type: { $in: ['vendor_earning', 'vendor_reversal'] }
    })
        .populate('product', 'name images')
        .populate('order', 'orderStatus createdAt')
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        transactions,
    });
});
