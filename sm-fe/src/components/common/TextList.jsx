import { Link } from "react-router-dom";

export default function TextList({ items, className = "" }) {
  return (
    <ul className={`text-list ${className}`}>
      {items.map((item, i) => {
        const title = typeof item === "string" ? item : item.title;
        const to = typeof item === "string" ? "#" : (item.to ?? "#");
        return (
          <li key={i}>
            <Link to={to}>{title}</Link>
          </li>
        );
      })}
    </ul>
  );
}
