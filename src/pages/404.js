import React from "react"

import Layout from "../components/layout"
import SEO from "../components/seo"

const NotFoundPage = () => (
  <Layout>
    <SEO title="404: Not found" />
    <section className="not-found">
      <h1>Page not found</h1>
      <p>This address doesn&#39;t exist.</p>
      <a href="/">Back to home</a>
    </section>
  </Layout>
)

export default NotFoundPage
