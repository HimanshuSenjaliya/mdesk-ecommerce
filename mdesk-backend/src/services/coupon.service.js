const crud = require('./crud.service');
const AppError = require('../utils/AppError');
const couponModel = require('../models/coupon.model');

/**
 * Checks every coupon rule and returns the coupon (with its discount % as `pct`).
 * channel: 'website' for storefront checkout, 'sales' for backend sale orders.
 */
async function validate(c, code, contactId, channel) {
  const coupon = await couponModel.findByCodeWithOffer(code, c);
  if (!coupon) throw new AppError('Invalid coupon code');
  if (coupon.status === 'used') throw new AppError('Coupon already used');
  if (!coupon.not_expired) throw new AppError('Coupon expired');
  if (!coupon.offer_active) throw new AppError('Discount offer is not active');
  if (coupon.available_on !== channel) throw new AppError(`Coupon not valid for ${channel}`);
  if (coupon.contact_id && coupon.contact_id !== contactId) throw new AppError('Coupon is not assigned to you');
  return coupon;
}

async function markUsed(c, couponId) {
  if (!(await couponModel.markUsed(couponId, c))) throw new AppError('Coupon already used');
}

module.exports = { ...crud(couponModel, 'Coupon'), validate, markUsed };
