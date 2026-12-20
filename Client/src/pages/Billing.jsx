import axios from 'axios';
import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ServerUrl } from '../utils/config';
import { load } from '@cashfreepayments/cashfree-js';

function Billing({ user, setUser }) {
  const navigate = useNavigate();
  const [phone, setPhone] = useState(user?.phone || "");
  const [isPaying, setIsPaying] = useState(false);
  const [searchParams] = useSearchParams();

  const verifyPayment = useCallback(async (orderId) => {
    try {
      const res = await axios.post(
        ServerUrl + "/api/billing/verify",
        { orderId },
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success("Payment successful!");
        setUser(res.data.user);
        navigate("/billing", { replace: true });
      }
    } catch (error) {
      const message = error.response?.data?.message || "Payment verification is still pending. Refresh this page to check again.";
      toast.error(message);
      console.log("Payment verification:", error.response?.status || error.message);
      // Keep the order_id in the URL so the customer can retry verification.
    }
  }, [navigate, setUser]);

  useEffect(() => {
    if (user && !user.isSetupComplete) {
      toast.error("Set up your assistant first");
      navigate("/builder");
    }
  }, [user?.isSetupComplete, navigate]);

  useEffect(() => {
    const orderId = searchParams.get("order_id");
    if (orderId) void verifyPayment(orderId);
  }, [searchParams, verifyPayment]);

  const remainingMessages =
    Math.max(
      0,
      (user?.requestLimit || 0) -
      (user?.totalMessages || 0)
    );

  const remainingDays =
    user?.proExpiresAt
      ? Math.max(
        0,
        Math.ceil(
          (
            new Date(
              user.proExpiresAt
            ) - new Date()
          ) /
          (1000 * 60 * 60 * 24)
        )
      )
      : 0;


  const handlePay = async () => {
    if (isPaying) return;
    const normalizedPhone = phone.replace(/[^0-9]/g, "");
    if (!/^[0-9]{10}$/.test(normalizedPhone)) {
      toast.error("Enter a valid 10-digit mobile number first");
      return;
    }

    setIsPaying(true);
    try {
      const response = await axios.post(
        ServerUrl + "/api/billing/order",
        { plan: "pro", phone: normalizedPhone },
        { withCredentials: true }
      );

      const { paymentSessionId, environment } = response.data;
      if (!paymentSessionId) throw new Error("The payment gateway did not return a checkout session.");

      const cashfree = await load({ mode: environment || "sandbox" });
      const result = await cashfree.checkout({
        paymentSessionId,
        redirectTarget: "_self",
      });

      if (result?.error) {
        toast.error(result.error.message || "Payment could not be started.");
      } else if (!result?.redirect) {
        toast("Complete the payment window to activate your plan.");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Payment could not be started.");
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div className='min-h-screen bg-[#f7f8fc] px-4 py-10'>

      <div className='max-w-5xl mx-auto'>

        <div className='mb-8'>
          <h2 className='text-3xl font-bold text-[#081028]'>
            Billing & Subscription
          </h2>
          <p className='text-gray-500 mt-1'>  Manage your AI assistant plan and usage.</p>
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6'>


          <div className='bg-white rounded-3xl p-6 border border-gray-100 shadow-sm'>

            <p className='text-sm text-gray-400'>Current Plan</p>
            <h2 className='text-xl font-bold text-[#081028] mt-1 capitalize'>{user?.plan}</h2>
          </div>


          <div className='bg-white rounded-3xl p-6 border border-gray-100 shadow-sm'>

            <p className='text-sm text-gray-400'>Gemini Status</p>
            <h2 className={`text-xl font-bold mt-1 capitalize ${user?.geminiStatus === "active"
              ? "text-emerald-600"
              : user?.geminiStatus === "invalid"
                ? "text-red-500"
                : "text-amber-500"
              }`}>{user?.geminiStatus}</h2>
          </div>

          <div className='bg-white rounded-3xl p-6 border border-gray-100 shadow-sm'>

            <p className='text-sm text-gray-400'>{user?.plan === "free"
              ? "Messages Left"
              : "Plan Expiry"}</p>
            <h2 className='text-xl font-bold text-[#081028] mt-1 capitalize'>{user?.plan === "free"
              ? remainingMessages
              : `${remainingDays} Days`}</h2>
          </div>
        </div>


        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mt-10'>

          {/* free */}

          <div className='bg-white rounded-3xl p-8 border border-gray-100 shadow-sm'>
            <h2 className="text-2xl font-bold text-[#081028]">
              Free Plan
            </h2>

            <h3 className="text-5xl font-bold mt-5 text-[#081028]">
              ₹0
            </h3>

            <ul className="mt-6 space-y-4 text-gray-600">

              <li>200 AI messages</li>
              <li>Voice assistant</li>
              <li>Navigation support</li>
              <li>Basic customization</li>

            </ul>

          </div>
{/* 
         Pro */}
          <div className='rounded-3xl p-8 bg-gradient-to-r from-purple-600 to-emerald-500 text-white shadow-lg'>

            <h2 className="text-2xl font-bold text-[#081028]">
              Pro Plan
            </h2>

            <h3 className="text-5xl font-bold mt-5 text-[#081028]">
              ₹699
            </h3>

            <p className='mt-2 opacity-80'>3 Months Access</p>

            <ul className='mt-6 space-y-4 opacity-90'>

              <li>Unlimited AI messages</li>
              <li>Advanced AI assistant</li>
              <li>Priority performance</li>
              <li>Unlimited navigation</li>
              <li>Premium support</li>
            </ul>


            <div className="mt-6">
              <label htmlFor="billing-phone" className="block text-sm font-medium mb-2 text-white">Mobile number for payment</label>
              <input
                id="billing-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={10}
                value={phone}
                onChange={(event) => setPhone(event.target.value.replace(/[^0-9]/g, "").slice(0, 10))}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-white/30 bg-white/95 px-4 py-3 text-gray-900 outline-none focus:ring-2 focus:ring-white"
              />
            </div>
            <button
            onClick={handlePay}

             disabled={user?.plan === "pro" || isPaying} className={`mt-8 h-14 w-full rounded-2xl font-semibold transition ${user?.plan === "pro"
                  ? "bg-emerald-200 text-black cursor-default"
                  : "bg-white text-[#081028] cursor-pointer"
                }`}>
                  {user?.plan === "pro" ? "Active Plan" : isPaying ? "Opening secure checkout..." : "Upgrade Now"}

                </button>




          </div>
        </div>


      </div>

    </div>
  )
}

export default Billing
