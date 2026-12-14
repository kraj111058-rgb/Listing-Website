"use client";

import { forwardRef } from "react";

export interface DownloadQrCardProps {
  planName: string;
  durationLabel?: string;
  amount: number;
  qrImageSrc: string;
}

const UPI_APP_ICONS = [
  { src: "/images/google-pay.png", alt: "Google Pay" },
  { src: "/images/phonepe.png", alt: "PhonePe" },
  { src: "/images/paytm.png", alt: "Paytm" },
  { src: "/images/bhim-upi.png", alt: "BHIM UPI" },
];

const DownloadQrCard = forwardRef<HTMLDivElement, DownloadQrCardProps>(
  function DownloadQrCard(
    { planName, durationLabel = "3 Months", amount, qrImageSrc },
    ref
  ) {
    return (
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 pointer-events-none select-none"
      >
        <div
          ref={ref}
          style={{
            background:
              "radial-gradient(circle at 50% 45%, #FFFFFF 0%, #F4F5F9 100%)",
            fontFamily:
              "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          }}
          className="w-[512px] h-[683px] flex flex-col text-[#111827] antialiased"
        >
          {/* Main Centered Content */}
          <main className="flex-1 flex flex-col items-center px-5 pt-[26px] pb-[20px]">
            {/* Brand & Plan Header */}
            <header className="flex flex-col items-center text-center">
              <div className="flex items-center gap-2 h-[38px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/brand-logo-main.svg"
                  alt="OneListy"
                  className="w-[34px] h-[38px] object-contain block"
                />
                <span className="text-[31px] font-bold leading-none tracking-tight text-[#0F172A]">
                  One
                  <span
                    style={{
                      background:
                        "linear-gradient(90deg, #6D28D9 0%, #A855F7 60%, #C026D3 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Listy
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-1.5 mt-[8px] h-[16px]">
                <span className="text-[15px] font-normal leading-none text-[#1E293B]">
                  {planName} • {durationLabel}
                </span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="shrink-0"
                >
                  <path
                    d="M12 2L14.8 4.2L18.4 4.1L19.6 7.5L22.5 9.6L21.5 13L22.5 16.4L19.6 18.5L18.4 21.9L14.8 21.8L12 24L9.2 21.8L5.6 21.9L4.4 18.5L1.5 16.4L2.5 13L1.5 9.6L4.4 7.5L5.6 4.1L9.2 4.2L12 2Z"
                    fill="#10B981"
                  />
                  <path
                    d="M8.5 12.2L10.8 14.5L15.8 9.5"
                    stroke="#FFFFFF"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </header>

            {/* Payable Pill */}
            <div
              style={{
                background: "linear-gradient(180deg, #F6F4FF 0%, #ECE8FD 100%)",
                border: "1.5px solid #C8BFEF",
                color: "#4C1D95",
              }}
              className="mt-[20px] h-[40px] inline-flex items-center justify-center px-[24px] rounded-full"
            >
              <span className="text-[18px] font-semibold leading-none tracking-tight tabular-nums">
                Payable: ₹{Number(amount)}
              </span>
            </div>

            {/* QR Card */}
            <section
              style={{
                boxShadow:
                  "0 20px 44px -12px rgba(15, 23, 42, 0.14), 0 4px 12px -2px rgba(15, 23, 42, 0.05)",
              }}
              className="mt-[20px] w-[304px] bg-white border border-[#E2E8F0] rounded-[12px] overflow-hidden"
            >
              {/* Card Top Strip */}
              <div className="bg-[#F8FAFC] border-b border-[#E2E8F0] px-3.5 h-[46px] flex items-center justify-between gap-2">
                <span className="text-[12px] font-normal text-[#1E293B]">
                  Scan with any UPI app
                </span>

                {/* Local PNG UPI App Icons */}
                <div className="flex items-center gap-1">
                  {UPI_APP_ICONS.map((icon) => (
                    <div
                      key={icon.alt}
                      style={{
                        border: "1px solid #E2E8F0",
                        borderRadius: "6px",
                        background: "#FFFFFF",
                        boxShadow: "0 1px 2px rgba(15, 23, 42, 0.05)",
                      }}
                      className="w-6 h-6 p-0.5 flex items-center justify-center"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={icon.src}
                        alt={icon.alt}
                        className="w-full h-full object-contain block"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* QR Wrapper */}
              <div className="w-[304px] h-[304px] bg-white flex items-center justify-center overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrImageSrc}
                  alt={`UPI QR Code for ₹${amount}`}
                  style={{ transform: "scale(1.09)" }}
                  className="w-[304px] h-[304px] object-contain block"
                />
              </div>
            </section>

            {/* Post-Payment Instructions */}
            <div className="mt-auto pt-4 text-center">
              <p className="text-[15px] font-semibold text-[#111827] tracking-tight">
                Submit 12-digit UTR on OneListy after payment
              </p>
              <p className="text-[12px] font-normal text-[#64748B] mt-1">
                Verified &amp; activated within 24 hours of UTR submission
              </p>
            </div>
          </main>

          {/* Bottom Security Footer */}
          <footer className="h-[44px] border-t border-[#E2E8F0] bg-white/80 flex items-center justify-center gap-1.5 text-[#334155]">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#10B981"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0"
            >
              <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <span className="text-[12px] font-medium">
              Secure UPI Payment Gateway
            </span>
          </footer>
        </div>
      </div>
    );
  }
);

export default DownloadQrCard;