import React from "react";

const WhatsAppButton = () => {
  const phoneNumber = "989038995220";
  const message = "سلام، وقتتون بخیر";
  const whatsappLink = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
    message,
  )}`;

  return (
    <a
      href={whatsappLink}
      className="whatsapp-float"
      target="_blank"
      rel="noopener noreferrer"
      dir="rtl"
    >
      <img
                                  loading="lazy"
        src="/images/support.png"
        alt="Chat on WhatsApp"
        width={45}
        height={45}
      />
    </a>
  );
};

export default WhatsAppButton;
