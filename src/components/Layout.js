import React from "react"
import GlobalStyle from "../styles/GlobalStyle"
import Nav from "./Nav"
import Footer from "./Footer"
import CursorTrail from "./CursorTrail"
import { ScrollProgress } from "./motion"
import { useRevealOnScroll } from "../hooks/motion"

const Layout = ({ children, location }) => {
  const pathname = location ? location.pathname : ""
  useRevealOnScroll(pathname)

  return (
    <>
      <GlobalStyle />
      <ScrollProgress />
      <Nav pathname={pathname} />
      <main id="main" key={pathname} data-route tabIndex={-1} style={{ outline: "none" }}>
        {children}
      </main>
      <Footer />
      <CursorTrail />
    </>
  )
}

export default Layout
