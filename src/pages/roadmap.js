import Head from "next/head";
import "./roadmap.css"

const items = [
  { id: 1, color: "#fcb045", icon: "fas fa-address-book" },
  { id: 2, color: "#64c963", icon: "fas fa-phone" },
  { id: 3, color: "#3cc2e6", icon: "fas fa-file-alt" },
  { id: 4, color: "#f97b57", icon: "fas fa-home" },
  { id: 5, color: "#8e44ad", icon: "fas fa-globe" },
];


const hexToRgba = (hex, alpha = 0.8) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};


export default function InfographicPage() {
  return (
    <>
      <Head>
        <title>Infographic</title>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
      </Head>
      <div className="infographic-container">
        <div className="timeline-line" />
        {items.map((item, index) => (
          <div
            key={item.id}
            className={`timeline-item ${index % 2 === 0 ? "left" : "right"}`}
          >
            <div className="timeline-content-box">
<div
  className="timeline-icon"
  style={{
    backgroundColor: hexToRgba(item.color),
    backdropFilter: "blur(8px)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
  }}
>
                <div className="icon-inner">
                  <div className="timeline-number">0{item.id}</div>
                  <i className={`${item.icon} fa-lg`}></i>
                </div>
              </div>
              <div className="timeline-text">
                <h4>LOREM IPSUM</h4>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec
                  tempor eget risus non luctus.
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
