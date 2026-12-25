/**
 * SEO component that queries for data with
 *  Gatsby's useStaticQuery React hook
 *
 * See: https://www.gatsbyjs.com/docs/use-static-query/
 */

import React from "react"
import PropTypes from "prop-types"
import { Helmet } from "react-helmet"
import { useStaticQuery, graphql } from "gatsby"
// Only the home page exists in two languages.
const HOME = {
  en: { path: `/` },
  id: {
    path: `/id/`,
    description: `Portofolio Fadhil Alfatayah: sistem booking, kasir, dan inventaris, aplikasi mobile, serta otomasi dengan n8n dan AI.`,
  },
}

function SEO({ description, lang, meta, title, home }) {
  const { site } = useStaticQuery(
    graphql`
      query {
        site {
          siteMetadata {
            title
            description
            author
            siteUrl
          }
        }
      }
    `
  )

  const page = home ? HOME[lang] : {}
  const metaDescription =
    description || page.description || site.siteMetadata.description
  const defaultTitle = site.siteMetadata?.title
  const siteUrl = site.siteMetadata?.siteUrl || ``
  const ogImage = `${siteUrl}/og-image.png`
  // "Fadhil Alfatayah — AI Engineer…" → "Fadhil Alfatayah" for the suffix
  const shortTitle = defaultTitle ? defaultTitle.split(` — `)[0] : ``
  const pageTitle = title || defaultTitle

  return (
    <Helmet
      htmlAttributes={{
        lang,
      }}
      title={pageTitle}
      {...(title && shortTitle ? { titleTemplate: `%s | ${shortTitle}` } : {})}
      link={[
        { rel: `preconnect`, href: `https://fonts.googleapis.com` },
        {
          rel: `preconnect`,
          href: `https://fonts.gstatic.com`,
          crossOrigin: `anonymous`,
        },
        ...(home
          ? [
              { rel: `canonical`, href: siteUrl + page.path },
              { rel: `alternate`, hrefLang: `en`, href: `${siteUrl}/` },
              { rel: `alternate`, hrefLang: `id`, href: `${siteUrl}/id/` },
            ]
          : []),
      ]}
      meta={[
        {
          name: `description`,
          content: metaDescription,
        },
        {
          property: `og:title`,
          content: pageTitle,
        },
        {
          property: `og:description`,
          content: metaDescription,
        },
        {
          property: `og:type`,
          content: `website`,
        },
        {
          property: `og:url`,
          content: siteUrl + (page.path || ``),
        },
        {
          property: `og:image`,
          content: ogImage,
        },
        {
          property: `og:image:width`,
          content: `1200`,
        },
        {
          property: `og:image:height`,
          content: `630`,
        },
        {
          name: `twitter:card`,
          content: `summary_large_image`,
        },
        {
          name: `twitter:image`,
          content: ogImage,
        },
        {
          name: `twitter:creator`,
          content: site.siteMetadata?.author || ``,
        },
        {
          name: `twitter:title`,
          content: pageTitle,
        },
        {
          name: `twitter:description`,
          content: metaDescription,
        },
      ].concat(meta)}
    />
  )
}

SEO.defaultProps = {
  lang: `en`,
  meta: [],
  description: ``,
}

SEO.propTypes = {
  description: PropTypes.string,
  home: PropTypes.bool,
  lang: PropTypes.string,
  meta: PropTypes.arrayOf(PropTypes.object),
  title: PropTypes.string,
}

export default SEO
