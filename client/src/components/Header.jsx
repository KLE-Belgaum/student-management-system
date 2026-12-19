import React from "react";

export const appName = "Student Management";

function Header({ title }) {
  return (
    <header className="site-header">
      <div className="header-content">
        <span className="brand-mark" aria-hidden="true">
          SM
        </span>
        <h1>{title}</h1>
      </div>
    </header>
  );
}

export default Header;

