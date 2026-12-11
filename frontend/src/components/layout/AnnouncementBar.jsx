export default function AnnouncementBar() {
  return (
    <div className="bg-[#090909] text-white border-b border-[#242424]">
      <div className="abixo-container py-2 flex items-center justify-center sm:justify-between text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-medium">
        <span className="hidden sm:inline text-[#BFC0C0]">ABIXO MENSWEAR · FW26 DROP</span>
        <span className="text-center font-semibold">
          FREE SHIPPING ON ORDERS ABOVE ₹999
        </span>
        <span className="hidden sm:inline text-[#BFC0C0]">UNITED STATES & INDIA</span>
      </div>
    </div>
  );
}
