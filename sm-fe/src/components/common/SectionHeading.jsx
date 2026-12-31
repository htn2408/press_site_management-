import { Link } from "react-router-dom";

export default function SectionHeading({ id, children, className = "", to }) {
  return (
    <h2 className={`section-heading ${className}`} id={id}>
      <Link to={to ?? "#"}>{children}</Link>
    </h2>
  );
}
