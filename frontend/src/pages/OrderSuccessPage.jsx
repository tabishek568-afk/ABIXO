import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import { orderAPI } from '../api/services';
import { formatPrice } from '../utils/formatters';

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    orderAPI.track(orderId).then((res) => setOrder(res.order)).catch(() => {});
  }, [orderId]);

  return (
    <div className="abixo-container py-16 sm:py-24 max-w-2xl">
      <SEOHead title={`Order Confirmed ${orderId}`} />

      <div className="border border-[#090909] p-8 sm:p-12 text-center bg-[#F5F4F0]/50">
        <CheckCircle2 className="w-12 h-12 mx-auto text-[#090909] mb-4 stroke-[1.5]" />
        <p className="text-[11px] uppercase tracking-[0.26em] text-[#242424]/70 font-semibold">
          Thank You For Shopping With ABIXO
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase mt-2">
          Order Confirmed
        </h1>
        <p className="text-sm text-[#242424] mt-3">
          Your unique Order ID is <strong className="tracking-wider">{orderId}</strong>.
        </p>

        {order && (
          <div className="mt-8 text-left bg-white border border-[#BFC0C0]/50 p-6 space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="uppercase tracking-wider text-[#242424]/70">Customer</span>
              <span className="font-semibold">{order.customerInfo.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="uppercase tracking-wider text-[#242424]/70">Payment Method</span>
              <span className="font-semibold">
                {order.paymentMethod} ({order.paymentStatus})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="uppercase tracking-wider text-[#242424]/70">Order Status</span>
              <span className="font-semibold">{order.orderStatus}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#F5F4F0] text-sm font-bold">
              <span>Total Amount</span>
              <span>{formatPrice(order.totalAmount)}</span>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to={`/track-order?id=${orderId}`} className="abixo-btn-primary gap-2">
            <Package className="w-4 h-4" /> Track Order
          </Link>
          <Link to="/shop" className="abixo-btn-secondary gap-2">
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
