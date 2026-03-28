import React from "react";
import Navbar from "./Navbar";
import LoggedNavbar from "./LoggedNavbar"; 
import Footer from "./Footer";

function Layout({ children }) {
  const user = localStorage.getItem("user");

  return (
    <div className="flex flex-col min-h-screen">
      {user ? <LoggedNavbar /> : <Navbar />}
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}

export default Layout;
