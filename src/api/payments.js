import { apiClient } from './client';

export async function initiateOnlinePayment(orderId) {
  // 400 if already paid, 404 if not billed yet, 503 if Razorpay isn't configured.
  const { data } = await apiClient.post(`/payments/${orderId}/online`);
  return data; // { razorpay_order_id, amount, currency, key_id }
}
