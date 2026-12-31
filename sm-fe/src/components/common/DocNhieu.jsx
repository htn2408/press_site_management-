import { Link } from "react-router-dom";

export default function DocNhieu({ items, className = "", tabletTwoCol = false }) {
  const layoutClass = tabletTwoCol
    ? "md:grid md:grid-cols-2 md:grid-rows-4 md:grid-flow-col md:gap-x-8 lg:block"
    : "";

  return (
    <ol className={`${layoutClass} ${className}`}>
      {items.map((item, i) => (
        <li
          key={item.title}
          className="grid grid-cols-[44px_1fr] gap-3 py-3.5 border-b border-line last:border-b-0"
        >
          <span className="rank">{i + 1}</span>
          <div>
            <span className="meta mb-1.5">{item.meta}</span>
            <h3 className="font-serif text-[15px] leading-[1.45] font-bold">
              <Link to="#" className="text-[#111] no-underline transition-colors hover:text-brand">
                {item.title}
              </Link>
            </h3>
          </div>
        </li>
      ))}
    </ol>
  );
}
